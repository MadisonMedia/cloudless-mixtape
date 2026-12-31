"""One show: the lights that go with what one player plays."""

from __future__ import annotations

import asyncio
import contextlib
import logging
import time
from typing import TYPE_CHECKING, Any

from homeassistant.core import Context
from homeassistant.exceptions import HomeAssistantError

from ..core.light_effects import Picture, Renderer, SlowPlan
from ..core.light_music import Music
from ..core.lights import Choice, Zone, plan
from ..core.models import QueueInfo
from . import house
from .feed import Feed
from .hue import AREA, HueError, HueStream

if TYPE_CHECKING:
    from . import LightShows

_LOGGER = logging.getLogger(__name__)

FRAME = 1 / 30
EARLY = 0.05  # seconds the stream needs until the lights show a picture
EARLY_SLOW = 0.5  # the same for commands through Home Assistant
CHECK = 0.1
SLOW_CHECK = 0.25
HEALTH = 5.0
BLOCKED_AGAIN = 60.0  # seconds until we ask a bridge again that was busy or away
RETRY = 3.0  # seconds after something went wrong
JOIN_TRIES = 8
JOIN_WAIT = 0.5  # seconds until Music Assistant has worked in a new member
JOIN_AGAIN = 15.0  # seconds the player may play without us before we ask again
IDLE_END = 60.0  # the queue ended: the show ends with it, unless something new starts
PAUSE_END = 1800.0
SPOKEN = ("audiobook", "podcast", "podcast_episode", "announcement")


