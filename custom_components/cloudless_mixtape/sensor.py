"""A sensor that shows how many songs Mixtape knows and whether it is in step."""

from __future__ import annotations

from datetime import UTC, datetime
from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .const import DOMAIN, NAME, SIGNAL_PLAYERS
from .manager import MixtapeManager


async def async_setup_entry(
    hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddConfigEntryEntitiesCallback
) -> None:
    manager: MixtapeManager = entry.runtime_data
    async_add_entities([LibrarySensor(manager, entry)])
    known: set[str] = set()

    @callback
    def add_player(queue_id: str) -> None:
        if queue_id not in known and queue_id in manager.queues:
            known.add(queue_id)
            async_add_entities([PlayerSensor(manager, entry, queue_id)])

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_PLAYERS.format(entry.entry_id), add_player))
    for queue_id in list(manager.queues):
        add_player(queue_id)


def _device(entry: ConfigEntry) -> DeviceInfo:
    return DeviceInfo(
        identifiers={(DOMAIN, entry.entry_id)}, name=NAME, manufacturer="Cloudless", entry_type=DeviceEntryType.SERVICE
    )


class PlayerSensor(SensorEntity):
    """The rating of the song a player plays, in stars, with heart and Rotation as attributes.

    Rating and heart are those of the profile the player plays for.
    """

    _attr_has_entity_name = True
    _attr_translation_key = "player"
    _attr_should_poll = False
    _attr_icon = "mdi:star"

    def __init__(self, manager: MixtapeManager, entry: ConfigEntry, queue_id: str) -> None:
        self._manager = manager
        self._queue_id = queue_id
        self._attr_unique_id = f"{entry.entry_id}_player_{queue_id}"
        self._attr_translation_placeholders = {"player": manager.queues[queue_id].name}
        self._attr_device_info = _device(entry)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self._manager.signal, self._updated))

    @callback
    def _updated(self) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> float | None:
        song = self._manager.song_view(self._queue_id, self._manager.player_profile(self._queue_id))
        if not song or song["rating"] is None:
            return None
        return song["rating"] / 20

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        profile = self._manager.player_profile(self._queue_id)
        state = self._manager.player_state(self._queue_id, profile) or {}
        song = state.get("song") or {}
        rotation = state.get("rotation")
        return {
            "player_id": self._queue_id,
            "media_player": state.get("entity_id"),
            "title": song.get("title"),
            "artists": song.get("artists"),
            "song_id": song.get("song_id"),
            "rating": song.get("rating"),
            "favorite": song.get("favorite"),
            "in_library": song.get("in_library"),
            "rotation": rotation is not None,
            "preset": rotation["preset"] if rotation else None,
            "profile": self._manager.profile_name(profile),
        }


class LibrarySensor(SensorEntity):
    """Songs in the library, with the state of the comparison as attributes."""

    _attr_has_entity_name = True
    _attr_translation_key = "library"
    _attr_should_poll = False
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_entity_category = EntityCategory.DIAGNOSTIC
    _attr_icon = "mdi:cassette"

    def __init__(self, manager: MixtapeManager, entry: ConfigEntry) -> None:
        self._manager = manager
        self._attr_unique_id = f"{entry.entry_id}_library"
        self._attr_device_info = _device(entry)

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, self._manager.signal, self._updated))

    @callback
    def _updated(self) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> int:
        return self._manager.stats.in_library

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        manager, stats = self._manager, self._manager.stats
        last_sync = manager.last_sync
        return {
            "connected": manager.connected,
            "syncing": manager.syncing,
            "last_sync": datetime.fromtimestamp(last_sync, UTC).isoformat() if last_sync else None,
            "token_expires": (
                datetime.fromtimestamp(manager.token_expires, UTC).isoformat() if manager.token_expires else None
            ),
            "known_songs": stats.songs,
            "favorites": stats.favorites,
            "rated": stats.rated,
            "not_in_library": stats.unlinked,
            "plays": stats.plays,
            "error": manager.last_error,
        }
