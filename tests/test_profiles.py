"""Profiles: every person has their own library, ratings, plays and presets, and every change is logged."""

from __future__ import annotations

import json
import sqlite3

import pytest

from custom_components.cloudless_mixtape.core import database
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import ORIGIN_SYNC, Actor, BackendTrack


def track(item_id: str, title: str = "Heroes", artist: str = "David Bowie", **kwargs) -> BackendTrack:
    return BackendTrack(item_id=item_id, uri=f"library://track/{item_id}", title=title, artists=[artist], **kwargs)


def sync(library: Library, tracks: list[BackendTrack]):
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return results


def test_an_old_database_becomes_the_main_profile(tmp_path) -> None:
    path = tmp_path / "old.db"
    old = sqlite3.connect(path)
    for version in (1, 2, 3):
        old.executescript(database._MIGRATIONS[version])
    old.executescript(
        """
        INSERT INTO settings (key, value) VALUES ('rating_mode', '"stars"'), ('favorite_threshold', '100'),
            ('half_stars', 'true'), ('presets_seeded', 'true'), ('sync_run', '7');
        INSERT INTO songs (id, title, artists, title_key, artist_key, in_library, rating, rating_at, favorite,
            favorite_at, added_at, added_source, created_at, updated_at)
            VALUES (1, 'Heroes', '["David Bowie"]', 'heroes', 'david bowie', 1, 100, 50, 1, 50, 1000, 'backend', 0, 0),
                   (2, 'Low', '["David Bowie"]', 'low', 'david bowie', 0, NULL, NULL, 0, NULL, NULL, NULL, 0, 0),
                   (3, 'Fame', '["David Bowie"]', 'fame', 'david bowie', 0, 40, 10, 0, NULL, 900, 'apple', 0, 0);
        INSERT INTO rating_history (song_id, at, rating, favorite, origin)
            VALUES (1, 40, 80, 1, 'user'), (1, 50, 100, 1, 'user'), (3, 10, 40, 0, 'backend');
        INSERT INTO plays (song_id, played_at, player, seconds, completed) VALUES (1, 2000, 'kitchen', 200, 1);
        INSERT INTO presets (name, settings, position) VALUES ('Evening', '{}', 1);
        INSERT INTO sessions (queue_id, settings, started_at) VALUES ('kitchen', '{}', 0);
        """
    )
    old.execute("PRAGMA user_version = 3")
    old.commit()
    old.close()

    db = database.Database(path)
    db.open()
    try:
        library = Library(db)
        assert library.main_profile == 1
        assert [profile["id"] for profile in library.profiles()] == [1]
        heroes = library.get_song(1)
        assert (heroes["rating"], heroes["favorite"], heroes["in_library"], heroes["added_at"]) == (
            100,
            True,
            True,
            1000,
        )
        fame = library.get_song(3)
        assert (fame["rating"], fame["in_library"], fame["added_source"]) == (40, False, "apple")
        assert library.get_song(2)["rating"] is None
        assert (library.rating_mode_for(), library.threshold_for(), library.half_stars_for()) == ("stars", 100, True)
        assert library.get_setting("rating_mode") is None and library.get_setting("sync_run") == 7
        assert [preset["name"] for preset in library.presets()] == ["Evening"]
        assert library.sessions()[0]["profile_id"] == 1
        assert library.recent_plays(5) == [(1, "david bowie")]
        # The old history is the start of the change log
        history = [(c["subject"], c["old"], c["new"], c["origin"]) for c in reversed(library.changes(kind="rating"))]
        assert history == [
            ("song:3", None, {"rating": 40, "favorite": False}, "legacy"),
            ("song:1", None, {"rating": 80, "favorite": True}, "legacy"),
            ("song:1", {"rating": 80, "favorite": True}, {"rating": 100, "favorite": True}, "legacy"),
        ]
        columns = {row[1] for row in db.conn.execute("PRAGMA table_info(songs)")}
        assert "rating" not in columns and "added_at" not in columns and "in_library" in columns
        tables = {row[0] for row in db.conn.execute("SELECT name FROM sqlite_master WHERE type = 'table'")}
        assert "rating_history" not in tables
    finally:
        db.close()


