"""The websocket API the player card and the apps talk to."""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
from functools import wraps
import time
from typing import Any

from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.json import json_bytes
import voluptuous as vol

from .apps import AppError
from .const import API_VERSION, DOMAIN
from .core.engine import UPCOMING_AUTO, UPCOMING_CHOICES
from .core.library import (
    CORRECTABLE,
    FAVORITE_THRESHOLDS,
    FORMER_ALL,
    FORMER_MIXTAPE_LIBRARY,
    FORMER_NEVER,
    FORMER_OLD_LIBRARY,
    FORMER_REMOVED,
    FORMER_SORT_REMOVED,
    FORMER_SORTS,
    SORT_NAME,
    SORTS,
)
from .core.lights import ADJUST_MAX, COLORS, NAME_MAX
from .core.models import ORIGIN_APP_OFFLINE, ORIGIN_CARD, Actor
from .core.modes import (
    DIRECTIONS,
    EMPTY,
    MODES,
    ON_REMOVED,
    ONLY_MA_REMOVE,
    ONLY_MA_SHOW,
    ONLY_MIXTAPE_ADD,
    ONLY_MIXTAPE_DISCARD,
    ONLY_MIXTAPE_KEEP,
    RESUME,
    TAKE,
)
from .core.readers import FORMATS as IMPORT_FORMATS
from .lights import OFFSET_MAX
from .manager import (
    CARD_PREFS,
    CHANGE_DAY_CHOICES,
    DISCOVER_FAMILIES,
    EXPORT_FORMATS,
    FOLLOW_AUTO_CHOICES,
    FOLLOW_RATING_CHOICES,
    RADIO_MODES,
    RADIO_NEXT,
    SOURCE_CATALOG,
    SOURCE_LIBRARY,
    MixtapeError,
    MixtapeManager,
)
from .party import CODE_SIZES, VIEWS

Handler = Callable[[HomeAssistant, websocket_api.ActiveConnection, dict[str, Any], MixtapeManager], Awaitable[Any]]

# Every command by its type, with its schema, so changes made in the app without a connection
# can be run later just as they would have been (`app/replay`).
_HANDLERS: dict[str, tuple[vol.Schema, Handler]] = {}

_TARGET = {vol.Optional("song_id"): int, vol.Optional("uri"): str, vol.Optional("player_id"): str}


def _command(schema: dict[Any, Any], *, admin: bool = False) -> Callable[[Handler], Any]:
    """A command that gets the manager and answers with what the handler returns.

    It acts in the profile of the signed-in person. An admin may name another profile with `profile`.
    The handler finds who acts, how and for whom as an Actor in `msg["_actor"]`.
    """

    def decorator(func: Handler) -> Any:
        command_type = next((value for key, value in schema.items() if str(key) == "type"), None)
        if isinstance(command_type, str):
            _HANDLERS[command_type] = (vol.Schema({**schema, vol.Optional("profile"): int}), func)

        @websocket_api.websocket_command({**schema, vol.Optional("profile"): int})
        @websocket_api.async_response
        @wraps(func)
        async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
            if admin and not connection.user.is_admin:
                connection.send_error(msg["id"], websocket_api.ERR_UNAUTHORIZED, "Admin only")
                return
            manager = _manager(hass)
            if manager is None:
                connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Mixtape is not set up")
                return
            try:
                profile = await _profile(manager, connection, msg)
                actor = Actor(profile, connection.user.id, ORIGIN_CARD)
                connection.send_result(msg["id"], await func(hass, connection, {**msg, "_actor": actor}, manager))
                if "profile" in msg:
                    # An admin who changed somebody else's profile: they get to know
                    await manager.async_note_foreign(connection.user.id, profile)
            except MixtapeError as err:
                connection.send_error(msg["id"], err.key, str(err))

        return wrapper

    return decorator


