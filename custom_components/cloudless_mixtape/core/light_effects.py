"""What the lights do: music in, a color for every light out. No Home Assistant, no network."""

from __future__ import annotations

from collections import deque
import colorsys
from dataclasses import dataclass, field
import itertools
import math

from .light_music import BANDS, STAGE_UP, STAGES, Moment, StageKeeper, clip
from .lights import Color, Zone, palette_for

Picture = dict[str, tuple[float, float, float]]  # light -> red, green, blue, each 0..1

ROLES = ("kick", "snare", "mid", "kick", "high", "mid")  # what the lights of an area listen to, in turn
FLASHES = 3  # strong flashes within a second, for a light and for all together (WCAG 2.3.1). Not a setting.
FLASH_RISE = 0.10  # how much brighter counts as a flash
GAMMA = 2.2
STEP = 1 / 30
JUMP = 0.5  # seconds without a picture after which the effects start afresh

ADJUST_STEP = 0.12  # strength a step calmer or stronger moves a song
STRENGTH_RANGE = 0.6

SLOW_GAP = 1.0  # seconds between two commands to one system
SLOW_FADE = 4.0
ACCENT_GAP = 10.0  # seconds between two accents for all lights


@dataclass
class _Limit:
    """Counts the flashes of a light or a room: brighter by a tenth, after it was darker by a tenth."""

    shown: float = 0.0
    risen: bool = False
    edge: float | None = None  # darkest since the last flash, or brightest within it
    flashes: deque[float] = field(default_factory=deque)

    def allow(self, now: float, value: float) -> float:
        """The value, or as bright as it may get when it would flash once too often."""
        while self.flashes and self.flashes[0] <= now - 1:
            self.flashes.popleft()
        if self.edge is None or self.risen or value - self.edge < FLASH_RISE or len(self.flashes) < FLASHES:
            return value
        return max(self.shown, self.edge + 0.99 * FLASH_RISE)

    def show(self, now: float, value: float) -> None:
        self.shown = value
        if self.edge is None:
            self.edge = value
        elif self.risen:
            self.edge = max(self.edge, value)
            if self.edge - value >= FLASH_RISE:
                self.risen, self.edge = False, value
        else:
            self.edge = min(self.edge, value)
            if value - self.edge >= FLASH_RISE:
                self.risen, self.edge = True, value
                self.flashes.append(now)


Rgb = tuple[float, float, float]


def measures(color: Rgb) -> Rgb:
    """How bright a color is, in three ways: its strongest part, its luminance, and that of a screen.

    A change of color alone can be a flash: white and yellow are far brighter than blue. Which of the
    three comes closest depends on the light, so the limit holds for each of them.
    """
    red, green, blue = color
    return (
        max(color),
        0.2126 * red + 0.7152 * green + 0.0722 * blue,
        0.2126 * red**GAMMA + 0.7152 * green**GAMMA + 0.0722 * blue**GAMMA,
    )


class _Guard:
    """Keeps the finished colors of a light, or the mean of a room, from flashing too often."""

    def __init__(self) -> None:
        self._limits = (_Limit(), _Limit(), _Limit())

    def share(self, now: float, values: Rgb) -> float:
        """How much of the light may stay. Dimming lowers all three, so the lowest share fits every one."""
        share = 1.0
        for limit, value, power in zip(self._limits, values, (1, 1, GAMMA), strict=True):
            allowed = limit.allow(now, value)
            if allowed < value:
                share = min(share, (allowed / value) ** (1 / power))
        return share

    def show(self, now: float, values: Rgb) -> None:
        for limit, value in zip(self._limits, values, strict=True):
            limit.show(now, value)


def _dim(color: Rgb, share: float) -> Rgb:
    return (color[0] * share, color[1] * share, color[2] * share)


@dataclass
class _Lit:
    """One light of an area."""

    glow: float = 0.0  # what is left of its last pulse
    hue: float | None = None
    saturation: float = 0.98
    guard: _Guard = field(default_factory=_Guard)


