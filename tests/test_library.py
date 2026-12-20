"""Songs are recognised again, and favorites follow the side that changed."""

from __future__ import annotations

import sqlite3

import pytest

from custom_components.cloudless_mixtape.core.library import SETTING_FAVORITE_THRESHOLD, SETTING_RATING_MODE, Library
from custom_components.cloudless_mixtape.core.models import (
    RATING_MODE_HEART,
    RATING_MODE_STARS,
    SOURCE_BACKEND,
    SOURCE_SEEN,
    Actor,
    BackendTrack,
)
from custom_components.cloudless_mixtape.core.normalize import album_key, artist_key, title_key


def track(item_id: str, title: str = "Heroes", artist: str = "David Bowie", **kwargs) -> BackendTrack:
    return BackendTrack(item_id=item_id, uri=f"library://track/{item_id}", title=title, artists=[artist], **kwargs)


def sync(library: Library, tracks: list[BackendTrack]):
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return results


def shell(
    library: Library, title: str, artist: str, *, album: str = "", duration: int = 200, rating: int | None = 80
) -> int:
    """A song that is known but not in the library, as an import leaves it."""
    with library.db.transaction() as conn:
        cursor = conn.execute(
            """INSERT INTO songs (title, artists, album, duration, title_key, artist_key, album_key,
               created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 0)""",
            (title, f'["{artist}"]', album, duration, title_key(title), artist_key(artist), album_key(album)),
        )
        song_id = cursor.lastrowid
    if rating is not None:
        known(library, song_id, rating=rating)
    return song_id


def known(library: Library, song_id: int, **values) -> None:
    """Write what the main profile knows about a song straight into the database, as an older version left it."""
    with library.db.transaction() as conn:
        conn.execute(
            "INSERT OR IGNORE INTO profile_songs (profile_id, song_id) VALUES (?, ?)", (library.main_profile, song_id)
        )
        for column, value in values.items():
            conn.execute(
                f"UPDATE profile_songs SET {column} = ? WHERE profile_id = ? AND song_id = ?",
                (value, library.main_profile, song_id),
            )


def test_new_track_creates_a_song(library: Library) -> None:
    result = sync(
        library, [track("1", duration=371, added_at=1_700_000_000, released="1977-10-14", isrcs=["GBAYK7700011"])]
    )[0]
    song = library.get_song(result.song_id)
    assert result.created
    assert song["title"] == "Heroes"
    assert song["artists"] == ["David Bowie"]
    assert song["in_library"] is True
    assert (song["added_at"], song["added_source"]) == (1_700_000_000, SOURCE_BACKEND)
    assert (song["released"], song["released_source"]) == ("1977-10-14", SOURCE_BACKEND)
    assert library.song_for_uri("library://track/1") == result.song_id


def test_added_date_falls_back_to_first_seen_and_never_lies_in_the_future(library: Library) -> None:
    now = library.clock["now"]
    first, second = sync(library, [track("1"), track("2", "Low", added_at=now + 999)])
    assert library.get_song(first.song_id)["added_at"] == now
    assert library.get_song(first.song_id)["added_source"] == SOURCE_SEEN
    assert library.get_song(second.song_id)["added_at"] == now


def test_same_track_again_keeps_the_song_and_its_date(library: Library) -> None:
    first = sync(library, [track("1", added_at=1_700_000_000)])[0]
    library.clock["now"] += 5000
    again = sync(library, [track("1", added_at=1_750_000_000)])[0]
    assert again.song_id == first.song_id and not again.created
    assert library.get_song(first.song_id)["added_at"] == 1_700_000_000


def test_song_leaves_the_library_but_keeps_its_rating(library: Library) -> None:
    result = sync(library, [track("1")])[0]
    library.set_rating(result.song_id, 100)
    sync(library, [])
    song = library.get_song(result.song_id)
    assert song["in_library"] is False
    assert song["rating"] == 100
    assert [entry["id"] for entry in library.unlinked()] == [result.song_id]
    assert library.stats().unlinked == 1


