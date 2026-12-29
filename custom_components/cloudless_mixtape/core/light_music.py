"""What the light show hears: how strong a song and each of its parts is, and every beat one can hear.

Music Assistant describes the music 30 times a second, about three seconds before it sounds. This turns
the description into what the lights need, while the song plays. No Home Assistant, no network.
"""

from __future__ import annotations

from bisect import bisect_left, bisect_right
from collections import deque
from dataclasses import dataclass, field
import math
from typing import Any

RATE = 30  # descriptions per second
BINS = 16  # bands of the spectrum, 30 Hz to 16 kHz
# Which bands a light with that role listens to
BANDS = {"kick": (0, 2), "snare": (5, 11), "mid": (3, 8), "high": (11, 16)}
GAPS = {"kick": 0.20, "snare": 0.22, "mid": 0.28, "high": 0.30}  # seconds between two hits of a role

LOOK_BACK = 8.0  # seconds that decide what counts as loud right now, together with what is known ahead
LEAD = 0.2  # seconds a moment is worked out before it sounds
SHIFT = 1.0  # seconds the smoothing below makes the strength lag; what is known ahead makes up for it
KEEP = 12.0  # seconds of descriptions kept
HISTORY_STEP = 3  # every third description goes into the song's history
MIN_HARD = 70  # strength of a hit (0..255) from which it can count as hard
HARD_GAP = 0.36

STAGES = 5
STAGE_UP = (0.22, 0.40, 0.58, 0.74)  # strength from which the next stage begins
STAGE_UP_MARGIN = 0.04
STAGE_DOWN_MARGIN = 0.05
STAGE_HOLD = 2.5  # seconds a stage lasts at least, unless the music jumps

# A song nobody heard yet starts in the middle and settles as it plays
PRIOR_SECONDS = 12.0
# Music Assistant evens out the loudness of songs, so what is usual elsewhere holds longer than the first verse
PRIOR_SECONDS_USUAL = 60.0
PRIOR = {"level": 0.45, "loud": -19.0, "high": -10.3, "bass": -32.5}
CURVE_STEP = 0.5  # seconds between two values of a kept course