@dataclass
class _Moving:
    """An area while it moves."""

    zone: Zone
    lights: list[_Lit]
    slow: float = 0.3
    phase: float = 0.0
    turn: float = 0.0
    aim: float = 0.0
    hit: float = 0.0
    white: float = 0.0
    room: _Guard = field(default_factory=_Guard)  # all its lights taken together


def blend(first: float, second: float, share: float) -> float:
    """From one hue towards another, the short way round."""
    return (first + ((second - first + 540) % 360 - 180) * share) % 360


def _between(value: float, points: tuple[tuple[float, float], ...]) -> float:
    """A value read off a line through some points."""
    for (x0, y0), (x1, y1) in itertools.pairwise(points):
        if value <= x1:
            return y0 + (y1 - y0) * (value - x0) / (x1 - x0)
    return points[-1][1]


# How much of the light is there without any beat, how quickly it follows, and how lively its colors
# wander: read off how much an area pulses. Tried out on real lights.
_BED = ((0, 0.95), (45, 0.55), (80, 0.28), (100, 0.12))
_FOLLOW = ((0, 1.8), (45, 0.9), (80, 0.5), (100, 0.35))
_DRIFT = ((0, 0.5), (45, 0.8), (80, 1.0), (100, 1.5))


class Renderer:
    """Draws the picture of all streamed lights for a moment."""

    def __init__(self) -> None:
        self.strength = 50  # 0..100, for the whole show
        self.brightness = 100
        self.adjust = 0  # how much calmer or stronger this song was wished to be
        self.cover: tuple[Color, ...] = ()
        self.keeper = StageKeeper()
        self._areas: dict[str, _Moving] = {}
        self._last: float | None = None
        self._flashes: deque[float] = deque()

    @property
    def stage(self) -> int:
        return self.keeper.stage

    @property
    def last(self) -> float | None:
        return self._last

    def set_zones(self, zones: list[Zone]) -> None:
        """Change the areas while the show runs. One whose lights stay moves on without a jump."""
        areas: dict[str, _Moving] = {}
        for zone in zones:
            if not zone.streamed:
                continue
            known = self._areas.get(zone.key)
            if known is not None and known.zone.streamed == zone.streamed:
                known.zone = zone
                areas[zone.key] = known
            else:
                areas[zone.key] = _Moving(zone, [_Lit() for _ in zone.streamed])
        self._areas = areas

    def reset(self) -> None:
        """The music stopped or jumped: nothing of it lingers."""
        self._last = None

    def felt(self, drive: float) -> float:
        """The strength as set for the show and wished for the song."""
        return clip(drive + (self.strength - 50) / 100 * STRENGTH_RANGE + self.adjust * ADJUST_STEP)

    def since(self, now: float) -> float:
        """From when on the music is news for the picture at `now`."""
        if self._last is None or not 0 <= now - self._last <= JUMP:
            return now - STEP
        return self._last

    def frame(self, now: float, moment: Moment) -> Picture:
        """The picture at `now`. Called in order; after a gap the effects start afresh."""
        start = self.since(now)
        if start != self._last:
            for area in self._areas.values():
                area.hit = area.white = 0.0
                for light in area.lights:
                    light.glow = 0.0
        passed, self._last = now - start, now
        drive = self.felt(moment.drive)
        turned = self.keeper.step(now, drive)
        while self._flashes and self._flashes[0] <= now - 1:
            self._flashes.popleft()
        hard, together = moment.hard, False
        if len(self._flashes) >= FLASHES:
            hard = 0.0
        else:
            together = moment.beat is not None and self.stage == STAGES - 1
            if hard or together:
                self._flashes.append(now)
        picture: Picture = {}
        for area in self._areas.values():
            self._draw(area, now, passed, moment, drive, hard, together, turned, picture)
        return picture

    def _draw(
        self,
        area: _Moving,
        now: float,
        passed: float,
        moment: Moment,
        drive: float,
        hard: float,
        together: bool,
        turned: int,
        picture: Picture,
    ) -> None:
        mode, count = area.zone.mode, len(area.lights)
        pulse, unison = mode.pulse / 100, mode.unison / 100
        if not mode.peaks:
            drive = max(0.0, drive - moment.peak)
        if mode.max_stage < STAGES - 1:
            drive = min(drive, STAGE_UP[mode.max_stage])
        stage = min(self.stage, mode.max_stage)
        together = together and mode.max_stage == STAGES - 1
        floor, top = mode.bright_min / 100, mode.bright_max / 100
        heard = mode.loudness / 100 * moment.level["mid"] + mode.bass / 100 * moment.level["kick"]
        target = (0.55 + 0.225 * heard) * (0.25 + 0.85 * drive) * moment.gate
        area.slow += (1 - math.exp(-passed / _between(mode.pulse, _FOLLOW))) * (target - area.slow)
        area.phase += passed * _between(mode.pulse, _DRIFT) * (0.10 + 0.22 * drive)
        if turned:
            area.aim += 1
        if moment.beat and unison > 0.4 and drive > 0.4 and moment.beat[0] % (2 if stage > 3 else 4) == 0:
            area.aim += 1
        area.turn += (area.aim - area.turn) * (1 - math.exp(-passed / (1.2 if mode.calm else 0.10)))
        fade = math.exp(-passed / (0.12 + 0.009 * mode.soft))
        area.hit = max(area.hit * fade, hard * unison * (0.35 + 0.75 * drive))
        accent = 0.55 * unison * hard * max(0.0, drive - 0.55) * 2.2 if mode.white else 0.0
        area.white = max(area.white * math.exp(-passed / 0.12), accent)
        # Hold the breath: darker for a moment before everything starts
        breath = 0.0
        if mode.breath and not mode.calm:
            breath = clip((self.felt(moment.soon) - drive - 0.16) / 0.25) * min(1.0, pulse + 0.2)
        colors = palette_for(mode, stage, self.cover)
        weights = {"kick": mode.bass, "snare": mode.highs, "mid": mode.loudness, "high": mode.highs}
        shown: list[Rgb] = []
        for index, light in enumerate(area.lights):
            role = ROLES[index % len(ROLES)] if count > 1 else "kick"
            hit = (0.4 if role == "kick" else 0.75) * moment.hits[role] * weights[role] / 100
            if moment.beat:
                number, strength = moment.beat
                mine = together or count < 2 or (index + number) % 2 == 0
                hit = max(hit, strength * (1.0 if mine else 0.30) * mode.beats / 100)
            light.glow = max(light.glow * fade, hit * pulse * (0.45 + 0.65 * drive))
            swell = 0.5 + 0.5 * math.sin(2 * math.pi * (area.phase * 0.5 + index / max(1, count)))
            base = floor + (top - floor) * min(1.0, area.slow) * _between(mode.pulse, _BED) * (0.65 + 0.5 * swell)
            base += 0.10 * pulse * moment.level[role] * drive * weights[role] / 100
            lift = 1 - (1 - min(1.0, light.glow)) * (1 - min(1.0, area.hit))
            value = min(top, base + max(0.0, top - base) * lift) * (1 - 0.75 * breath)
            self._tint(light, area, index, colors, passed)
            saturation = light.saturation * (1 - min(0.9, area.white))
            hue = light.hue / 360 % 1 if light.hue is not None else 0
            color = colorsys.hsv_to_rgb(hue, saturation, max(0.012, clip(value)))
            shown.append(_dim(color, light.guard.share(now, measures(color))))
        # Lights that flash in turn make the room flash, so the limit holds for all of them together, too
        share = area.room.share(now, self._mean(shown))
        shown = [_dim(color, share) for color in shown]
        area.room.show(now, self._mean(shown))
        for name, light, color in zip(area.zone.streamed, area.lights, shown, strict=True):
            light.guard.show(now, measures(color))
            picture[name] = _dim(color, self.brightness / 100)

    @staticmethod
    def _mean(colors: list[Rgb]) -> Rgb:
        first, second, third = zip(*(measures(color) for color in colors), strict=True)
        return sum(first) / len(colors), sum(second) / len(colors), sum(third) / len(colors)

    @staticmethod
    def _tint(light: _Lit, area: _Moving, index: int, colors: tuple[Color, ...], passed: float) -> None:
        place = area.turn + index
        first, second = colors[int(place) % len(colors)], colors[int(place + 1) % len(colors)]
        share = place % 1
        share = share * share * (3 - 2 * share)
        wander = 16 if area.zone.mode.colors != "white" else 3
        hue = blend(first[0], second[0], share) + wander * math.sin(2 * math.pi * (area.phase + index * 0.37))
        saturation = first[1] + (second[1] - first[1]) * share
        if light.hue is None:
            light.hue, light.saturation = hue % 360, saturation
            return
        follow = 1 - math.exp(-passed / (1.0 if area.zone.mode.calm else 0.15))
        light.hue = blend(light.hue, hue, follow)
        light.saturation += (saturation - light.saturation) * follow