def test_rebuilt_backend_finds_songs_by_isrc_even_under_reused_ids(library: Library) -> None:
    heroes, low = sync(library, [track("1", "Heroes", isrcs=["AAA"]), track("2", "Low", isrcs=["BBB"])])
    library.set_rating(heroes.song_id, 100)
    library.set_rating(low.song_id, 40)
    # After the rebuild the ids are handed out again, the other way round
    results = sync(library, [track("1", "Low", isrcs=["BBB"]), track("2", "Heroes", isrcs=["AAA"])])
    assert [result.song_id for result in results] == [low.song_id, heroes.song_id]
    assert not any(result.created for result in results)
    assert library.get_song(heroes.song_id)["rating"] == 100
    assert library.song_for_uri("library://track/2") == heroes.song_id
    assert library.stats().songs == 2


def test_provider_change_links_by_name_and_duration(library: Library) -> None:
    old = sync(
        library,
        [
            track(
                "1",
                "Heroes - 2017 Remaster",
                duration=371,
                provider_ids=[("apple_music", "a1")],
                added_at=1_600_000_000,
            )
        ],
    )[0]
    library.set_rating(old.song_id, 80)
    sync(library, [])
    new = sync(
        library,
        [track("9", "Heroes (Remastered)", duration=372, provider_ids=[("tidal", "t1")], added_at=1_790_000_000)],
    )[0]
    assert new.song_id == old.song_id and new.linked and not new.created
    song = library.get_song(old.song_id)
    assert song["rating"] == 80
    assert song["added_at"] == 1_600_000_000
    assert library.song_for_uri("tidal--xyz://track/t1") == old.song_id
    assert library.song_for_uri("apple_music://track/a1") == old.song_id


def test_name_match_needs_duration_and_artist(library: Library) -> None:
    known = shell(library, "Heroes", "David Bowie", duration=371)
    far = sync(library, [track("5", "Heroes", duration=210)])[0]
    other = sync(library, [track("6", "Heroes", "Peter Gabriel", duration=371)])[0]
    assert far.created and other.created
    assert known not in (far.song_id, other.song_id)


def test_ambiguous_name_match_is_decided_by_album_or_left_alone(library: Library) -> None:
    studio = shell(library, "Intro", "The xx", album="xx")
    live = shell(library, "Intro", "The xx", album="Live in Berlin")
    hit = sync(library, [track("1", "Intro", "The xx", album="xx (Deluxe)", duration=200)])[0]
    assert hit.song_id == studio
    studio2 = shell(library, "Angels", "The xx", album="Coexist")
    live2 = shell(library, "Angels", "The xx", album="Live in Berlin")
    miss = sync(library, [track("2", "Angels", "The xx", album="Some Compilation")])[0]
    assert miss.created and miss.song_id not in (studio2, live2, live)
    assert {entry["id"] for entry in library.unlinked()} >= {studio2, live2}


def test_two_library_tracks_are_never_merged_by_name_alone(library: Library) -> None:
    first, second = sync(
        library, [track("1", "Intro", "The xx", album="xx"), track("2", "Intro", "The xx", album="Coexist")]
    )
    assert first.song_id != second.song_id


def test_two_library_tracks_with_one_isrc_are_one_song(library: Library) -> None:
    first, second = sync(
        library, [track("1", album="Heroes", isrcs=["AAA"]), track("2", album="Best Of", isrcs=["aaa"])]
    )
    assert first.song_id == second.song_id


# ----------------------------------------------------------------- favorites


def test_backend_favorite_is_taken_over(library: Library) -> None:
    result = sync(library, [track("1", favorite=True)])[0]
    assert library.get_song(result.song_id)["favorite"] is True
    assert result.pushes == []


