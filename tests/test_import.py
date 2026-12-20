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
    # A second recording of the song: a length a few seconds off is no longer the only one it can be
    library.upsert_track(track("4", "Ashes to Ashes (Live)", duration=300))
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


# ------------------------------------------------- names written another way, songs found later


def test_names_written_another_way_are_found(library: Library) -> None:
    sync(
        library,
        [
            BackendTrack(
                item_id="1",
                uri="library://track/1",
                title="The Middle",
                artists=["Zedd", "Maren Morris", "Grey"],
                duration=184,
            ),
            track("2", "Animal", "Kesha", duration=255),
            track("3", "So What", "P!nk", duration=215),
            track("4", "All That She Wants", "Ace of Base", version="2015 Remastered Version", duration=211),
            track("5", "Bist du dabei", "Silbermond", duration=236),
            track("6", "Weak", "AJR", version="Remix", duration=201),
        ],
    )
    text = (
        "title,artist,duration\n"
        'The Middle,"Zedd, Maren Morris & Grey",184\n'  # artists in one cell
        "Animal,Ke$ha,255\n"
        "03 - So What,Pink,215\n"  # a track number and another spelling
        "All That She Wants,Ace of Base,211\n"  # the file names no version: the same length is the same track
        "Bist Du Dabei,Silbermond,230\n"  # the only recording, another master
        "Weak,AJR,201\n"  # a remix is another recording, however long
    )
    batch, _info = readers.read_csv(text)
    stats = importer.preview(library, batch, "lib.csv", Actor())["stats"]
    assert (stats["sure"], stats["unsure"], stats["missing"]) == (5, 1, 0)


def test_apple_file_knows_playlist_only_songs_and_album_artists() -> None:
    data = plistlib.dumps(
        {
            "Tracks": {
                "1": {"Track ID": 1, "Name": "In a Playlist", "Artist": "Someone", "Playlist Only": True},
                "2": {"Track ID": 2, "Name": "Own File", "Album Artist": "Band"},
            },
        }
    )
    batch = readers.read_itunes_xml(data)
    assert batch.entries["1"].in_library is False
    assert batch.entries["2"].artists == ["Band"] and batch.entries["2"].in_library is True


def test_stars_where_there_was_only_a_heart_are_no_conflict(library: Library) -> None:
    hearted, rated = (r.song_id for r in sync(library, [track("1", "Heroes", favorite=True), track("2", "Low")]))
    library.set_rating(rated, 80)  # a person's four stars
    assert state(library, hearted)["rating"] == library.threshold_for(None)
    batch, _info = readers.read_csv("title,artist,rating\nHeroes,David Bowie,5\nLow,David Bowie,5\n")
    result = importer.preview(library, batch, "lib.csv", Actor(), {"conflicts": "ask"})
    assert (result["stats"]["ratings"], result["stats"]["conflicts"]) == (1, 1)
    importer.apply(library, result["job_id"], Actor())
    assert state(library, hearted)["rating"] == 100 and state(library, rated)["rating"] == 80


def test_a_song_found_later_takes_the_values_of_the_file(library: Library, songs: list[int]) -> None:
    text = "title,artist,duration,rating,plays,addedDate\nStarman,David Bowie,254,5,30,2012-05-01\n"
    batch, _info = readers.read_csv(text)
    result = importer.preview(library, batch, "lib.csv", Actor())
    assert result["stats"]["missing"] == 1
    importer.apply(library, result["job_id"], Actor())
    assert importer.rematch(library)["found"] == 0

    # The song comes up at the service later
    starman = library.upsert_track(track("9", "Starman", duration=254)).song_id
    settled = importer.rematch(library)
    assert settled["found"] == 1 and settled["pushes"]  # five stars are a heart, Music Assistant hears of it
    after = state(library, starman)
    assert (after["rating"], after["imported_plays"]) == (100, 30)
    assert after["added_at"] == int(datetime(2012, 5, 1, tzinfo=UTC).timestamp())
    job = importer.jobs(library)[0]
    assert (job["questions"], job["stats"]["found_later"], job["stats"]["missing"]) == (0, 1, 0)

    # Taking the import back takes that back too
    importer.undo(library, result["job_id"], Actor())
    back = state(library, starman)
    assert (back["rating"], back["imported_plays"]) == (None, 0)