@dataclass(frozen=True)
class SlowLight:
    """One slow change of a light that gets its commands one by one."""

    brightness: float  # 0..1
    hue: float
    saturation: float
    warmth: float  # 0 warm .. 1 cold, for lights without colors
    fade: float


class SlowPlan:
    """Slow changes for lights without a stream: one light at a time, all of them only on big turns."""

    def __init__(self) -> None:
        self._turn = 0
        self._next: dict[str, int] = {}
        self._due: dict[str, float] = {}
        self._accent = -math.inf
        self._stage = 0

    def reset(self) -> None:
        self._due.clear()
        self._next.clear()

    def due(
        self, now: float, renderer: Renderer, moment: Moment, zones: list[Zone], system_of: dict[str, str]
    ) -> list[tuple[str, SlowLight]]:
        """The changes to send now. The first time, and on a big turn of the song, for every light."""
        drive, stage = renderer.felt(moment.drive), renderer.stage
        lights = [(zone, lamp) for zone in zones for lamp in zone.slow]
        big = abs(stage - self._stage) >= 2 and now - self._accent >= ACCENT_GAP
        if big:
            self._accent = now
        self._stage = stage
        wanted: list[tuple[str, SlowLight]] = []
        systems: dict[str, list[tuple[int, Zone, str]]] = {}
        for index, (zone, lamp) in enumerate(lights):
            systems.setdefault(system_of.get(lamp, ""), []).append((index, zone, lamp))
        for system, members in systems.items():
            first = system not in self._due
            if first or big:
                chosen, fade = members, 1.0
                # Every light just got a command, so the next one waits for as many turns
                self._due[system] = now + max(2.0, SLOW_GAP * len(members))
            elif now >= self._due[system]:
                place = self._next.get(system, 0) % len(members)
                self._next[system] = place + 1
                chosen, fade = [members[place]], SLOW_FADE
                self._due[system] = now + max(SLOW_GAP, SLOW_FADE / 2 / len(members))
            else:
                continue
            self._turn += 1
            for index, zone, lamp in chosen:
                wanted.append((lamp, self._look(index, zone, drive, moment.peak, stage, renderer, fade)))
        return wanted

    def _look(
        self, index: int, zone: Zone, drive: float, peak: float, stage: int, renderer: Renderer, fade: float
    ) -> SlowLight:
        mode, turn = zone.mode, self._turn + index
        if not mode.peaks:
            drive = max(0.0, drive - peak)
        if mode.max_stage < STAGES - 1:
            drive = min(drive, STAGE_UP[mode.max_stage])
        # Without pulses the darkest value of a lively mode would only be dark
        floor = max(mode.bright_min, 15) / 100
        share = clip(0.15 + 0.7 * drive + (0.15 if turn % 2 else 0.0))
        bright = floor + max(0.0, mode.bright_max / 100 - floor) * share
        colors = palette_for(mode, min(stage, mode.max_stage), renderer.cover)
        hue, saturation = colors[turn % len(colors)]
        return SlowLight(clip(bright * renderer.brightness / 100, 0.01), hue, saturation, (turn % 3) / 2, fade)


assert set(ROLES) <= set(BANDS)
