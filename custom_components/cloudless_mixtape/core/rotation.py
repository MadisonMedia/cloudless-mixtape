"""Rotation: weigh the songs of a selection and draw from them at random.

The weight of a song is its rating factor times its age factor:

    w = s^p * 2^(-k * S)
    S = (g^L - 1) / ln g,  g = 1.25^c,  L = |log2(max(t, 1 week) / max(G, 1 week))|

Everything here is plain arithmetic on a list of candidates.
"""

from __future__ import annotations

from dataclasses import replace
from datetime import UTC, datetime
import math
import random
from typing import Any

from .models import RATING_MODE_STARS, RATING_STEP, Candidate
from .normalize import groups_at

WEEK = 7 * 86400
DAY = 86400
YEAR = 365.25 * DAY
MIN_STARS = 0.5
NEW_FOR = 90 * DAY  # with hearts, a song counts as new at most this long after it was added
NEW_SKIPS = 2  # ... and until it was skipped this often

GROUP_NONE = "none"
GROUP_EDITS = "edits"
GROUP_ALL = "all"

TAGS_ANY = "any"
TAGS_ALL = "all"

DATE_ADDED = "added"
DATE_RELEASED = "released"

DEFAULT_SETTINGS: dict[str, Any] = {
    # weighting
    "rating_strength": 1.0,  # p: 0 = all alike, 1 = linear, 3 = very steep
    "date": DATE_ADDED,  # which date the age counts from
    "peak_days": 0,  # G: the age with the highest weight, 0 = today
    "steepness": 1.0,  # k: factor per doubling of the distance to the peak, negative prefers older songs
    "curvature": -1.0,  # c: positive = the drop gets stronger with age, negative = it levels out
    "unrated_stars": 3.0,  # what an unrated song counts as
    "weight_favorite": 3.0,  # with hearts instead of stars
    "weight_other": 1.0,
    "weight_new": 2.0,
    # filters
    "added_since": None,  # YYYY-MM-DD
    "added_last_months": None,  # rolling
    "released_from": None,  # YYYY-MM-DD
    "released_to": None,
    "min_rating": None,  # 0..100
    "include_unrated": True,
    "genres": [],
    "only_unrated": False,  # a rating round: only songs that have no rating yet
    "playlist": None,  # only songs of this playlist: {"item_id", "provider", "name"}
    "tags": [],  # only songs with these tags of the profile ...
    "tags_match": "any",  # ... with one of them, or with all
    "tags_without": [],  # no songs with any of these tags
    # options, off by default
    "skip_learning": False,  # songs that are skipped often come up less
    "repeat_hours": 0,
    "repeat_tracks": 0,
    "artist_gap": 0,
}

_RANGES: dict[str, tuple[float, float]] = {
    "rating_strength": (0, 3),
    "peak_days": (0, 20 * 366),
    "steepness": (-2, 3),
    "curvature": (-3, 3),
    "unrated_stars": (MIN_STARS, 5),
    "weight_favorite": (0, 10),
    "weight_other": (0, 10),
    "weight_new": (0, 10),
    "min_rating": (0, 100),
    "added_last_months": (1, 600),
    "repeat_hours": (0, 24 * 60),
    "repeat_tracks": (0, 5000),
    "artist_gap": (0, 50),
}
_INTEGERS = {"peak_days", "min_rating", "added_last_months", "repeat_hours", "repeat_tracks", "artist_gap"}
_OPTIONAL = {"min_rating", "added_last_months"}
_DATES = {"added_since", "released_from", "released_to"}
_BOOLS = {"include_unrated", "only_unrated", "skip_learning"}


def normalize_settings(raw: dict[str, Any] | None, base: dict[str, Any] | None = None) -> dict[str, Any]:
    """Complete settings with valid values. Unknown keys and bad values fall away."""
    settings = dict(DEFAULT_SETTINGS)
    for source in (base or {}, raw or {}):
        for key, value in source.items():
            if key not in DEFAULT_SETTINGS:
                continue
            if key in _RANGES:
                if value is None or value == "":
                    if key in _OPTIONAL:
                        settings[key] = None
                    continue
                try:
                    number = float(value)
                except (TypeError, ValueError):
                    continue
                if math.isnan(number):
                    continue
                low, high = _RANGES[key]
                number = max(low, min(high, number))
                settings[key] = round(number) if key in _INTEGERS else number
            elif key in _DATES:
                settings[key] = value if _parse_date(value) is not None else None
            elif key in _BOOLS:
                settings[key] = bool(value)
            elif key == "date":
                settings[key] = value if value in (DATE_ADDED, DATE_RELEASED) else DATE_ADDED
            elif key == "playlist":
                valid = isinstance(value, dict) and value.get("item_id") and value.get("provider")
                settings[key] = (
                    {
                        "item_id": str(value["item_id"]),
                        "provider": str(value["provider"]),
                        "name": str(value.get("name") or ""),
                    }
                    if valid
                    else None
                )
            elif key in ("tags", "tags_without"):
                settings[key] = _tag_ids(value)
            elif key == "tags_match":
                settings[key] = value if value in (TAGS_ANY, TAGS_ALL) else TAGS_ANY
            elif key == "genres":
                settings[key] = [str(genre) for genre in value] if isinstance(value, (list, tuple)) else []
    # A tag cannot be wanted and unwanted at once
    settings["tags_without"] = [tag for tag in settings["tags_without"] if tag not in settings["tags"]]
    return settings


