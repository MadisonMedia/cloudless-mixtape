"""Active kept groups: a kept group that plays together, held together by Mixtape.

Music Assistant only groups speakers it can reach and drops one that goes away. Mixtape remembers
who belongs to an active group (the wanted members), shows the missing ones, brings a speaker back
when it can be reached again and plays nothing else, and notices changes made by hand.
"""

from __future__ import annotations

import asyncio
import logging
import time
from typing import TYPE_CHECKING, Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, State, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.event import async_track_state_change_event

if TYPE_CHECKING:
    from .manager import MixtapeManager

_LOGGER = logging.getLogger(__name__)

SETTING_ACTIVE_GROUPS = "active_groups"  # {leader entity id: {"group_id", "members": [wanted members]}}
SETTLE = 1.0  # seconds to wait after a change before looking, so a burst of changes is one look
JOIN_GRACE = 15.0  # seconds a speaker we asked to join may take before it shows in the group
BUSY = ("playing", "paused", "buffering")


class GroupKeeper:
    """Keeps the active kept groups of one Mixtape."""

    def __init__(self, manager: MixtapeManager) -> None:
        self.manager = manager
        self.hass: HomeAssistant = manager.hass
        self.active: dict[str, dict[str, Any]] = {}
        self.waiting: dict[str, list[str]] = {}  # leader -> wanted members that play something else
        self._seen: dict[str, set[str]] = {}  # leader -> who was in its live group at the last look
        self._joining: dict[str, float] = {}  # member -> until when we wait for a join we asked for
        self._leaving: dict[str, float] = {}  # member -> until when we wait for a leave we asked for
        self._unsub: Any = None
        self._handle: asyncio.TimerHandle | None = None
        self._lock = asyncio.Lock()

    # ----------------------------------------------------------------- lifecycle

    async def async_load(self) -> None:
        raw = await self.hass.async_add_executor_job(self.manager.library.get_setting, SETTING_ACTIVE_GROUPS, {})
        self.active = {}
        for leader, entry in (raw or {}).items():
            if not isinstance(entry, dict) or not isinstance(leader, str):
                continue
            members = [m for m in entry.get("members") or [] if isinstance(m, str) and m.startswith("media_player.")]
            if leader in members and entry.get("group_id"):
                self.active[leader] = {"group_id": str(entry["group_id"]), "members": members}
        self.watch()
        self.schedule()

    @callback
    def stop(self) -> None:
        if self._unsub is not None:
            self._unsub()
            self._unsub = None
        if self._handle is not None:
            self._handle.cancel()
            self._handle = None

    @callback
    def watch(self) -> None:
        """Follow the speakers of every kept group, and of every active one."""
        if self._unsub is not None:
            self._unsub()
        entities = {member for group in self.manager.saved_groups for member in group["members"]}
        for leader, entry in self.active.items():
            entities.add(leader)
            entities.update(entry["members"])
        self._unsub = async_track_state_change_event(self.hass, sorted(entities), self._changed) if entities else None

    @callback
    def _changed(self, _event: Event[EventStateChangedData]) -> None:
        self.schedule()

    @callback
    def schedule(self) -> None:
        """Look at the groups soon; several changes in a row become one look."""
        if self._handle is not None:
            self._handle.cancel()
        if SETTLE <= 0:
            self._handle = None
            self.hass.async_create_task(self.async_evaluate())
            return
        self._handle = self.hass.loop.call_later(SETTLE, lambda: self.hass.async_create_task(self.async_evaluate()))

    # -------------------------------------------------------------------- states

    def _state(self, entity_id: str) -> State | None:
        return self.hass.states.get(entity_id)

    def reachable(self, entity_id: str) -> bool:
        state = self._state(entity_id)
        return state is not None and state.state not in (STATE_UNAVAILABLE, STATE_UNKNOWN)

    def busy(self, entity_id: str) -> bool:
        state = self._state(entity_id)
        return state is not None and state.state in BUSY

    def live(self, leader: str) -> list[str]:
        """The members of the group a player leads right now, itself first; alone it is only itself."""
        state = self._state(leader)
        members = state.attributes.get("group_members") if state is not None else None
        if isinstance(members, list) and len(members) > 1 and members[0] == leader:
            return [m for m in members if isinstance(m, str)]
        return [leader]

    def leader_of(self, entity_id: str) -> str | None:
        """Who leads the group a player is in, if it is in one."""
        state = self._state(entity_id)
        members = state.attributes.get("group_members") if state is not None else None
        if isinstance(members, list) and len(members) > 1 and entity_id in members:
            return str(members[0])
        return None

    def _saved(self, group_id: str) -> dict[str, Any] | None:
        return next((group for group in self.manager.saved_groups if group["id"] == group_id), None)

    def _joining_now(self, member: str) -> bool:
        return self._pending(self._joining, member)

    def _leaving_now(self, member: str) -> bool:
        return self._pending(self._leaving, member)

    @staticmethod
    def _pending(waits: dict[str, float], member: str) -> bool:
        until = waits.get(member)
        if until is None:
            return False
        if until < time.monotonic():
            waits.pop(member, None)
            return False
        return True

    # ------------------------------------------------------------------- actions

    async def _join(self, leader: str, members: list[str]) -> None:
        if not members:
            return
        until = time.monotonic() + JOIN_GRACE
        for member in members:
            self._joining[member] = until
        try:
            await self.hass.services.async_call(
                "media_player", "join", {"entity_id": leader, "group_members": members}, blocking=True
            )
        except Exception as err:
            _LOGGER.warning("Could not join %s to %s: %s", members, leader, err)
            for member in members:
                self._joining.pop(member, None)

    async def _unjoin(self, member: str) -> None:
        self._leaving[member] = time.monotonic() + JOIN_GRACE
        try:
            await self.hass.services.async_call("media_player", "unjoin", {"entity_id": member}, blocking=True)
        except Exception as err:
            _LOGGER.warning("Could not take %s out of its group: %s", member, err)

    async def async_activate(self, group_id: str) -> str:
        """Bring a kept group together. Returns its leader."""
        group = self._saved(group_id)
        if group is None:
            raise KeyError(group_id)
        usable = [member for member in group["members"] if self.reachable(member)]
        if not usable:
            raise LookupError("group_unreachable")
        leader = next((member for member in usable if self.busy(member)), usable[0])
        async with self._lock:
            # a speaker can only be in one active group
            for other in [key for key, entry in self.active.items() if key != leader]:
                if set(self.active[other]["members"]) & set(group["members"]):
                    self._end(other)
            self.active[leader] = {"group_id": group_id, "members": list(group["members"])}
            present = set(self.live(leader))
            joins = [m for m in usable if m != leader and m not in present and not self.busy(m)]
            self._seen[leader] = present
            await self._save()
        await self._join(leader, joins)
        await self.manager.async_use_group(group_id)
        self.watch()
        self.schedule()
        return leader

    async def async_adopt(self, leader: str) -> None:
        """Keep the wanted members of an active group as the kept group."""
        entry = self.active.get(leader)
        group = self._saved(entry["group_id"]) if entry else None
        if entry is None or group is None:
            raise KeyError(leader)
        await self.manager.async_save_group(group["name"], entry["members"], group["id"])

    async def async_reset(self, leader: str) -> None:
        """Back to the kept members: the missing ones come in, the extra ones leave."""
        entry = self.active.get(leader)
        group = self._saved(entry["group_id"]) if entry else None
        if entry is None or group is None:
            raise KeyError(leader)
        live = self.live(leader)
        async with self._lock:
            entry["members"] = list(group["members"])
            if leader not in entry["members"]:
                entry["members"].insert(0, leader)
            await self._save()
        joins = [m for m in group["members"] if m != leader and m not in live and self.reachable(m)]
        await self._join(leader, joins)
        for member in live:
            if member != leader and member not in group["members"]:
                await self._unjoin(member)
        self.schedule()

    async def async_dissolve(self, leader: str) -> None:
        """Split a group up on purpose: everyone leaves the leader, and the group is no longer active."""
        async with self._lock:
            members = [m for m in self.live(leader) if m != leader]
            self._end(leader)
            await self._save()
        for member in members:
            await self._unjoin(member)
        self.watch()
        async_dispatcher_send(self.hass, self.manager.signal)

    async def async_rejoin(self, leader: str, member: str) -> None:
        """Bring back a member that plays something else meanwhile."""
        entry = self.active.get(leader)
        if entry is None or member not in entry["members"]:
            raise KeyError(member)
        await self._join(leader, [member])
        self.schedule()

    async def async_drop(self, leader: str, member: str) -> None:
        """Take a member out of an active group, also one that cannot be reached."""
        entry = self.active.get(leader)
        if entry is None or member not in entry["members"] or member == leader:
            raise KeyError(member)
        async with self._lock:
            entry["members"].remove(member)
            if member in self.waiting.get(leader, []):
                self.waiting[leader].remove(member)
            await self._save()
        if member in self.live(leader):
            await self._unjoin(member)
        async_dispatcher_send(self.hass, self.manager.signal)
        self.schedule()

    async def async_saved_changed(self, before: dict[str, Any] | None, after: dict[str, Any]) -> None:
        """A kept group was edited: an active one without changes by hand follows at once."""
        self.watch()
        if before is None:
            self.schedule()
            return
        for leader, entry in list(self.active.items()):
            if entry["group_id"] != after["id"] or set(entry["members"]) != set(before["members"]):
                continue
            live = self.live(leader)
            async with self._lock:
                entry["members"] = list(after["members"])
                if leader not in entry["members"]:
                    entry["members"].insert(0, leader)
                await self._save()
            joins = [
                m for m in after["members"] if m != leader and m not in live and self.reachable(m) and not self.busy(m)
            ]
            await self._join(leader, joins)
            for member in live:
                if member != leader and member not in after["members"]:
                    await self._unjoin(member)
        self.schedule()

    async def async_saved_deleted(self, group_id: str) -> None:
        async with self._lock:
            for leader in [key for key, entry in self.active.items() if entry["group_id"] == group_id]:
                self._end(leader)
            await self._save()
        self.watch()
        async_dispatcher_send(self.hass, self.manager.signal)

    # ------------------------------------------------------------------- looking

    async def async_evaluate(self) -> None:
        """Compare what plays together with what should, and act on the difference."""
        self._handle = None
        if self.manager._stopping:
            return
        joins: list[tuple[str, list[str]]] = []
        changed = False
        async with self._lock:
            # A live group that is exactly a kept group becomes active by itself
            for group in self.manager.saved_groups:
                if any(entry["group_id"] == group["id"] for entry in self.active.values()):
                    continue
                for member in group["members"]:
                    live = self.live(member)
                    if len(live) > 1 and live[0] == member and set(live) == set(group["members"]):
                        self.active[member] = {"group_id": group["id"], "members": list(group["members"])}
                        self._seen[member] = set(live)
                        changed = True
                        self.hass.async_create_task(self.manager.async_use_group(group["id"]))
                        break

            for leader, entry in list(self.active.items()):
                if self._saved(entry["group_id"]) is None:
                    self._end(leader)
                    changed = True
                    continue
                # the leader joined another group: this one is over
                other = self.leader_of(leader)
                if other is not None and other != leader:
                    self._end(leader)
                    changed = True
                    continue
                live = self.live(leader)
                seen = self._seen.get(leader, set(live))
                wanted = entry["members"]
                # The leader stands alone because reachable members left it: they are no longer wanted.
                # Only when nobody else is wanted any more (not even a speaker that is away) is it over;
                # a deliberate split goes through async_dissolve.
                left = [m for m in seen if m != leader and m not in live and self.reachable(m)]
                if len(live) == 1 and left and not any(self._joining_now(m) for m in left):
                    for member in left:
                        if member in wanted:
                            wanted.remove(member)
                    changed = True
                    if wanted == [leader] or not [m for m in wanted if m != leader]:
                        self._end(leader)
                        continue
                # someone came in by hand (not one we just asked to leave)
                for member in live:
                    self._joining.pop(member, None)
                    if member not in wanted and not self._leaving_now(member):
                        wanted.append(member)
                        changed = True
                for member in list(self._leaving):
                    if member not in live:
                        self._leaving.pop(member, None)
                waiting: list[str] = []
                for member in list(wanted):
                    if member == leader or member in live or self._joining_now(member):
                        continue
                    if not self.reachable(member):
                        continue  # stays wanted, and shows as missing
                    if member in seen:
                        # it was in the group and left by hand: no longer wanted
                        wanted.remove(member)
                        changed = True
                        continue
                    if self.busy(member):
                        waiting.append(member)
                    else:
                        joins.append((leader, [member]))
                self._seen[leader] = set(live)
                if self.waiting.get(leader, []) != waiting:
                    self.waiting[leader] = waiting
                    changed = True
            if changed:
                await self._save()
        for leader, members in joins:
            await self._join(leader, members)
        if changed or joins:
            self.watch()
            async_dispatcher_send(self.hass, self.manager.signal)

    @callback
    def _end(self, leader: str) -> None:
        self.active.pop(leader, None)
        self.waiting.pop(leader, None)
        self._seen.pop(leader, None)

    async def _save(self) -> None:
        data = {
            leader: {"group_id": entry["group_id"], "members": list(entry["members"])}
            for leader, entry in self.active.items()
        }
        await self.hass.async_add_executor_job(self.manager.library.set_setting, SETTING_ACTIVE_GROUPS, data)

    # ------------------------------------------------------------------ snapshot

    def snapshot(self) -> list[dict[str, Any]]:
        result = []
        for leader, entry in self.active.items():
            group = self._saved(entry["group_id"])
            if group is None:
                continue
            result.append(
                {
                    "leader": leader,
                    "group_id": entry["group_id"],
                    "members": list(entry["members"]),
                    "added": [m for m in entry["members"] if m not in group["members"]],
                    "removed": [m for m in group["members"] if m not in entry["members"]],
                    "waiting": list(self.waiting.get(leader, [])),
                }
            )
        return result
