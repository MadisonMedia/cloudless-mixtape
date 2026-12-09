"""The weights of Rotation and the drawing."""

from __future__ import annotations

from collections import Counter
from dataclasses import replace
from itertools import pairwise
import math
import random

import pytest

from custom_components.cloudless_mixtape.core.models import RATING_MODE_HEART, RATING_MODE_STARS, Candidate
from custom_components.cloudless_mixtape.core.rotation import (
    DAY,
    DEFAULT_SETTINGS,
    WEEK,
    YEAR,
    age_factor,
    draw,
    explain,
    normalize_settings,
    preview,
    weigh,
)

NOW = 1_800_000_000.0


def song(
    song_id: int,
    *,
    rating=None,
    favorite=False,
    age_days=30.0,
    released=None,
    genres=(),
    plays=0,
    last_played=None,
    artist=None,
    skips=0,
):
    return Candidate(
        song_id,
        f"library://track/{song_id}",
        artist or f"artist{song_id}",
        rating,
        favorite,
        None if age_days is None else int(NOW - age_days * DAY),
        released,
        list(genres),
        plays,
        last_played,
        skips,
    )


def settings(**changes):
    return normalize_settings(changes)


def weights(candidates, mode=RATING_MODE_STARS, **changes):
    return {candidate.song_id: weight for candidate, weight, _ in weigh(candidates, settings(**changes), mode, NOW)}


def test_normalize_settings_clamps_and_drops() -> None:
    result = normalize_settings(
        {
            "rating_strength": 9,
            "steepness": "-5",
            "peak_days": 3.6,
            "date": "x",
            "nonsense": 1,
            "min_rating": "",
            "added_since": "2026-13-40",
            "genres": "Pop",
            "curvature": "abc",
        }
    )
    assert result["rating_strength"] == 3
    assert result["steepness"] == -2
    assert result["peak_days"] == 4
    assert result["date"] == "added"
    assert "nonsense" not in result
    assert result["min_rating"] is None
    assert result["added_since"] is None
    assert result["genres"] == []
    assert result["curvature"] == DEFAULT_SETTINGS["curvature"]
    assert normalize_settings({"steepness": 2}, {"steepness": 0, "min_rating": 60})["min_rating"] == 60


def test_rating_strength() -> None:
    songs = [song(1, rating=100), song(2, rating=20), song(3, rating=None), song(4, rating=10)]
    linear = weights(songs, rating_strength=1, steepness=0)
    assert linear[1] / linear[2] == pytest.approx(5)
    assert linear[3] / linear[2] == pytest.approx(3)  # unrated counts as three stars
    assert linear[4] / linear[2] == pytest.approx(0.5)  # half a star is the lowest rating
    assert weights(songs, rating_strength=1, steepness=0, unrated_stars=5)[3] == pytest.approx(linear[1])
    flat = weights(songs, rating_strength=0, steepness=0)
    assert set(flat.values()) == {1.0}
    steep = weights(songs, rating_strength=3, steepness=0)
    assert steep[1] / steep[2] == pytest.approx(125)
    assert set(weights(songs, min_rating=20)) == {1, 2, 3}


def test_age_factor_follows_the_formula() -> None:
    base = settings(steepness=1, curvature=0)
    assert age_factor(WEEK, base) == pytest.approx(1)
    assert age_factor(1, base) == pytest.approx(1)  # younger than a week counts as a week
    assert age_factor(2 * WEEK, base) == pytest.approx(0.5)
    assert age_factor(8 * WEEK, base) == pytest.approx(1 / 8)
    # Negative curvature: the drop levels out at 2^(-k / -ln 0.8)
    leveled = settings(steepness=1, curvature=-1)
    floor = 2 ** (1 / math.log(0.8))
    assert age_factor(40 * YEAR, leveled) > floor
    assert age_factor(40 * YEAR, leveled) == pytest.approx(floor, rel=0.35)
    assert age_factor(4 * WEEK, leveled) > age_factor(4 * WEEK, base)
    # Positive curvature: older songs drop faster
    assert age_factor(YEAR, settings(steepness=1, curvature=1)) < age_factor(YEAR, base)
    # A peak in the past: songs of that age weigh most, both sides fall
    nostalgic = settings(steepness=1, curvature=0, peak_days=3650)
    assert age_factor(3650 * DAY, nostalgic) == pytest.approx(1)
    assert age_factor(3650 * DAY / 2, nostalgic) == pytest.approx(0.5)
    assert age_factor(3650 * DAY * 2, nostalgic) == pytest.approx(0.5)
    # Negative steepness prefers older songs; zero ignores the age
    assert age_factor(YEAR, settings(steepness=-1, curvature=0)) > 1
    assert age_factor(YEAR, settings(steepness=0)) == 1
    # The far ends of the sliders still give numbers
    assert math.isfinite(age_factor(20 * YEAR, settings(steepness=-2, curvature=3)))
    assert age_factor(20 * YEAR, settings(steepness=3, curvature=3)) >= 0


