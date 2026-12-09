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
