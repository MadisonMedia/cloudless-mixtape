"""Import files: every reader, matching, preview, apply, questions and taking an import back."""

from __future__ import annotations

from datetime import UTC, datetime
import json
import plistlib

import pytest

from custom_components.cloudless_mixtape.core import importer, oml, readers
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack


def track(item_id: str, title: str, artist: str = "David Bowie", **kwargs) -> BackendTrack:
    return BackendTrack(item_id=item_id, uri=f"library://track/{item_id}", title=title, artists=[artist], **kwargs)


def sync(library: Library, tracks: list[BackendTrack]):
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return results


def state(library: Library, song_id: int) -> dict:
    return dict(
        library.db.conn.execute(
            "SELECT * FROM profile_songs WHERE profile_id = ? AND song_id = ?", (library.main_profile, song_id)
        ).fetchone()
    )


@pytest.fixture
def songs(library: Library) -> list[int]:
    results = sync(
        library,
        [
            track("1", "Heroes", duration=371, isrcs=["GBAYK7700011"], provider_ids=[("apple_music", "a1")]),
            track("2", "Low", duration=200),
            track("3", "Ashes to Ashes", duration=264),
        ],
    )
    return [result.song_id for result in results]


# -------------------------------------------------------------------- readers


def test_itunes_xml() -> None:
    data = plistlib.dumps(
        {
            "Date": datetime(2026, 12, 1, tzinfo=UTC),
            "Tracks": {
                "10": {
                    "Track ID": 10,
                    "Name": "Heroes",
                    "Artist": "David Bowie",
                    "Album": "Heroes",
                    "Total Time": 371000,
                    "Rating": 80,
                    "Loved": True,
                    "Play Count": 45,
                    "Skip Count": 2,
                    "Date Added": datetime(2014, 3, 2, tzinfo=UTC),
                    "Play Date UTC": datetime(2026, 11, 1, tzinfo=UTC),
                },
                "11": {"Track ID": 11, "Name": "Low", "Artist": "David Bowie", "Rating": 60, "Rating Computed": True},
                "12": {"Track ID": 12, "Name": "A Podcast", "Podcast": True},
            },
            "Playlists": [{"Name": "Sad", "Playlist Items": [{"Track ID": 10}]}],
        }
    )
    batch = readers.read_itunes_xml(data)
    assert batch.complete
    heroes = batch.entries["10"]
    assert (heroes.rating, heroes.loved, heroes.plays, heroes.skips, heroes.duration) == (80, True, 45, 2, 371)
    assert heroes.added_at == int(datetime(2014, 3, 2, tzinfo=UTC).timestamp())
    assert heroes.playlists == ["Sad"]
    assert batch.entries["11"].rating is None  # computed from the album, not given
    assert "12" not in batch.entries


@pytest.mark.parametrize(
    ("text", "expected"),
    [
        (
            "title,artist,album,isrc,platform,trackId,duration,addedDate,addedBy,url\n"
            "Heroes,David Bowie,Heroes,GBAYK7700011,spotify,7Jh1bpe76CNTCgdgAdBw4Z,371,2020-01-02,me,\n",
            {"isrc": ["GBAYK7700011"], "spotify": ["7Jh1bpe76CNTCgdgAdBw4Z"]},
        ),
        (
            "Track name,Artist name,Album,Playlist name,Type,ISRC,Spotify - id\n"
            "Heroes,David Bowie,Heroes,Sad,Favorite,GBAYK7700011,7Jh1bpe76CNTCgdgAdBw4Z\n",
            {"isrc": ["GBAYK7700011"], "spotify": ["7Jh1bpe76CNTCgdgAdBw4Z"]},
        ),
        ("Titel;Interpret;Bewertung\nHeroes;David Bowie;4,5\n", {}),
    ],
)
def test_csv_columns_are_found(text: str, expected: dict) -> None:
    batch, info = readers.read_csv(text.encode("utf-8"))
    assert not info["needs_mapping"]
    (entry,) = batch.entries.values()
    assert (entry.title, entry.artists) == ("Heroes", ["David Bowie"])
    assert entry.ids == expected
    if "Bewertung" in text:
        assert entry.rating == 90
    if "Favorite" in text:
        assert entry.loved is True
        assert entry.playlists == ["Sad"]


