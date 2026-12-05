"""Progress reports become one play per listen."""

from __future__ import annotations

from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.core.models import BackendTrack
from custom_components.cloudless_mixtape.core.plays import STALE_AFTER, PlayTracker


def plays(library: Library) -> list[tuple[int, int, int, str]]:
    rows = library.db.conn.execute("SELECT song_id, seconds, completed, player FROM plays ORDER BY id").fetchall()
    return [tuple(row) for row in rows]


def setup(library: Library) -> tuple[PlayTracker, int, int]:
    run = library.begin_sync()
    first, second = library.upsert_tracks(
        [
            BackendTrack("1", "library://track/1", "Heroes", ["David Bowie"], duration=200),
            BackendTrack("2", "library://track/2", "Low", ["David Bowie"], duration=180),
        ],
        run,
    )
    return PlayTracker(library, clock=lambda: library.clock["now"]), first.song_id, second.song_id


def test_full_listen_is_one_completed_play(library: Library) -> None:
    tracker, heroes, _ = setup(library)
    for seconds in (30, 60, 195):
        library.clock["now"] += 30
        tracker.report("kitchen", "library://track/1", seconds, False, True)
    tracker.report("kitchen", "library://track/1", 199, True, False)
    assert plays(library) == [(heroes, 199, 1, "kitchen")]


def test_skip_is_written_when_the_next_song_starts(library: Library) -> None:
    tracker, heroes, low = setup(library)
    tracker.report("kitchen", "library://track/1", 30, False, True)
    tracker.report("kitchen", "library://track/1", 42, False, False)
    assert plays(library) == []
    tracker.report("kitchen", "library://track/2", 30, False, True)
    assert plays(library) == [(heroes, 42, 0, "kitchen")]
    tracker.flush()
    assert plays(library)[1] == (low, 30, 0, "kitchen")


def test_pause_and_resume_stay_one_listen(library: Library) -> None:
    tracker, heroes, _ = setup(library)
    tracker.report("kitchen", "library://track/1", 50, False, False)
    library.clock["now"] += 600
    tracker.report("kitchen", "library://track/1", 80, False, True)
    tracker.report("kitchen", "library://track/1", 198, True, False)
    assert plays(library) == [(heroes, 198, 1, "kitchen")]


def test_repeat_of_one_song_counts_twice(library: Library) -> None:
    tracker, heroes, _ = setup(library)
    tracker.report("kitchen", "library://track/1", 195, True, True)
    tracker.report("kitchen", "library://track/1", 20, False, True)
    tracker.flush()
    assert plays(library) == [(heroes, 195, 1, "kitchen"), (heroes, 20, 0, "kitchen")]


def test_players_are_kept_apart_and_stale_listens_end(library: Library) -> None:
    tracker, heroes, _ = setup(library)
    tracker.report("kitchen", "library://track/1", 40, False, True)
    library.clock["now"] += STALE_AFTER + 1
    tracker.report("bath", "library://track/2", 10, False, True)
    assert plays(library) == [(heroes, 40, 0, "kitchen")]


def test_unknown_songs_are_ignored(library: Library) -> None:
    tracker, _, _ = setup(library)
    tracker.report("kitchen", "spotify://track/zzz", 100, True, False)
    assert plays(library) == []
