"""Actions: rate songs and run Rotation from automations, dashboards and voice."""

from __future__ import annotations

from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import ATTR_ENTITY_ID
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv
import voluptuous as vol

from .const import DOMAIN
from .manager import MixtapeError, MixtapeManager, stars_to_rating

ATTR_SONG_ID = "song_id"
ATTR_STARS = "stars"
ATTR_CLEAR = "clear"
ATTR_FAVORITE = "favorite"
ATTR_PRESET = "preset"
ATTR_SETTINGS = "settings"
ATTR_DIRECTION = "direction"

SERVICE_RATE = "rate"
SERVICE_SET_FAVORITE = "set_favorite"
SERVICE_START_ROTATION = "start_rotation"
SERVICE_STOP_ROTATION = "stop_rotation"
SERVICE_SET_ROTATION = "set_rotation"
SERVICE_ADJUST_ROTATION = "adjust_rotation"
SERVICE_SYNC = "sync"
SERVICE_EXPORT = "export"
ATTR_FORMAT = "format"

ADJUST_STEP = 0.5

_SONG = {vol.Optional(ATTR_SONG_ID): cv.positive_int}


def _manager(hass: HomeAssistant) -> MixtapeManager:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_loaded")


def _error(err: MixtapeError) -> ServiceValidationError:
    return ServiceValidationError(
        translation_domain=DOMAIN, translation_key=err.key, translation_placeholders={"detail": str(err)}
    )


def _queues(manager: MixtapeManager, call: ServiceCall) -> list[str]:
    """The queues of the media players an action names."""
    entity_ids = call.data.get(ATTR_ENTITY_ID) or []
    if isinstance(entity_ids, str):
        entity_ids = [entity_ids]
    queues = []
    for entity_id in entity_ids:
        queue_id = manager.queue_for_entity(entity_id)
        if queue_id is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="unknown_player",
                translation_placeholders={"detail": entity_id},
            )
        queues.append(queue_id)
    return queues


async def _songs(manager: MixtapeManager, call: ServiceCall) -> list[int]:
    """The songs an action means: one by id, or what plays on the named players."""
    if ATTR_SONG_ID in call.data:
        return [call.data[ATTR_SONG_ID]]
    queues = _queues(manager, call)
    if not queues:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_target")
    return [await manager.async_song_for_queue(queue_id) for queue_id in queues]


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Register the actions once."""

    async def rate(call: ServiceCall) -> None:
        manager = _manager(hass)
        if not call.data.get(ATTR_CLEAR) and ATTR_STARS not in call.data:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_rating")
        rating = None if call.data.get(ATTR_CLEAR) else stars_to_rating(call.data[ATTR_STARS])
        try:
            for song_id in await _songs(manager, call):
                await manager.async_rate(song_id, rating)
        except MixtapeError as err:
            raise _error(err) from err

    async def set_favorite(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for song_id in await _songs(manager, call):
                await manager.async_set_favorite(song_id, call.data[ATTR_FAVORITE])
        except MixtapeError as err:
            raise _error(err) from err

    async def start_rotation(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for queue_id in _require_queues(manager, call):
                await manager.async_start_rotation(queue_id, call.data.get(ATTR_PRESET), call.data.get(ATTR_SETTINGS))
        except MixtapeError as err:
            raise _error(err) from err

    async def set_rotation(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for queue_id in _require_queues(manager, call):
                if manager.engine.session(queue_id) is None:
                    raise MixtapeError("rotation_not_running")
                await manager.async_start_rotation(queue_id, call.data.get(ATTR_PRESET), call.data.get(ATTR_SETTINGS))
        except MixtapeError as err:
            raise _error(err) from err

    async def adjust_rotation(call: ServiceCall) -> None:
        """More new or more older songs: move the steepness one step."""
        manager = _manager(hass)
        step = ADJUST_STEP if call.data[ATTR_DIRECTION] == "newer" else -ADJUST_STEP
        try:
            for queue_id in _require_queues(manager, call):
                session = manager.engine.session(queue_id)
                if session is None:
                    raise MixtapeError("rotation_not_running")
                await manager.async_start_rotation(queue_id, None, {"steepness": session.settings["steepness"] + step})
        except MixtapeError as err:
            raise _error(err) from err

    async def stop_rotation(call: ServiceCall) -> None:
        manager = _manager(hass)
        for queue_id in _require_queues(manager, call):
            await manager.async_stop_rotation(queue_id)

    async def sync(call: ServiceCall) -> None:
        await _manager(hass).async_sync()

    async def export(call: ServiceCall) -> ServiceResponse:
        """Write all songs into a file and say where it is."""
        return await _manager(hass).async_export(call.data[ATTR_FORMAT])

    def _require_queues(manager: MixtapeManager, call: ServiceCall) -> list[str]:
        queues = _queues(manager, call)
        if not queues:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_target")
        return queues

    def entity_schema(fields: dict[Any, Any]) -> vol.Schema:
        """The fields of an action plus an optional target. Who is meant is checked in the action itself."""
        return vol.Schema({**cv.ENTITY_SERVICE_FIELDS, **fields})

    hass.services.async_register(
        DOMAIN,
        SERVICE_RATE,
        rate,
        entity_schema(
            {
                **_SONG,
                vol.Optional(ATTR_STARS): vol.All(vol.Coerce(float), vol.Range(min=0, max=5)),
                vol.Optional(ATTR_CLEAR, default=False): cv.boolean,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN, SERVICE_SET_FAVORITE, set_favorite, entity_schema({**_SONG, vol.Required(ATTR_FAVORITE): cv.boolean})
    )
    rotation = {vol.Optional(ATTR_PRESET): vol.Any(cv.string, cv.positive_int), vol.Optional(ATTR_SETTINGS): dict}
    hass.services.async_register(DOMAIN, SERVICE_START_ROTATION, start_rotation, entity_schema(rotation))
    hass.services.async_register(DOMAIN, SERVICE_SET_ROTATION, set_rotation, entity_schema(rotation))
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADJUST_ROTATION,
        adjust_rotation,
        entity_schema({vol.Required(ATTR_DIRECTION): vol.In(["newer", "older"])}),
    )
    hass.services.async_register(DOMAIN, SERVICE_STOP_ROTATION, stop_rotation, entity_schema({}))
    hass.services.async_register(DOMAIN, SERVICE_SYNC, sync, vol.Schema({}))
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT,
        export,
        vol.Schema({vol.Optional(ATTR_FORMAT, default="json"): vol.In(["json", "csv"])}),
        supports_response=SupportsResponse.OPTIONAL,
    )
