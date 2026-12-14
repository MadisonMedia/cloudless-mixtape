"""Versions of one song share a title, and one recording on two releases becomes one song."""

from __future__ import annotations

from custom_components.cloudless_mixtape.core.library import RULE_DIFFERENT_RECORDING, Library
from custom_components.cloudless_mixtape.core.models import BackendTrack


def track(item_id: str, title: str, *, version: str = "", album: str = "", duration: int = 200, **kwargs):
    return BackendTrack(
        item_id=item_id,
        uri=f"library://track/{item_id}",
        title=title,
        artists=kwargs.pop("artists", ["Artist"]),
        album=album,
        version=version,
        duration=duration,
        **kwargs,
    )


def sync(library: Library, tracks: list[BackendTrack]):
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return results


def song(library: Library, song_id: int):
    return library.db.conn.execute("SELECT * FROM songs WHERE id = ?", (song_id,)).fetchone()


def test_versions_share_a_title(library: Library) -> None:
    results = sync(
        library,
        [
            track("1", "Blue Monday"),
            track("2", "Blue Monday", version="Felix Jaehn Remix", artists=["Artist", "Felix Jaehn"]),
            track("3", "Blue Monday - 2015 Remaster"),
            track("4", "Other Song"),
        ],
    )
    first, remix, remaster, other = (song(library, result.song_id) for result in results)
    assert first["title_id"] == remix["title_id"] == remaster["title_id"]
    assert other["title_id"] != first["title_id"]
    assert (remix["version_kind"], remix["version_label"]) == ("remix", "Felix Jaehn Remix")
    assert remaster["version_kind"] == "remaster"
    name = library.db.conn.execute("SELECT name FROM titles WHERE id = ?", (first["title_id"],)).fetchone()["name"]
    assert name == "Blue Monday"


def test_generic_titles_join_only_within_an_album(library: Library) -> None:
    results = sync(library, [track("1", "Intro", album="First"), track("2", "Intro", album="Second")])
    assert song(library, results[0].song_id)["title_id"] != song(library, results[1].song_id)["title_id"]


def test_assign_titles_places_songs_without_one(library: Library) -> None:
    results = sync(library, [track("1", "Heroes")])
    with library.db.transaction() as conn:
        conn.execute("UPDATE songs SET title_id = NULL, version_base = ''")
        conn.execute("DELETE FROM titles")
    assert library.assign_titles() == 1
    assert song(library, results[0].song_id)["title_id"] is not None


def test_single_and_album_become_one_song(library: Library) -> None:
    results = sync(
        library,
        [
            track("1", "Stimme", album="Stimme - Single", duration=186),
            track("2", "Stimme", album="I", duration=187),
            track("3", "Stimme", version="Live", album="Live", duration=187),
        ],
    )
    single, album, live = (result.song_id for result in results)
    library.set_rating(album, 100)
    assert library.merge_same_recordings() == 1
    # The one that knows most stays, the other's entry now points to it
    assert song(library, single) is None
    assert song(library, album) is not None and song(library, live) is not None
    items = library.db.conn.execute("SELECT item_id FROM backend_items WHERE song_id = ? ORDER BY item_id", (album,))
    assert [row["item_id"] for row in items] == ["1", "2"]
    # One entry in the history for the whole run
    group = library.db.conn.execute(
        "SELECT * FROM changes WHERE kind = 'link' AND subject = 'songs' AND parent_id IS NULL"
    ).fetchone()
    assert group["label"] == "1"
    # A second sync does not split them again
    sync(
        library,
        [
            track("1", "Stimme", album="Stimme - Single", duration=186),
            track("2", "Stimme", album="I", duration=187),
            track("3", "Stimme", version="Live", album="Live", duration=187),
        ],
    )
    assert library.merge_same_recordings() == 0
    count = library.db.conn.execute("SELECT COUNT(*) FROM songs WHERE in_library = 1").fetchone()[0]
    assert count == 2


