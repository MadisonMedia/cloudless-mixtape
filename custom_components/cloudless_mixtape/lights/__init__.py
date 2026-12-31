"""The light show: lights that go with the music, chosen in the player that plays it."""

from __future__ import annotations

import asyncio
import contextlib
import logging
import time
from typing import TYPE_CHECKING, Any
import uuid

from homeassistant.const import EVENT_CALL_SERVICE, EVENT_HOMEASSISTANT_STOP, EVENT_STATE_CHANGED
from homeassistant.core import CALLBACK_TYPE, Context, Event, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.start import async_at_started
from homeassistant.helpers.storage import Store
from homeassistant.helpers.target import TargetSelection, async_extract_referenced_entity_ids

from ..const import DOMAIN
from ..core.light_music import SongMemory
from ..core.light_store import LightStore
from ..core.lights import DEFAULT_MODE, MAX_STREAMED, MODES, NAME_MAX, Lamp, Mode, read_mode
from ..core.models import QueueInfo
from . import house
from .feed import identity_id, new_identity
from .hue import Bridge, HueError, pair
from .show import Show

if TYPE_CHECKING:
    from ..manager import MixtapeManager

_LOGGER = logging.getLogger(__name__)

SETTING_LIGHTS = "lights"
SETTING_BEFORE = "lights_before"  # how the lights of running shows were, to survive a restart
STORE_KEY = f"{DOMAIN}.lights"  # keys of the bridges and of the clients, never in the database or its exports
STORE_VERSION = 1

OFFSET_MAX = 500  # milliseconds
PAUSE_CHOICES = (0, 2, 5, 10, 30, 60)
PAUSE_SECONDS = 2
BRIDGE_TTL = 600.0  # seconds the list of lights of a bridge holds
BRIDGE_RETRY = 60.0  # the same after it did not answer
GIVEN_BACK = 20.0  # seconds Home Assistant may still tell the light of the show after it ended
SETTLE = 3.0  # seconds after a light joined in which a bridge may still report what was
WAIT_FOR_LIGHTS = 60


