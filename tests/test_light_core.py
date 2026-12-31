"""The light show without lights: what it hears, what it draws, and who gets which light."""

from __future__ import annotations

from dataclasses import replace
import itertools
import math

import pytest

from custom_components.cloudless_mixtape.core.light_effects import FLASHES, Renderer, SlowPlan, measures
from custom_components.cloudless_mixtape.core.light_music import BANDS, RATE, Moment, Music, SongMemory, StageKeeper
from custom_components.cloudless_mixtape.core.lights import (
    COLORS_PALETTE,
    COLORS_WHITE,
    MAX_STREAMED,
    MODES,
    STAGE_COLORS,
    WHITE_COLORS,
    Choice,
    Lamp,
    Mode,
    Zone,
    cover_palette,
    palette_for,
    plan,
    read_mode,
)

START = 1000.0


def raw(db: float) -> int:
    return round((db + 60) / 60 * 65535)


class Song:
    """A made-up song: a beat every `gap` seconds, quiet first, then loud."""

    def __init__(self, seconds: float = 60, gap: float = 0.5, loud_from: float = 30) -> None:
        self.seconds, self.gap, self.loud_from = seconds, gap, loud_from

    def frame(self, t: float) -> tuple[int, list[int]]:
        loud = t >= self.loud_from
        hit = max(0.0, 1 - (t % self.gap) / 0.12)
        level = -16.0 if loud else -27.0
        bass = level - 8 + 14 * hit
        bins = [bass] * 3 + [level - 14 + 8 * hit] * 8 + [level - (18 if loud else 32)] * 5
        return raw(level + 3 * hit), [raw(value) for value in bins]


def play(song: Song, renderer: Renderer | None = None, memory: SongMemory | None = None, until: float | None = None):
    """Announce a song three seconds ahead, as Music Assistant does. Gives back moments and pictures."""
    music = Music()
    music.song(START, memory, song.seconds)
    moments, pictures = [], []
    announced = beat = 0
    last = START - 1 / RATE
    for step in range(int((until or song.seconds) * RATE)):
        t = step / RATE
        while announced / RATE <= min(t + 3, song.seconds):
            at = announced / RATE
            loud, spectrum = song.frame(at)
            music.loudness(announced, START + at, loud)
            music.spectrum(announced, START + at, spectrum)
            announced += 1
        while beat * song.gap <= t + 3:
            music.beat(START + beat * song.gap)
            music.beat(START + beat * song.gap)  # announced twice
            music.peak(START + beat * song.gap, 180)
            beat += 1
        moment = music.moment(last, START + t)
        moments.append(moment)
        if renderer is not None:
            pictures.append(renderer.frame(START + t, moment))
        last = START + t
    return music, moments, pictures


def flashes(values: list[float]) -> int:
    """The most flashes within a second."""
    edge, risen, found = values[0], False, []
    for index, value in enumerate(values):
        if risen:
            edge = max(edge, value)
            if edge - value >= 0.1:
                edge, risen = value, False
        else:
            edge = min(edge, value)
            if value - edge >= 0.1:
                edge, risen = value, True
                found.append(index)
    return max((sum(first <= other < first + RATE for other in found) for first in found), default=0)


def test_hears_beats_and_strength() -> None:
    _music, moments, _ = play(Song())
    beats = [moment.beat for moment in moments if moment.beat]
    assert len(beats) == 120
    assert [number for number, _ in beats] == list(range(120))
    assert min(strength for _, strength in beats[4:]) > 0.5
    quiet = moments[20 * RATE].drive
    loud = moments[45 * RATE].drive
    assert loud > quiet + 0.25
    # the jump is known before it comes
    assert moments[int(29.3 * RATE)].soon > moments[int(29.3 * RATE)].drive


def test_remembers_only_whole_songs() -> None:
    song = Song()
    music, _, _ = play(song)
    memory = music.song(START + song.seconds)
    assert memory is not None
    assert len(memory.curve) == pytest.approx(120, abs=6)
    assert SongMemory.from_dict(memory.as_dict()).level == pytest.approx(memory.level, abs=0.001)
    assert SongMemory.from_dict({"level": "x"}) is None
    # half a song is none, and one with a jump in it neither
    assert play(song, until=20)[0].song(START + 23) is None
    music, _, _ = play(song)
    music.clear(START + 60, jumped=True)
    assert music.song(START + 60) is None


def test_nothing_known_is_nothing_shown() -> None:
    music, _, _ = play(Song(), until=20)
    music.clear(START + 20)
    assert music.ahead(START + 20) < 0
    assert music.moment(START + 20, START + 20.03).gate == 0


def test_stages_do_not_flicker() -> None:
    keeper = StageKeeper()
    assert keeper.step(0, 0.5) == 2
    assert keeper.step(1, 0.41) == 0  # still within the stage
    assert keeper.step(2, 0.66) == 0  # too soon for one step
    assert keeper.step(2.6, 0.66) == 1
    assert keeper.step(2.7, 0.1) == -3  # a big drop shows at once


