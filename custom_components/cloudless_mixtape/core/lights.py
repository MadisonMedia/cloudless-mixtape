"""The light show's modes, colors and areas, and which light gets its light which way. No Home Assistant."""

from __future__ import annotations

import colorsys
from dataclasses import dataclass, field, fields, replace
import re
from typing import Any

from .light_music import STAGES

COLORS_COVER = "cover"  # of the song's cover
COLORS_STAGE = "stage"  # blue when quiet, red at full power
COLORS_PALETTE = "palette"  # of one's own choice
COLORS_WHITE = "white"
COLORS = (COLORS_COVER, COLORS_STAGE, COLORS_PALETTE, COLORS_WHITE)

Color = tuple[float, float]  # hue 0..360, saturation 0..1

STAGE_COLORS: tuple[tuple[Color, ...], ...] = tuple(
    tuple((float(hue), 0.98) for hue in hues)
    for hues in ((230, 275, 190), (215, 300, 170), (275, 188, 325), (322, 28, 245), (2, 312, 38))
)
WHITE_COLORS: tuple[Color, ...] = ((28.0, 0.62), (34.0, 0.38), (24.0, 0.78))

MAX_STREAMED = 10  # lights one bridge streams to
NAME_MAX = 40
ADJUST_MAX = 2  # steps a song's show may be made calmer or stronger
_HEX = re.compile(r"#[0-9a-fA-F]{6}")


@dataclass(frozen=True)
class Mode:
    """How the lights of an area move with the music. Shares are 0..100."""

    id: str
    name: str = ""
    max_stage: int = STAGES - 1
    beats: int = 100  # how much each of these moves the lights
    bass: int = 100
    loudness: int = 100
    highs: int = 100
    bright_min: int = 5
    bright_max: int = 95
    colors: str = COLORS_COVER
    palette: tuple[str, ...] = ()
    pulse: int = 80  # 0: no pulsing at all, only slow changes
    soft: int = 22  # how slowly a pulse fades
    unison: int = 45  # how strongly all lights together answer a hard hit
    white: bool = False  # a white accent on hard hits
    breath: bool = True  # a little darker right before a big jump
    peaks: bool = True  # stronger still where a song reaches its climax

    @property
    def calm(self) -> bool:
        return self.pulse == 0

    def as_dict(self) -> dict[str, Any]:
        data = {entry.name: getattr(self, entry.name) for entry in fields(self)}
        data["palette"] = list(self.palette)
        return data


MODE_CALM = "calm"
MODE_GENTLE = "gentle"
MODE_BALANCED = "balanced"
MODE_PARTY = "party"
MODES: dict[str, Mode] = {
    mode.id: mode
    for mode in (
        Mode(MODE_CALM, bright_min=22, bright_max=70, pulse=0, soft=100, unison=0, breath=False),
        Mode(MODE_GENTLE, bright_min=12, bright_max=78, pulse=45, soft=53, unison=12),
        Mode(MODE_BALANCED),
        Mode(MODE_PARTY, bright_min=2, bright_max=100, pulse=100, soft=9, unison=100, white=True),
    )
}
DEFAULT_MODE = MODE_BALANCED

_SHARES = ("beats", "bass", "loudness", "highs", "pulse", "soft", "unison")


def read_mode(data: Any) -> Mode | None:
    """A mode as it was stored or sent, with every value brought into its range."""
    if not isinstance(data, dict) or not isinstance(data.get("id"), str) or not data["id"]:
        return None
    base = MODES[DEFAULT_MODE]
    values: dict[str, Any] = {"id": data["id"], "name": str(data.get("name") or "").strip()[:NAME_MAX]}
    for key in _SHARES:
        values[key] = _whole(data.get(key), 0, 100, getattr(base, key))
    values["max_stage"] = _whole(data.get("max_stage"), 0, STAGES - 1, base.max_stage)
    values["bright_max"] = _whole(data.get("bright_max"), 5, 100, base.bright_max)
    values["bright_min"] = min(_whole(data.get("bright_min"), 1, 100, base.bright_min), values["bright_max"])
    for key in ("white", "breath", "peaks"):
        values[key] = data[key] if isinstance(data.get(key), bool) else getattr(base, key)
    values["colors"] = data["colors"] if data.get("colors") in COLORS else base.colors
    palette = data.get("palette") if isinstance(data.get("palette"), (list, tuple)) else ()
    values["palette"] = tuple(entry for entry in palette if isinstance(entry, str) and _HEX.fullmatch(entry))[:6]
    return Mode(**values)