def _tag_ids(value: Any) -> list[int]:
    if not isinstance(value, (list, tuple)):
        return []
    found: list[int] = []
    for tag in value:
        try:
            number = int(tag)
        except (TypeError, ValueError):
            continue
        if not isinstance(tag, bool) and number not in found:
            found.append(number)
    return found


def _parse_date(value: Any) -> float | None:
    """Unix seconds of "YYYY", "YYYY-MM" or "YYYY-MM-DD"."""
    if not isinstance(value, str) or len(value) < 4:
        return None
    parts = value[:10].split("-")
    try:
        year = int(parts[0])
        month = int(parts[1]) if len(parts) > 1 else 1
        day = int(parts[2]) if len(parts) > 2 else 1
        return datetime(year, month, day, tzinfo=UTC).timestamp()
    except (ValueError, IndexError):
        return None


def age_factor(age: float, settings: dict[str, Any]) -> float:
    """2^(-k*S) for a song of this age in seconds."""
    steepness = settings["steepness"]
    if steepness == 0:
        return 1.0
    peak = max(settings["peak_days"] * DAY, WEEK)
    distance = abs(math.log2(max(age, WEEK) / peak))
    curvature = settings["curvature"]
    if abs(curvature) < 1e-9:
        stretched = distance
    else:
        growth = 1.25**curvature
        stretched = (growth**distance - 1) / math.log(growth)
    # keep the result a usable number even at the far ends of both sliders
    return 2.0 ** max(-1000.0, min(1000.0, -steepness * stretched))


def is_new(candidate: Candidate, now: float | None = None) -> bool:
    """With hearts: no heart, never heard to the end, skipped less than twice, added at most 90 days ago."""
    if candidate.favorite or candidate.completed_plays > 0 or candidate.skipped_plays >= NEW_SKIPS:
        return False
    return now is None or candidate.added_at is None or now - candidate.added_at <= NEW_FOR


def rating_factor(candidate: Candidate, settings: dict[str, Any], mode: str, now: float | None = None) -> float:
    """s^p with stars, one of three weights with hearts."""
    if mode != RATING_MODE_STARS:
        if candidate.favorite:
            return settings["weight_favorite"]
        if is_new(candidate, now):
            return settings["weight_new"]
        return settings["weight_other"]
    stars = settings["unrated_stars"] if candidate.rating is None else candidate.rating / RATING_STEP
    return max(MIN_STARS, stars) ** settings["rating_strength"]


def is_unrated(candidate: Candidate, mode: str, now: float | None = None) -> bool:
    """No rating yet. With hearts: new (see is_new)."""
    if mode == RATING_MODE_STARS:
        return candidate.rating is None
    return is_new(candidate, now)


def skip_factor(candidate: Candidate) -> float:
    """Less than one for a song that was skipped more often than it ran through. Never below a quarter."""
    heard = candidate.completed_plays + candidate.skipped_plays
    return max(0.25, (candidate.completed_plays + 2) / (heard + 2))


def _passes(candidate: Candidate, settings: dict[str, Any], now: float, mode: str) -> bool:
    if settings["only_unrated"]:
        if not is_unrated(candidate, mode, now):
            return False
    elif candidate.rating is None:
        if not settings["include_unrated"]:
            return False
    elif settings["min_rating"] is not None and candidate.rating < settings["min_rating"]:
        return False
    since = _parse_date(settings["added_since"])
    if settings["added_last_months"]:
        rolling = now - settings["added_last_months"] * YEAR / 12
        since = rolling if since is None else max(since, rolling)
    if since is not None and (candidate.added_at is None or candidate.added_at < since):
        return False
    released_from, released_to = _parse_date(settings["released_from"]), _parse_date(settings["released_to"])
    if released_from is not None or released_to is not None:
        released = _parse_date(candidate.released)
        if released is None:
            return False
        if released_from is not None and released < released_from:
            return False
        if released_to is not None and released > released_to + DAY:
            return False
    if settings["tags"]:
        wanted_tags = set(settings["tags"])
        if settings["tags_match"] == TAGS_ALL:
            if not wanted_tags <= candidate.tags:
                return False
        elif not wanted_tags & candidate.tags:
            return False
    if settings["tags_without"] and candidate.tags & set(settings["tags_without"]):
        return False
    if settings["genres"]:
        wanted = {genre.casefold() for genre in settings["genres"]}
        if not wanted & {genre.casefold() for genre in candidate.genres}:
            return False
    return True