@pytest.mark.parametrize("mode", list(MODES))
@pytest.mark.parametrize("gap", [0.5, 0.47, 0.4, 0.21])
@pytest.mark.parametrize("cover", [(), ((240.0, 1.0), (55.0, 1.0), (0.0, 1.0))])
def test_never_flashes_too_fast(mode: str, gap: float, cover: tuple) -> None:
    """WCAG 2.3.1: at most three flashes a second, for every light and for the room, however fast the song is."""
    lamps = [f"light.l{index}" for index in range(5)]
    renderer = Renderer()
    renderer.strength = 100
    renderer.cover = cover
    renderer.set_zones([Zone("room", MODES[mode], streamed=lamps)])
    _, _, pictures = play(Song(40, gap, 5), renderer)
    # Colors count as well: from blue to white is a flash even when the strongest part stays the same
    for way in range(3):
        for lamp in lamps:
            assert flashes([measures(picture[lamp])[way] for picture in pictures]) <= FLASHES
        assert flashes([sum(measures(color)[way] for color in p.values()) / 5 for p in pictures]) <= FLASHES


def test_modes_differ_and_show_the_beat() -> None:
    def movement(mode: str) -> float:
        renderer = Renderer()
        renderer.set_zones([Zone("room", MODES[mode], streamed=["a", "b", "c"])])
        _, _, pictures = play(Song(40, loud_from=5), renderer)
        values = [max(picture["a"]) for picture in pictures]
        assert max(values) <= 1 and min(values) >= 0
        return sum(abs(b - a) for a, b in itertools.pairwise(values))

    calm, gentle, balanced, party = (movement(mode) for mode in ("calm", "gentle", "balanced", "party"))
    assert calm < gentle < balanced < party
    assert calm < balanced / 5


def test_brightness_and_white() -> None:
    renderer = Renderer()
    renderer.brightness = 50
    mode = Mode("white", colors=COLORS_WHITE)
    renderer.set_zones([Zone("room", mode, streamed=["a"])])
    _, _, pictures = play(Song(20, loud_from=0), renderer)
    assert max(max(picture["a"]) for picture in pictures) <= 0.5
    red, green, blue = pictures[-1]["a"]
    assert red >= green >= blue > 0


def test_slow_lights_take_turns() -> None:
    renderer, slow = Renderer(), SlowPlan()
    zones = [Zone("room", MODES["party"], slow=["a", "b", "c"])]
    _, moments, _ = play(Song(20, loud_from=0))
    moment = moments[-1]
    systems = dict.fromkeys("abc", "hue")
    renderer.frame(START, moment)
    first = slow.due(START, renderer, moment, zones, systems)
    assert {lamp for lamp, _ in first} == {"a", "b", "c"}
    sent = [entry for step in range(1, 120) for entry in slow.due(START + step / 4, renderer, moment, zones, systems)]
    assert 5 < len(sent) <= 30  # at most one a second
    assert {lamp for lamp, _ in sent} == {"a", "b", "c"}
    assert all(0 < look.brightness <= 1 for _, look in sent)


def test_plan_prefers_the_exact_choice_and_the_lively_mode() -> None:
    lamps = {f"l{index}": Lamp(f"l{index}", bridge="b", service=f"s{index}") for index in range(12)}
    lamps["dim"] = Lamp("dim")
    choices = [
        Choice("all", MODES["calm"], (*lamps,)),
        Choice("small", MODES["party"], ("l0", "l1", "l2")),
        Choice("l0", MODES["gentle"], ("l0",)),
    ]
    zones = {zone.key: zone for zone in plan(choices, lamps, {"l11"}, {"b"})}
    assert zones["l0"].lamps == ["l0"]
    assert zones["small"].streamed == ["l1", "l2"]
    assert "l11" not in zones["all"].lamps and "dim" in zones["all"].slow
    assert sum(len(zone.streamed) for zone in zones.values()) == MAX_STREAMED
    # without a bridge everything goes slowly
    assert not any(zone.streamed for zone in plan(choices, lamps, set(), set()))


def test_colors() -> None:
    assert cover_palette([(120, 120, 120), (10, 10, 10), (240, 240, 235)]) == ()
    single = cover_palette([(200, 30, 30)])
    assert len(single) == 3 and all(saturation >= 0.7 for _, saturation in single)
    cover = cover_palette([(200, 30, 30), (30, 60, 200), (205, 32, 30)])
    assert len(cover) == 3
    assert palette_for(MODES["party"], 4, cover) == cover
    assert palette_for(MODES["party"], 4, ()) == STAGE_COLORS[4]
    assert palette_for(MODES["calm"], 4, ()) == STAGE_COLORS[2]
    assert palette_for(Mode("w", colors=COLORS_WHITE), 4, cover) == WHITE_COLORS
    own = palette_for(Mode("p", colors=COLORS_PALETTE, palette=("#00ff00",)), 0, cover)
    assert own == ((pytest.approx(120), pytest.approx(1)),)


def test_reads_modes_safely() -> None:
    mode = read_mode(
        {"id": "x", "name": " Kino ", "pulse": 900, "bright_min": 80, "bright_max": 40, "palette": ["red"]}
    )
    assert (mode.name, mode.pulse, mode.bright_min, mode.bright_max, mode.palette) == ("Kino", 100, 40, 40, ())
    assert read_mode({"name": "x"}) is None
    assert read_mode(MODES["party"].as_dict()) == MODES["party"]
    assert all(math.isfinite(value) for value in (mode.beats, mode.soft))


def test_a_mode_may_leave_climaxes_as_they_are() -> None:
    def brightest(peaks: bool) -> float:
        renderer = Renderer()
        renderer.set_zones([Zone("a", replace(MODES["gentle"], peaks=peaks), ["one"], [])])
        picture = {}
        for step in range(120):
            now = 10 + step / 30
            picture = renderer.frame(now, Moment(drive=0.8, peak=0.3, gate=1.0, level=dict.fromkeys(BANDS, 0.6)))
        return max(picture["one"])

    assert brightest(peaks=True) > brightest(peaks=False) > 0