def test_heart_mode_uses_three_weights() -> None:
    songs = [
        song(1, favorite=True, plays=3),
        song(2, plays=2),
        song(3, plays=0),
        song(4, favorite=True, plays=0, rating=20),
    ]
    result = weights(songs, RATING_MODE_HEART, steepness=0, weight_favorite=4, weight_other=1, weight_new=2)
    assert result == {1: 4, 2: 1, 3: 2, 4: 4}
    assert 2 not in weights(songs, RATING_MODE_HEART, steepness=0, weight_other=0)


def test_filters() -> None:
    songs = [
        song(1, rating=80, age_days=20, released="2024-05-01", genres=["Pop"]),
        song(2, rating=40, age_days=400, released="1977", genres=["Rock", "Art Rock"]),
        song(3, rating=None, age_days=100, released=None, genres=[]),
        song(4, rating=100, age_days=None, released="2010-01-01", genres=["pop"]),
    ]
    assert set(weights(songs, min_rating=60)) == {1, 3, 4}
    assert set(weights(songs, min_rating=60, include_unrated=False)) == {1, 4}
    assert set(weights(songs, added_last_months=6)) == {1, 3}
    since = "2026-06-01"  # NOW is in January 2027
    assert set(weights(songs, added_since=since)) == {1, 3}
    assert set(weights(songs, released_from="1970-01-01", released_to="1979-12-31")) == {2}
    assert set(weights(songs, released_from="2000-01-01")) == {1, 4}
    assert set(weights(songs, genres=["POP"])) == {1, 4}
    assert set(weights(songs, genres=["Art Rock", "Jazz"])) == {2}


def test_released_date_and_songs_without_a_date() -> None:
    songs = [
        song(1, age_days=10, released="1975-01-01"),
        song(2, age_days=4000, released="2026-12-20"),
        song(3, age_days=None),
    ]
    by_added = weights(songs, steepness=1)
    assert by_added[1] > by_added[2]
    by_release = weights(songs, steepness=1, date="released")
    assert by_release[2] > by_release[1]
    # No date: the mean age of the selection
    assert by_added[2] < by_added[3] < by_added[1]


def test_draw_is_weighted_and_without_replacement() -> None:
    songs = [song(1, rating=100), song(2, rating=20), song(3, rating=20), song(4, rating=20)]
    weighted = weigh(songs, settings(steepness=0, rating_strength=1), RATING_MODE_STARS, NOW)
    rng = random.Random(7)
    first = Counter(draw(weighted, 1, settings(), now=NOW, rng=rng)[0].song_id for _ in range(4000))
    assert first[1] / 4000 == pytest.approx(5 / 8, abs=0.03)
    picks = draw(weighted, 10, settings(), now=NOW, rng=rng)
    assert sorted(candidate.song_id for candidate in picks) == [1, 2, 3, 4]
    assert [c.song_id for c in draw(weighted, 3, settings(), now=NOW, rng=rng, exclude={1, 2})][:2] in ([3, 4], [4, 3])
    assert draw(weighted, 0, settings(), now=NOW) == []


def test_tiny_weights_do_not_break_the_draw() -> None:
    songs = [song(index, age_days=7000) for index in range(1, 30)] + [song(99, age_days=1)]
    weighted = weigh(songs, settings(steepness=3, curvature=3), RATING_MODE_STARS, NOW)
    picks = draw(weighted, 5, settings(), now=NOW, rng=random.Random(1))
    assert picks[0].song_id == 99
    assert len({candidate.song_id for candidate in picks}) == len(picks)