async def _profile(manager: MixtapeManager, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> int:
    """The profile a command acts in: the person's own, or for an admin the one named."""
    own = await manager.async_profile_for_user(connection.user)
    wanted = msg.get("profile", own)
    if wanted == own:
        return own
    if not connection.user.is_admin:
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Only admins act in other profiles")
    if manager.find_profile(wanted) is None:
        raise MixtapeError("unknown_profile")
    return int(wanted)


def _pid(msg: dict[str, Any]) -> int:
    return msg["_actor"].profile_id


def _manager(hass: HomeAssistant) -> MixtapeManager | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    return None


def _queue(manager: MixtapeManager, player_id: str) -> str:
    """A queue from a Music Assistant player id or a media player entity id."""
    queue_id = manager.queue_for_entity(player_id)
    if queue_id is None:
        raise MixtapeError("unknown_player")
    return queue_id


async def _song(manager: MixtapeManager, msg: dict[str, Any]) -> int:
    if "song_id" in msg:
        return msg["song_id"]
    if "uri" in msg:
        return await manager.async_song_for_uri(msg["uri"])
    if "player_id" in msg:
        return await manager.async_song_for_queue(_queue(manager, msg["player_id"]))
    raise MixtapeError("no_target")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe", vol.Optional("profile"): int})
@websocket_api.async_response
async def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send the whole state now and after every change, as the person's profile sees it."""
    manager = _manager(hass)
    if manager is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Mixtape is not set up")
        return
    try:
        profile = await _profile(manager, connection, msg)
    except MixtapeError as err:
        connection.send_error(msg["id"], err.key, str(err))
        return
    fixed = "profile" in msg
    user_id = connection.user.id
    prefix = b'{"id":%d,"type":"event","event":' % msg["id"]
    last_sent: bytes | None = None
    pending: asyncio.Handle | None = None

    @callback
    def forward() -> None:
        # The manager is looked up anew: after a reload of the integration it is another one.
        # A person given to another profile meanwhile sees that one.
        nonlocal last_sent, pending
        pending = None
        if (current := _manager(hass)) is None:
            return
        shown = profile if fixed else (current.cached_profile_for_user(user_id) or profile)
        # Compared as sent, not as objects: the snapshot hands out the manager's own dicts,
        # which change in place.
        state = json_bytes(current.snapshot(shown))
        if state != last_sent:
            last_sent = state
            connection.send_message(prefix + state + b"}")

    @callback
    def changed() -> None:
        # Several changes in one turn of the loop become one message.
        nonlocal pending
        if pending is None:
            pending = hass.loop.call_soon(forward)

    unsubscribe = async_dispatcher_connect(hass, manager.signal, changed)

    @callback
    def stop() -> None:
        unsubscribe()
        if pending is not None:
            pending.cancel()

    connection.subscriptions[msg["id"]] = stop
    connection.send_result(msg["id"])
    forward()


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/rate",
        **_TARGET,
        vol.Required("rating"): vol.Any(None, vol.All(int, vol.Range(0, 100))),
    }
)
async def ws_rate(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_rate(await _song(manager, msg), msg["rating"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/favorite", **_TARGET, vol.Required("favorite"): bool})
async def ws_favorite(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_set_favorite(await _song(manager, msg), msg["favorite"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/lookup", vol.Required("uris"): [str]})
async def ws_lookup(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_lookup(msg["uris"], _pid(msg))


_RATING_SETTINGS = {
    vol.Required("rating_mode"): vol.In(["heart", "stars"]),
    vol.Required("favorite_threshold"): vol.In(FAVORITE_THRESHOLDS),
}


@_command({vol.Required("type"): f"{DOMAIN}/settings/preview", **_RATING_SETTINGS})
async def ws_settings_preview(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """How many favorites would change with these rating settings."""
    return {
        "changes": await manager.async_rating_mode_changes(msg["rating_mode"], msg["favorite_threshold"], _pid(msg))
    }


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/set",
        **_RATING_SETTINGS,
        vol.Optional("half_stars", default=False): bool,
    }
)
async def ws_settings_set(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How a profile rates: hearts or stars, the threshold for the heart, half stars."""
    await manager.async_set_rating_settings(
        msg["rating_mode"], msg["favorite_threshold"], msg["half_stars"], msg["_actor"]
    )
    return manager.settings_of(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/rotation/start",
        vol.Required("player_id"): str,
        vol.Optional("preset"): vol.Any(int, str),
        vol.Optional("settings"): dict,
        vol.Optional("upcoming", default=UPCOMING_AUTO): vol.In(UPCOMING_CHOICES),
    }
)
async def ws_rotation_start(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Start Rotation or change it while it runs."""
    queue_id = _queue(manager, msg["player_id"])
    await manager.async_start_rotation(queue_id, msg.get("preset"), msg.get("settings"), msg["upcoming"], _pid(msg))
    return manager.player_state(queue_id, _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/rotation/resume",
        vol.Required("player_id"): str,
        vol.Optional("restore", default=False): bool,
    }
)
async def ws_rotation_resume(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Go on with a Rotation something else replaced; with `restore`, bring the queue from before back."""
    queue_id = _queue(manager, msg["player_id"])
    await manager.async_resume_rotation(queue_id, msg["restore"])
    return manager.player_state(queue_id, _pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/rotation/dismiss", vol.Required("player_id"): str})
async def ws_rotation_dismiss(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    queue_id = _queue(manager, msg["player_id"])
    await manager.async_dismiss_rotation(queue_id)
    return manager.player_state(queue_id, _pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/rotation/stop", vol.Required("player_id"): str})
async def ws_rotation_stop(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    queue_id = _queue(manager, msg["player_id"])
    await manager.async_stop_rotation(queue_id)
    return manager.player_state(queue_id, _pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/rotation/preview", vol.Optional("settings", default=dict): dict})
async def ws_rotation_preview(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    return await manager.async_preview(msg["settings"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/presets/save",
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=80)),
        vol.Required("settings"): dict,
        vol.Optional("preset_id"): int,
    }
)
async def ws_preset_save(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return {
        "preset_id": await manager.async_save_preset(msg["name"], msg["settings"], msg.get("preset_id"), msg["_actor"])
    }


@_command({vol.Required("type"): f"{DOMAIN}/presets/delete", vol.Required("preset_id"): int})
async def ws_preset_delete(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_delete_preset(msg["preset_id"], msg["_actor"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/queue", vol.Required("player_id"): str})
async def ws_queue(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """What comes next on a player."""
    return await manager.async_queue(_queue(manager, msg["player_id"]), profile=_pid(msg))


_QUEUE_ITEM = {vol.Required("player_id"): str, vol.Required("item_id"): str}


@_command({vol.Required("type"): f"{DOMAIN}/queue/remove", **_QUEUE_ITEM})
async def ws_queue_remove(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_queue_remove(_queue(manager, msg["player_id"]), msg["item_id"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/queue/next", **_QUEUE_ITEM})
async def ws_queue_next(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_queue_next(_queue(manager, msg["player_id"]), msg["item_id"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/queue/move",
        **_QUEUE_ITEM,
        vol.Required("position"): vol.All(int, vol.Range(min=0)),
    }
)
async def ws_queue_move(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Drag and drop: move a waiting song to a place among the waiting ones, 0 = next."""
    await manager.async_queue_move(_queue(manager, msg["player_id"]), msg["item_id"], msg["position"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/queue/play", **_QUEUE_ITEM})
async def ws_queue_play(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_queue_play(_queue(manager, msg["player_id"]), msg["item_id"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/queue/add",
        vol.Required("player_id"): str,
        vol.Required("uris"): vol.All([str], vol.Length(min=1, max=500)),
        vol.Optional("mode", default="end"): vol.In(["end", "next", "play"]),
        vol.Optional("position"): vol.All(int, vol.Range(min=0)),
        vol.Optional("shuffle", default=False): bool,
    }
)
async def ws_queue_add(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Put tracks into a queue, or albums and the like shuffled. The answer names the new items, to take them out."""
    queue_id = _queue(manager, msg["player_id"])
    item_ids = await manager.async_queue_add(
        queue_id, msg["uris"], msg["mode"], msg.get("position"), _pid(msg), msg["shuffle"]
    )
    return {"item_ids": item_ids}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/queue/play_from",
        vol.Required("player_id"): str,
        vol.Required("uris"): vol.All([str], vol.Length(min=1, max=500)),
        vol.Optional("after", default=False): bool,
        vol.Optional("titles", default=False): bool,
    }
)
async def ws_queue_play_from(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """A list plays on from one of its songs: that one and those behind it, in the order the list shows."""
    queue_id = _queue(manager, msg["player_id"])
    return {"songs": await manager.async_play_from(queue_id, msg["uris"], _pid(msg), msg["after"], msg["titles"])}


@_command(
    {vol.Required("type"): f"{DOMAIN}/transfer", vol.Required("source_player_id"): str, vol.Required("player_id"): str}
)
async def ws_transfer(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Bring the music of another player to this one."""
    await manager.async_transfer(_queue(manager, msg["source_player_id"]), _queue(manager, msg["player_id"]))
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/rotation/explain",
        vol.Required("song_id"): int,
        vol.Optional("player_id"): str,
        vol.Optional("settings"): dict,
    }
)
async def ws_rotation_explain(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Why Rotation draws a song as often as it does."""
    queue_id = _queue(manager, msg["player_id"]) if "player_id" in msg else None
    return await manager.async_explain(queue_id, msg["song_id"], msg.get("settings"), _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/recent",
        vol.Optional("limit", default=8): vol.All(int, vol.Range(min=1, max=30)),
    }
)
async def ws_library_recent(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Playlists and albums that were played lately."""
    return await manager.async_recent(msg["limit"], _pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/library/add", vol.Required("uri"): str})
async def ws_library_add(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Take an item of a provider into the library. The answer has its library URI, to take it out again."""
    return {"uri": await manager.async_add_to_library(msg["uri"], msg["_actor"])}


@_command({vol.Required("type"): f"{DOMAIN}/library/remove", vol.Required("uri"): str})
async def ws_library_remove(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Take a track or an album out of the library. The answer has the URI to take it in again."""
    return {"restore_uri": await manager.async_remove_from_library(msg["uri"], msg["_actor"])}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/radio",
        vol.Required("player_id"): str,
        vol.Optional("uri"): str,
        vol.Optional("mode", default=RADIO_NEXT): vol.In(RADIO_MODES),
        vol.Optional("source", default=SOURCE_CATALOG): vol.In([SOURCE_CATALOG, SOURCE_LIBRARY]),
    }
)
async def ws_radio(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """More music like the current song, or like a track given by its URI. The song that plays goes on."""
    queue_id = _queue(manager, msg["player_id"])
    item_ids = await manager.async_radio(queue_id, msg.get("uri"), msg["mode"], msg["source"], _pid(msg))
    return {"added": len(item_ids), "item_ids": item_ids}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/sleep",
        vol.Required("player_id"): str,
        vol.Required("minutes"): vol.All(int, vol.Range(min=0, max=24 * 60)),
    }
)
async def ws_sleep(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Set the sleep timer of a player. Zero minutes clears it."""
    return {"sleep_until": await manager.async_sleep(_queue(manager, msg["player_id"]), msg["minutes"])}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lyrics",
        vol.Required("player_id"): str,
        vol.Optional("online", default=True): bool,
    }
)
async def ws_lyrics(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The lyrics of the song a player plays."""
    return await manager.async_lyrics(_queue(manager, msg["player_id"]), msg["online"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lyrics/offset",
        vol.Required("player_id"): str,
        vol.Required("seconds"): vol.All(vol.Coerce(float), vol.Range(min=-10, max=10)),
    }
)
async def ws_lyrics_offset(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Move the lyrics of a player in time, for speakers that play late."""
    return {"seconds": await manager.async_set_lyrics_offset(_queue(manager, msg["player_id"]), msg["seconds"])}


def _party_right(connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> None:
    if not manager.party.may(connection.user, _pid(msg)):
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Not allowed to run the party")


@_command({vol.Required("type"): f"{DOMAIN}/party", vol.Optional("watching", default=False): bool})
async def ws_party(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The party guests can join with their phones. Nothing without the Party plugin.

    The party view says `watching`: as long as it shows music, the party is in use.
    """
    return await manager.party.async_view(connection.user, _pid(msg), msg["watching"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/party/start",
        vol.Required("player_id"): str,
        vol.Optional("preset"): vol.Any(int, None),
    }
)
async def ws_party_start(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Let guests in on a player; with a preset, Rotation plays when they ask for nothing."""
    _party_right(connection, msg, manager)
    await manager.party.async_start(_queue(manager, msg["player_id"]), msg.get("preset"), _pid(msg))
    return await manager.party.async_view(connection.user, _pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/party/end"})
async def ws_party_end(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Send all guests away."""
    _party_right(connection, msg, manager)
    await manager.party.async_end()
    return None


_PARTY_VALUES: dict[str, tuple[str, Any]] = {
    "name": ("party_name", vol.All(str, vol.Strip, vol.Length(max=60))),
    "text": ("qr_text", vol.All(str, vol.Strip, vol.Length(max=120))),
    "karaoke": ("karaoke_mode", bool),
    "can_add": ("enable_add_queue", bool),
    "can_boost": ("enable_boost", bool),
    "can_skip": ("enable_skip_song", bool),
}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/party/settings",
        vol.Optional("idle_hours"): vol.All(int, vol.Range(min=0, max=168)),
        vol.Optional("view"): vol.In(VIEWS),
        vol.Optional("code_size"): vol.In(CODE_SIZES),
        **{vol.Optional(key): check for key, (_, check) in _PARTY_VALUES.items()},
    }
)
async def ws_party_settings(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How the party looks, what guests may do, and after how many unused hours it ends (0: never)."""
    _party_right(connection, msg, manager)
    values = {name: msg[key] for key, (name, _) in _PARTY_VALUES.items() if key in msg}
    own = {key: msg[key] for key in ("idle_hours", "view", "code_size") if key in msg}
    await manager.party.async_set_up(own, values)
    return None


@_command({vol.Required("type"): f"{DOMAIN}/party/rights", vol.Optional("denied"): [int]}, admin=True)
async def ws_party_rights(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The profiles that may not start, end or set up the party. Admins always may."""
    return await manager.party.async_rights(msg.get("denied"))


_SHARE = vol.All(int, vol.Range(min=0, max=100))
_LIGHT_CHOICE = {vol.All(str, vol.Length(max=255)): vol.All(str, vol.Length(max=60))}


@_command({vol.Required("type"): f"{DOMAIN}/lights", vol.Optional("player_id"): str})
async def ws_lights(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The light show of a player, and the areas, lights and modes to choose from."""
    return await manager.lights.async_view(_queue(manager, msg["player_id"]) if "player_id" in msg else None)


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lights/set",
        vol.Required("player_id"): str,
        vol.Optional("choice"): _LIGHT_CHOICE,
        vol.Optional("strength"): _SHARE,
        vol.Optional("brightness"): vol.All(int, vol.Range(min=5, max=100)),
        vol.Optional("again"): [str],
    }
)
async def ws_lights_set(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Choose areas and lights, each with its mode. The show starts with the first one and ends with the last.

    `again` takes lights back in that somebody changed by hand.
    """
    queue_id = _queue(manager, msg["player_id"])
    await manager.lights.async_set(
        queue_id, msg.get("choice"), msg.get("strength"), msg.get("brightness"), msg.get("again")
    )
    return await manager.lights.async_view(queue_id)


@_command({vol.Required("type"): f"{DOMAIN}/lights/stop", vol.Required("player_id"): str})
async def ws_lights_stop(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """End the show. The lights get back what they had."""
    queue_id = _queue(manager, msg["player_id"])
    await manager.lights.async_stop(queue_id)
    return await manager.lights.async_view(queue_id)


@_command({vol.Required("type"): f"{DOMAIN}/lights/take_over", vol.Required("player_id"): str})
async def ws_lights_take_over(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """End a stream somebody else has to the bridge, after asking the person."""
    queue_id = _queue(manager, msg["player_id"])
    await manager.lights.async_take_over(queue_id)
    return await manager.lights.async_view(queue_id)


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lights/song",
        **_TARGET,
        vol.Optional("steps"): vol.All(int, vol.Range(min=-ADJUST_MAX, max=ADJUST_MAX)),
    }
)
async def ws_lights_song(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How much calmer or stronger a song's show is, for everybody. With `steps` it changes."""
    return {"steps": await manager.lights.async_adjust(await _song(manager, msg), msg.get("steps"))}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lights/settings",
        vol.Optional("include_off"): bool,
        vol.Optional("pause_seconds"): vol.All(int, vol.Range(min=0, max=600)),
        vol.Optional("hidden"): [str],
        vol.Optional("area"): str,
        vol.Optional("mode"): vol.Any(str, None),
        vol.Optional("offset"): vol.All(int, vol.Range(min=-OFFSET_MAX, max=OFFSET_MAX)),
    },
    admin=True,
)
async def ws_lights_settings(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """What holds for every show; `mode` and `offset` belong to the area named by `area`."""
    await manager.lights.async_settings(
        {key: msg[key] for key in ("include_off", "pause_seconds", "hidden", "area", "mode", "offset") if key in msg}
    )
    return await manager.lights.async_view(None)


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lights/area/save",
        vol.Required("name"): vol.All(str, vol.Strip, vol.Length(min=1, max=NAME_MAX)),
        vol.Required("lamps"): vol.All([str], vol.Length(min=1, max=200)),
        vol.Optional("key"): str,
    },
    admin=True,
)
async def ws_lights_area_save(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Make an area out of any lights, or change one."""
    return {"key": await manager.lights.async_save_area(msg["name"], msg["lamps"], msg.get("key"))}


@_command({vol.Required("type"): f"{DOMAIN}/lights/area/delete", vol.Required("key"): str}, admin=True)
async def ws_lights_area_delete(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    await manager.lights.async_delete_area(msg["key"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/lights/mode/save",
        vol.Required("mode"): {
            vol.Optional("id"): str,
            vol.Optional("name"): vol.All(str, vol.Strip, vol.Length(max=NAME_MAX)),
            vol.Optional("max_stage"): vol.All(int, vol.Range(min=0, max=4)),
            **{vol.Optional(key): _SHARE for key in ("beats", "bass", "loudness", "highs", "pulse", "soft", "unison")},
            vol.Optional("bright_min"): vol.All(int, vol.Range(min=1, max=100)),
            vol.Optional("bright_max"): vol.All(int, vol.Range(min=5, max=100)),
            vol.Optional("colors"): vol.In(COLORS),
            vol.Optional("palette"): vol.All([vol.Match(r"^#[0-9a-fA-F]{6}$")], vol.Length(max=6)),
            vol.Optional("white"): bool,
            vol.Optional("breath"): bool,
            vol.Optional("peaks"): bool,
        },
    },
    admin=True,
)
async def ws_lights_mode_save(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Change how a mode moves the lights, or make a new one."""
    return {"id": await manager.lights.async_save_mode(msg["mode"])}


@_command({vol.Required("type"): f"{DOMAIN}/lights/mode/delete", vol.Required("mode_id"): str}, admin=True)
async def ws_lights_mode_delete(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Remove an own mode; one that comes along is as before again."""
    await manager.lights.async_delete_mode(msg["mode_id"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/lights/bridge/pair", vol.Required("bridge_id"): str}, admin=True)
async def ws_lights_pair(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """One try to pair with a Hue bridge; the card asks again until its button was pressed."""
    return {"paired": await manager.lights.async_pair(msg["bridge_id"])}


@_command({vol.Required("type"): f"{DOMAIN}/lights/bridge/forget", vol.Required("bridge_id"): str}, admin=True)
async def ws_lights_unpair(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.lights.async_unpair(msg["bridge_id"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups"})
async def ws_groups(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Groups of players kept under a name."""
    return manager.saved_groups


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/groups/save",
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Required("members"): vol.All([str], vol.Length(min=2, max=32)),
        vol.Optional("group_id"): str,
    }
)
async def ws_groups_save(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Keep a group of players under a name. With an id it changes that group."""
    return await manager.async_save_group(msg["name"], msg["members"], msg.get("group_id"))


@_command({vol.Required("type"): f"{DOMAIN}/groups/activate", vol.Required("group_id"): str})
async def ws_groups_activate(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Bring a kept group together; Mixtape holds it together from then on."""
    return {"leader": await manager.async_activate_group(msg["group_id"])}


@_command({vol.Required("type"): f"{DOMAIN}/groups/adopt", vol.Required("leader"): str})
async def ws_groups_adopt(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Keep the members an active group has now as the kept group."""
    await manager.async_group_action("adopt", msg["leader"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/reset", vol.Required("leader"): str})
async def ws_groups_reset(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Bring an active group back to the kept members."""
    await manager.async_group_action("reset", msg["leader"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/rejoin", vol.Required("leader"): str, vol.Required("member"): str})
async def ws_groups_rejoin(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Bring back a member of an active group that plays something else meanwhile."""
    await manager.async_group_action("rejoin", msg["leader"], msg["member"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/drop", vol.Required("leader"): str, vol.Required("member"): str})
async def ws_groups_drop(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Take a member out of an active group, also one that cannot be reached."""
    await manager.async_group_action("drop", msg["leader"], msg["member"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/use", vol.Required("group_id"): str})
async def ws_groups_use(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """A kept group plays together now."""
    await manager.async_use_group(msg["group_id"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/dissolve", vol.Required("leader"): str})
async def ws_groups_dissolve(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Split a group up on purpose."""
    await manager.groups.async_dissolve(msg["leader"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/groups/delete", vol.Required("group_id"): str})
async def ws_groups_delete(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Forget a kept group. The answer is the group, to take it back."""
    return await manager.async_delete_group(msg["group_id"])


@_command({vol.Required("type"): f"{DOMAIN}/library/playlists"})
async def ws_library_playlists(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Playlists that tracks can be added to."""
    return await manager.async_playlists(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/add_to_playlist",
        vol.Required("playlist_id"): str,
        vol.Optional("name"): str,
        vol.Required("uris"): vol.All([str], vol.Length(min=1, max=500)),
    }
)
async def ws_add_to_playlist(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_add_to_playlist(msg["playlist_id"], msg["uris"], _pid(msg), msg["_actor"], msg.get("name"))
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/remove_from_playlist",
        vol.Required("playlist_id"): str,
        vol.Required("uris"): vol.All([str], vol.Length(min=1, max=500)),
    }
)
async def ws_remove_from_playlist(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Take tracks out of a playlist again, each where it comes last."""
    return {"removed": await manager.async_remove_from_playlist(msg["playlist_id"], msg["uris"], msg["_actor"])}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/create_playlist",
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=200)),
    }
)
async def ws_create_playlist(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """A new, empty playlist to add tracks to."""
    return await manager.async_create_playlist(msg["name"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/link", vol.Required("song_id"): int, vol.Required("uri"): str})
async def ws_link(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Join a song that left the library with a track of the library."""
    return await manager.async_link(msg["song_id"], msg["uri"], msg["_actor"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/export",
        vol.Optional("format", default="oml"): vol.In(["json", *EXPORT_FORMATS]),
        vol.Optional("contents"): dict,
        vol.Optional("everyone", default=False): bool,
        vol.Optional("packed", default=False): bool,
    }
)
async def ws_export(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Write the library into a file; `everyone` (admins only) takes all profiles. Answers with its download path."""
    if msg["everyone"] and not connection.user.is_admin:
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Only admins export every profile")
    return await manager.async_export(msg["format"], _pid(msg), msg.get("contents"), msg["everyone"], msg["packed"])


@_command({vol.Required("type"): f"{DOMAIN}/statistics"})
async def ws_statistics(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_statistics(_pid(msg))


_MEDIA_TYPE = vol.In(["track", "album", "artist", "playlist", "tag"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/list",
        vol.Required("media_type"): _MEDIA_TYPE,
        vol.Optional("search"): str,
        vol.Optional("favorite", default=False): bool,
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=200)),
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
        vol.Optional("sort", default=SORT_NAME): vol.In(SORTS),
        vol.Optional("reverse", default=False): bool,
    }
)
async def ws_library_list(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """A page of the library: by name, when added, when released or by rating."""
    return await manager.async_browse(
        msg["media_type"],
        msg.get("search"),
        msg["favorite"],
        msg["limit"],
        msg["offset"],
        _pid(msg),
        msg["sort"],
        msg["reverse"],
    )


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/search",
        vol.Required("query"): vol.All(str, vol.Length(max=200)),
        vol.Optional("limit", default=8): vol.All(int, vol.Range(min=1, max=50)),
    }
)
async def ws_library_search(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Search the library and the music providers."""
    return await manager.async_search(msg["query"], msg["limit"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/search_elsewhere",
        vol.Required("query"): vol.All(str, vol.Length(max=200)),
        vol.Optional("limit", default=15): vol.All(int, vol.Range(min=1, max=50)),
    }
)
async def ws_library_search_elsewhere(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Songs none of the profile's services can play, from MusicBrainz, to know they exist."""
    return await manager.async_search_elsewhere(msg["query"], msg["limit"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/open",
        vol.Required("media_type"): vol.In(["album", "artist", "playlist", "tag"]),
        vol.Required("item_id"): str,
        vol.Required("provider"): str,
    }
)
async def ws_library_open(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """What is inside an album, a playlist or an artist."""
    return await manager.async_children(msg["media_type"], msg["item_id"], msg["provider"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library/related",
        vol.Required("uri"): vol.All(str, vol.Length(min=1, max=500)),
        vol.Optional("song_id"): int,
    }
)
async def ws_library_related(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The album and the artists of a song, to open them in the library."""
    return await manager.async_related(msg["uri"], msg.get("song_id"), _pid(msg))


@_command(
    {vol.Required("type"): f"{DOMAIN}/library/preview", vol.Required("uri"): vol.All(str, vol.Length(min=1, max=500))}
)
async def ws_library_preview(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Where a short clip of a song can be heard, on the device that asks."""
    return {"url": await manager.async_song_preview(msg["uri"])}


@_command({vol.Required("type"): f"{DOMAIN}/genres"})
async def ws_genres(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_genres(_pid(msg))


# ---------------------------------------------------------------------- tags

_SONGS = {
    vol.Optional("song_ids", default=list): [int],
    vol.Optional("uris", default=list): vol.All([str], vol.Length(max=500)),
}


@_command({vol.Required("type"): f"{DOMAIN}/tags"})
async def ws_tags(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The tags a person can use: their own and the shared ones."""
    return await manager.async_tags(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/tags/save",
        vol.Optional("tag_id"): int,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=200)),
        vol.Optional("color", default=""): str,
        vol.Optional("shared"): bool,
        vol.Optional("editable"): bool,
    }
)
async def ws_tags_save(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_save_tag(
        msg["name"], msg["color"], msg.get("tag_id"), msg["_actor"], msg.get("shared"), msg.get("editable")
    )


@_command({vol.Required("type"): f"{DOMAIN}/tags/delete", vol.Required("tag_id"): int})
async def ws_tags_delete(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_delete_tag(msg["tag_id"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/tags/state", **_SONGS})
async def ws_tags_state(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How many of some songs carry each tag: tracks, or the songs of albums, playlists and artists."""
    return await manager.async_tag_state(msg["uris"], msg["song_ids"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/tags/set",
        **_SONGS,
        vol.Optional("add", default=list): [int],
        vol.Optional("remove", default=list): [int],
    }
)
async def ws_tags_set(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_set_tags(msg["uris"], msg["song_ids"], msg["add"], msg["remove"], msg["_actor"])


# ------------------------------------------------------------- former songs


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/former",
        vol.Optional("sort", default=FORMER_SORT_REMOVED): vol.In(FORMER_SORTS),
        vol.Optional("filter", default=FORMER_ALL): vol.In(
            [FORMER_ALL, FORMER_REMOVED, FORMER_NEVER, FORMER_OLD_LIBRARY, FORMER_MIXTAPE_LIBRARY]
        ),
        vol.Optional("search"): vol.All(str, vol.Length(max=200)),
        vol.Optional("rated", default=False): bool,
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=200)),
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
    }
)
async def ws_former(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Songs a person knows that are not in their library: the removed ones and others they rated or tagged."""
    return await manager.async_former(
        _pid(msg), msg["sort"], msg["filter"], msg.get("search"), msg["rated"], msg["limit"], msg["offset"]
    )


@_command(
    {vol.Required("type"): f"{DOMAIN}/former/restore", vol.Required("song_ids"): vol.All([int], vol.Length(min=1))}
)
async def ws_former_restore(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_former_restore(msg["song_ids"], msg["_actor"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/former/delete",
        vol.Exclusive("song_ids", "which"): [int],
        vol.Exclusive("removed_days", "which"): vol.All(int, vol.Range(min=0, max=36500)),
        vol.Optional("preview", default=False): bool,
        vol.Optional("filter", default=FORMER_ALL): vol.In(
            [FORMER_ALL, FORMER_REMOVED, FORMER_NEVER, FORMER_OLD_LIBRARY, FORMER_MIXTAPE_LIBRARY]
        ),
    }
)
async def ws_former_delete(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Forget former songs for good: some by id, or those removed more than some days ago (0: all of the list)."""
    if "song_ids" not in msg and "removed_days" not in msg:
        raise MixtapeError("no_target")
    return await manager.async_former_delete(
        msg.get("song_ids"), msg.get("removed_days"), msg["preview"], msg["_actor"], msg["filter"]
    )


# ------------------------------------------------------- discover and follow


@_command({vol.Required("type"): f"{DOMAIN}/discover", vol.Optional("refresh", default=False): bool})
async def ws_discover(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Suggestions: new releases of followed artists, the provider's picks, similar artists and new songs."""
    return await manager.async_discover(_pid(msg), msg["refresh"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/discover",
        vol.Optional("hidden"): vol.All([vol.In(DISCOVER_FAMILIES)], vol.Length(max=len(DISCOVER_FAMILIES))),
    }
)
async def ws_settings_discover(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Which kinds of rows the profile sees in Discover. Without `hidden` it only reads."""
    return await manager.async_discover_settings(msg.get("hidden"), msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/follow/list"})
async def ws_follow_list(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_follows(_pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/follow/add", vol.Required("uri"): str, vol.Optional("name"): str})
async def ws_follow_add(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_follow(msg["uri"], msg.get("name"), msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/follow/remove", vol.Required("follow_id"): int})
async def ws_follow_remove(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    await manager.async_unfollow(msg["follow_id"], msg["_actor"])
    return {}


@_command({vol.Required("type"): f"{DOMAIN}/follow/state", vol.Required("uri"): str, vol.Optional("name"): str})
async def ws_follow_state(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_follow_state(msg["uri"], msg.get("name"), _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/follow/settings",
        vol.Optional("auto_min"): vol.In(FOLLOW_AUTO_CHOICES),
        vol.Optional("auto_rating"): vol.In(FOLLOW_RATING_CHOICES),
    }
)
async def ws_follow_settings(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Following by itself: how many liked songs, and whether hearts or stars from a rating count."""
    return await manager.async_follow_settings(msg.get("auto_min"), msg["_actor"], msg.get("auto_rating"))


@_command({vol.Required("type"): f"{DOMAIN}/follow/check"})
async def ws_follow_check(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    return await manager.async_check_follows()


@_command({vol.Required("type"): f"{DOMAIN}/unlinked"})
async def ws_unlinked(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Songs with a rating or a heart that are not in the library."""
    songs = await hass.async_add_executor_job(manager.library.unlinked)
    keys = ("id", "title", "artists", "album", "duration", "rating", "favorite", "added_at")
    return [{key: song[key] for key in keys} for song in songs]


@_command({vol.Required("type"): f"{DOMAIN}/profiles"})
async def ws_profiles(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The profiles. Only admins see who acts as which and which players they are the default of."""
    profiles = await manager.async_profiles()
    if connection.user.is_admin:
        return profiles
    return [{"id": entry["id"], "name": entry["name"], "main": entry["main"]} for entry in profiles]


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/profiles/assign",
        vol.Required("user_id"): str,
        vol.Required("target"): vol.Any(None, int),
    },
    admin=True,
)
async def ws_profiles_assign(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Let a Home Assistant user act as a profile, e.g. the user of a shared screen as its owner.

    Without a target the user gets a profile of their own again, a new one.
    """
    await manager.async_assign_user(msg["user_id"], msg["target"], msg["_actor"])
    return await manager.async_profiles()


@_command({vol.Required("type"): f"{DOMAIN}/profiles/users"}, admin=True)
async def ws_profiles_users(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Everybody who can sign in to Home Assistant, with the profile they act as."""
    return await manager.async_users()


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/profiles/rename",
        vol.Required("target"): int,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
    }
)
async def ws_profiles_rename(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Give a profile another name: one's own, or any for an admin."""
    if msg["target"] != _pid(msg) and not connection.user.is_admin:
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Only admins rename other profiles")
    await manager.async_rename_profile(msg["target"], msg["name"], msg["_actor"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/profiles/delete", vol.Required("target"): int}, admin=True)
async def ws_profiles_delete(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Forget a profile with everything it knows. The main profile stays."""
    await manager.async_delete_profile(msg["target"], msg["_actor"])
    return await manager.async_profiles()


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/profiles/copy_library",
        vol.Required("source"): int,
        vol.Optional("favorites_only", default=False): bool,
    }
)
async def ws_profiles_copy_library(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Take the songs of another profile's library into the own one, without ratings."""
    return {"songs": await manager.async_copy_library(msg["source"], msg["favorites_only"], msg["_actor"])}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/profiles/player_default",
        vol.Required("player_id"): str,
        vol.Required("target"): vol.Any(None, int),
    },
    admin=True,
)
async def ws_profiles_player_default(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """The profile a player plays for when nobody started what plays there; none for the main profile."""
    await manager.async_set_player_default(_queue(manager, msg["player_id"]), msg["target"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/accounts"})
async def ws_accounts(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The accounts at music services and whose libraries they are."""
    return await manager.async_accounts()


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/accounts/assign",
        vol.Required("account"): str,
        vol.Required("target"): vol.Any(None, int),
    },
    admin=True,
)
async def ws_accounts_assign(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Give an account to a profile; none gives it back to the main profile."""
    await manager.async_assign_account(msg["account"], msg["target"], msg["_actor"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/library_mode"})
async def ws_library_mode(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Who leads the profile's library, what switching would move, and how its accounts are compared."""
    return await manager.async_library_mode(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/library_mode/set",
        vol.Required("mode"): vol.In(MODES),
        vol.Optional("how", default=TAKE): vol.In([TAKE, EMPTY, RESUME]),
        vol.Optional("only_mixtape", default=ONLY_MIXTAPE_KEEP): vol.In(
            [ONLY_MIXTAPE_ADD, ONLY_MIXTAPE_KEEP, ONLY_MIXTAPE_DISCARD]
        ),
        vol.Optional("only_backend", default=ONLY_MA_SHOW): vol.In([ONLY_MA_SHOW, ONLY_MA_REMOVE]),
        # Taking over: may other profiles go on playing from the profile's accounts?
        vol.Optional("share"): vol.In(["everyone", "some", "none"]),
        vol.Optional("share_profiles", default=[]): [int],
    }
)
async def ws_library_mode_set(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Hand the profile's library to Mixtape, or give it back to Music Assistant."""
    return await manager.async_switch_mode(
        msg["mode"],
        msg["_actor"],
        msg["how"],
        msg["only_mixtape"],
        msg["only_backend"],
        msg.get("share"),
        msg["share_profiles"],
    )


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/accounts/sync",
        vol.Required("account"): str,
        vol.Required("direction"): vol.Any(None, vol.In(DIRECTIONS)),
        vol.Optional("on_removed"): vol.Any(None, vol.In(ON_REMOVED)),
    }
)
async def ws_accounts_sync(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How an account is compared with a library Mixtape leads: read, both ways, or mirror."""
    await manager.async_set_account_sync(
        msg["account"], msg["direction"], msg.get("on_removed"), msg["_actor"], connection.user.is_admin
    )
    return None


@_command({vol.Required("type"): f"{DOMAIN}/library_mode/align"})
async def ws_library_mode_align(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Remove at Music Assistant what the profile's accounts hold beyond its Mixtape-led library."""
    return {"queued": await manager.async_align_accounts(msg["_actor"])}


@_command({vol.Required("type"): f"{DOMAIN}/library_mode/left"})
async def ws_library_mode_left(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Songs the profile removed that its accounts keep, to delete in the service's own app."""
    return await manager.async_left_at_services(_pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/sources"})
async def ws_sources(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The order of services the profile plays from, the accounts it may use, and its own accounts' sharing."""
    return await manager.async_sources(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/sources/order",
        vol.Required("providers"): vol.Any(None, vol.All([str], vol.Length(max=20))),
    }
)
async def ws_sources_order(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Rank the services the profile plays from; none goes back to the default."""
    await manager.async_set_source_order(msg["providers"], msg["_actor"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/accounts/share",
        vol.Required("account"): str,
        vol.Required("everyone"): bool,
        vol.Optional("profiles", default=[]): [int],
    }
)
async def ws_accounts_share(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Let every profile, or some, play from an account of the signed-in profile."""
    await manager.async_share_account(
        msg["account"], msg["everyone"], msg["profiles"], msg["_actor"], connection.user.is_admin
    )
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/unavailable",
        vol.Optional("provider"): vol.Any(None, str),
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=200)),
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
    }
)
async def ws_unavailable(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Songs of the library that cannot play anywhere, or that one service lacks."""
    return await manager.async_unavailable(msg.get("provider"), msg["limit"], msg["offset"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/playlists/change",
        vol.Required("playlist_id"): int,
        vol.Optional("name"): vol.All(str, vol.Length(min=1, max=200)),
        vol.Optional("mirror"): bool,
        vol.Optional("shared"): bool,
        vol.Optional("editable"): bool,
        vol.Optional("remove_positions"): [vol.All(int, vol.Range(min=0))],
        vol.Optional("order"): [int],
    }
)
async def ws_playlists_change(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Change a playlist: name, songs taken out or a new order; for its owner also mirroring and sharing."""
    return await manager.async_change_own_playlist(
        msg["playlist_id"],
        msg["_actor"],
        name=msg.get("name"),
        mirror=msg.get("mirror"),
        shared=msg.get("shared"),
        editable=msg.get("editable"),
        remove_positions=msg.get("remove_positions", []),
        order=msg.get("order"),
    )


@_command({vol.Required("type"): f"{DOMAIN}/playlists/delete", vol.Required("playlist_id"): int})
async def ws_playlists_delete(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Delete one of the profile's own playlists in Mixtape; a mirrored copy at the service stays."""
    await manager.async_delete_own_playlist(msg["playlist_id"], msg["_actor"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/title", vol.Required("song_id"): int})
async def ws_title(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """A title with all its versions, as the signed-in profile sees it."""
    return await manager.async_title(msg["song_id"], _pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/title/change",
        vol.Required("action"): vol.In(["rate", "prefer", "prefer_reset", "block", "split", "join", "reset"]),
        vol.Required("song_id"): int,
        vol.Optional("rating"): vol.Any(None, vol.All(int, vol.Range(min=0, max=100))),
        vol.Optional("always"): bool,
        vol.Optional("blocked"): bool,
        vol.Optional("other_id"): int,
    }
)
async def ws_title_change(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Rate a title as a whole, prefer a version, block one, take one out of its title or put it into another."""
    if msg["action"] == "join" and "other_id" not in msg:
        raise MixtapeError("invalid", "other_id is missing")
    args = {key: msg[key] for key in ("rating", "always", "blocked", "other_id") if key in msg}
    return {"changed": await manager.async_title_change(msg["action"], msg["song_id"], msg["_actor"], **args)}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/correct",
        vol.Required("song_ids"): vol.All([int], vol.Length(min=1, max=2000)),
        vol.Required("field"): vol.In(list(CORRECTABLE)),
        vol.Required("value"): vol.Any(None, str, [str]),
    }
)
async def ws_correct(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Correct title, artists, album, genres, year or version kind of songs for everybody; null resets to the source."""
    return {"changed": await manager.async_correct(msg["song_ids"], msg["field"], msg["value"], msg["_actor"])}


@_command({vol.Required("type"): f"{DOMAIN}/title/choose", vol.Required("song_id"): int})
async def ws_title_choose(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The version that plays when this title is queued."""
    return await manager.async_choose_version(msg["song_id"], _pid(msg))


@_command(
    {vol.Required("type"): f"{DOMAIN}/settings/grouping", vol.Required("level"): vol.In(["none", "edits", "all"])}
)
async def ws_settings_grouping(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Which versions the profile sees as one title."""
    await manager.async_set_grouping(msg["level"], msg["_actor"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/card",
        vol.Optional("confirm_library_remove"): bool,
        vol.Optional("library_swipe_right"): vol.In(["end", "next"]),
        vol.Optional("room_headings"): bool,
        vol.Optional("radio_source"): vol.In([SOURCE_LIBRARY, SOURCE_CATALOG]),
        vol.Optional("library_tap"): vol.In(["actions", "play", "from", "next", "end"]),
        vol.Optional("confirm_replace"): bool,
        vol.Optional("start_tab"): vol.In(["queue", "library", "mix", "last"]),
        vol.Optional("script"): vol.In(["original", "latin", "both"]),
    }
)
async def ws_settings_card(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How the card behaves for the profile on every device: the parts given change, the answer holds all."""
    changes = {key: msg[key] for key in CARD_PREFS if key in msg}
    return await manager.async_set_card_prefs(changes, msg["_actor"])


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/settings/notify",
        vol.Optional("releases"): bool,
        vol.Optional("changes"): bool,
        vol.Optional("target"): vol.All(str, vol.Length(min=1, max=255)),
    }
)
async def ws_settings_notify(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Which news the profile gets and where: in Home Assistant or on a phone. Without fields it only reads."""
    changes = {key: msg[key] for key in ("releases", "changes", "target") if key in msg}
    return await manager.async_notify_settings(changes, msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/open_items"})
async def ws_open_items(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Questions that wait for a person, e.g. probable duplicates."""
    return await manager.async_open_items(_pid(msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/open_items/resolve",
        vol.Required("item_id"): int,
        vol.Required("action"): vol.In(
            ["merge", "apart", "later", "ignore", "theirs", "ours", "add", "done", "remove", "keep", "readd"]
        ),
    }
)
async def ws_open_items_resolve(
    hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager
) -> Any:
    """Answer a question: one recording, two recordings, later, or never ask again."""
    await manager.async_resolve_open_item(msg["item_id"], msg["action"], msg["_actor"])
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/queue/swap",
        vol.Required("player_id"): str,
        vol.Required("item_id"): str,
        vol.Required("song_id"): int,
    }
)
async def ws_queue_swap(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Play another version of a waiting song, at the same place."""
    return {
        "item_id": await manager.async_queue_swap(
            _queue(manager, msg["player_id"]), msg["item_id"], msg["song_id"], _pid(msg)
        )
    }


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/import/preview",
        vol.Required("upload"): str,
        vol.Optional("format"): vol.In(list(IMPORT_FORMATS)),
        vol.Optional("mapping"): {str: str},
        vol.Optional("source_profile"): str,
        vol.Optional("rules"): dict,
    }
)
async def ws_import_preview(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Read an uploaded file and show what importing it would do. A table without known columns asks for a mapping."""
    return await manager.async_import_preview(
        msg["upload"], msg["_actor"], msg.get("format"), msg.get("mapping"), msg.get("source_profile"), msg.get("rules")
    )


@_command({vol.Required("type"): f"{DOMAIN}/import/apply", vol.Required("job_id"): int})
async def ws_import_apply(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Import what the preview showed; questions go to the open questions."""
    return await manager.async_import_apply(msg["job_id"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/import/undo", vol.Required("job_id"): int})
async def ws_import_undo(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Take a whole import back."""
    return await manager.async_import_undo(msg["job_id"], msg["_actor"])


@_command({vol.Required("type"): f"{DOMAIN}/import/discard", vol.Required("job_id"): int})
async def ws_import_discard(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Drop a preview without importing."""
    await manager.async_import_discard(msg["job_id"])
    return None


@_command({vol.Required("type"): f"{DOMAIN}/import/jobs"})
async def ws_import_jobs(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The imports of the profile, newest first."""
    return await manager.async_import_jobs(_pid(msg))


@_command({vol.Required("type"): f"{DOMAIN}/export/auto"}, admin=True)
async def ws_export_auto(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The regular export: settings, the last run and the files there are."""
    return await manager.async_auto_export_state()


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/export/auto/set",
        vol.Optional("enabled"): bool,
        vol.Optional("keep"): vol.All(int, vol.Range(min=1, max=365)),
        vol.Optional("monthly"): bool,
        vol.Optional("folder"): str,
        vol.Optional("everyone"): bool,
    },
    admin=True,
)
async def ws_export_auto_set(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    changes = {key: msg[key] for key in ("enabled", "keep", "monthly", "folder", "everyone") if key in msg}
    return await manager.async_set_auto_export(changes)


@_command({vol.Required("type"): f"{DOMAIN}/export/auto/run"}, admin=True)
async def ws_export_auto_run(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Write the regular export now, changed or not."""
    return await manager.async_auto_export(force=True)


_FILTERS = {
    vol.Optional("user_id"): str,
    vol.Optional("origin"): str,
    vol.Optional("kind"): str,
    vol.Optional("since"): int,
    vol.Optional("until"): int,
}


def _filters(msg: dict[str, Any]) -> dict[str, Any]:
    return {key: msg.get(key) for key in ("user_id", "origin", "kind", "since", "until")}


def _scope(connection: Any, msg: dict[str, Any]) -> int | None:
    """One profile, or for an admin who asks for it every profile."""
    if msg.get("all") and not connection.user.is_admin:
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Only admins see every profile")
    return None if msg.get("all") else _pid(msg)


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/changes",
        vol.Optional("all", default=False): bool,
        vol.Optional("limit", default=100): vol.All(int, vol.Range(min=1, max=500)),
        vol.Optional("before_id"): int,
        **_FILTERS,
    }
)
async def ws_changes(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The newest entries of the change log: the profile's own, or for an admin all of them."""
    return await manager.async_changes(_scope(connection, msg), msg["limit"], msg.get("before_id"), _filters(msg))


@_command({vol.Required("type"): f"{DOMAIN}/changes/parts", vol.Required("change_id"): int, vol.Optional("all"): bool})
async def ws_change_parts(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The single changes a bigger one consists of."""
    return await manager.async_change_parts(msg["change_id"], _scope(connection, msg))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/changes/undo",
        vol.Optional("ids"): vol.All([int], vol.Length(min=1, max=500)),
        vol.Optional("all", default=False): bool,
        vol.Optional("force", default=False): bool,
        vol.Optional("force_ids"): vol.All([int], vol.Length(max=5000)),
        vol.Optional("preview", default=False): bool,
        **_FILTERS,
    }
)
async def ws_changes_undo(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Take changes back: some by id, or everything the filters find. With `preview` nothing changes yet."""
    if "ids" not in msg and not any(msg.get(key) is not None for key in ("since", "user_id", "origin", "kind")):
        raise MixtapeError("no_target", "Name changes or a filter")
    return await manager.async_undo(
        msg["_actor"],
        ids=msg.get("ids"),
        filters=None if "ids" in msg else _filters(msg),
        profile=_scope(connection, msg),
        force=msg["force"],
        preview=msg["preview"],
        force_ids=msg.get("force_ids"),
    )


@_command(
    {vol.Required("type"): f"{DOMAIN}/changes/days", vol.Optional("days"): vol.All(int, vol.Range(min=7, max=3650))}
)
async def ws_changes_days(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """How many days the change log keeps. Only admins change it."""
    if "days" in msg and not connection.user.is_admin:
        raise MixtapeError(websocket_api.ERR_UNAUTHORIZED, "Admin only")
    return {"days": await manager.async_change_days(msg.get("days")), "choices": list(CHANGE_DAY_CHOICES)}


_DEVICE_ID = vol.All(str, vol.Length(min=8, max=64))


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/app/register",
        vol.Required("device_id"): _DEVICE_ID,
        vol.Required("name"): vol.All(str, vol.Strip, vol.Length(min=1, max=64)),
    }
)
async def ws_app_register(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """An app gets its Music Assistant token and where Sendspin is. Again before the token runs out."""
    try:
        return await manager.apps.register(
            manager.backend, manager.server_info, connection.user, msg["device_id"], msg["name"]
        )
    except AppError as err:
        raise MixtapeError(err.key, str(err)) from err


@_command({vol.Required("type"): f"{DOMAIN}/app/unregister", vol.Required("device_id"): _DEVICE_ID})
async def ws_app_unregister(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Signing out of an app, or removing a device: its token stops working."""
    try:
        await manager.apps.unregister(manager.backend, connection.user, msg["device_id"])
    except AppError as err:
        raise MixtapeError(err.key, str(err)) from err
    return None


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/app/player",
        vol.Required("sendspin_id"): vol.All(str, vol.Length(min=8, max=128)),
    }
)
async def ws_app_player(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The speaker an app plays on itself: its player, its media player and who plays with it.

    Nothing while Music Assistant does not know the app's player yet. The app asks before it
    reacts to an interruption: alone it pauses, in a group only the phone goes quiet.
    """
    try:
        player_id = await manager.apps.player(manager.backend, msg["sendspin_id"])
    except AppError as err:
        raise MixtapeError(err.key, str(err)) from err
    if player_id is None:
        return None
    entity_id = manager.entity_for_queue(player_id)
    members: list[str] = []
    if entity_id:
        # The leader of a group lists everybody; a member may list nobody itself
        for state in hass.states.async_all("media_player"):
            listed = [member for member in state.attributes.get("group_members") or [] if isinstance(member, str)]
            if entity_id in listed and len(listed) > 1:
                members = listed
                break
    return {"player_id": player_id, "entity_id": entity_id, "group_members": members}


# What the app may change without a connection and hand over later. Creating something new
# (tags, presets, playlists, follows) needs an answer at once and is not among them.
_REPLAYABLE = {
    f"{DOMAIN}/{name}"
    for name in (
        "favorite",
        "former/delete",
        "former/restore",
        "follow/remove",
        "library/add",
        "library/add_to_playlist",
        "library/remove",
        "library/remove_from_playlist",
        "lyrics/offset",
        "playlists/change",
        "playlists/delete",
        "presets/delete",
        "presets/save",
        "rate",
        "settings/set",
        "tags/delete",
        "tags/save",
        "tags/set",
    )
}


@_command(
    {
        vol.Required("type"): f"{DOMAIN}/app/replay",
        vol.Required("changes"): vol.All(
            [{vol.Required("at"): int, vol.Required("message"): dict}], vol.Length(max=5000)
        ),
    }
)
async def ws_app_replay(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """Changes made in the app without a connection, oldest first, each at the time it was made.

    They land in the change log as made in the app, with their own time. Where the same thing
    changed later meanwhile (at home, in another app), that later change wins: the handed-over one
    is taken back at once and counted as overtaken.
    """
    actor = msg["_actor"]
    now = int(time.time())
    applied, overtaken, failed = 0, 0, []
    for change in msg["changes"]:
        message = {key: value for key, value in change["message"].items() if key not in ("id", "profile")}
        command_type = message.get("type")
        handler = _HANDLERS.get(command_type) if command_type in _REPLAYABLE else None
        if handler is None:
            failed.append({"type": command_type, "error": "not_replayable"})
            continue
        schema, func = handler
        try:
            data = schema(message)
        except vol.Invalid as err:
            failed.append({"type": command_type, "error": str(err)})
            continue
        at = min(change["at"], now)
        late_actor = Actor(actor.profile_id, actor.user_id, ORIGIN_APP_OFFLINE, at)
        since = await hass.async_add_executor_job(manager.library.last_change_id)
        try:
            await func(hass, connection, {**data, "_actor": late_actor}, manager)
        except MixtapeError as err:
            failed.append({"type": command_type, "error": err.key})
            continue
        late = await hass.async_add_executor_job(manager.library.overtaken, since, at)
        if late:
            await manager.async_undo(late_actor, ids=late, force=True)
            overtaken += 1
        else:
            applied += 1
    return {"applied": applied, "overtaken": overtaken, "failed": failed}


@_command({vol.Required("type"): f"{DOMAIN}/app/devices"})
async def ws_app_devices(hass: HomeAssistant, connection: Any, msg: dict[str, Any], manager: MixtapeManager) -> Any:
    """The devices with an app: one's own, for an admin everybody's."""
    return await manager.apps.devices(connection.user)


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/info"})
@callback
def ws_info(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The interface itself: its version and the commands it knows, also while Mixtape is not set up."""
    commands = sorted({*_HANDLERS, f"{DOMAIN}/subscribe", f"{DOMAIN}/info"})
    connection.send_result(msg["id"], {"api_version": API_VERSION, "commands": commands})


@callback
def async_register_websocket(hass: HomeAssistant) -> None:
    for command in (
        ws_info,
        ws_library_search_elsewhere,
        ws_playlists_change,
        ws_playlists_delete,
        ws_sources,
        ws_sources_order,
        ws_accounts_share,
        ws_unavailable,
        ws_library_mode,
        ws_library_mode_set,
        ws_library_mode_align,
        ws_library_mode_left,
        ws_accounts_sync,
        ws_profiles,
        ws_profiles_assign,
        ws_profiles_users,
        ws_profiles_rename,
        ws_profiles_delete,
        ws_profiles_copy_library,
        ws_profiles_player_default,
        ws_accounts,
        ws_accounts_assign,
        ws_title,
        ws_title_change,
        ws_title_choose,
        ws_correct,
        ws_settings_grouping,
        ws_settings_card,
        ws_settings_notify,
        ws_settings_discover,
        ws_open_items,
        ws_open_items_resolve,
        ws_queue_swap,
        ws_import_preview,
        ws_import_apply,
        ws_import_undo,
        ws_import_discard,
        ws_import_jobs,
        ws_export_auto,
        ws_export_auto_set,
        ws_export_auto_run,
        ws_changes,
        ws_change_parts,
        ws_changes_undo,
        ws_changes_days,
        ws_subscribe,
        ws_rate,
        ws_favorite,
        ws_lookup,
        ws_settings_preview,
        ws_settings_set,
        ws_rotation_start,
        ws_rotation_stop,
        ws_rotation_preview,
        ws_preset_save,
        ws_preset_delete,
        ws_queue,
        ws_queue_remove,
        ws_queue_next,
        ws_queue_move,
        ws_queue_play,
        ws_queue_add,
        ws_queue_play_from,
        ws_transfer,
        ws_library_list,
        ws_library_search,
        ws_library_open,
        ws_library_related,
        ws_library_preview,
        ws_rotation_explain,
        ws_statistics,
        ws_library_recent,
        ws_library_add,
        ws_library_remove,
        ws_radio,
        ws_sleep,
        ws_lyrics,
        ws_lyrics_offset,
        ws_party,
        ws_party_start,
        ws_party_end,
        ws_party_settings,
        ws_party_rights,
        ws_lights,
        ws_lights_set,
        ws_lights_stop,
        ws_lights_take_over,
        ws_lights_song,
        ws_lights_settings,
        ws_lights_area_save,
        ws_lights_area_delete,
        ws_lights_mode_save,
        ws_lights_mode_delete,
        ws_lights_pair,
        ws_lights_unpair,
        ws_groups,
        ws_groups_save,
        ws_groups_delete,
        ws_groups_dissolve,
        ws_groups_use,
        ws_groups_activate,
        ws_groups_adopt,
        ws_groups_reset,
        ws_groups_rejoin,
        ws_groups_drop,
        ws_library_playlists,
        ws_remove_from_playlist,
        ws_create_playlist,
        ws_add_to_playlist,
        ws_link,
        ws_export,
        ws_genres,
        ws_unlinked,
        ws_tags,
        ws_tags_save,
        ws_tags_delete,
        ws_tags_state,
        ws_tags_set,
        ws_former,
        ws_former_restore,
        ws_former_delete,
        ws_rotation_resume,
        ws_rotation_dismiss,
        ws_discover,
        ws_follow_list,
        ws_follow_add,
        ws_follow_remove,
        ws_follow_state,
        ws_follow_settings,
        ws_follow_check,
        ws_app_register,
        ws_app_unregister,
        ws_app_player,
        ws_app_replay,
        ws_app_devices,
    ):
        websocket_api.async_register_command(hass, command)
