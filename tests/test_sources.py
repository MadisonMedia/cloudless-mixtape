"""Where songs play from: usable accounts, the order of services, sharing, and what is not available."""

from __future__ import annotations

import random

from custom_components.cloudless_mixtape.core import modes, rotation
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack

APPLE = "apple_music--matt"
SPOTIFY = "spotify--matt"


def track(item_id: str, title: str, accounts: list[str], **kwargs) -> BackendTrack:
    return BackendTrack(
        item_id=item_id,
        uri=f"library://track/{item_id}",
        title=title,
        artists=["Artist"],
        accounts=accounts,
        duration=200 + int(item_id),
        **kwargs,
    )


def sync(library: Library, tracks: list[BackendTrack]) -> None:
    run = library.begin_sync()
    library.upsert_tracks(tracks, run)
    library.finish_sync(run)
    library.process_account_changes()


def song(library: Library, title: str) -> int:
    return int(library.db.conn.execute("SELECT id FROM songs WHERE title = ?", (title,)).fetchone()["id"])


TRACKS = [
    track("1", "One", [APPLE], provider_ids=[("apple_music", "a1"), ("spotify", "s1")]),
    track("2", "Two", [APPLE], provider_ids=[("apple_music", "a2")]),
]


def test_a_library_music_assistant_leads_plays_as_before(library: Library) -> None:
    sync(library, TRACKS)
    candidates = {c.song_id: c for c in library.candidates()}
    assert {c.uri for c in candidates.values()} == {"library://track/1", "library://track/2"}
    assert all(c.available for c in candidates.values())
    assert library.unavailable()["nowhere"] == 0


def test_the_order_of_services_picks_the_source(library: Library) -> None:
    sync(library, [*TRACKS, track("9", "Nine", [SPOTIFY])])
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    sources = library.play_sources(None, [song(library, "One"), song(library, "Two")])
    assert sources[song(library, "One")] == "library://track/1"  # the biggest own account first
    library.set_source_order(None, ["spotify", "apple_music"])
    sources = library.play_sources(None, [song(library, "One"), song(library, "Two")])
    assert sources[song(library, "One")] == f"{SPOTIFY}://track/s1"
    assert sources[song(library, "Two")] == "library://track/2"  # Spotify does not have it
    settings = library.source_settings()
    assert settings["order"][:2] == ["spotify", "apple_music"] and settings["custom_order"]
    unavailable = library.unavailable(provider="spotify")
    assert unavailable["missing"] == {"spotify": 1, "apple_music": 1}
    assert [item["title"] for item in unavailable["items"]] == ["Two"]


def test_sharing_decides_once_mixtape_leads(library: Library) -> None:
    sync(library, TRACKS)
    anna = library.create_profile("Anna")
    library.set_many_in_library([song(library, "One")], True, Actor(anna))
    # While Music Assistant leads the main library, it is the household's
    assert library.play_sources(anna, [song(library, "One")]) == {song(library, "One"): "library://track/1"}

    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    (candidate,) = library.candidates(anna)
    assert not candidate.available and candidate.uri == ""
    assert library.unavailable(anna)["nowhere"] == 1

    assert library.set_account_sharing(APPLE, False, [anna])
    (candidate,) = library.candidates(anna)
    assert candidate.available and candidate.uri == "library://track/1"
    assert library.source_settings()["own"][0]["profiles"] == [anna]


def test_rotation_plays_an_available_version(library: Library) -> None:
    sync(library, TRACKS)
    library.switch_mode(None, modes.MODE_MIXTAPE, modes.TAKE)
    candidates = library.candidates()
    gone, kept = candidates[0], candidates[1]
    title = rotation.group_titles(
        [
            gone.__class__(**{**{f: getattr(gone, f) for f in gone.__slots__}, "title_id": 7, "available": False}),
            kept.__class__(**{**{f: getattr(kept, f) for f in kept.__slots__}, "title_id": 7}),
        ]
    )[0]
    assert title.available
    settings = rotation.normalize_settings({})
    picks = {rotation.choose_version(title, settings, random.Random(seed)).song_id for seed in range(20)}
    assert picks == {kept.song_id}