def test_repeat_guard_and_artist_gap() -> None:
    songs = [
        song(1, last_played=int(NOW - 3600), artist="a"),
        song(2, artist="a"),
        song(3, artist="b"),
        song(4, artist="c"),
        song(5, artist="b"),
    ]
    weighted = weigh(songs, settings(steepness=0), RATING_MODE_STARS, NOW)
    rng = random.Random(3)
    for _ in range(50):
        picks = draw(weighted, 4, settings(repeat_hours=6), now=NOW, rng=rng)
        assert 1 not in [candidate.song_id for candidate in picks]
        picks = draw(weighted, 2, settings(repeat_tracks=2), now=NOW, rng=rng, recent=[(3, "b"), (4, "c"), (2, "a")])
        assert not {3, 4} & {candidate.song_id for candidate in picks}
        picks = draw(weighted, 3, settings(artist_gap=1), now=NOW, rng=rng, recent=[(9, "a")])
        artists = ["a"] + [candidate.artist_key for candidate in picks]
        assert all(left != right for left, right in pairwise(artists))
    # Too few songs: the guard gives way instead of leaving the queue empty
    assert len(draw(weighted, 5, settings(repeat_hours=6), now=NOW, rng=rng)) == 5


def test_preview_tells_how_often_songs_come_up() -> None:
    songs = [song(index, age_days=10) for index in range(1, 11)] + [
        song(100 + index, age_days=3 * 365) for index in range(90)
    ]
    weighted = weigh(songs, settings(steepness=1, curvature=0), RATING_MODE_STARS, NOW)
    result = preview(weighted, plays_per_day=50)
    groups = {group["group"]: group for group in result["groups"]}
    assert result["songs"] == 100
    assert groups["month"]["songs"] == 10 and groups["years"]["songs"] == 90
    assert groups["month"]["interval_days"] < groups["years"]["interval_days"]
    # All chances together are one draw: songs per group / interval add up to the plays per day
    per_day = sum(group["songs"] / group["interval_days"] for group in result["groups"])
    assert per_day == pytest.approx(50)
    assert preview([], 50)["groups"] == []


def test_rating_round_takes_only_unrated_songs() -> None:
    songs = [song(1, rating=80), song(2), song(3, rating=0), song(4, favorite=True), song(5, plays=2)]
    assert set(weights(songs, only_unrated=True)) == {2, 4, 5}
    # it wins over the switch that leaves unrated songs out
    assert set(weights(songs, only_unrated=True, include_unrated=False)) == {2, 4, 5}
    # with hearts, unrated means no heart and never heard to the end
    assert set(weights(songs, RATING_MODE_HEART, only_unrated=True)) == {1, 2, 3}


def test_skip_learning_is_off_unless_asked_for() -> None:
    songs = [song(1, rating=60, skips=6), song(2, rating=60, plays=6), song(3, rating=60, plays=3, skips=3)]
    off = weights(songs)
    assert off[1] == off[2] == off[3]
    assert settings()["skip_learning"] is False

    on = weights(songs, skip_learning=True)
    assert on[2] == off[2]  # a song that always ran through keeps its weight
    assert on[1] == pytest.approx(off[1] * 0.25)  # 2 / 8
    assert on[3] == pytest.approx(off[3] * 5 / 8)
    assert on[1] < on[3] < on[2]
    # however often it was skipped, a song never falls below a quarter
    assert weights([song(9, rating=60, skips=500)], skip_learning=True)[9] == pytest.approx(off[1] * 0.25)


def test_playlist_as_source_limits_the_selection() -> None:
    songs = [song(1), song(2), song(3)]
    found = weigh(songs, settings(), RATING_MODE_STARS, NOW, allowed={2, 3, 99})
    assert {candidate.song_id for candidate, _, _ in found} == {2, 3}
    assert settings(playlist={"item_id": 4, "provider": "library", "name": "Morning"})["playlist"] == {
        "item_id": "4",
        "provider": "library",
        "name": "Morning",
    }
    assert settings(playlist={"name": "nothing to find it by"})["playlist"] is None
    assert settings(playlist="x")["playlist"] is None