def test_language_versions_and_other_lengths_stay_apart(library: Library) -> None:
    sync(
        library,
        [
            track("1", "Schweine", duration=265),
            track("2", "Schweine", version="English Version", duration=266),
            track("3", "Schweine", duration=275),
        ],
    )
    assert library.merge_same_recordings() == 0


def test_a_rule_keeps_two_recordings_apart(library: Library) -> None:
    results = sync(library, [track("1", "Heroes", duration=200), track("2", "Heroes", duration=201)])
    with library.db.transaction() as conn:
        conn.execute(
            "INSERT INTO match_rules (profile_id, kind, song_id, other_id, created_at) VALUES (?, ?, ?, ?, 0)",
            (library.main_profile, RULE_DIFFERENT_RECORDING, results[0].song_id, results[1].song_id),
        )
    assert library.merge_same_recordings() == 0


def test_artists_and_albums_are_kept(library: Library) -> None:
    from custom_components.cloudless_mixtape.core.models import BackendAlbum
    from custom_components.cloudless_mixtape.ma.backend import parse_album

    results = sync(
        library,
        [
            track(
                "1",
                "Stimme",
                album="I",
                artists=["Felix Jaehn", "Eloy de Jong"],
                artist_items=[("Felix Jaehn", "7", "mbid-felix"), ("Eloy de Jong", "8", None)],
                album_item="42",
            )
        ],
    )
    rows = library.db.conn.execute(
        """SELECT a.name, a.mbid FROM song_artists sa JOIN artists a ON a.id = sa.artist_id
           WHERE sa.song_id = ? ORDER BY sa.position""",
        (results[0].song_id,),
    ).fetchall()
    assert [(row["name"], row["mbid"]) for row in rows] == [("Felix Jaehn", "mbid-felix"), ("Eloy de Jong", None)]

    album = parse_album(
        {
            "item_id": "42",
            "provider": "library",
            "media_type": "album",
            "name": "I",
            "year": 2018,
            "artists": [{"name": "Felix Jaehn"}],
            "external_ids": [["barcode", "00602445472826"]],
            "metadata": {"label": "Virgin"},
        }
    )
    assert album == BackendAlbum("42", "I", ["Felix Jaehn"], 2018, "00602445472826", None, "Virgin", None)
    assert library.upsert_albums([album]) == 1
    library.link_album_songs()
    linked = library.db.conn.execute(
        "SELECT a.barcode, a.label, a.released FROM album_songs s JOIN albums a ON a.id = s.album_id WHERE s.song_id = ?",
        (results[0].song_id,),
    ).fetchone()
    assert tuple(linked) == ("00602445472826", "Virgin", "2018")


def test_a_heart_on_the_title_reaches_versions_without_a_rating(library: Library) -> None:
    from custom_components.cloudless_mixtape.core.models import Actor

    results = sync(library, [track("1", "Heroes"), track("2", "Heroes", version="Live", duration=260)])
    library.set_title_rating(results[1].song_id, 80, Actor())
    candidates = {c.song_id: c for c in library.candidates()}
    assert candidates[results[0].song_id].favorite and candidates[results[1].song_id].favorite


def test_a_probable_duplicate_is_asked_about_only_while_both_are_in_the_library(library: Library) -> None:
    def in_library(song_id: int, value: bool) -> None:
        with library.db.transaction() as conn:
            conn.execute("UPDATE profile_songs SET in_library = ? WHERE song_id = ?", (int(value), song_id))

    results = sync(library, [track("1", "Heroes", duration=200), track("2", "Heroes", duration=205)])
    assert library.merge_same_recordings() == 0
    assert [item["kind"] for item in library.open_items()] == ["same_recording"]
    assert library.open_count() == 1

    # One of them leaves the library: the question waits until both are back
    in_library(results[1].song_id, False)
    assert library.open_items() == [] and library.open_count() == 0
    in_library(results[1].song_id, True)
    assert library.open_count() == 1