def test_songs_not_found_are_looked_for_in_a_catalog(library: Library) -> None:
    sync(library, [track("1", "Heroes", accounts=["apple_music--abc"], provider_ids=[("apple_music", "a1")])])
    library.set_profile_setting(None, "library_mode", "mixtape")
    batch, _info = readers.read_csv(
        "title,artist,duration,rating\nBad Habits,Ed Sheeran,230,4\nShivers,Ed Sheeran,207,\n"
    )
    importer.apply(library, importer.preview(library, batch, "lib.csv", Actor())["job_id"], Actor())
    # A song only heard once has nothing to keep: a long history would otherwise mean thousands of searches
    played = {"ts": "2026-01-01T10:00:00Z", "ms_played": 200000, "master_metadata_track_name": "Heard Once"}
    history = json.dumps([{**played, "master_metadata_album_artist_name": "Nobody"}])
    heard = importer.preview(library, readers.read_spotify_history([history]), "hist.json", Actor())
    assert heard["stats"]["missing"] == 1
    importer.apply(library, heard["job_id"], Actor())
    work = importer.search_work(library, 10)
    assert [(task["query"], task["provider"]) for task in work] == [
        ("Ed Sheeran Bad Habits", "apple_music"),
        ("Ed Sheeran Shivers", "apple_music"),
    ]

    def catalog(item_id: str, title: str, duration: int) -> BackendTrack:
        return BackendTrack(
            item_id="",
            uri=f"apple_music://track/{item_id}",
            title=title,
            artists=["Ed Sheeran"],
            duration=duration,
            provider_ids=[("apple_music", item_id)],
        )

    habits = catalog("c1", "Bad Habits", 231)
    settled = importer.search_found(library, work[0], habits, True)
    assert (settled["found"], settled["queued"]) == (1, 1)
    song = library.song_for_uri("apple_music://track/c1")
    after = state(library, song)
    assert after["in_library"] and after["rating"] == 80
    # A close one is a question whether it is that song
    assert importer.search_found(library, work[1], catalog("c2", "Shivers", 214), False)["asked"] == 1
    kinds = {item["kind"] for item in library.open_items()}
    assert importer.OPEN_MATCH in kinds
    # Every search is remembered for a week
    assert [task["query"] for task in importer.search_work(library, 10)] == []


def test_a_heart_is_still_a_heart_after_an_import_was_taken_back(library: Library) -> None:
    hearted = sync(library, [track("1", "Heroes", favorite=True)])[0].song_id
    batch, _info = readers.read_csv("title,artist,rating\nHeroes,David Bowie,5\n")
    first = importer.preview(library, batch, "lib.csv", Actor(), {"conflicts": "ask"})
    importer.apply(library, first["job_id"], Actor())
    importer.undo(library, first["job_id"], Actor())
    assert state(library, hearted)["rating"] == library.threshold_for(None)
    again = importer.preview(library, batch, "lib.csv", Actor(), {"conflicts": "ask"})
    assert (again["stats"]["ratings"], again["stats"]["conflicts"]) == (1, 0)


def test_two_entries_for_one_song_count_together(library: Library, songs: list[int]) -> None:
    heroes = songs[0]
    text = (
        "title,artist,duration,rating,plays,addedDate\n"
        "Heroes,David Bowie,371,3,10,2015-01-01\n"
        "Heroes,David Bowie,370,5,4,2012-01-01\n"  # the single, added earlier and liked more
    )
    batch, _info = readers.read_csv(text)
    result = importer.preview(library, batch, "lib.csv", Actor())
    assert (result["stats"]["sure"], result["stats"]["ratings"], result["stats"]["counts"]) == (2, 1, 1)
    importer.apply(library, result["job_id"], Actor())
    after = state(library, heroes)
    assert (after["rating"], after["imported_plays"]) == (100, 14)
    assert after["added_at"] == int(datetime(2012, 1, 1, tzinfo=UTC).timestamp())


def test_album_title_and_length_find_own_files_named_otherwise(library: Library) -> None:
    sync(
        library,
        [
            track("1", "Louise", "Eisblume", album="Unter dem Eis", duration=212),
            track("2", "Willkommen", "Rosenstolz", duration=261),
            track("3", "Harder Than You Know", "Escape the Fate", album="This War Is Ours", duration=260),
        ],
    )
    text = (
        "title,artist,album,duration\n"
        "Louise,Eisblumen,Unter dem Eis,212\n"  # the upload carries another artist
        "Rosenstolz - Willkommen,Various,Sommersturm,261\n"  # the artist is in the title
        "Harder Than You Know,,This War Is Ours,260\n"  # no artist at all
        "Louise,Eisblumen,Unter dem Eis,230\n"  # another length is another recording
    )
    batch, _info = readers.read_csv(text)
    stats = importer.preview(library, batch, "lib.csv", Actor())["stats"]
    assert (stats["sure"], stats["missing"]) == (3, 1)