def clip(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return low if value < low else high if value > high else value


def percentile(ordered: list[float], share: float) -> float:
    """A percentile of values that are sorted already."""
    if not ordered:
        return 0.0
    place = (len(ordered) - 1) * share
    low = int(place)
    high = min(low + 1, len(ordered) - 1)
    return ordered[low] + (ordered[high] - ordered[low]) * (place - low)


def _db(raw: float) -> float:
    return raw / 65535.0 * 60.0 - 60.0


class _Smooth:
    """A value that follows another one within some seconds."""

    def __init__(self, seconds: float, rate: float = RATE) -> None:
        self._share = 1 - math.exp(-1 / (seconds * rate))
        self.value: float | None = None

    def __call__(self, value: float) -> float:
        self.value = value if self.value is None else self.value + self._share * (value - self.value)
        return self.value


@dataclass(slots=True)
class _Frame:
    at: float
    bands: dict[str, float]
    rise: dict[str, float]  # how much louder than a moment before, per role
    gate: float  # 0 in silence, 1 when there is music
    loud: float
    high: float
    bass: float
    sub: float  # the lowest band against all others
    drive: float = 0.0
    peak: float = 0.0


@dataclass(slots=True)
class SongMemory:
    """What stays of a song heard from start to end."""

    level: float  # how strong the song is as a whole, 0..1
    loud: float  # its usual loudness, treble and bass, which its parts are compared with
    high: float
    bass: float
    curve: list[float] = field(default_factory=list)  # its strength every half second

    def as_dict(self) -> dict[str, Any]:
        return {
            "level": round(self.level, 3),
            "loud": round(self.loud, 2),
            "high": round(self.high, 2),
            "bass": round(self.bass, 2),
            "curve": [round(value * 100) for value in self.curve],
        }

    @classmethod
    def from_dict(cls, data: Any) -> SongMemory | None:
        if not isinstance(data, dict):
            return None
        try:
            return cls(
                clip(float(data["level"])),
                float(data["loud"]),
                float(data["high"]),
                float(data["bass"]),
                [clip(float(value) / 100) for value in data.get("curve") or []],
            )
        except (KeyError, TypeError, ValueError):
            return None


@dataclass(slots=True)
class Moment:
    """What the lights need to know about a moment, and what happened since the last one."""

    drive: float = 0.0  # how strong the music is, 0..1
    peak: float = 0.0  # how much of that is the extra of a climax
    soon: float = 0.0  # how strong it gets within the next second or so
    gate: float = 0.0
    level: dict[str, float] = field(default_factory=lambda: dict.fromkeys(BANDS, 0.0))
    hits: dict[str, float] = field(default_factory=lambda: dict.fromkeys(BANDS, 0.0))
    beat: tuple[int, float] | None = None  # its number and how strong it sounds
    hard: float = 0.0


class Music:
    """The music of one playback. Times are seconds on the clock of whoever shows the lights."""

    def __init__(self) -> None:
        self._memory: SongMemory | None = None
        self._began: float | None = None  # when the song began
        self._whole = True
        self._duration = 0.0
        self._history: list[tuple[float, float, float, float, float]] = []  # when, loudness, treble, bass, sub
        self.clear()
        self._restart()

    # ------------------------------------------------------------------- input

    def clear(self, now: float | None = None, jumped: bool = False) -> None:
        """Forget what was announced: the music stopped, or jumped to another place of the song."""
        if now is not None:
            self._history = [entry for entry in self._history if entry[0] <= now]
        self._whole = self._whole and not jumped
        self._loud: dict[int, float] = {}
        self._spectra: dict[int, list[float]] = {}
        self._frames: deque[_Frame] = deque()
        self._times: deque[float] = deque()
        self._done = 0  # frames worked out already, counted from the left
        self._peaks: deque[tuple[float, float]] = deque()
        self._beats: deque[tuple[float, int, float | None]] = deque()  # when, number, strength once known
        self._beat_number = 0
        self._hits: dict[str, deque[tuple[float, float]]] = {role: deque() for role in BANDS}
        self._last_hit = dict.fromkeys(BANDS, -math.inf)
        self._hard: deque[tuple[float, float]] = deque()
        self._last_hard = -math.inf
        self._gate = _Smooth(0.1)
        self._smooth = {"loud": _Smooth(1.0), "high": _Smooth(2.0), "bass": _Smooth(1.0), "section": _Smooth(1.6)}
        self._smooth["sub"] = _Smooth(2.0)
        self._window: dict[str, tuple[float, float, float]] = {}
        self._window_at = -math.inf

    def _restart(self) -> None:
        self._history = []
        self._whole = True  # nothing of the song was skipped
        self._count = 0
        self._usual = dict(PRIOR)
        self._usual_at = -math.inf
        self._gaps: deque[float] = deque(maxlen=200)

    def loudness(self, stamp: int, at: float, raw: float) -> None:
        spectrum = self._spectra.pop(stamp, None)
        if spectrum is None:
            self._hold(self._loud, stamp, raw)
        else:
            self._frame(at, _db(raw), spectrum)

    def spectrum(self, stamp: int, at: float, raw: list[int]) -> None:
        if len(raw) != BINS:
            return
        loud = self._loud.pop(stamp, None)
        if loud is None:
            self._hold(self._spectra, stamp, [float(value) for value in raw])
        else:
            self._frame(at, _db(loud), [float(value) for value in raw])

    @staticmethod
    def _hold(waiting: dict[int, Any], stamp: int, value: Any) -> None:
        """Loudness and spectrum of a moment come one after the other; keep the first until the second is here."""
        waiting[stamp] = value
        while len(waiting) > RATE:
            waiting.pop(next(iter(waiting)))

    def peak(self, at: float, strength: float) -> None:
        if not self._peaks or at >= self._peaks[-1][0]:
            self._peaks.append((at, strength))

    def beat(self, at: float) -> None:
        """A beat of the grid. Music Assistant may announce the same one twice."""
        if self._beats and at - self._beats[-1][0] < 0.12:
            return
        if self._beats and at - self._beats[-1][0] < 2:
            self._gaps.append(at - self._beats[-1][0])
        self._beats.append((at, self._beat_number, None))
        self._beat_number += 1

    def _frame(self, at: float, loud: float, raw: list[float]) -> None:
        if self._frames and at <= self._frames[-1].at:
            return
        spec = [_db(value) for value in raw]
        bands = {role: sum(spec[low:high]) / (high - low) for role, (low, high) in BANDS.items()}
        before = self._frames[-2].bands if len(self._frames) > 1 else bands
        gate = clip((self._gate(clip((loud + 45) / 40)) - 0.12) / 0.25)
        mean = sum(spec) / BINS
        frame = _Frame(
            at,
            bands,
            {role: max(0.0, bands[role] - before[role]) for role in BANDS},
            gate,
            self._smooth["loud"](loud),
            self._smooth["high"](sum(spec[11:]) / 5 - mean),
            self._smooth["bass"](sum(spec[:3]) / 3),
            self._smooth["sub"](spec[0] - mean),
        )
        self._count += 1
        if self._count % HISTORY_STEP == 0:
            self._history.append((at, frame.loud, frame.high, frame.bass, frame.sub))
        if at - self._usual_at >= 1:
            self._usual_at = at
            self._learn()
        frame.drive, frame.peak = self._drive(frame)
        self._frames.append(frame)
        self._times.append(at)
        while self._frames and self._frames[0].at < at - KEEP:
            self._frames.popleft()
            self._times.popleft()
            self._done = max(0, self._done - 1)

    # -------------------------------------------------------------------- song

    @property
    def level(self) -> float:
        """How strong the song is as a whole."""
        return self._usual["level"]

    @property
    def known(self) -> bool:
        """Whether the song was heard before."""
        return self._memory is not None

    def song(self, at: float, memory: SongMemory | None = None, duration: float = 0.0) -> SongMemory | None:
        """A new song begins. Gives back what is worth keeping of the one before, if it was heard as a whole."""
        old = self._remember(at)
        history = [entry for entry in self._history if entry[0] >= at]
        self._restart()
        self._history = history
        self._began, self._memory, self._duration = at, memory, duration
        self._learn()
        self._smooth["section"].value = None
        for frame in self._frames:
            if frame.at >= at:
                frame.drive, frame.peak = self._drive(frame)
        return old

    def know(self, memory: SongMemory | None) -> None:
        """What is kept of the song that plays, once it is known which one that is."""
        self._memory = memory
        self._learn()

    def _remember(self, end: float) -> SongMemory | None:
        heard = [entry for entry in self._history if entry[0] < end]
        seconds = len(heard) * HISTORY_STEP / RATE
        # Pauses do not count, and a song may fade into the next one before its end
        if self._began is None or not self._whole or seconds < 30:
            return None
        if heard[0][0] - self._began > 3 or seconds < 0.88 * (self._duration or end - self._began):
            return None
        usual = self._measure(heard)
        section = _Smooth(1.6, RATE / HISTORY_STEP)
        course = [_strength(entry[1:4], usual, section)[0] for entry in heard]
        step = max(1, round(CURVE_STEP * RATE / HISTORY_STEP))
        return SongMemory(usual["level"], usual["loud"], usual["high"], usual["bass"], course[::step])

    def _learn(self) -> None:
        """Work out what is usual for this song from what was heard of it so far."""
        if self._memory is not None:
            memory = self._memory
            self._usual = {"level": memory.level, "loud": memory.loud, "high": memory.high, "bass": memory.bass}
            return
        seconds = len(self._history) * HISTORY_STEP / RATE
        if seconds < 1:
            self._usual = dict(PRIOR)
            return
        measured = self._measure(self._history)
        self._usual = {}
        for key, prior in PRIOR.items():
            share = seconds / (seconds + (PRIOR_SECONDS if key == "level" else PRIOR_SECONDS_USUAL))
            self._usual[key] = share * measured[key] + (1 - share) * prior

    def _measure(self, history: list[tuple[float, float, float, float, float]]) -> dict[str, float]:
        louds = sorted(entry[1] for entry in history)
        quiet = percentile(louds, 0.2)  # silence, first and last seconds say nothing about a song
        awake = [entry for entry in history if entry[1] > quiet] or history
        count = len(awake)
        mean = sum(entry[1] for entry in awake) / count
        spread = math.sqrt(sum((entry[1] - mean) ** 2 for entry in awake) / count)
        high = sum(entry[2] for entry in awake) / count
        # Music Assistant evens out the loudness, so a hard song shows by its treble, its density and its tempo
        bright = clip((high + 13) / 6)
        dense = clip((4.0 - spread) / 2.8)
        # Dark, heavy songs have little treble and still are no quiet songs: dense, with a deep bass all through
        heavy = dense * clip((sum(entry[4] for entry in awake) / count + 8) / 8)
        tempo = clip((self._tempo(bright, heavy) - 70) / 90)
        return {
            "level": clip(0.5 * bright + 0.35 * dense + 0.15 * tempo + 0.28 * heavy),
            "loud": percentile(sorted(entry[1] for entry in awake), 0.5),
            "high": high,
            "bass": percentile(sorted(entry[3] for entry in awake), 0.5),
        }

    def _tempo(self, bright: float, heavy: float) -> float:
        if len(self._gaps) < 8:
            return 100.0
        tempo = 60 / max(0.2, percentile(sorted(self._gaps), 0.5))
        # Slow songs are often counted double; a dark, light song feels half as fast
        return tempo / 2 if tempo > 115 and bright < 0.35 and heavy < 0.2 else tempo

    def _drive(self, frame: _Frame) -> tuple[float, float]:
        return _strength((frame.loud, frame.high, frame.bass), self._usual, self._smooth["section"])

    # ------------------------------------------------------------------ output

    def ahead(self, now: float) -> float:
        """Seconds of music known beyond now; negative when there is none."""
        return self._frames[-1].at - now if self._frames else -math.inf

    def drive(self, at: float) -> float:
        """How strong the music is, or the last known value."""
        frame = self._at(at + SHIFT)
        return frame.drive if frame is not None else 0.0

    def _at(self, at: float) -> _Frame | None:
        if not self._frames:
            return None
        return self._frames[min(len(self._frames) - 1, max(0, bisect_right(self._times, at) - 1))]

    def _survey(self, now: float) -> None:
        """Three times a second: what is loud and what is quiet around now, per role."""
        if abs(now - self._window_at) < 1 / 3 and self._window:
            return
        self._window_at = now
        frames = [frame for frame in self._frames if frame.at >= now - LOOK_BACK]
        for role in BANDS:
            values = sorted(frame.bands[role] for frame in frames)
            rises = sorted(frame.rise[role] for frame in frames)
            if values:
                low, high = percentile(values, 0.15), values[-1]
                self._window[role] = (low, max(high - low, 9.0), max(percentile(rises, 0.97), 5.0))

    def _work(self, now: float) -> None:
        """Find the hits up to a moment before they sound."""
        self._survey(now)
        frames, last = self._frames, len(self._frames) - 1
        while self._done < last and frames[self._done].at <= now + LEAD:
            index = self._done
            self._done += 1
            if index < 1:
                continue
            frame, before, after = frames[index], frames[index - 1], frames[index + 1]
            for role in BANDS:
                reference = self._window[role][2]
                here = min(1.15, frame.rise[role] / reference) * frame.gate
                if (
                    here > 0.42
                    and here >= min(1.15, before.rise[role] / reference) * before.gate
                    and here > min(1.15, after.rise[role] / reference) * after.gate
                    and frame.at - self._last_hit[role] >= GAPS[role]
                ):
                    self._last_hit[role] = frame.at
                    self._hits[role].append((frame.at - 0.035, min(1.0, here)))
        self._weigh_beats(now)
        self._find_hard(now)
        for events in (*self._hits.values(), self._hard, self._peaks):
            while events and events[0][0] < now - LOOK_BACK - 1:
                events.popleft()
        while self._beats and self._beats[0][0] < now - 2:
            self._beats.popleft()

    def _weigh_beats(self, now: float) -> None:
        """The beats are only the grid. What sounds there gives them their strength."""
        for index, (at, number, strength) in enumerate(self._beats):
            if strength is not None:
                continue
            if at > now + LEAD / 2:
                break
            start, end = bisect_left(self._times, at - 0.07), bisect_right(self._times, at + 0.10)
            heard = 0.0
            for place in range(start, end):
                frame = self._frames[place]
                for role in ("kick", "snare"):
                    heard = max(heard, min(1.15, frame.rise[role] / self._window[role][2]) * frame.gate)
            here = self._at(at)
            drive = self.drive(at)
            carried = 0.55 * drive * here.gate if here is not None and drive > 0.4 else 0.0
            self._beats[index] = (at, number, min(1.0, max(heard, carried)))

    def _find_hard(self, now: float) -> None:
        """Hard hits: strong against the last seconds, and only where the song is awake."""
        around = sorted(power for when, power in self._peaks if when >= now - LOOK_BACK)
        needed = max(MIN_HARD, percentile(around, 0.6))
        found: list[tuple[float, float]] = []
        for when, power in self._peaks:
            if when > now + LEAD / 2:
                break
            if when > self._last_hard and power >= needed and (frame := self._at(when)) and frame.gate > 0.5:
                found.append((when, min(1.0, power / 190)))
        for when, _, strength in self._beats:
            if strength is None:
                break
            if when > self._last_hard and strength > 0.55 and self.drive(when) > 0.66:
                found.append((when, strength))
        for when, strength in sorted(found):
            if when - self._last_hard >= HARD_GAP:
                self._last_hard = when
                self._hard.append((when, strength))

    def moment(self, since: float, now: float) -> Moment:
        """The music now, with everything that happened after `since`."""
        frame = self._at(now)
        if frame is None or abs(frame.at - now) > 0.5:
            return Moment()  # nothing known about now
        self._work(now)

        def strongest(events: deque[tuple[float, float]]) -> float:
            return max((strength for when, strength in events if since < when <= now), default=0.0)

        beat = next(
            (
                (number, strength)
                for when, number, strength in self._beats
                if since < when <= now and strength is not None
            ),
            None,
        )
        return Moment(
            drive=self.drive(now),
            peak=heard.peak if (heard := self._at(now + SHIFT)) is not None else 0.0,
            soon=max(self.drive(now + ahead) for ahead in (0.6, 0.9, 1.2)),
            gate=frame.gate,
            level={role: clip((frame.bands[role] - self._window[role][0]) / self._window[role][1]) for role in BANDS},
            hits={role: strongest(events) for role, events in self._hits.items()},
            beat=beat,
            hard=strongest(self._hard),
        )


def _strength(heard: tuple[float, float, float], usual: dict[str, float], smooth: _Smooth) -> tuple[float, float]:
    """How strong a part is: the song's own level, moved by how the part differs from the rest of the song.

    And how much of it is there only because the part is a climax.
    """
    loud, high, bass = heard
    section = smooth(
        clip(
            0.6 * (loud - usual["loud"]) / 4 + 0.25 * (high - usual["high"]) / 3 + 0.15 * (bass - usual["bass"]) / 4,
            -2.5,
            2.5,
        )
    )
    # The further a part stands out from the song, the more it counts, in quiet songs above all
    peak = 0.35 * clip((section - 0.6) / 0.9) * (1 - usual["level"])
    plain = 0.12 + 0.75 * usual["level"] + 0.38 * section
    return clip(plain + peak), clip(plain + peak) - clip(plain)


class StageKeeper:
    """The stage from 0 (quiet) to 4 (full power), which does not flicker between two of them."""

    def __init__(self) -> None:
        self.stage = 0
        self._since = -math.inf

    def step(self, now: float, drive: float) -> int:
        """Follow the strength. Gives back by how many stages it changed."""
        new = self.stage
        while new < STAGES - 1 and drive > STAGE_UP[new] + STAGE_UP_MARGIN:
            new += 1
        while new > 0 and drive < STAGE_UP[new - 1] - STAGE_DOWN_MARGIN:
            new -= 1
        change = new - self.stage
        if change and (now - self._since > STAGE_HOLD or abs(change) > 1):
            self.stage, self._since = new, now
            return change
        return 0
