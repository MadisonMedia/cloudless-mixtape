"""The party: start and end it from Mixtape, and end it by itself once nobody uses it any more.

Music Assistant's Party plugin does the guests' part. Mixtape switches their access on and off there and
keeps what the plugin does not know: who may do that, and when the party was used last.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from dataclasses import asdict
from datetime import datetime, timedelta
import logging
import time
from typing import TYPE_CHECKING, Any

from homeassistant.auth.models import User
from homeassistant.core import callback
from homeassistant.helpers.event import async_track_time_interval

from .core.backend import BackendError
from .core.engine import UPCOMING_KEEP
from .core.models import PartyInfo

if TYPE_CHECKING:
    from .manager import MixtapeManager

_LOGGER = logging.getLogger(__name__)

SETTING_PARTY = "party"  # {"idle_hours": int, "denied": [profile], "view": str | None, "code_size": str}
SETTING_PARTY_STATE = "party_state"  # {"active": bool, "queue_id": str | None, "last_used": int}

IDLE_HOURS = 6
IDLE_CHOICES = (1, 2, 3, 6, 12, 24, 0)  # 0: only ends by hand
VIEWS = ("cover", "karaoke", "stage", "poster")
CODE_SIZES = ("small", "medium", "large")
CODE_SIZE = "medium"
CHECK_EVERY = timedelta(minutes=5)
RELOAD_TIME = 10.0  # seconds: the plugin loads anew after a change of its settings and is gone meanwhile
RELOAD_WAIT = 0.5


class Party:
    """The party of one Mixtape."""

    def __init__(self, manager: MixtapeManager) -> None:
        self._manager = manager
        self._lock = asyncio.Lock()
        self._unsub: Callable[[], None] | None = None
        self._idle_hours = IDLE_HOURS
        self._denied: set[int] = set()
        self._view: str | None = None  # None: as the plugin says, with karaoke or without
        self._code_size = CODE_SIZE
        self._active = False
        self._queue_id: str | None = None
        self._last_used = 0.0
        self._saved = 0.0
        self._changed: float | None = None  # when we last changed the plugin's settings
        self._wishes: set[tuple[str, str]] | None = None  # what guests asked for, as last seen: (item, how)

    async def async_load(self) -> None:
        settings = await self._get(SETTING_PARTY)
        hours = settings.get("idle_hours")
        self._idle_hours = hours if isinstance(hours, int) and 0 <= hours <= 168 else IDLE_HOURS
        self._denied = {entry for entry in settings.get("denied") or [] if isinstance(entry, int)}
        self._view = settings.get("view") if settings.get("view") in VIEWS else None
        self._code_size = settings.get("code_size") if settings.get("code_size") in CODE_SIZES else CODE_SIZE
        state = await self._get(SETTING_PARTY_STATE)
        self._active = bool(state.get("active"))
        self._queue_id = state.get("queue_id")
        self._last_used = self._saved = float(state.get("last_used") or 0)
        self._unsub = async_track_time_interval(self._manager.hass, self.async_check, CHECK_EVERY)

    @callback
    def stop(self) -> None:
        if self._unsub is not None:
            self._unsub()
            self._unsub = None

    async def _get(self, key: str) -> dict[str, Any]:
        stored = await self._manager.hass.async_add_executor_job(self._manager.library.get_setting, key, {})
        return stored if isinstance(stored, dict) else {}

    async def _put(self, key: str, value: dict[str, Any]) -> None:
        await self._manager.hass.async_add_executor_job(self._manager.library.set_setting, key, value)

    async def _save_state(self) -> None:
        self._saved = self._last_used
        await self._put(
            SETTING_PARTY_STATE,
            {"active": self._active, "queue_id": self._queue_id, "last_used": int(self._last_used)},
        )

    # ------------------------------------------------------------------- rights

    def may(self, user: User, profile: int) -> bool:
        """Whether a person may start, end and set up the party. Everybody may unless an admin took it away."""
        return user.is_admin or profile not in self._denied

    async def async_rights(self, denied: list[int] | None = None) -> dict[str, Any]:
        if denied is not None:
            known = {entry["id"] for entry in self._manager.profiles}
            self._denied = set(denied) & known
            await self._save_settings()
        return {"denied": sorted(self._denied)}

    async def _save_settings(self) -> None:
        await self._put(
            SETTING_PARTY,
            {
                "idle_hours": self._idle_hours,
                "denied": sorted(self._denied),
                "view": self._view,
                "code_size": self._code_size,
            },
        )

    # -------------------------------------------------------------------- party

    async def async_view(self, user: User, profile: int, watching: bool = False) -> dict[str, Any] | None:
        """The party for the card; None without the plugin. `watching`: a screen shows the party view."""
        party = await self._read()
        if party is None:
            return None
        await self._note(party, watching)
        data = asdict(party)
        data["player_id"] = data.pop("queue_id")
        view = self._view or ("karaoke" if party.karaoke else "cover")
        return {
            **data,
            "karaoke": view == "karaoke",
            "view": view,
            "code_size": self._code_size,
            "can_manage": self.may(user, profile),
            "idle_hours": self._idle_hours,
            "idle_choices": list(IDLE_CHOICES),
        }

    async def _note(self, party: PartyInfo, watching: bool) -> None:
        """Keep up with changes made in Music Assistant. A party started there is not ours to end."""
        if not self._active:
            return
        if party.url is None:
            self._active = False
            await self._save_state()
            return
        moved = self._queue_id != party.queue_id
        self._queue_id = party.queue_id
        queue = self._manager.queues.get(party.queue_id or "")
        if watching and queue is not None and queue.state == "playing":
            self._last_used = time.time()
        if moved or self._last_used - self._saved >= CHECK_EVERY.total_seconds():
            await self._save_state()

    async def async_start(self, queue_id: str, preset: int | None, profile: int) -> None:
        """Let guests in, on this player. With a preset, Rotation fills the queue behind their requests."""
        async with self._lock:
            await self._change({"enable_guest_access": True, "mode": "venue", "player": queue_id})
            party = await self._read()
            if party is None or party.url is None:
                raise self._error("backend_failed", "The Party plugin did not start")
            self._active, self._queue_id = True, queue_id
            self._last_used = time.time()
            self._wishes = set()
            await self._save_state()
        if preset is not None and self._manager.engine.session(queue_id) is None:
            await self._manager.async_start_rotation(queue_id, preset, None, UPCOMING_KEEP, profile)

    async def async_end(self) -> None:
        """Send all guests away. The music plays on."""
        async with self._lock:
            await self._change({"enable_guest_access": False})
            self._active = False
            await self._save_state()

    async def async_set_up(self, own: dict[str, Any], values: dict[str, Any]) -> None:
        """Change what Mixtape keeps itself (`own`) and the settings of the plugin (`values`)."""
        if "karaoke_mode" in values:
            own = {"view": None, **own}  # an older card only knows karaoke, which the plugin keeps
        self._idle_hours = own.get("idle_hours", self._idle_hours)
        self._view = own.get("view", self._view)
        self._code_size = own.get("code_size", self._code_size)
        if own:
            await self._save_settings()
        if values:
            async with self._lock:
                await self._change(values)

    async def _change(self, values: dict[str, Any]) -> None:
        backend = self._backend()
        try:
            if not await backend.set_party(values):
                raise self._error("party_missing", "Music Assistant's Party plugin is off")
        except BackendError as err:
            raise self._error("backend_failed", str(err)) from err
        self._changed = time.monotonic()

    async def _read(self) -> PartyInfo | None:
        """The party as it is, waiting for the plugin while it loads anew."""
        backend = self._backend()
        try:
            while (party := await backend.party()) is None:
                if self._changed is None or time.monotonic() - self._changed > RELOAD_TIME:
                    break
                await asyncio.sleep(RELOAD_WAIT)
            return party
        except BackendError as err:
            raise self._error("backend_failed", str(err)) from err

    def _backend(self) -> Any:
        if self._manager.backend is None:
            raise self._error("backend_failed", "Not connected")
        return self._manager.backend

    def _error(self, key: str, detail: str) -> Exception:
        from .manager import MixtapeError

        return MixtapeError(key, detail)

    # ---------------------------------------------------------------- idleness

    async def async_queue_changed(self, queue_id: str) -> None:
        """A guest's new request, or one moved ahead, is use of the party."""
        if not self._active or queue_id != self._queue_id or self._manager.backend is None:
            return
        try:
            items = await self._manager.backend.queue_items(queue_id)
        except BackendError:
            return
        wishes = {(item.item_id, item.guest) for item in items if item.guest}
        if self._wishes is not None and wishes - self._wishes:
            self._last_used = time.time()
        self._wishes = wishes

    async def async_check(self, _now: datetime | None = None) -> None:
        """End the party once nobody used it for as long as it was set to."""
        if not self._active or self._manager.backend is None:
            return
        if self._idle_hours and time.time() - self._last_used >= self._idle_hours * 3600:
            try:
                await self.async_end()
            except Exception as err:
                _LOGGER.warning("Could not end the party, trying again later: %s", err)
            else:
                _LOGGER.info("The party ended: nobody used it for %s hours", self._idle_hours)
        elif self._last_used > self._saved:
            await self._save_state()
