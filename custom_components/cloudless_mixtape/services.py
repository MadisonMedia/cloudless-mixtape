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
from .core.models import ORIGIN_ACTION, ORIGIN_AUTOMATION, Actor
from .manager import EXPORT_FORMATS, MixtapeError, MixtapeManager, stars_to_rating

ATTR_SONG_ID = "song_id"
ATTR_STARS = "stars"
ATTR_CLEAR = "clear"
ATTR_FAVORITE = "favorite"
ATTR_PRESET = "preset"
ATTR_SETTINGS = "settings"
ATTR_DIRECTION = "direction"
ATTR_PROFILE = "profile"

SERVICE_RATE = "rate"
SERVICE_SET_FAVORITE = "set_favorite"
SERVICE_START_ROTATION = "start_rotation"
SERVICE_STOP_ROTATION = "stop_rotation"
SERVICE_SET_ROTATION = "set_rotation"
SERVICE_ADJUST_ROTATION = "adjust_rotation"
SERVICE_SYNC = "sync"
SERVICE_EXPORT = "export"
SERVICE_PLAY_TAG = "play_tag"
SERVICE_START_LIGHTS = "start_light_show"
SERVICE_STOP_LIGHTS = "stop_light_show"
ATTR_AREAS = "areas"
ATTR_MODE = "mode"
ATTR_STRENGTH = "strength"
ATTR_BRIGHTNESS = "brightness"
ATTR_FORMAT = "format"
ATTR_TAG = "tag"
ATTR_SHUFFLE = "shuffle"

ADJUST_STEP = 0.5

_SONG = {vol.Optional(ATTR_SONG_ID): cv.positive_int}
_PROFILE = {vol.Optional(ATTR_PROFILE): vol.Any(cv.positive_int, cv.string)}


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


async def _songs(manager: MixtapeManager, call: ServiceCall) -> list[tuple[int, str | None]]:
    """The songs an action means, each with its player: one by id, or what plays on the named players."""
    if ATTR_SONG_ID in call.data:
        return [(call.data[ATTR_SONG_ID], None)]
    queues = _queues(manager, call)
    if not queues:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_target")
    return [(await manager.async_song_for_queue(queue_id), queue_id) for queue_id in queues]


async def _note(manager: MixtapeManager, call: ServiceCall, actor: Actor) -> None:
    """A person who acted in another profile by name: the notification counts it."""
    if ATTR_PROFILE in call.data and actor.user_id and actor.profile_id is not None:
        await manager.async_note_foreign(actor.user_id, actor.profile_id)


async def _actor(hass: HomeAssistant, manager: MixtapeManager, call: ServiceCall, queue_id: str | None) -> Actor:
    """Who acts and in which profile.

    The profile named in the action, else the person who called it, else whom the player plays for.
    Only admins and automations may act in another person's profile.
    """
    user = await hass.auth.async_get_user(call.context.user_id) if call.context.user_id else None
    if user is not None and user.system_generated:
        user = None
    origin = ORIGIN_ACTION if user is not None else ORIGIN_AUTOMATION
    own = await manager.async_profile_for_user(user) if user is not None else None
    if (wanted := call.data.get(ATTR_PROFILE)) is not None:
        profile = manager.find_profile(wanted)
        if profile is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="unknown_profile",
                translation_placeholders={"detail": str(wanted)},
            )
        if user is not None and not user.is_admin and profile != own:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_allowed")
        return Actor(profile, user.id if user else None, origin)
    if own is not None and user is not None:
        return Actor(own, user.id, origin)
    return Actor(manager.player_profile(queue_id) if queue_id else manager.main_profile, None, origin)