class LightShows:
    """All shows of one Mixtape, and what they are made of."""

    def __init__(self, manager: MixtapeManager) -> None:
        self.manager = manager
        self.hass: HomeAssistant = manager.hass
        self.session = async_get_clientsession(manager.hass)
        self.shows: dict[str, Show] = {}
        self.lamps: dict[str, Lamp] = {}
        self.areas: list[dict[str, Any]] = []
        self.bridges: dict[str, Bridge] = {}  # the paired ones
        self.include_off = True
        self.pause_seconds = PAUSE_SECONDS
        self._modes: dict[str, Mode] = {}  # own ones, and changed ones of those that come along
        self._own_areas: list[dict[str, Any]] = []
        self._hidden: set[str] = set()
        self._area_modes: dict[str, str] = {}
        self._offsets: dict[str, int] = {}
        self._last: dict[str, dict[str, Any]] = {}  # player -> what it had the last time
        self._before: dict[str, dict[str, Any]] = {}
        self._given: dict[str, tuple[float, dict[str, Any]]] = {}
        self._streams: dict[str, dict[str, str]] = {}  # bridge -> light there -> its name in a stream
        self._streams_at: dict[str, float] = {}
        self._revision = 0
        self._store: Store[dict[str, Any]] = Store(manager.hass, STORE_VERSION, STORE_KEY, private=True)
        self._keys: dict[str, dict[str, str]] = {}
        self._identities: list[str] = []
        self._client_ids: set[str] = set()
        self._songs = LightStore(manager.db)
        self._lock = asyncio.Lock()
        self._unsub: list[CALLBACK_TYPE] = []

    # --------------------------------------------------------------- lifecycle

    async def async_load(self) -> None:
        stored = await self._setting(SETTING_LIGHTS)
        self._modes = {mode.id: mode for raw in stored.get("modes") or [] if (mode := read_mode(raw)) is not None}
        self._own_areas = [area for raw in stored.get("areas") or [] if (area := _clean_area(raw)) is not None]
        self._hidden = {key for key in stored.get("hidden") or [] if isinstance(key, str)}
        self._area_modes = {str(key): str(mode) for key, mode in (stored.get("area_modes") or {}).items()}
        self._offsets = {
            str(key): value for key, value in (stored.get("offsets") or {}).items() if isinstance(value, int)
        }
        self._last = {str(key): value for key, value in (stored.get("last") or {}).items() if isinstance(value, dict)}
        self.include_off = stored.get("include_off") is not False
        pause = stored.get("pause_seconds")
        self.pause_seconds = pause if isinstance(pause, int) and 0 <= pause <= 600 else PAUSE_SECONDS
        self._before = await self._setting(SETTING_BEFORE)
        keys = await self._store.async_load() or {}
        self._keys = dict(keys.get("bridges") or {})
        self._identities = list(keys.get("identities") or [])
        for identity in self._identities:
            with contextlib.suppress(ImportError, ValueError):
                self._client_ids.add(identity_id(identity))
        self._unsub = [
            self.hass.bus.async_listen(EVENT_STATE_CHANGED, self._state_changed),
            self.hass.bus.async_listen(EVENT_CALL_SERVICE, self._service_called),
            self.hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, self._going_down),
        ]
        if self._before:
            self._unsub.append(async_at_started(self.hass, self._bring_back))

    async def async_unload(self) -> None:
        for unsub in self._unsub:
            with contextlib.suppress(ValueError):
                unsub()
        self._unsub = []
        for queue_id in list(self.shows):
            await self.async_stop(queue_id)

    async def _going_down(self, _event: Event) -> None:
        for queue_id in list(self.shows):
            await self.async_stop(queue_id)

    async def _bring_back(self, _hass: HomeAssistant) -> None:
        """Home Assistant went down in the middle of a show: the lights get back what they had."""
        waiting = set(self._before)
        for _ in range(WAIT_FOR_LIGHTS):
            ready = {lamp for lamp in waiting if house.snapshot(self.hass.states.get(lamp)) is not None}
            ready -= {lamp for show in self.shows.values() for lamp in show.held}
            if ready:
                await self.give_back(ready, house.show_context())
                waiting -= ready
            if not waiting:
                return
            await asyncio.sleep(1)

    async def _setting(self, key: str) -> dict[str, Any]:
        stored = await self.hass.async_add_executor_job(self.manager.library.get_setting, key, {})
        return stored if isinstance(stored, dict) else {}

    async def _save(self) -> None:
        await self.hass.async_add_executor_job(
            self.manager.library.set_setting,
            SETTING_LIGHTS,
            {
                "modes": [mode.as_dict() for mode in self._modes.values()],
                "areas": self._own_areas,
                "hidden": sorted(self._hidden),
                "area_modes": self._area_modes,
                "offsets": self._offsets,
                "last": self._last,
                "include_off": self.include_off,
                "pause_seconds": self.pause_seconds,
            },
        )

    async def _save_keys(self) -> None:
        await self._store.async_save({"bridges": self._keys, "identities": self._identities})

    # ------------------------------------------------------------------- house

    async def async_refresh(self, force: bool = False) -> None:
        """Look at the lights of the house and at what the bridges can stream to."""
        hosts = {
            entry.unique_id: str(entry.data.get("host") or "")
            for entry in self.hass.config_entries.async_entries("hue")
            if entry.unique_id and entry.data.get("api_version") == 2 and not entry.disabled_by
        }
        self.bridges = {
            bridge: Bridge(bridge, hosts[bridge], keys["app_key"], keys["client_key"], self.session)
            for bridge, keys in self._keys.items()
            if hosts.get(bridge)
        }
        for bridge in self.bridges.values():
            if not force and time.monotonic() - self._streams_at.get(bridge.id, -BRIDGE_TTL) < BRIDGE_TTL:
                continue
            try:
                self._streams[bridge.id] = await bridge.lights()
                self._streams_at[bridge.id] = time.monotonic()
            except (HueError, KeyError) as err:
                # Not on every look: a bridge that is away takes ten seconds to say nothing
                self._streams_at[bridge.id] = time.monotonic() - BRIDGE_TTL + BRIDGE_RETRY
                _LOGGER.warning("The Hue bridge does not tell its lights: %s", err)
        streams = {
            light: (bridge, service)
            for bridge, lights in self._streams.items()
            if bridge in self.bridges
            for light, service in lights.items()
        }
        self.lamps, self.areas = house.read_house(self.hass, streams)

    def lamps_of(self, key: str) -> list[str]:
        for area in (*self._own_areas, *self.areas):
            if area["key"] == key:
                return area["lamps"]
        return [key] if key in self.lamps else []

    def mode(self, mode_id: str) -> Mode:
        return self._modes.get(mode_id) or MODES.get(mode_id) or self._modes.get(DEFAULT_MODE) or MODES[DEFAULT_MODE]

    def offset(self, key: str) -> int:
        return self._offsets.get(key, 0)

    def taken(self, show: Show) -> set[str]:
        """Lights that belong to other shows, and stay there."""
        return {lamp for other in self.shows.values() if other is not show for lamp in other.held}

    def streams_elsewhere(self, show: Show, bridge: str) -> bool:
        """A bridge only takes one stream, so the second show goes without."""
        return any(bridge in other.bridges for other in self.shows.values() if other is not show)

    def lamps_wanted(self, show: Show) -> set[str]:
        """Lights that are chosen and that nobody changed by hand."""
        return {lamp for key in show.choice for lamp in self.lamps_of(key)} - show.out

    # -------------------------------------------------------------- light before

    async def keep(self, lamps: set[str]) -> None:
        """Remember how lights are before the show takes them."""
        now = time.monotonic()
        for lamp in lamps - set(self._before):
            at, kept = self._given.get(lamp, (-GIVEN_BACK, {}))
            state = kept if kept and now - at < GIVEN_BACK else house.snapshot(self.hass.states.get(lamp))
            if state is not None:
                self._before[lamp] = state
        await self._save_before()

    async def give_back(self, lamps: set[str], context: Context) -> None:
        for lamp in sorted(lamps):
            kept = self._before.get(lamp)
            if kept is None:
                continue
            try:
                await house.restore(self.hass, lamp, kept, context)
            except (HomeAssistantError, ValueError) as err:
                _LOGGER.warning("Could not give %s its light back: %s", lamp, err)
            self._before.pop(lamp, None)
            self._given[lamp] = (time.monotonic(), kept)
            await asyncio.sleep(0.05)
        await self._save_before()

    @callback
    def forget(self, lamps: set[str]) -> None:
        """Somebody decided anew about these lights."""
        for lamp in lamps:
            self._before.pop(lamp, None)
            self._given.pop(lamp, None)
        self.manager.entry.async_create_background_task(
            self.hass, self._save_before(), "cloudless_mixtape_lights_before"
        )

    async def _save_before(self) -> None:
        await self.hass.async_add_executor_job(self.manager.library.set_setting, SETTING_BEFORE, dict(self._before))

    # ------------------------------------------------------------ interventions

    @callback
    def _show_of(self, lamp: str) -> Show | None:
        return next((show for show in self.shows.values() if lamp in show.held), None)

    @callback
    def _state_changed(self, event: Event) -> None:
        """A light somebody switches off leaves the show, wherever that was done."""
        if not self.shows or not str(event.data.get("entity_id")).startswith("light."):
            return
        old, new = event.data.get("old_state"), event.data.get("new_state")
        if old is None or new is None or house.is_ours(event.context):
            return
        show = self._show_of(new.entity_id)
        if show is None or old.state != "on" or new.state != "off":
            return
        if time.monotonic() - show.held[new.entity_id] > SETTLE:
            show.leave({new.entity_id})

    @callback
    def _service_called(self, event: Event) -> None:
        """A light somebody sets in Home Assistant leaves the show and stays that way."""
        if not self.shows or event.data.get("domain") != "light" or house.is_ours(event.context):
            return
        service = str(event.data.get("service") or "")
        if service not in ("turn_on", "turn_off", "toggle"):
            return
        data = dict(event.data.get("service_data") or {})
        found = async_extract_referenced_entity_ids(self.hass, TargetSelection(data))
        lamps = found.referenced | found.indirectly_referenced
        for entity_id in list(lamps):
            if (state := self.hass.states.get(entity_id)) is not None:
                lamps |= set(state.attributes.get("entity_id") or [])  # a room or a group
        for key in ("entity_id", "device_id", "area_id", "floor_id", "label_id"):
            data.pop(key, None)
        if service == "toggle":
            service, data = "turn_off", {}  # lights of a show are on
        for show in self.shows.values():
            show.leave(lamps, service, data)

    # ------------------------------------------------------------------- shows

    @callback
    def changed(self, _show: Show | None = None) -> None:
        self._revision += 1
        async_dispatcher_send(self.hass, self.manager.signal)

    @callback
    def is_client(self, player_id: str) -> bool:
        """Whether a player at Music Assistant is one of the clients that listen in for the lights."""
        return player_id in self._client_ids

    def brief(self, queue_id: str) -> dict[str, Any] | None:
        """For the state of a player: is there a show, and did it change."""
        show = self.shows.get(queue_id)
        return {"state": show.state, "revision": self._revision} if show else None

    async def async_set(
        self,
        queue_id: str,
        choice: dict[str, str] | None = None,
        strength: int | None = None,
        brightness: int | None = None,
        again: list[str] | None = None,
    ) -> None:
        """Start the show of a player, or change it. Without any light it ends."""
        async with self._lock:
            show = self.shows.get(queue_id)
            if choice is not None:
                if not self.lamps or show is None:
                    await self.async_refresh()
                choice = {key: mode for key, mode in choice.items() if self.lamps_of(key)}
            if show is None:
                if not choice:
                    raise self._error("lights_nothing_chosen")
                show = await self._new_show(queue_id)
                show.choice = choice
                self.shows[queue_id] = show
                if (queue := self.manager.queues.get(queue_id)) is not None:
                    await show.follow(queue)
                show.start()
            elif choice is not None:
                if not choice:
                    await self._end(queue_id)
                    return
                show.choice = choice
                show.replan()
            if strength is not None:
                show.strength = strength
            if brightness is not None:
                show.brightness = brightness
            if again:
                show.out -= set(again)
                show.replan()
            show.tune()
            self._last[queue_id] = {
                "choice": show.choice,
                "strength": show.strength,
                "brightness": show.brightness,
            }
            await self._save()
        self.changed(show)

    async def _new_show(self, queue_id: str) -> Show:
        used = {show.identity for show in self.shows.values()}
        try:
            identity = next((entry for entry in self._identities if entry not in used), None)
            if identity is None:
                identity = new_identity()
                self._identities.append(identity)
                await self._save_keys()
            self._client_ids.add(identity_id(identity))
        except ImportError as err:
            raise self._error("lights_failed", str(err)) from err
        show = Show(self, queue_id, identity)
        last = self._last.get(queue_id) or {}
        show.strength = last.get("strength", 50)
        show.brightness = last.get("brightness", 100)
        return show

    async def async_stop(self, queue_id: str) -> None:
        async with self._lock:
            await self._end(queue_id)

    async def _end(self, queue_id: str) -> None:
        show = self.shows.get(queue_id)
        if show is None:
            return
        try:
            await show.stop()
        finally:
            self.shows.pop(queue_id, None)
            self.changed()

    @callback
    def end_soon(self, show: Show) -> None:
        """A show found out itself that it is over."""
        self.manager.entry.async_create_background_task(
            self.hass, self.async_stop(show.queue_id), "cloudless_mixtape_lights_end"
        )

    async def async_take_over(self, queue_id: str) -> None:
        """End somebody else's stream to a bridge, as asked for."""
        if (show := self.shows.get(queue_id)) is None:
            raise self._error("lights_not_running")
        show.take_over |= set(show.blocked)
        show.blocked.clear()
        show.replan()
        self.changed(show)

    async def async_moved(self, source_id: str, target_id: str) -> None:
        """The music moved to another player, and the lights move along."""
        async with self._lock:
            if (show := self.shows.pop(source_id, None)) is None:
                return
            if target_id in self.shows:
                await self._end(target_id)
            self.shows[target_id] = show
            await show.move(target_id)
        self.changed(show)

    async def async_queue_changed(self, queue: QueueInfo) -> None:
        if (show := self.shows.get(queue.queue_id)) is not None:
            await show.follow(queue)

    # ------------------------------------------------------------------- songs

    async def song(self, song_id: int) -> tuple[int, SongMemory | None]:
        return await self.hass.async_add_executor_job(self._songs.song, song_id)

    async def remember(self, song_id: int, memory: SongMemory) -> None:
        await self.hass.async_add_executor_job(self._songs.remember, song_id, memory)

    async def async_adjust(self, song_id: int, steps: int | None) -> int:
        """How much calmer or stronger the show of a song is, for everybody. Without steps only asks."""
        if steps is None:
            return (await self.song(song_id))[0]
        steps = await self.hass.async_add_executor_job(self._songs.adjust, song_id, steps)
        for queue_id, show in self.shows.items():
            if (self.manager.songs.get(queue_id) or {}).get("song_id") == song_id:
                show.adjust = steps
                show.tune()
        return steps

    # ---------------------------------------------------------------- settings

    async def async_settings(self, changes: dict[str, Any]) -> None:
        if "include_off" in changes:
            self.include_off = changes["include_off"]
        if "pause_seconds" in changes:
            self.pause_seconds = changes["pause_seconds"]
        if "hidden" in changes:
            self._hidden = set(changes["hidden"])
        if (key := changes.get("area")) is not None:
            if "mode" in changes:
                if changes["mode"] is None:
                    self._area_modes.pop(key, None)
                else:
                    self._area_modes[key] = changes["mode"]
            if "offset" in changes:
                self._offsets[key] = changes["offset"]
        await self._save()
        self._replan()

    def _replan(self) -> None:
        for show in self.shows.values():
            show.replan()
        self.changed()

    async def async_save_area(self, name: str, lamps: list[str], key: str | None = None) -> str:
        """An area of one's own, with any lights."""
        if key is not None and all(area["key"] != key for area in self._own_areas):
            raise self._error("lights_unknown_area")
        area = _clean_area({"key": key or f"own:{uuid.uuid4().hex[:12]}", "name": name, "lamps": lamps})
        if area is None:
            raise self._error("lights_nothing_chosen")
        self._own_areas = [entry for entry in self._own_areas if entry["key"] != area["key"]] + [area]
        self._own_areas.sort(key=lambda entry: entry["name"].casefold())
        await self._save()
        self._replan()
        return area["key"]

    async def async_delete_area(self, key: str) -> None:
        self._own_areas = [area for area in self._own_areas if area["key"] != key]
        self._area_modes.pop(key, None)
        self._offsets.pop(key, None)
        self._hidden.discard(key)
        for queue_id, show in list(self.shows.items()):
            if show.choice.pop(key, None) is not None and not show.choice:
                await self.async_stop(queue_id)
        await self._save()
        self._replan()

    async def async_save_mode(self, values: dict[str, Any]) -> str:
        """Change a mode, or make a new one when it has no id yet."""
        mode_id = values.get("id") or f"own:{uuid.uuid4().hex[:12]}"
        if mode_id not in MODES and values.get("id") and mode_id not in self._modes:
            raise self._error("lights_unknown_mode")
        base = self.mode(mode_id).as_dict() if values.get("id") else MODES[DEFAULT_MODE].as_dict()
        mode = read_mode({**base, **values, "id": mode_id})
        if mode is None or (mode_id not in MODES and not mode.name):
            raise self._error("lights_unknown_mode")
        self._modes[mode_id] = mode
        await self._save()
        self._replan()
        return mode_id

    async def async_delete_mode(self, mode_id: str) -> None:
        """Remove an own mode, or put one that comes along back to how it was."""
        self._modes.pop(mode_id, None)
        if mode_id not in MODES:
            self._area_modes = {key: mode for key, mode in self._area_modes.items() if mode != mode_id}
        await self._save()
        self._replan()

    async def async_pair(self, bridge_id: str) -> bool:
        """One try to pair with a bridge. False while nobody pressed its button."""
        host = next(
            (
                str(entry.data.get("host") or "")
                for entry in self.hass.config_entries.async_entries("hue")
                if entry.unique_id == bridge_id
            ),
            "",
        )
        if not host:
            raise self._error("bridge_unreachable")
        try:
            self._keys[bridge_id] = await pair(self.session, host)
        except HueError as err:
            if err.key == "bridge_button":
                return False
            raise self._error(err.key, str(err)) from err
        await self._save_keys()
        await self.async_refresh(force=True)
        self._replan()
        return True

    async def async_unpair(self, bridge_id: str) -> None:
        self._keys.pop(bridge_id, None)
        await self._save_keys()
        await self.async_refresh()
        self._replan()

    def _error(self, key: str, detail: str | None = None) -> Exception:
        from ..manager import MixtapeError

        return MixtapeError(key, detail)

    # -------------------------------------------------------------------- view

    async def async_view(self, queue_id: str | None) -> dict[str, Any]:
        """Everything the window of a player and the settings show."""
        await self.async_refresh()
        show = self.shows.get(queue_id or "")
        elsewhere = {lamp: other.queue_id for other in self.shows.values() if other is not show for lamp in other.held}
        modes = {**MODES, **self._modes}
        return {
            "modes": [
                {**mode.as_dict(), "own": mode.id not in MODES, "changed": mode.id in self._modes and mode.id in MODES}
                for mode in modes.values()
            ],
            "areas": [
                {
                    **area,
                    "hidden": area["key"] in self._hidden,
                    "mode": self._area_modes.get(area["key"]) or DEFAULT_MODE,
                    "offset": self.offset(area["key"]),
                }
                for area in (*({**area, "kind": house.OWN} for area in self._own_areas), *self.areas)
            ],
            "lamps": [
                {
                    "id": lamp.id,
                    "name": lamp.name,
                    "fast": lamp.bridge is not None,
                    "player_id": elsewhere.get(lamp.id),
                }
                for lamp in sorted(self.lamps.values(), key=lambda lamp: lamp.name.casefold())
            ],
            "bridges": [
                {"id": entry.unique_id, "name": entry.title, "paired": entry.unique_id in self._keys}
                for entry in self.hass.config_entries.async_entries("hue")
                if entry.unique_id and entry.data.get("api_version") == 2
            ],
            "include_off": self.include_off,
            "pause_seconds": self.pause_seconds,
            "pause_choices": list(PAUSE_CHOICES),
            "max_fast": MAX_STREAMED,
            "last": self._last.get(queue_id or ""),
            "show": self._show_view(show) if show else None,
        }

    def _show_view(self, show: Show) -> dict[str, Any]:
        zones = show.zones if show.held else show.plan()
        problem = next(iter(show.blocked.values()), None) or show.problem
        return {
            "state": show.state,
            "choice": show.choice,
            "strength": show.strength,
            "brightness": show.brightness,
            "stage": show.stage,
            "zones": [{"key": zone.key, "fast": zone.streamed, "slow": zone.slow} for zone in zones],
            "out": sorted(show.out),
            "problem": {"key": problem[0], "detail": problem[1]} if problem else None,
        }

    def find_choice(self, wanted: list[str], mode: str | None) -> dict[str, str]:
        """Areas and lights as an automation names them, by name or id, each with its mode."""
        by_name = {area["name"].casefold(): area["key"] for area in (*self.areas, *self._own_areas)}
        chosen: dict[str, str] = {}
        for entry in wanted:
            key = entry if self.lamps_of(entry) else by_name.get(entry.strip().casefold())
            if key is None and self.lamps_of(f"area:{entry}"):
                key = f"area:{entry}"
            if key is None:
                raise self._error("lights_unknown_area", entry)
            chosen[key] = mode or self._area_modes.get(key) or DEFAULT_MODE
        return chosen

    def find_mode(self, wanted: str) -> str:
        for mode in (*self._modes.values(), *MODES.values()):
            if wanted == mode.id or (mode.name and wanted.strip().casefold() == mode.name.casefold()):
                return mode.id
        raise self._error("lights_unknown_mode", wanted)

    def last_choice(self, queue_id: str) -> dict[str, str]:
        return dict((self._last.get(queue_id) or {}).get("choice") or {})


def _clean_area(raw: Any) -> dict[str, Any] | None:
    if not isinstance(raw, dict):
        return None
    name = str(raw.get("name") or "").strip()[:NAME_MAX]
    key = str(raw.get("key") or "")
    lamps = [lamp for lamp in raw.get("lamps") or [] if isinstance(lamp, str) and lamp.startswith("light.")]
    if not name or not key or not lamps:
        return None
    return {"key": key, "name": name, "lamps": list(dict.fromkeys(lamps))}