def test_our_favorite_is_pushed_and_not_echoed(library: Library) -> None:
    result = sync(library, [track("1")])[0]
    pushes = library.set_favorite(result.song_id, True)
    assert [(push.item_id, push.favorite) for push in pushes] == [("1", True)]
    # The backend confirms: nothing more to do
    assert sync(library, [track("1", favorite=True)])[0].pushes == []
    assert library.get_song(result.song_id)["favorite"] is True


def test_backend_removes_favorite(library: Library) -> None:
    result = sync(library, [track("1", favorite=True)])[0]
    sync(library, [track("1", favorite=False)])
    assert library.get_song(result.song_id)["favorite"] is False


def test_failed_push_is_tried_again(library: Library) -> None:
    result = sync(library, [track("1")])[0]
    push = library.set_favorite(result.song_id, True)[0]
    library.favorite_push_failed(push)
    again = sync(library, [track("1", favorite=False)])[0]
    assert [(push.item_id, push.favorite) for push in again.pushes] == [("1", True)]
    assert library.get_song(result.song_id)["favorite"] is True


def test_rebuilt_backend_gets_its_favorites_back(library: Library) -> None:
    result = sync(library, [track("1", isrcs=["AAA"], favorite=True)])[0]
    rebuilt = sync(library, [track("77", isrcs=["AAA"], favorite=False)])[0]
    assert rebuilt.song_id == result.song_id
    assert [(push.item_id, push.favorite) for push in rebuilt.pushes] == [("77", True)]
    assert library.get_song(result.song_id)["favorite"] is True


def test_favorite_reaches_every_entry_of_a_song(library: Library) -> None:
    sync(library, [track("1", isrcs=["AAA"]), track("2", isrcs=["AAA"])])
    result = sync(library, [track("1", isrcs=["AAA"], favorite=True), track("2", isrcs=["AAA"])])
    pushes = [(push.item_id, push.favorite) for item in result for push in item.pushes]
    assert pushes == [("2", True)]


def test_stars_and_heart_follow_each_other(library: Library) -> None:
    library.set_setting(SETTING_RATING_MODE, RATING_MODE_STARS)
    result = sync(library, [track("1")])[0]
    song_id = result.song_id

    assert [(p.item_id, p.favorite) for p in library.set_rating(song_id, 80)] == [("1", True)]
    assert library.get_song(song_id)["favorite"] is True
    assert [(p.item_id, p.favorite) for p in library.set_rating(song_id, 60)] == [("1", False)]
    assert library.get_song(song_id)["favorite"] is False

    # Heart set in Music Assistant: stars rise to the threshold
    sync(library, [track("1", favorite=True)])
    assert library.get_song(song_id)["rating"] == 80
    # A higher rating stays when the heart is confirmed again
    library.set_rating(song_id, 100)
    sync(library, [track("1", favorite=True)])
    assert library.get_song(song_id)["rating"] == 100
    # Heart removed: one star below the threshold
    sync(library, [track("1", favorite=False)])
    assert library.get_song(song_id)["rating"] == 60
    assert library.get_song(song_id)["favorite"] is False


def test_threshold_of_five_stars(library: Library) -> None:
    library.set_profile_setting(None, SETTING_RATING_MODE, RATING_MODE_STARS)
    library.set_profile_setting(None, SETTING_FAVORITE_THRESHOLD, 100)
    song_id = sync(library, [track("1")])[0].song_id
    assert library.set_rating(song_id, 80) == []
    assert library.get_song(song_id)["favorite"] is False
    library.set_rating(song_id, 100)
    assert library.get_song(song_id)["favorite"] is True


def test_threshold_of_three_stars(library: Library) -> None:
    library.set_rating_mode(RATING_MODE_STARS, 60)
    assert library.threshold_for() == 60
    song_id = sync(library, [track("1")])[0].song_id
    library.set_favorite(song_id, True)
    assert (library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) == (60, True)
    library.set_favorite(song_id, False)
    assert (library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) == (40, False)
    library.set_rating(song_id, 60)
    assert library.get_song(song_id)["favorite"] is True