def test_explain_tells_why_a_song_comes_up() -> None:
    chosen = settings(rating_strength=1, steepness=0, skip_learning=True)
    songs = [song(1, rating=100), song(2, rating=20, skips=6), song(3, rating=60)]
    weighted = weigh(songs, chosen, RATING_MODE_STARS, NOW)
    best = explain(weighted, 1, chosen, RATING_MODE_STARS, plays_per_day=10)
    assert best["rank"] == 1
    assert best["songs"] == 3
    assert best["rating_factor"] == 5
    assert best["age_factor"] == 1
    assert best["share"] == pytest.approx(5 / (5 + 0.25 + 3))
    assert best["interval_days"] == pytest.approx(1 / (best["share"] * 10))
    assert best["relative"] > 1
    worst = explain(weighted, 2, chosen, RATING_MODE_STARS, plays_per_day=10)
    assert worst["rank"] == 3
    assert worst["skip_factor"] == 0.25
    assert worst["skipped_plays"] == 6
    assert explain(weighted, 77, chosen, RATING_MODE_STARS, plays_per_day=10) is None


# --------------------------------------------------------------------- titles


def version(song_id: int, title_id: int, kind: str = "original", **kwargs) -> Candidate:
    return replace(song(song_id, **kwargs), title_id=title_id, version_kind=kind)


def test_five_remixes_count_as_one_title() -> None:
    candidates = [version(1, 10), *(version(n, 10, "remix") for n in range(2, 7)), song(7)]
    weighted = weigh(candidates, dict(DEFAULT_SETTINGS), RATING_MODE_STARS, NOW)
    assert len(weighted) == 2
    # Separately at the level "edits": remixes are titles of their own there
    assert len(weigh(candidates, dict(DEFAULT_SETTINGS), RATING_MODE_STARS, NOW, level="edits")) == 7


def test_a_title_has_the_best_rating_of_its_versions() -> None:
    weighted = weigh(
        [version(1, 10, rating=40), version(2, 10, "remix", rating=100)], dict(DEFAULT_SETTINGS), RATING_MODE_STARS, NOW
    )
    assert weighted[0][0].rating == 100
    assert {member.song_id for member in weighted[0][0].members} == {1, 2}


def test_versions_without_a_rating_inherit_the_titles() -> None:
    lone = replace(version(1, 10), title_rating=100)
    weighted = weigh([lone, song(2, rating=20)], dict(DEFAULT_SETTINGS), RATING_MODE_STARS, NOW)
    assert next(c for c, _, _ in weighted if c.song_id == 1).rating == 100


def test_the_version_is_chosen_by_its_stars() -> None:
    settings = dict(DEFAULT_SETTINGS)
    weighted = weigh([version(1, 10, rating=100), version(2, 10, "remix", rating=20)], settings, RATING_MODE_STARS, NOW)
    rng = random.Random(4)
    picks = Counter(draw(weighted, 1, settings, now=NOW, rng=rng)[0].song_id for _ in range(3000))
    assert picks[1] / picks[2] == pytest.approx(5, rel=0.15)


def test_a_title_in_the_queue_is_not_drawn_again_through_another_version() -> None:
    settings = dict(DEFAULT_SETTINGS)
    weighted = weigh([version(1, 10), version(2, 10, "remix"), song(3)], settings, RATING_MODE_STARS, NOW)
    picks = draw(weighted, 2, settings, now=NOW, rng=random.Random(1), exclude={2})
    assert [pick.song_id for pick in picks] == [3]


def test_blocked_versions_never_play() -> None:
    settings = dict(DEFAULT_SETTINGS)
    weighted = weigh([version(1, 10), replace(version(2, 10, "remix"), blocked=True)], settings, RATING_MODE_STARS, NOW)
    assert weighted[0][0].members == ()
    assert weighted[0][0].song_id == 1


def test_new_with_hearts_ends_after_two_skips_or_ninety_days() -> None:
    settings = dict(DEFAULT_SETTINGS)
    fresh = song(1, age_days=10)
    skipped = song(2, age_days=10, skips=2)
    old = song(3, age_days=100)
    weights = {c.song_id: w for c, w, _ in weigh([fresh, skipped, old], settings, RATING_MODE_HEART, NOW)}
    settings_flat = {**settings, "steepness": 0}
    flat = {c.song_id: w for c, w, _ in weigh([fresh, skipped, old], settings_flat, RATING_MODE_HEART, NOW)}
    assert flat[1] == settings["weight_new"]
    assert flat[2] == flat[3] == settings["weight_other"]
    assert weights
