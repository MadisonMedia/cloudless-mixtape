"""More like this: which of the listener's songs come, and in what order."""

from __future__ import annotations

from collections import Counter
from itertools import pairwise
import random

from custom_components.cloudless_mixtape.core.models import Candidate
from custom_components.cloudless_mixtape.core.normalize import artist_key
from custom_components.cloudless_mixtape.core.radio import by_artists, library_picks, spread


def song(song_id: int, artists: list[str], rating: int | None = None) -> Candidate:
    return Candidate(song_id, f"library://track/{song_id}", artist_key(artists), rating, False, None, None, [], 0, None)


def test_spread_lets_artists_take_turns() -> None:
    items = [("A", 1), ("A", 2), ("A", 3), ("B", 1), ("B", 2), ("C", 1)]
    ordered = spread(items, lambda item: item[0], random.Random(3))
    assert sorted(ordered) == sorted(items)
    assert all(a[0] != b[0] for a, b in pairwise(ordered))
    # the order within one artist stays
    assert [item for item in ordered if item[0] == "A"] == [("A", 1), ("A", 2), ("A", 3)]
    # when one artist is all there is, they still all come
    assert spread([("A", 1), ("A", 2)], lambda item: item[0]) == [("A", 1), ("A", 2)]
    assert spread([], lambda item: item) == []


def test_songs_of_artists_also_with_others() -> None:
    songs = [
        song(1, ["Imagine Dragons"]),
        song(2, ["Imagine Dragons", "Kendrick Lamar"]),
        song(3, ["The Dragons"]),
        song(4, ["Mahmood"]),
        song(5, ["Imagine"]),
    ]
    assert [candidate.song_id for candidate in by_artists(songs, ["Imagine Dragons", "Mahmood"])] == [1, 2, 4]
    assert by_artists(songs, []) == []


def test_library_picks_draw_each_song_once_and_lean_to_good_ratings() -> None:
    songs = [song(1, ["A"], 100), song(2, ["A"], 20), song(3, ["B"]), song(4, ["B"], 60)]
    picks = library_picks(songs, 3, exclude={4}, rng=random.Random(1))
    assert len(picks) == 3
    assert {candidate.song_id for candidate in picks} == {1, 2, 3}
    assert library_picks(songs, 10, exclude={1, 2, 3, 4}) == []

    first = Counter(library_picks(songs[:2], 1, rng=random.Random(seed))[0].song_id for seed in range(4000))
    # five stars against one: the square root of five, about 2.2 times as often first
    assert 1.8 < first[1] / first[2] < 2.8