def _age(candidate: Candidate, settings: dict[str, Any], now: float) -> float | None:
    reference = _parse_date(candidate.released) if settings["date"] == DATE_RELEASED else candidate.added_at
    return None if reference is None else max(0.0, now - reference)


def ids(candidate: Candidate) -> set[int]:
    """The songs a candidate stands for: its versions, or itself."""
    return {member.song_id for member in candidate.members} or {candidate.song_id}


def group_titles(candidates: list[Candidate], level: str = GROUP_ALL) -> list[Candidate]:
    """Bundle the versions of each title into one candidate, so a song with five remixes is not five songs.

    The bundle has the best rating of its versions (a version without one inherits the title's),
    a heart if any version has one, the earliest dates, all genres and tags, and the plays of all.
    Which versions join their title depends on the grouping level of the profile.
    """
    groups: dict[Any, list[Candidate]] = {}
    for candidate in candidates:
        if candidate.rating is None and candidate.title_rating is not None:
            candidate = replace(candidate, rating=candidate.title_rating)
        joins = candidate.title_id is not None and groups_at(candidate.version_kind, level)
        groups.setdefault(candidate.title_id if joins else ("song", candidate.song_id), []).append(candidate)
    bundled = []
    for members in groups.values():
        if len(members) == 1:
            bundled.append(members[0])
            continue
        ratings = [member.rating for member in members if member.rating is not None]
        added = [member.added_at for member in members if member.added_at is not None]
        released = sorted(member.released for member in members if member.released)
        played = [member.last_played for member in members if member.last_played]
        bundled.append(
            replace(
                members[0],
                rating=max(ratings) if ratings else None,
                favorite=any(member.favorite for member in members),
                added_at=min(added) if added else None,
                released=released[0] if released else None,
                genres=sorted({genre for member in members for genre in member.genres}),
                completed_plays=sum(member.completed_plays for member in members),
                skipped_plays=sum(member.skipped_plays for member in members),
                last_played=max(played) if played else None,
                tags=frozenset().union(*(member.tags for member in members)),
                available=any(member.available for member in members),
                members=tuple(members),
            )
        )
    return bundled


def choose_version(candidate: Candidate, settings: dict[str, Any], rng: random.Random | None = None) -> Candidate:
    """The version of a drawn title that plays: by chance, in proportion to its stars (5 stars: five times 1 star)."""
    if not candidate.members:
        return candidate
    rng = rng or random.Random()
    # A version that cannot play gives way to one that can
    members = [member for member in candidate.members if member.available] or list(candidate.members)
    weights = [
        max(MIN_STARS, (member.rating / RATING_STEP) if member.rating is not None else settings["unrated_stars"])
        for member in members
    ]
    return rng.choices(members, weights=weights, k=1)[0]


def weigh(
    candidates: list[Candidate],
    settings: dict[str, Any],
    mode: str,
    now: float,
    allowed: set[int] | None = None,
    level: str = GROUP_ALL,
) -> list[tuple[Candidate, float, float]]:
    """Filter the candidates and give each its weight. Returns (candidate, weight, age in seconds).

    `allowed` limits the selection to these songs, for a playlist as the source. Versions pass the
    filters one by one; those that pass are bundled per title, so every title is weighed once.
    """
    selection = group_titles(
        [
            candidate
            for candidate in candidates
            if not candidate.blocked
            and (allowed is None or candidate.song_id in allowed)
            and _passes(candidate, settings, now, mode)
        ],
        level,
    )
    ages = [_age(candidate, settings, now) for candidate in selection]
    known = [age for age in ages if age is not None]
    # a song without a date counts with the mean age of the selection
    mean_age = sum(known) / len(known) if known else YEAR
    weighted = []
    for candidate, age in zip(selection, ages, strict=True):
        age = mean_age if age is None else age
        weight = rating_factor(candidate, settings, mode, now) * age_factor(age, settings)
        if settings["skip_learning"]:
            weight *= skip_factor(candidate)
        if weight > 0 and math.isfinite(weight):
            weighted.append((candidate, weight, age))
    return weighted


