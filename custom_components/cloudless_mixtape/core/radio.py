"""More like this: songs around one song, mixed so that artists take turns.

The provider knows which tracks and artists are alike. Mixtape only chooses from that
and, with the library as source, from the songs of those artists that the listener has.
"""

from __future__ import annotations

from collections.abc import Callable, Hashable, Sequence
import random

from .models import RATING_STEP, Candidate
from .normalize import artist_tokens

RADIO_LIMIT = 25  # tracks one "More like this" brings
SIMILAR_ARTISTS = 8  # artists like the one of the song whose best-known tracks come along
TOP_PER_ARTIST = 3  # tracks of each of them
SEED_ARTIST_TRACKS = 2  # more tracks of the artist of the song itself


def spread[T](items: Sequence[T], key: Callable[[T], Hashable], rng: random.Random | None = None) -> list[T]:
    """The items in an order where the same key does not come twice in a row, as far as that goes.

    Keeps the order within one key. Among the keys with the most left one is taken at random,
    so that a long list of one artist is spread out evenly.
    """
    rng = rng or random.Random()
    groups: dict[Hashable, list[T]] = {}
    for item in items:
        groups.setdefault(key(item), []).append(item)
    result: list[T] = []
    last: Hashable = object()
    while groups:
        choices = [name for name in groups if name != last] or list(groups)
        most = max(len(groups[name]) for name in choices)
        name = rng.choice([choice for choice in choices if len(groups[choice]) == most])
        result.append(groups[name].pop(0))
        if not groups[name]:
            del groups[name]
        last = name
    return result


def by_artists(candidates: Sequence[Candidate], artists: Sequence[str]) -> list[Candidate]:
    """The songs of these artists. A song counts when all words of one name appear among its artists."""
    wanted = [tokens for name in artists if (tokens := artist_tokens(name))]
    return [
        candidate
        for candidate in candidates
        if candidate.uri and any(tokens <= set(candidate.artist_key.split()) for tokens in wanted)
    ]


def library_picks(
    candidates: Sequence[Candidate],
    count: int,
    *,
    unrated_stars: float = 3.0,
    exclude: set[int] | None = None,
    rng: random.Random | None = None,
) -> list[Candidate]:
    """Draw songs without putting them back, a little more often the better they are rated."""
    rng = rng or random.Random()
    exclude = exclude or set()
    keyed: list[tuple[float, Candidate]] = []
    for candidate in candidates:
        if candidate.song_id in exclude:
            continue
        stars = unrated_stars if candidate.rating is None else candidate.rating / RATING_STEP
        # The square root keeps the preference gentle: five stars come about 1.3 times as often as three
        weight = max(0.5, stars) ** 0.5
        keyed.append((rng.random() ** (1 / weight), candidate))
    keyed.sort(key=lambda pair: pair[0], reverse=True)
    picks: list[Candidate] = []
    taken: set[int] = set()
    for _, candidate in keyed:
        if candidate.song_id in taken:
            continue
        taken.add(candidate.song_id)
        picks.append(candidate)
        if len(picks) >= count:
            break
    return picks