def test_profiles_rate_apart_and_only_the_main_one_reaches_the_backend(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    lena = library.create_profile("Lena")

    assert library.set_rating(song_id, 100, Actor(lena)) == []  # her heart stays in Mixtape
    assert library.get_song(song_id, lena)["favorite"] is True
    assert library.get_song(song_id)["favorite"] is False

    pushes = library.set_favorite(song_id, True)
    assert [push.favorite for push in pushes] == [True]
    assert library.lookup(["library://track/1"], lena)["library://track/1"]["rating"] == 100
    assert library.lookup(["library://track/1"])["library://track/1"]["rating"] == 80

    # The backend takes the heart away: only the main profile follows
    sync(library, [track("1", favorite=False)])
    assert library.get_song(song_id)["favorite"] is False
    assert library.get_song(song_id, lena)["favorite"] is True
    states = library.song_states([song_id], [library.main_profile, lena])
    assert states[(lena, song_id)]["rating"] == 100 and states[(library.main_profile, song_id)]["rating"] == 60


def test_own_libraries_and_what_rotation_draws_from(library: Library) -> None:
    heroes, low = (result.song_id for result in sync(library, [track("1"), track("2", "Low")]))
    lena = library.create_profile("Lena")
    assert library.candidates(lena) == []
    assert {candidate.song_id for candidate in library.candidates()} == {heroes, low}

    # A song only Lena has plays from the provider's catalog
    outside = library.song_for_track(
        BackendTrack(item_id="", uri="apple_music://track/z9", title="Starman", provider_ids=[("apple_music", "z9")]),
        create=True,
    )
    assert library.set_in_library(outside, True, Actor(lena)) is True
    assert library.set_in_library(outside, True, Actor(lena)) is False
    library.set_in_library(heroes, True, Actor(lena))
    uris = {candidate.song_id: candidate.uri for candidate in library.candidates(lena)}
    assert uris == {outside: "apple_music://track/z9", heroes: "library://track/1"}
    with pytest.raises(ValueError):
        library.set_in_library(low, False)  # the main library is the backend's

    library.set_in_library(heroes, False, Actor(lena))
    assert library.get_song(heroes, lena)["in_library"] is False
    assert library.get_song(heroes)["in_library"] is True

    # Plays count where they belong
    library.add_play(outside, 100, "kitchen", 200, True, profile=lena)
    library.add_play(low, 200, "kitchen", 200, True)
    assert library.recent_plays(5, lena) == [(outside, "")]
    assert library.recent_plays(5) == [(low, "bowie david")]
    assert library.statistics(profile=lena)["plays"] == 1

    copied = library.create_profile("Kai")
    assert library.copy_library(library.main_profile, copied, actor=Actor(copied)) == 2
    assert library.get_song(low, copied)["rating"] is None and library.get_song(low, copied)["in_library"] is True


def test_the_main_library_follows_the_backend(library: Library) -> None:
    heroes = sync(library, [track("1"), track("2", "Low")])[0].song_id
    sync(library, [track("2", "Low")])
    song = library.get_song(heroes)
    assert song["in_library"] is False and song["in_backend"] is False and song["removed_at"] is not None
    sync(library, [track("1"), track("2", "Low")])
    song = library.get_song(heroes)
    assert song["in_library"] is True and song["removed_at"] is None


def test_presets_and_settings_belong_to_a_profile_and_are_logged(library: Library) -> None:
    lena = library.create_profile("Lena")
    mine = library.save_preset("Evening", {"steepness": 1})
    hers = library.save_preset("Party", {}, actor=Actor(lena, "user-lena"))
    assert [preset["name"] for preset in library.presets()] == ["Evening"]
    assert [preset["name"] for preset in library.presets(lena)] == ["Party"]
    assert library.get_preset("Party") is None and library.get_preset("party", lena)["id"] == hers

    library.save_preset("Morning", {"steepness": 1}, mine)
    library.delete_preset(hers, Actor(lena))  # someone else's preset stays
    library.delete_preset(mine, Actor(lena))
    assert [preset["name"] for preset in library.presets()] == ["Morning"]
    library.delete_preset(mine)
    assert library.presets() == []

    changes = library.changes(kind="preset")
    assert [(change["profile_id"], change["old"] is None, change["new"] is None) for change in changes] == [
        (library.main_profile, False, True),
        (lena, False, True),
        (library.main_profile, False, False),
        (lena, True, False),
        (library.main_profile, True, False),
    ]
    assert changes[3]["user_id"] == "user-lena"


def test_a_new_threshold_is_one_change_with_its_songs_as_parts(library: Library) -> None:
    ids = [result.song_id for result in sync(library, [track(str(n), f"Song {n}") for n in range(1, 4)])]
    for song_id in ids:
        library.set_rating(song_id, 80)
    library.set_rating_mode("stars", 100, Actor(None, "matt"))
    (change,) = library.changes(kind="setting")
    assert change["new"] == {"rating_mode": "stars", "favorite_threshold": 100}
    assert change["parts"] == 3 and change["user_id"] == "matt"
    assert {part["subject"] for part in library.change_parts(change["id"])} == {f"song:{n}" for n in ids}
    assert library.get_song(ids[0])["favorite"] is False

    # Nothing to change: nothing to log
    library.set_rating_mode("stars", 100)
    assert len(library.changes(kind="setting")) == 1


def test_changes_from_outside_are_logged_and_old_ones_go(library: Library) -> None:
    song_id = sync(library, [track("1")])[0].song_id
    library.clock["now"] += 10
    sync(library, [track("1", favorite=True)])
    (change,) = library.changes(kind="rating")
    assert change["origin"] == ORIGIN_SYNC and change["user_id"] is None
    assert change["new"] == {"rating": 80, "favorite": True}

    library.clock["now"] += 400 * 86400
    library.set_rating(song_id, 20)
    assert library.prune_changes(library.clock["now"] - 365 * 86400) == 1
    assert len(library.changes()) == 1


def test_people_and_profiles(library: Library) -> None:
    lena, created = library.ensure_user_profile("user-lena", "  Lena   Lorenz ")
    assert created and library.ensure_user_profile("user-lena", "Lena") == (lena, False)
    assert library.profiles()[-1]["name"] == "Lena Lorenz"

    library.assign_user("user-terminal", library.main_profile)
    assert library.profile_of_user("user-terminal") == library.main_profile
    library.assign_user("user-terminal", lena)
    assert library.profiles()[-1]["users"] == ["user-lena", "user-terminal"]
    with pytest.raises(KeyError):
        library.assign_user("user-terminal", 999)

    song_id = sync(library, [track("1")])[0].song_id
    library.set_rating(song_id, 40, Actor(lena))
    with pytest.raises(ValueError):
        library.delete_profile(library.main_profile)
    library.delete_profile(lena)
    assert library.profile_of_user("user-lena") is None
    assert library.song_states([song_id], [lena])[(lena, song_id)]["rating"] is None
    deleted = library.changes(kind="profile")[0]
    assert deleted["new"] is None and deleted["old"]["rated"] == 1


def test_link_brings_every_profile_along(library: Library) -> None:
    outside = library.song_for_track(BackendTrack(item_id="", uri="", title="Heroes", artists=["David Bowie"]), True)
    lena = library.create_profile("Lena")
    library.set_rating(outside, 40, Actor(lena))
    library.set_in_library(outside, True, Actor(lena))
    library.add_play(outside, 100, "kitchen", 200, True, profile=lena)
    target = sync(library, [track("5", "Helden")])[0].song_id

    library.link(outside, target)
    song = library.get_song(target, lena)
    assert (song["rating"], song["in_library"]) == (40, True)
    assert library.recent_plays(1, lena) == [(target, "bowie david")]
    assert all(change["subject"] == f"song:{target}" for change in library.changes(kind="rating"))
    assert json.dumps(library.changes(kind="link")[0]["old"]["song_id"]) == str(outside)