def draw(
    weighted: list[tuple[Candidate, float, float]],
    count: int,
    settings: dict[str, Any],
    *,
    now: float,
    rng: random.Random | None = None,
    exclude: set[int] | None = None,
    recent: list[tuple[int, str]] | None = None,
) -> list[Candidate]:
    """Draw `count` different songs, each with a chance in proportion to its weight.

    `exclude` holds songs that are in the queue already. `recent` lists the last plays,
    newest first, for the repeat guard and the distance between songs of one artist.
    """
    rng = rng or random.Random()
    exclude = exclude or set()
    recent = recent or []
    if count <= 0:
        return []

    guarded: set[int] = set()
    if settings["repeat_tracks"]:
        recently = {song_id for song_id, _ in recent[: settings["repeat_tracks"]]}
        guarded.update(candidate.song_id for candidate, _, _ in weighted if ids(candidate) & recently)
    if settings["repeat_hours"]:
        limit = now - settings["repeat_hours"] * 3600
        guarded.update(
            candidate.song_id
            for candidate, _, _ in weighted
            if candidate.last_played and candidate.last_played >= limit
        )

    # Weighted drawing without replacement: sort by u^(1/w), here as ln(u)/w so tiny weights stay exact
    keyed = sorted(
        (
            (math.log(1.0 - rng.random()) / weight, candidate)
            for candidate, weight, _ in weighted
            if not ids(candidate) & exclude
        ),
        key=lambda pair: pair[0],
        reverse=True,
    )
    gap = settings["artist_gap"]
    last_artists = [artist for _, artist in recent[:gap]][::-1] if gap else []
    picked: list[Candidate] = []
    held_back: list[Candidate] = []
    for _, candidate in keyed:
        if len(picked) >= count:
            break
        if candidate.song_id in guarded or (gap and candidate.artist_key in last_artists[-gap:]):
            held_back.append(candidate)
            continue
        picked.append(candidate)
        last_artists.append(candidate.artist_key)
    # A small selection beats an empty queue: the guards give way
    for candidate in held_back:
        if len(picked) >= count:
            break
        picked.append(candidate)
    # A title drawn as a whole plays one of its versions
    return [choose_version(candidate, settings, rng) for candidate in picked]


# Age groups of the preview: key, from, to (in days). Together they cover every age.
_BUCKETS: tuple[tuple[str, float, float], ...] = (
    ("month", 0, 30),
    ("months", 30, 365.25),
    ("years", 365.25, 5 * 365.25),
    ("decade", 5 * 365.25, math.inf),
)


def preview(weighted: list[tuple[Candidate, float, float]], plays_per_day: float) -> dict[str, Any]:
    """How often a typical song of each age comes up, from the real selection.

    Returns the size of the selection and, per age group, the days between two plays of one song.
    """
    total = sum(weight for _, weight, _ in weighted)
    groups = []
    if total > 0 and plays_per_day > 0:
        for key, low, high in _BUCKETS:
            weights = [weight for _, weight, age in weighted if low * DAY <= age < high * DAY]
            if not weights:
                continue
            chance = (sum(weights) / len(weights)) / total
            groups.append({"group": key, "songs": len(weights), "interval_days": 1 / (chance * plays_per_day)})
    return {"songs": len(weighted), "plays_per_day": plays_per_day, "groups": groups}


def explain(
    weighted: list[tuple[Candidate, float, float]],
    song_id: int,
    settings: dict[str, Any],
    mode: str,
    plays_per_day: float,
) -> dict[str, Any] | None:
    """Why a song comes up as often as it does: its factors and its share of the selection."""
    total = sum(weight for _, weight, _ in weighted)
    for candidate, weight, age in weighted:
        if song_id not in ids(candidate):
            continue
        share = weight / total if total > 0 else 0.0
        heavier = sum(1 for _, other, _ in weighted if other > weight)
        return {
            "song_id": song_id,
            "songs": len(weighted),
            "rank": heavier + 1,
            "share": share,
            "interval_days": 1 / (share * plays_per_day) if share > 0 and plays_per_day > 0 else None,
            # how this song stands against the average song of the selection
            "relative": weight / (total / len(weighted)) if total > 0 else 1.0,
            "rating_factor": rating_factor(candidate, settings, mode),
            "versions": len(candidate.members) or 1,
            "age_factor": age_factor(age, settings),
            "skip_factor": skip_factor(candidate) if settings["skip_learning"] else None,
            "age_days": age / DAY,
            "rating": candidate.rating,
            "favorite": candidate.favorite,
            "completed_plays": candidate.completed_plays,
            "skipped_plays": candidate.skipped_plays,
            "date": settings["date"],
        }
    return None