def test_csv_needs_a_mapping_and_takes_one() -> None:
    text = "a;b;c\nHeroes;David Bowie;2020-01-01\n"
    batch, info = readers.read_csv(text.encode("cp1252"))
    assert info["needs_mapping"] and not batch.entries
    batch, info = readers.read_csv(text.encode("cp1252"), {"title": "a", "artist": "b", "added": "c"})
    (entry,) = batch.entries.values()
    assert entry.added_at == int(datetime(2020, 1, 1, tzinfo=UTC).timestamp())


def test_plain_list_artist_title() -> None:
    batch, _info = readers.read_csv("David Bowie - Heroes\nDavid Bowie - Low\n")
    assert sorted(entry.title for entry in batch.entries.values()) == ["Heroes", "Low"]


def test_histories() -> None:
    spotify = json.dumps(
        [
            {
                "ts": "2026-11-01T10:06:11Z",
                "ms_played": 371000,
                "master_metadata_track_name": "Heroes",
                "master_metadata_album_artist_name": "David Bowie",
                "spotify_track_uri": "spotify:track:7Jh1bpe76CNTCgdgAdBw4Z",
                "skipped": False,
            },
            {"ts": "2026-11-01T10:07:00Z", "ms_played": 5000, "master_metadata_track_name": None},
        ]
    )
    batch = readers.read_spotify_history([spotify])
    (play,) = batch.plays
    assert play.at == int(datetime(2026, 11, 1, 10, 0, 0, tzinfo=UTC).timestamp())
    assert play.completed

    listens = "\n".join(
        json.dumps({"listened_at": 1800000000, "track_metadata": {"track_name": "Low", "artist_name": "David Bowie"}})
        for _ in range(2)
    )
    assert len(readers.read_listenbrainz(listens).plays) == 2

    log = "#AUDIOSCROBBLER/1.1\n#TZ/UTC\nDavid Bowie\tLow\tLow\t1\t200\tS\t1800000000\t\n"
    (play,) = readers.read_scrobbler_log(log).plays
    assert not play.completed


def test_detect() -> None:
    assert readers.detect("x.oml.json", b"{}") == readers.FORMAT_OML
    assert readers.detect("Library.xml", b"<?xml ... plist") == readers.FORMAT_ITUNES
    assert readers.detect("a.json", b'[{"ts": "x", "ms_played": 1}]') == readers.FORMAT_SPOTIFY_HISTORY
    assert readers.detect("a.csv", b"title,artist") == readers.FORMAT_CSV


# ------------------------------------------------------------------- importer


def test_oml_round_trip_matches_everything(library: Library, songs: list[int]) -> None:
    library.set_rating(songs[0], 100)
    document = oml.build(library.db.conn, library.profiles(), {"plays": "all"})
    batch = readers.read_oml(json.dumps(document))
    result = importer.preview(library, batch, "back.oml.json", Actor())
    assert result["stats"]["sure"] == 3 and result["stats"]["missing"] == 0
    assert result["stats"]["ratings"] == 0  # nothing new