def _whole(value: Any, low: int, high: int, fallback: int) -> int:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return fallback
    return min(high, max(low, round(value)))


# --------------------------------------------------------------------- colors


def color_of(rgb: tuple[int, int, int]) -> tuple[float, float, float]:
    """Hue, saturation and value of a color."""
    hue, saturation, value = colorsys.rgb_to_hsv(*(part / 255 for part in rgb))
    return hue * 360, saturation, value


def cover_palette(colors: list[tuple[int, int, int]]) -> tuple[Color, ...]:
    """Colors a light can show, out of those of a cover. Nothing for a gray one."""
    found: list[Color] = []
    for rgb in colors:
        hue, saturation, value = color_of(rgb)
        if saturation < 0.22 or value < 0.12:
            continue
        if all(abs((hue - other + 180) % 360 - 180) >= 18 for other, _ in found):
            found.append((hue, max(0.7, saturation)))
    if not found:
        return ()
    if len(found) < 3:
        # Too few to see a change: the neighbors of the first one join in
        hue, saturation = found[0]
        for step in (32, -32):
            other = (hue + step) % 360
            if len(found) < 3 and all(abs((other - known + 180) % 360 - 180) >= 18 for known, _ in found):
                found.append((other, saturation))
    return tuple(found[:4])


def palette_for(mode: Mode, stage: int, cover: tuple[Color, ...]) -> tuple[Color, ...]:
    """The colors an area shows at a stage."""
    if mode.colors == COLORS_WHITE:
        return WHITE_COLORS
    if mode.colors == COLORS_PALETTE and mode.palette:
        return tuple(
            color_of((int(entry[1:3], 16), int(entry[3:5], 16), int(entry[5:7], 16)))[:2] for entry in mode.palette
        )
    if mode.colors == COLORS_COVER and cover:
        return cover
    return STAGE_COLORS[min(stage, mode.max_stage, 2) if mode.calm else min(stage, mode.max_stage)]


# ---------------------------------------------------------------------- areas


@dataclass(frozen=True)
class Lamp:
    """A light as the show sees it."""

    id: str
    name: str = ""
    color: bool = False
    white: bool = False  # can be warm or cold
    bridge: str | None = None  # the bridge that can stream to it
    service: str | None = None  # what the bridge calls it when streaming
    system: str = ""  # who carries its commands, e.g. "hue"


@dataclass(frozen=True)
class Choice:
    """What somebody put into the show: an area or a light, and its mode."""

    key: str
    mode: Mode
    lamps: tuple[str, ...]


@dataclass
class Zone:
    """The lights that move together, without those a more exact choice took."""

    key: str
    mode: Mode
    streamed: list[str] = field(default_factory=list)
    slow: list[str] = field(default_factory=list)

    @property
    def lamps(self) -> list[str]:
        return [*self.streamed, *self.slow]


def liveliness(mode: Mode) -> tuple[int, int, int]:
    return (mode.pulse, mode.unison, mode.max_stage)


def plan(choices: list[Choice], lamps: dict[str, Lamp], out: set[str], bridges: set[str]) -> list[Zone]:
    """Give every light to one area, and the stream to the liveliest of them.

    The more exact choice wins: a single light before its area, a small area before a large one. `out` are
    lights that stay as they are, `bridges` those that may stream now.
    """
    taken: set[str] = set(out)
    zones: list[Zone] = []
    for choice in sorted(choices, key=lambda entry: len(entry.lamps)):
        mine = [lamp for lamp in dict.fromkeys(choice.lamps) if lamp in lamps and lamp not in taken]
        taken.update(mine)
        if mine:
            zones.append(Zone(choice.key, choice.mode, slow=mine))
    room = dict.fromkeys(bridges, MAX_STREAMED)
    for zone in sorted(zones, key=lambda entry: liveliness(entry.mode), reverse=True):
        slow = []
        for lamp in zone.slow:
            bridge = lamps[lamp].bridge
            if bridge is not None and room.get(bridge, 0) > 0:
                room[bridge] -= 1
                zone.streamed.append(lamp)
            else:
                slow.append(lamp)
        zone.slow = slow
    order = {choice.key: index for index, choice in enumerate(choices)}
    return sorted(zones, key=lambda zone: order[zone.key])


def renamed(mode: Mode, name: str) -> Mode:
    return replace(mode, name=name.strip()[:NAME_MAX])