def test_artists_to_follow_by_hearts_or_by_stars(library: Library) -> None:
    songs = sync(
        library,
        [track("1", "Heroes"), track("2", "Low"), track("3", "Atlas", "Kraftwerk"), track("4", "Model", "Kraftwerk")],
    )
    for result in songs[:2]:
        library.set_favorite(result.song_id, True)
    for result in songs[2:]:
        library.set_rating(result.song_id, 60)
    assert [artist["name"] for artist in library.hearted_artists(None, 2)] == ["David Bowie"]
    assert [artist["name"] for artist in library.hearted_artists(None, 2, 60)] == ["David Bowie", "Kraftwerk"]
    assert library.hearted_artists(None, 2, 100) == []


def test_heart_in_heart_mode_sets_the_threshold(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.set_rating(song_id, 20)
    library.set_favorite(song_id, True)
    song = library.get_song(song_id)
    assert (song["rating"], song["favorite"]) == (80, True)
    library.set_favorite(song_id, False)
    assert (library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) == (60, False)
    # A heart on an unrated song, also one from Music Assistant
    other = sync(library, [track("2", "Low"), track("3", "Lodger")])
    library.set_favorite(other[0].song_id, True)
    assert library.get_song(other[0].song_id)["rating"] == 80
    sync(library, [track("2", "Low"), track("3", "Lodger", favorite=True)])
    assert library.get_song(other[1].song_id)["rating"] == 80
    # Taking the heart from an unrated song leaves it unrated
    unrated = sync(library, [track("4", "Hunky Dory", favorite=True)])[0].song_id
    library.set_rating(unrated, None)
    assert (library.get_song(unrated)["rating"], library.get_song(unrated)["favorite"]) == (None, False)
    library.set_rating(song_id, None)
    assert library.get_song(song_id)["rating"] is None


def test_switching_modes_keeps_every_rating(library: Library) -> None:
    library.set_setting(SETTING_RATING_MODE, RATING_MODE_STARS)
    results = sync(library, [track(str(n), f"Song {n}") for n in range(1, 7)])
    ids = [result.song_id for result in results]
    for song_id, rating in zip(ids, (20, 40, 60, 80, 100, None), strict=True):
        library.set_rating(song_id, rating)

    def state():
        return [(library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) for song_id in ids]

    before = state()
    assert library.rating_mode_changes(RATING_MODE_HEART, 80) == 0
    assert library.set_rating_mode(RATING_MODE_HEART, 80) == []
    assert state() == before
    # A heart in the heart mode lifts the stars; nothing else moves
    library.clock["now"] += 10
    library.set_favorite(ids[0], True)
    assert library.rating_mode_changes(RATING_MODE_STARS, 80) == 0
    library.set_rating_mode(RATING_MODE_STARS, 80)
    assert state() == [(80, True), *before[1:]]


def test_mode_switch_brings_old_mismatches_into_line(library: Library) -> None:
    results = sync(library, [track(str(n), f"Song {n}") for n in range(1, 5)])
    ids = [result.song_id for result in results]
    # What an older version left behind: hearts and stars that disagree
    for rating, rating_at, favorite, favorite_at, song_id in [
        (40, 100, 1, 200, ids[0]),  # heart is newer: stars follow
        (40, 200, 1, 100, ids[1]),  # stars are newer: heart goes
        (100, 100, 0, 200, ids[2]),  # heart taken away later: stars drop below
        (None, None, 1, 100, ids[3]),  # unrated favorite: gets the threshold
    ]:
        known(library, song_id, rating=rating, rating_at=rating_at, favorite=favorite, favorite_at=favorite_at)
    assert library.rating_mode_changes(RATING_MODE_STARS, 80) == 4
    pushes = library.set_rating_mode(RATING_MODE_STARS, 80)
    # Music Assistant last saw no hearts here: the two that stay are told
    assert [(push.item_id, push.favorite) for push in pushes] == [("1", True), ("4", True)]
    state = [(library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) for song_id in ids]
    assert state == [(80, True), (40, False), (60, False), (80, True)]


def test_new_threshold_lets_the_stars_lead(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.clock["now"] += 10
    library.set_favorite(song_id, True)  # four stars with the heart
    assert library.rating_mode_changes(RATING_MODE_STARS, 100) == 1
    pushes = library.set_rating_mode(RATING_MODE_STARS, 100)
    assert [(push.item_id, push.favorite) for push in pushes] == [("1", False)]
    assert (library.get_song(song_id)["rating"], library.get_song(song_id)["favorite"]) == (80, False)


def test_zero_stars_mean_no_rating(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.set_rating(song_id, 0)
    assert library.get_song(song_id)["rating"] is None
    library.set_rating(song_id, 10)
    assert library.get_song(song_id)["rating"] == 10


def test_clearing_stars_clears_the_heart(library: Library) -> None:
    library.set_setting(SETTING_RATING_MODE, RATING_MODE_STARS)
    song_id = sync(library, [track("1")])[0].song_id
    library.set_rating(song_id, 100)
    assert [(p.item_id, p.favorite) for p in library.set_rating(song_id, None)] == [("1", False)]
    song = library.get_song(song_id)
    assert (song["rating"], song["favorite"]) == (None, False)


def test_old_zero_ratings_become_unrated(tmp_path) -> None:
    from custom_components.cloudless_mixtape.core import database

    path = tmp_path / "old.db"
    old = sqlite3.connect(path)
    for version in (1, 2):
        old.executescript(database._MIGRATIONS[version])
    old.execute(
        "INSERT INTO songs (title, title_key, artist_key, rating, created_at, updated_at) VALUES ('a', 'a', 'x', 0, 0, 0)"
    )
    old.execute(
        "INSERT INTO songs (title, title_key, artist_key, rating, created_at, updated_at) VALUES ('b', 'b', 'x', 40, 0, 0)"
    )
    old.execute("PRAGMA user_version = 2")
    old.commit()
    old.close()
    db = database.Database(path)
    db.open()
    try:
        ratings = [
            row[0]
            for row in db.conn.execute(
                "SELECT ps.rating FROM songs s LEFT JOIN profile_songs ps ON ps.song_id = s.id ORDER BY s.title"
            )
        ]
        assert ratings == [None, 40]
        assert db.conn.execute("PRAGMA user_version").fetchone()[0] == database.SCHEMA_VERSION
    finally:
        db.close()


def test_rating_changes_are_kept_as_history(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.set_rating(song_id, 60)
    library.set_rating(song_id, 60)
    library.set_rating(song_id, 150)
    changes = library.changes(kind="rating")
    assert [(change["old"]["rating"], change["new"]["rating"]) for change in reversed(changes)] == [
        (None, 60),
        (60, 100),
    ]
    assert changes[0]["subject"] == f"song:{song_id}" and changes[0]["label"] == "David Bowie – Heroes"


def test_stale_report_does_not_undo_our_favorite(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.set_favorite(song_id, True)
    # A page that was read before the backend took our heart
    library.upsert_track(track("1", favorite=False))
    assert library.get_song(song_id)["favorite"] is True
    # The next full comparison is believed again
    sync(library, [track("1", favorite=False)])
    assert library.get_song(song_id)["favorite"] is False


def test_lookup_finds_many_uris_at_once(library: Library) -> None:
    tracks = [
        track(str(number), title=f"Song {number}", provider_ids=[("apple_music", f"a{number}")])
        for number in range(1, 1201)
    ]
    results = sync(library, tracks)
    library.set_rating(results[0].song_id, 80)
    library.set_favorite(results[1].song_id, True)

    uris = [f"library://track/{number}" for number in range(1, 1201)]
    uris += ["apple_music--abc://track/a7", "apple_music://track/a8", "apple_music://track/nope"]
    uris += ["library://track/1", "library://album/1", "", "library://track/99999"]
    found = library.lookup(uris)

    assert len(found) == 1202
    first = found["library://track/1"]
    assert {key: first[key] for key in ("song_id", "rating", "favorite", "in_library", "tags")} == {
        "song_id": results[0].song_id,
        "rating": 80,
        "favorite": True,  # four stars are a heart
        "in_library": True,
        "tags": [],
    }
    assert (first["version_kind"], first["versions"], first["blocked"]) == ("original", 1, False)
    assert first["title_id"] is not None
    assert found["library://track/2"]["favorite"] is True
    assert found["apple_music--abc://track/a7"]["song_id"] == results[6].song_id
    assert found["apple_music://track/a8"]["song_id"] == results[7].song_id
    assert "apple_music://track/nope" not in found
    assert "library://album/1" not in found


def test_link_moves_rating_heart_dates_and_plays(library: Library) -> None:
    old = shell(library, "Heroes", "David Bowie", rating=100)
    known(library, old, favorite=1, added_at=1000, added_source="apple")
    with library.db.transaction() as conn:
        conn.execute("INSERT INTO identifiers (kind, value, song_id) VALUES ('isrc', 'GBX1', ?)", (old,))
    library.add_play(old, 2000, "kitchen", 200, True)
    (result,) = sync(library, [track("5", title="Helden", added_at=5000)])
    new = result.song_id
    library.backend_favorite = None

    pushes = library.link(old, new)
    song = library.get_song(new)
    assert (song["rating"], song["favorite"], song["added_at"], song["added_source"]) == (100, True, 1000, "apple")
    assert library.get_song(old) is None
    assert library.lookup(["library://track/5"])["library://track/5"]["rating"] == 100
    assert [push.favorite for push in pushes] == [True]  # the library track gets its heart at the backend
    assert library.recent_plays(5)[0][0] == new
    with library.db.lock:
        assert library.db.conn.execute("SELECT song_id FROM identifiers WHERE value = 'GBX1'").fetchone()[0] == new


def test_link_keeps_heart_and_stars_in_step(library: Library) -> None:
    # A heart without stars gets the threshold
    hearted = shell(library, "Heroes", "David Bowie", rating=None)
    known(library, hearted, favorite=1)
    first = sync(library, [track("5", title="Helden")])[0].song_id
    library.link(hearted, first)
    song = library.get_song(first)
    assert (song["rating"], song["favorite"]) == (80, True)

    # Newer low stars win over an older heart
    low = shell(library, "Fame", "David Bowie", rating=40)
    second = sync(library, [track("5", title="Helden"), track("6", title="Ashes to Ashes")])[1].song_id
    known(library, low, rating_at=50)
    known(library, second, favorite=1, rating=80, rating_at=10)
    library.link(low, second)
    song = library.get_song(second)
    assert (song["rating"], song["favorite"]) == (40, False)


def test_link_refuses_what_makes_no_sense(library: Library) -> None:
    (first, second) = sync(library, [track("1"), track("2", title="Low")])
    other = shell(library, "Fame", "David Bowie")
    with pytest.raises(ValueError):
        library.link(first.song_id, second.song_id)  # both in the library
    with pytest.raises(ValueError):
        library.link(other, other)
    with pytest.raises(KeyError):
        library.link(other, 999)


def test_a_search_finds_cyrillic_names_in_german_spelling(library: Library) -> None:
    library.upsert_tracks(
        [
            BackendTrack(
                item_id="7", uri="library://track/7", title="Мой мармеладный (Я не права)", artists=["Катя Лель"]
            )
        ]
    )
    profile = library.main_profile
    library.set_profile_setting(None, "library_mode", "mixtape")
    library.set_many_in_library([library.song_for_uri("library://track/7")], True, Actor(profile))
    for query in ("Katja Lel", "marmeladnyj", "Катя", "Moj marmeladnyj"):
        found = library.own_items("track", profile, query, False, 10, 0)
        assert [item["title"] for item in found] == ["Мой мармеладный (Я не права)"], query
