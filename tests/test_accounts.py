"""Every account at a music service belongs to a profile, and its library is that profile's."""

from __future__ import annotations

import pytest

from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack
from custom_components.cloudless_mixtape.ma.backend import parse_track

from .conftest import ma_track

APPLE = "apple_music--matt"
SPOTIFY = "spotify--anna"


def track(item_id: str, title: str, accounts: list[str], **kwargs) -> BackendTrack:
    return BackendTrack(
        item_id=item_id,
        uri=f"library://track/{item_id}",
        title=title,
        artists=["Artist"],
        accounts=accounts,
        **kwargs,
    )


def sync(library: Library, tracks: list[BackendTrack]):
    run = library.begin_sync()
    results = library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    return results


def in_library(library: Library, profile: int) -> set[str]:
    rows = library.db.conn.execute(
        """SELECT s.title FROM profile_songs ps JOIN songs s ON s.id = ps.song_id
           WHERE ps.profile_id = ? AND ps.in_library = 1""",
        (profile,),
    ).fetchall()
    return {row["title"] for row in rows}


def test_parse_track_reads_the_accounts_that_hold_it() -> None:
    data = ma_track(1, "Heroes", ["David Bowie"], provider_id="a1")
    data["provider_mappings"] = [
        {"item_id": "a1", "provider_domain": "apple_music", "provider_instance": APPLE, "in_library": True},
        {"item_id": "s1", "provider_domain": "spotify", "provider_instance": SPOTIFY, "in_library": False},
    ]
    parsed = parse_track(data)
    assert parsed is not None
    assert parsed.accounts == [APPLE]


def test_accounts_are_noted_and_belong_to_the_main_profile(library: Library) -> None:
    sync(library, [track("1", "One", [APPLE]), track("2", "Two", [])])
    accounts = library.accounts()
    assert [(a["id"], a["provider"], a["profile_id"], a["songs"]) for a in accounts] == [
        (APPLE, "apple_music", library.main_profile, 1)
    ]
    assert in_library(library, library.main_profile) == {"One", "Two"}


def test_an_account_of_another_profile_fills_that_library(library: Library) -> None:
    anna = library.create_profile("Anna")
    sync(library, [track("1", "Only Apple", [APPLE]), track("2", "Only Spotify", [SPOTIFY]), track("3", "Both", [])])
    assert in_library(library, anna) == set()

    assert library.assign_account(SPOTIFY, anna) is True
    assert in_library(library, anna) == {"Only Spotify"}
    assert in_library(library, library.main_profile) == {"Only Apple", "Both"}
    assert library.accounts_of(anna) == [SPOTIFY]
    assert library.accounts_of(None) == [APPLE]

    # Giving it back moves the songs back
    assert library.assign_account(SPOTIFY, None) is True
    assert in_library(library, anna) == set()
    assert "Only Spotify" in in_library(library, library.main_profile)


def test_a_song_in_two_accounts_is_in_both_libraries(library: Library) -> None:
    anna = library.create_profile("Anna")
    sync(library, [track("1", "Shared", [APPLE, SPOTIFY])])
    library.assign_account(SPOTIFY, anna)
    assert in_library(library, anna) == {"Shared"}
    assert in_library(library, library.main_profile) == {"Shared"}

    # Anna removes it from her account: it leaves her library, not Matt's
    sync(library, [track("1", "Shared", [APPLE])])
    assert in_library(library, anna) == set()
    assert in_library(library, library.main_profile) == {"Shared"}


def test_songs_added_in_mixtape_stay_with_the_profile(library: Library) -> None:
    anna = library.create_profile("Anna")
    sync(library, [track("1", "From Spotify", [SPOTIFY]), track("2", "Matt's", [APPLE])])
    library.assign_account(SPOTIFY, anna)
    # Anna puts one of Matt's songs into her library in Mixtape; it is not tied to an account
    matts = library.db.conn.execute("SELECT id FROM songs WHERE title = ?", ("Matt's",)).fetchone()["id"]
    library.set_in_library(matts, True, Actor(profile_id=anna))
    sync(library, [track("2", "Matt's", [APPLE])])
    assert in_library(library, anna) == {"Matt's"}


def test_hearts_of_another_profiles_account_stay_with_it(library: Library) -> None:
    anna = library.create_profile("Anna")
    sync(library, [track("1", "Hers", [SPOTIFY])])
    library.assign_account(SPOTIFY, anna)
    results = sync(library, [track("1", "Hers", [SPOTIFY], favorite=True)])
    song = results[0].song_id
    hers = library.db.conn.execute(
        "SELECT favorite FROM profile_songs WHERE profile_id = ? AND song_id = ?", (anna, song)
    ).fetchone()
    assert hers["favorite"] == 1
    mine = library.db.conn.execute(
        "SELECT favorite FROM profile_songs WHERE profile_id = ? AND song_id = ?", (library.main_profile, song)
    ).fetchone()
    assert mine is None or mine["favorite"] == 0
    assert results[0].pushes == []

    # Matt's heart on her song does not go to her account
    pushes = library.set_rating(song, 100)
    assert pushes == []


def test_assigning_an_unknown_account_fails(library: Library) -> None:
    with pytest.raises(KeyError):
        library.assign_account("nope", None)