def test_preview_apply_and_undo(library: Library, songs: list[int]) -> None:
    heroes, low, ashes = songs
    library.set_rating(low, 40)
    text = (
        "title,artist,duration,rating,loved,plays,addedDate,tags\n"
        "Heroes,David Bowie,370,4,,45,2014-03-02,Sad;Classic\n"  # new rating, play count, older date, tags
        "Low,David Bowie,200,5,,,,\n"  # conflicts with Mixtape's 2 stars
        "Ashes to Ashes,David Bowie,271,,1,,,\n"  # 7 seconds off: unsure
        "Unknown Song,Nobody,200,3,,,,\n"
    )
    batch, _info = readers.read_csv(text)
    result = importer.preview(library, batch, "lib.csv", Actor())
    stats = result["stats"]
    assert (stats["sure"], stats["unsure"], stats["missing"], stats["conflicts"]) == (2, 1, 1, 1)
    assert (stats["ratings"], stats["added"], stats["counts"], stats["tags"]) == (1, 1, 1, 1)
    # Nothing is written before applying
    assert state(library, heroes)["rating"] is None

    applied = importer.apply(library, result["job_id"], Actor())
    assert applied["questions"] == 3
    after = state(library, heroes)
    assert (after["rating"], after["imported_plays"]) == (80, 45)
    assert after["added_at"] == int(datetime(2014, 3, 2, tzinfo=UTC).timestamp())
    assert {tag["name"] for tag in library.tags()} >= {"Sad", "Classic"}
    assert state(library, low)["rating"] == 40  # the question decides
    candidates = {c.song_id: c for c in library.candidates()}
    assert candidates[heroes].completed_plays == 45

    # Questions: take the file's side for Low, confirm the unsure match
    questions = {item["kind"]: item for item in library.open_items()}
    library.resolve_open_item(questions[importer.OPEN_CONFLICT]["id"], "theirs")
    assert state(library, low)["rating"] == 100
    library.resolve_open_item(questions[importer.OPEN_MATCH]["id"], "merge")
    assert state(library, ashes)["favorite"] == 1

    jobs = importer.jobs(library)
    assert jobs[0]["state"] == "applied" and jobs[0]["questions"] == 1  # the missing song

    # Taking it back
    importer.undo(library, result["job_id"], Actor())
    back = state(library, heroes)
    assert (back["rating"], back["imported_plays"]) == (None, 0)
    assert back["added_source"] != "import:csv"
    assert importer.jobs(library)[0]["state"] == "undone"
    assert [item for item in library.open_items() if item["origin"].startswith("import:")] == []


def test_plays_are_not_counted_twice(library: Library, songs: list[int]) -> None:
    heroes = songs[0]
    at = 1_800_000_000
    library.add_play(heroes, at, "kitchen", 371, True)
    history = json.dumps(
        [
            # Spotify notes the end: the same listen as Mixtape's
            {
                "ts": datetime.fromtimestamp(at + 371, UTC).isoformat(),
                "ms_played": 371000,
                "master_metadata_track_name": "Heroes",
                "master_metadata_album_artist_name": "David Bowie",
            },
            # A day later: a new one
            {
                "ts": datetime.fromtimestamp(at + 86400, UTC).isoformat(),
                "ms_played": 371000,
                "master_metadata_track_name": "Heroes",
                "master_metadata_album_artist_name": "David Bowie",
            },
        ]
    )
    result = importer.preview(library, readers.read_spotify_history([history]), "hist.json", Actor())
    assert (result["stats"]["plays"], result["stats"]["plays_known"]) == (1, 1)
    importer.apply(library, result["job_id"], Actor())
    count = library.db.conn.execute("SELECT COUNT(*) FROM plays WHERE song_id = ?", (heroes,)).fetchone()[0]
    assert count == 2


def test_a_library_mixtape_leads_takes_what_the_file_holds(library: Library, songs: list[int]) -> None:
    heroes, low, _ashes = songs
    library.set_profile_setting(None, "library_mode", "mixtape")
    with library.db.transaction() as conn:
        conn.execute("UPDATE profile_songs SET in_library = 0, removed_at = 1")
    assert not state(library, heroes)["in_library"]
    batch, _info = readers.read_csv("title,artist,duration\nHeroes,David Bowie,370\nLow,David Bowie,200\n")
    result = importer.preview(library, batch, "lib.csv", Actor())
    assert (result["stats"]["into_library"], result["stats"]["outside"]) == (2, 0)

    applied = importer.apply(library, result["job_id"], Actor())
    assert applied["questions"] == 0 and sorted(applied["library"]) == sorted([heroes, low])
    assert state(library, heroes)["in_library"] and state(library, low)["in_library"]

    # Taking it back takes them out again
    undone = importer.undo(library, result["job_id"], Actor())
    assert sorted(undone["library"]) == sorted([heroes, low])
    assert not state(library, heroes)["in_library"]