@callback
def async_register_services(hass: HomeAssistant) -> None:
    """Register the actions once."""

    async def rate(call: ServiceCall) -> None:
        manager = _manager(hass)
        if not call.data.get(ATTR_CLEAR) and ATTR_STARS not in call.data:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_rating")
        rating = None if call.data.get(ATTR_CLEAR) else stars_to_rating(call.data[ATTR_STARS])
        try:
            for song_id, queue_id in await _songs(manager, call):
                actor = await _actor(hass, manager, call, queue_id)
                await manager.async_rate(song_id, rating, actor)
                await _note(manager, call, actor)
        except MixtapeError as err:
            raise _error(err) from err

    async def set_favorite(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for song_id, queue_id in await _songs(manager, call):
                actor = await _actor(hass, manager, call, queue_id)
                await manager.async_set_favorite(song_id, call.data[ATTR_FAVORITE], actor)
                await _note(manager, call, actor)
        except MixtapeError as err:
            raise _error(err) from err

    async def start_rotation(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for queue_id in _require_queues(manager, call):
                actor = await _actor(hass, manager, call, queue_id)
                await manager.async_start_rotation(
                    queue_id, call.data.get(ATTR_PRESET), call.data.get(ATTR_SETTINGS), profile=actor.profile_id
                )
        except MixtapeError as err:
            raise _error(err) from err

    async def set_rotation(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for queue_id in _require_queues(manager, call):
                session = manager.engine.session(queue_id)
                if session is None:
                    raise MixtapeError("rotation_not_running")
                # Without a profile named, the running Rotation stays with its own
                profile = (
                    (await _actor(hass, manager, call, queue_id)).profile_id if ATTR_PROFILE in call.data else None
                )
                await manager.async_start_rotation(
                    queue_id, call.data.get(ATTR_PRESET), call.data.get(ATTR_SETTINGS), profile=profile
                )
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

    async def play_tag(call: ServiceCall) -> None:
        manager = _manager(hass)
        try:
            for queue_id in _require_queues(manager, call):
                actor = await _actor(hass, manager, call, queue_id)
                await manager.async_play_tag(
                    queue_id, call.data[ATTR_TAG], call.data[ATTR_SHUFFLE], profile=actor.profile_id
                )
        except MixtapeError as err:
            raise _error(err) from err

    async def start_light_show(call: ServiceCall) -> None:
        """Lights go with what the players play: the named areas and lights, or those of the last time."""
        manager = _manager(hass)
        lights = manager.lights
        try:
            await lights.async_refresh()
            mode = lights.find_mode(call.data[ATTR_MODE]) if ATTR_MODE in call.data else None
            for queue_id in _require_queues(manager, call):
                if call.data.get(ATTR_AREAS):
                    choice = lights.find_choice(call.data[ATTR_AREAS], mode)
                else:
                    choice = {key: mode or known for key, known in lights.last_choice(queue_id).items()}
                await lights.async_set(queue_id, choice, call.data.get(ATTR_STRENGTH), call.data.get(ATTR_BRIGHTNESS))
        except MixtapeError as err:
            raise _error(err) from err

    async def stop_light_show(call: ServiceCall) -> None:
        manager = _manager(hass)
        for queue_id in _require_queues(manager, call):
            await manager.lights.async_stop(queue_id)

    async def sync(call: ServiceCall) -> None:
        await _manager(hass).async_sync()

    async def export(call: ServiceCall) -> ServiceResponse:
        """Write all songs of a profile into a file and say where it is."""
        manager = _manager(hass)
        actor = await _actor(hass, manager, call, None)
        return await manager.async_export(call.data[ATTR_FORMAT], actor.profile_id)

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
                **_PROFILE,
                vol.Optional(ATTR_STARS): vol.All(vol.Coerce(float), vol.Range(min=0, max=5)),
                vol.Optional(ATTR_CLEAR, default=False): cv.boolean,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_SET_FAVORITE,
        set_favorite,
        entity_schema({**_SONG, **_PROFILE, vol.Required(ATTR_FAVORITE): cv.boolean}),
    )
    rotation = {
        vol.Optional(ATTR_PRESET): vol.Any(cv.string, cv.positive_int),
        vol.Optional(ATTR_SETTINGS): dict,
        **_PROFILE,
    }
    hass.services.async_register(DOMAIN, SERVICE_START_ROTATION, start_rotation, entity_schema(rotation))
    hass.services.async_register(DOMAIN, SERVICE_SET_ROTATION, set_rotation, entity_schema(rotation))
    hass.services.async_register(
        DOMAIN,
        SERVICE_ADJUST_ROTATION,
        adjust_rotation,
        entity_schema({vol.Required(ATTR_DIRECTION): vol.In(["newer", "older"])}),
    )
    hass.services.async_register(DOMAIN, SERVICE_STOP_ROTATION, stop_rotation, entity_schema({}))
    hass.services.async_register(
        DOMAIN,
        SERVICE_PLAY_TAG,
        play_tag,
        entity_schema(
            {
                vol.Required(ATTR_TAG): vol.Any(cv.positive_int, cv.string),
                vol.Optional(ATTR_SHUFFLE, default=True): cv.boolean,
                **_PROFILE,
            }
        ),
    )
    hass.services.async_register(
        DOMAIN,
        SERVICE_START_LIGHTS,
        start_light_show,
        entity_schema(
            {
                vol.Optional(ATTR_AREAS): vol.All(cv.ensure_list, [cv.string]),
                vol.Optional(ATTR_MODE): cv.string,
                vol.Optional(ATTR_STRENGTH): vol.All(vol.Coerce(int), vol.Range(min=0, max=100)),
                vol.Optional(ATTR_BRIGHTNESS): vol.All(vol.Coerce(int), vol.Range(min=5, max=100)),
            }
        ),
    )
    hass.services.async_register(DOMAIN, SERVICE_STOP_LIGHTS, stop_light_show, entity_schema({}))
    hass.services.async_register(DOMAIN, SERVICE_SYNC, sync, vol.Schema({}))
    hass.services.async_register(
        DOMAIN,
        SERVICE_EXPORT,
        export,
        vol.Schema({vol.Optional(ATTR_FORMAT, default="oml"): vol.In(["json", *EXPORT_FORMATS]), **_PROFILE}),
        supports_response=SupportsResponse.OPTIONAL,
    )