class Show:
    """The show of one playback."""

    def __init__(self, owner: LightShows, queue_id: str, identity: str) -> None:
        self.owner = owner
        self.hass = owner.hass
        self.queue_id = queue_id
        self.identity = identity
        self.choice: dict[str, str] = {}  # area or light -> mode
        self.strength = 50
        self.brightness = 100
        self.out: set[str] = set()  # lights somebody changed by hand
        self.zones: list[Zone] = []
        self.held: dict[str, float] = {}  # lights of the show -> since when
        self.blocked: dict[str, tuple[str, str]] = {}  # bridge -> why it does not stream
        self.problem: tuple[str, str] | None = None
        self.take_over: set[str] = set()
        self.adjust = 0
        self.music = Music()
        self.context: Context = house.show_context()
        self._streams: dict[str, HueStream] = {}
        self._drawn: dict[int, Renderer] = {}
        self._felt = Renderer()  # follows the music for the slow lights
        self._slow = SlowPlan()
        self._later: dict[str, tuple[str, dict[str, Any]]] = {}  # what somebody asked of a light while it streamed
        self._dirty = True
        self._lock = asyncio.Lock()
        self._item: str | None = None
        self._song_id: int | None = None
        self._silent = False
        self._stopped = time.monotonic()
        self._retry_at = 0.0
        self._asked_at = 0.0
        self._joining = False
        self._joined_at = 0.0
        self._tasks: list[asyncio.Task[Any]] = []
        entry = owner.manager.entry
        self.feed = Feed(
            owner.session,
            entry.data["url"],
            entry.data["token"],
            identity,
            self.music,
            self._join_soon,
            self._changed,
        )

    # --------------------------------------------------------------- lifecycle

    def start(self) -> None:
        for work, name in ((self.feed.run(), "feed"), (self._supervise(), "lights"), (self._draw(), "stream")):
            self._run(work, name)

    def _run(self, work: Any, name: str) -> None:
        self._tasks = [task for task in self._tasks if not task.done()]
        self._tasks.append(
            self.owner.manager.entry.async_create_background_task(self.hass, work, f"cloudless_mixtape_lights_{name}")
        )

    async def stop(self) -> None:
        """End the show and give the lights back."""
        for task in self._tasks:
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)
        async with self._lock:
            await self._release()

    @property
    def playing(self) -> bool:
        return self.feed.playing and not self._silent and self.music.ahead(self.hass.loop.time()) > 0

    @property
    def state(self) -> str:
        if not self.feed.connected:
            return "connecting"
        if not self.playing:
            return "waiting"
        return "running" if self.held else "starting"

    @property
    def stage(self) -> int:
        return self._felt.stage

    def _changed(self) -> None:
        self.owner.changed(self)

    # ------------------------------------------------------------------- music

    def _join_soon(self) -> None:
        if not self._joining:
            self._joining = True
            self._run(self._join(), "join")

    async def move(self, queue_id: str) -> None:
        """The music moved to another player."""
        self.queue_id = queue_id
        self._item = None
        if self.feed.connected:
            self._join_soon()

    async def _join(self) -> None:
        """Listen in on the player. Music Assistant needs a moment before it knows a new client."""
        error = ""
        try:
            for _ in range(JOIN_TRIES):
                backend = self.owner.manager.backend
                if backend is not None:
                    try:
                        await backend.add_member(self.queue_id, self.feed.player_id)
                        await asyncio.sleep(JOIN_WAIT)
                        if await backend.is_member(self.queue_id, self.feed.player_id):
                            if self.problem and self.problem[0] == "lights_cannot_join":
                                self.problem = None
                            self._changed()
                            return
                    except Exception as err:
                        error = str(err)
                await asyncio.sleep(JOIN_WAIT)
        finally:
            self._joining = False
            self._joined_at = time.monotonic()
        if self.problem is None:
            _LOGGER.warning("The light show cannot listen in on %s: %s", self.queue_id, error)
        self.problem = ("lights_cannot_join", error)
        self._changed()

    def _left_out(self, now: float) -> bool:
        """The player plays, but we hear nothing: somebody rearranged the group, or it could not take us before."""
        queue = self.owner.manager.queues.get(self.queue_id)
        return (
            self.feed.connected
            and not self.feed.playing
            and queue is not None
            and queue.state == "playing"
            and now - max(self._joined_at, self._stopped) >= JOIN_AGAIN
        )

    async def follow(self, queue: QueueInfo) -> None:
        """The player plays another song, or something that is no music."""
        self._silent = queue.media_type in SPOKEN
        if queue.current_item_id == self._item:
            return
        first = self._item is None
        self._item = queue.current_item_id
        now = self.hass.loop.time()
        began = now
        if queue.elapsed is not None:
            began -= queue.elapsed + max(0.0, time.time() - (queue.elapsed_at or time.time()))
        old_id = self._song_id
        song = self.owner.manager.songs.get(self.queue_id)
        self._song_id = song["song_id"] if song else None
        self.adjust, memory = 0, None
        if self._song_id is not None:
            self.adjust, memory = await self.owner.song(self._song_id)
        duration = queue.current_track.duration if queue.current_track else 0
        heard = self.music.song(began, memory, duration)
        if heard is not None and old_id is not None and not first:
            await self.owner.remember(old_id, heard)
        self.tune()

    # ------------------------------------------------------------------ lights

    def tune(self) -> None:
        """Take over strength, brightness and the wish for the song."""
        for renderer in (self._felt, *self._drawn.values()):
            renderer.strength, renderer.brightness, renderer.adjust = self.strength, self.brightness, self.adjust

    def replan(self) -> None:
        """Lights, areas or modes changed: arrange them anew at the next opportunity."""
        self._dirty = True
        self._retry_at = 0.0

    def plan(self) -> list[Zone]:
        """Which light goes where, as things are."""
        lamps = self.owner.lamps
        choices = [
            Choice(key, self.owner.mode(mode), tuple(self.owner.lamps_of(key))) for key, mode in self.choice.items()
        ]
        out = self.out | self.owner.taken(self)
        for lamp in lamps:
            state = self.hass.states.get(lamp)
            if (
                state is None
                or state.state not in ("on", "off")
                or (state.state == "off" and not self.owner.include_off and lamp not in self.held)
            ):
                out.add(lamp)
        bridges = {
            bridge
            for bridge in self.owner.bridges
            if bridge not in self.blocked and not self.owner.streams_elsewhere(self, bridge)
        }
        return plan(choices, lamps, out, bridges)

    @property
    def bridges(self) -> set[str]:
        """The bridges this show streams to."""
        return set(self._streams)

    async def _take(self) -> None:
        """Bring the lights in line with the plan."""
        self._dirty = False
        zones = self.plan()
        wanted = {lamp for zone in zones for lamp in zone.lamps}
        lamps = self.owner.lamps
        per_bridge: dict[str, dict[str, str]] = {}
        for zone in zones:
            for lamp in zone.streamed:
                per_bridge.setdefault(lamps[lamp].bridge or "", {})[lamp] = lamps[lamp].service or ""
        for bridge, stream in list(self._streams.items()):
            if set(per_bridge.get(bridge, {})) != set(stream.lamps) or not stream.running:
                del self._streams[bridge]
                await stream.stop()
        await self._give_back(set(self.held) - wanted)
        await self._ask_again()
        await self.owner.keep(wanted - set(self.held))
        now = time.monotonic()
        for lamp in wanted:
            self.held.setdefault(lamp, now)
        failed = False
        for bridge, members in per_bridge.items():
            if bridge in self._streams:
                continue
            dark = [lamp for lamp in members if (state := self.hass.states.get(lamp)) and state.state == "off"]
            if dark:
                with contextlib.suppress(HomeAssistantError):
                    await house.wake(self.hass, dark, self.context)
            stream = HueStream(self.owner.bridges[bridge])
            try:
                await stream.start(members, bridge in self.take_over)
            except HueError as err:
                _LOGGER.warning("The light show cannot stream to the Hue bridge: %s %s", err.key, err)
                self.blocked[bridge] = (err.key, str(err))
                self._asked_at = time.monotonic()
                failed = True
            else:
                self._streams[bridge] = stream
            self.take_over.discard(bridge)
        self.zones = zones
        self._arrange()
        self._slow.reset()
        self._dirty = self._dirty or failed
        self._changed()

    def _arrange(self) -> None:
        """One renderer for all areas that are equally early or late."""
        sorted_out: dict[int, list[Zone]] = {}
        for zone in self.zones:
            sorted_out.setdefault(self.owner.offset(zone.key), []).append(zone)
        self._drawn = {offset: self._drawn.get(offset, Renderer()) for offset in sorted_out}
        for offset, zones in sorted_out.items():
            self._drawn[offset].set_zones(zones)
        self.tune()

    async def _give_back(self, lamps: set[str]) -> None:
        if lamps:
            for lamp in lamps:
                self.held.pop(lamp, None)
            await asyncio.sleep(0.3)  # a bridge needs a moment after a stream
            await self.owner.give_back(lamps, self.context)

    async def _release(self) -> None:
        """The previous light, everywhere."""
        streams, self._streams = self._streams, {}
        await asyncio.gather(*(stream.stop() for stream in streams.values()))
        await self._give_back(set(self.held))
        await self._ask_again()
        self._dirty = True
        self._slow.reset()

    async def _ask_again(self) -> None:
        """What somebody asked of a light while it streamed may have drowned in the stream."""
        later, self._later = self._later, {}
        for lamp, (service, data) in later.items():
            with contextlib.suppress(HomeAssistantError, ValueError):
                await self.hass.services.async_call(
                    "light", service, {**data, "entity_id": lamp}, blocking=True, context=self.context
                )

    def leave(self, lamps: set[str], service: str | None = None, data: dict[str, Any] | None = None) -> None:
        """Somebody changed these lights: they stay as that person wants them."""
        lamps = {lamp for lamp in lamps if lamp in self.held}
        if not lamps:
            return
        for lamp in lamps:
            if service and any(lamp in stream.lamps for stream in self._streams.values()):
                self._later[lamp] = (service, dict(data or {}))
            self.held.pop(lamp)
        self.out |= lamps
        self.owner.forget(lamps)
        self.replan()
        self._changed()

    # ------------------------------------------------------------------- loops

    async def _supervise(self) -> None:
        """Take the lights when music plays, give them back when it does not."""
        checked = slow = 0.0
        while True:
            await asyncio.sleep(CHECK)
            now = time.monotonic()
            if self._left_out(now):
                self._join_soon()
            try:
                if self.playing:
                    self._stopped = now
                    if self._dirty and now >= self._retry_at:
                        async with self._lock:
                            await self._take()
                        if not self.held and self.out and not self.owner.lamps_wanted(self):
                            self.owner.end_soon(self)
                            return
                    if self.held and now - slow >= SLOW_CHECK:
                        slow = now
                        await self._drift()
                    if now - checked >= HEALTH:
                        checked = now
                        await self._look_after()
                elif self.held and now - self._stopped >= self.owner.pause_seconds:
                    async with self._lock:
                        await self._release()
                    self._changed()
                elif self._over(now):
                    self.owner.end_soon(self)
                    return
            except Exception as err:
                _LOGGER.warning("The light show stumbled, trying again: %s: %s", type(err).__name__, err)
                self.problem = ("lights_failed", str(err) or type(err).__name__)
                self._retry_at = time.monotonic() + RETRY
                self._dirty = True

    def _over(self, now: float) -> bool:
        queue = self.owner.manager.queues.get(self.queue_id)
        paused = queue is not None and queue.state in ("paused", "playing")
        return self.owner.manager.connected and now - self._stopped > (PAUSE_END if paused else IDLE_END)

    async def _look_after(self) -> None:
        """Notice when a bridge dropped the stream, or somebody else took it."""
        for bridge, stream in list(self._streams.items()):
            if await stream.alive():
                continue
            async with self._lock:
                self._streams.pop(bridge, None)
                await stream.stop()
            busy = ""
            with contextlib.suppress(HueError):
                busy = next((name for _, name in await stream.bridge.streaming()), "")
            if busy:
                self.blocked[bridge] = ("bridge_busy", busy)
                self._asked_at = time.monotonic()
            self.replan()
        if self.blocked and time.monotonic() - self._asked_at >= BLOCKED_AGAIN:
            self._asked_at = time.monotonic()
            await self._unblock()

    async def _unblock(self) -> None:
        """A bridge that was busy or away may be free again."""
        for bridge, (reason, _) in list(self.blocked.items()):
            known = self.owner.bridges.get(bridge)
            if known is None or reason not in ("bridge_busy", "bridge_unreachable"):
                continue
            with contextlib.suppress(HueError):
                if all(name == AREA for _, name in await known.streaming()):
                    self.blocked.pop(bridge, None)
                    self.replan()

    async def _drift(self) -> None:
        """Slow changes for all lights without a stream."""
        now = self.hass.loop.time() + EARLY_SLOW
        moment = self.music.moment(self._felt.since(now), now)
        self._felt.cover = self.feed.cover
        self._felt.frame(now, moment)
        lamps = self.owner.lamps
        systems = {lamp: lamps[lamp].system for zone in self.zones for lamp in zone.slow if lamp in lamps}
        for lamp, look in self._slow.due(now, self._felt, moment, self.zones, systems):
            if lamp in self.held and lamp in lamps:
                try:
                    await house.change(self.hass, lamps[lamp], look, self.context)
                except HomeAssistantError as err:
                    _LOGGER.debug("No change for %s: %s", lamp, err)

    async def _draw(self) -> None:
        """The pictures of the stream. They stop the moment the music does."""
        loop = self.hass.loop
        due = loop.time()
        while True:
            due = max(due + FRAME, loop.time() - FRAME)
            await asyncio.sleep(max(0.0, due - loop.time()))
            if not self._streams or not self.playing:
                for renderer in self._drawn.values():
                    renderer.reset()
                continue
            try:
                picture: Picture = {}
                for offset, renderer in self._drawn.items():
                    at = loop.time() + EARLY + offset / 1000
                    renderer.cover = self.feed.cover
                    picture.update(renderer.frame(at, self.music.moment(renderer.since(at), at)))
                for stream in self._streams.values():
                    stream.send(picture)
            except Exception:
                _LOGGER.exception("The light show could not draw a picture")
                await asyncio.sleep(RETRY)
