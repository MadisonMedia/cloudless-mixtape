"""Voice commands: rate what plays and steer Rotation through Assist."""

from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, ClassVar

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import intent
import voluptuous as vol

from .const import DOMAIN
from .core.models import ORIGIN_VOICE, Actor
from .manager import MixtapeError, MixtapeManager, stars_to_rating

_LOGGER = logging.getLogger(__name__)

INTENT_RATE = "CloudlessMixtapeRate"
INTENT_FAVORITE = "CloudlessMixtapeFavorite"
INTENT_START = "CloudlessMixtapeStartRotation"
INTENT_ADJUST = "CloudlessMixtapeAdjustRotation"
INTENT_STOP = "CloudlessMixtapeStopRotation"
INTENT_PLAY_TAG = "CloudlessMixtapePlayTag"

SENTENCES = Path(__file__).parent / "sentences"
SENTENCE_FILE = "cloudless_mixtape.yaml"
ADJUST_STEP = 0.5

_TEXTS = {
    "de": {
        "not_loaded": "Mixtape läuft gerade nicht.",
        "no_player": "Ich weiß nicht, welcher Player gemeint ist.",
        "no_song": "Dort läuft gerade kein Lied.",
        "failed": "Das hat nicht geklappt.",
        "rated": "{stars} Sterne für {title}.",
        "rated_one": "Ein Stern für {title}.",
        "cleared": "Die Bewertung von {title} ist gelöscht.",
        "favorite": "{title} ist jetzt ein Favorit.",
        "started": "Rotation läuft.",
        "started_preset": "Dein Mix {preset} läuft.",
        "unknown_preset": "Diesen Mix kenne ich nicht.",
        "tag_playing": "Der Tag {tag} läuft.",
        "unknown_tag": "Diesen Tag kenne ich nicht.",
        "not_running": "Rotation läuft dort gerade nicht.",
        "newer": "Es kommen mehr neue Songs.",
        "older": "Es kommen mehr ältere Songs.",
        "stopped": "Rotation ist beendet.",
    },
    "en": {
        "not_loaded": "Mixtape is not running right now.",
        "no_player": "I do not know which player you mean.",
        "no_song": "No song is playing there right now.",
        "failed": "That did not work.",
        "rated": "{stars} stars for {title}.",
        "rated_one": "One star for {title}.",
        "cleared": "The rating of {title} is cleared.",
        "favorite": "{title} is a favorite now.",
        "started": "Rotation is running.",
        "started_preset": "Your mix {preset} is playing.",
        "unknown_preset": "I do not know this mix.",
        "tag_playing": "The tag {tag} is playing.",
        "unknown_tag": "I do not know this tag.",
        "not_running": "Rotation is not running there right now.",
        "newer": "More new songs are coming up.",
        "older": "More older songs are coming up.",
        "stopped": "Rotation has ended.",
    },
}


def _text(intent_obj: intent.Intent, key: str, **values: Any) -> str:
    language = "de" if (intent_obj.language or "en").lower().startswith("de") else "en"
    return _TEXTS[language][key].format(**values)


class _MixtapeIntent(intent.IntentHandler):
    """An intent that acts on one player of the music backend."""

    slot_schema: ClassVar[dict[Any, Any]] = {vol.Optional("area"): cv.string}
    needs_rotation = False

    async def async_handle(self, intent_obj: intent.Intent) -> intent.IntentResponse:
        slots = self.async_validate_slots(intent_obj.slots)
        manager = _manager(intent_obj.hass)
        if manager is None:
            raise intent.IntentHandleError(_text(intent_obj, "not_loaded"))
        queue_id = _player(intent_obj, manager, slots.get("area", {}).get("value"), self.needs_rotation)
        if queue_id is None:
            raise intent.IntentHandleError(_text(intent_obj, "no_player"))
        try:
            actor = await _actor(intent_obj, manager, queue_id)
            speech = await self.async_act(intent_obj, manager, queue_id, slots, actor)
        except MixtapeError as err:
            known = err.key if err.key in ("no_song", "unknown_preset", "unknown_tag") else "failed"
            raise intent.IntentHandleError(_text(intent_obj, known)) from err
        response = intent_obj.create_response()
        response.async_set_speech(speech)
        return response

    async def async_act(
        self, intent_obj: intent.Intent, manager: MixtapeManager, queue_id: str, slots: dict[str, Any], actor: Actor
    ) -> str:
        raise NotImplementedError


class RateIntent(_MixtapeIntent):
    intent_type = INTENT_RATE
    description = "Rate the song that is playing with half a star to five stars. Zero stars clear the rating"
    slot_schema: ClassVar[dict[Any, Any]] = {
        vol.Required("stars"): vol.All(vol.Coerce(float), vol.Range(min=0, max=5)),
        vol.Optional("area"): cv.string,
    }

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        stars = float(slots["stars"]["value"])
        rating = stars_to_rating(stars)
        await manager.async_rate(await manager.async_song_for_queue(queue_id), rating, actor)
        title = (manager.songs.get(queue_id) or {}).get("title", "")
        if rating is None:
            return _text(intent_obj, "cleared", title=title)
        return _text(intent_obj, "rated_one" if stars == 1 else "rated", stars=f"{stars:g}", title=title)


class FavoriteIntent(_MixtapeIntent):
    intent_type = INTENT_FAVORITE
    description = "Mark the song that is playing as a favorite"

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        await manager.async_set_favorite(await manager.async_song_for_queue(queue_id), True, actor)
        return _text(intent_obj, "favorite", title=(manager.songs.get(queue_id) or {}).get("title", ""))


class StartRotationIntent(_MixtapeIntent):
    intent_type = INTENT_START
    description = "Start the weighted mix Rotation, optionally with a preset by name"
    slot_schema: ClassVar[dict[Any, Any]] = {vol.Optional("preset"): cv.string, vol.Optional("area"): cv.string}

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        wanted = (slots.get("preset", {}).get("value") or "").strip()
        if not wanted:
            await manager.async_start_rotation(queue_id, profile=actor.profile_id)
            return _text(intent_obj, "started")
        preset = _preset(manager, wanted, actor.profile_id)
        if preset is None:
            raise MixtapeError("unknown_preset")
        await manager.async_start_rotation(queue_id, preset["id"], profile=actor.profile_id)
        return _text(intent_obj, "started_preset", preset=preset["name"])


class PlayTagIntent(_MixtapeIntent):
    intent_type = INTENT_PLAY_TAG
    description = "Play the songs of a tag, shuffled or in the order of its list"
    slot_schema: ClassVar[dict[Any, Any]] = {
        vol.Required("tag"): cv.string,
        vol.Optional("order"): cv.string,
        vol.Optional("area"): cv.string,
    }

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        wanted = (slots.get("tag", {}).get("value") or "").strip()
        shuffle = slots.get("order", {}).get("value") != "list"
        tag = await manager.async_play_tag(queue_id, wanted, shuffle, profile=actor.profile_id)
        return _text(intent_obj, "tag_playing", tag=tag["name"])


class AdjustRotationIntent(_MixtapeIntent):
    intent_type = INTENT_ADJUST
    description = "Let Rotation play more new or more older songs"
    slot_schema: ClassVar[dict[Any, Any]] = {
        vol.Required("direction"): vol.In(["newer", "older"]),
        vol.Optional("area"): cv.string,
    }
    needs_rotation = True

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        session = manager.engine.session(queue_id)
        if session is None:
            return _text(intent_obj, "not_running")
        direction = slots["direction"]["value"]
        step = ADJUST_STEP if direction == "newer" else -ADJUST_STEP
        await manager.async_start_rotation(queue_id, None, {"steepness": session.settings["steepness"] + step})
        return _text(intent_obj, direction)


class StopRotationIntent(_MixtapeIntent):
    intent_type = INTENT_STOP
    description = "End the weighted mix Rotation"
    needs_rotation = True

    async def async_act(self, intent_obj, manager, queue_id, slots, actor) -> str:
        if manager.engine.session(queue_id) is None:
            return _text(intent_obj, "not_running")
        await manager.async_stop_rotation(queue_id)
        return _text(intent_obj, "stopped")


def _manager(hass: HomeAssistant) -> MixtapeManager | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return entry.runtime_data
    return None


def _plain(text: str) -> str:
    return " ".join("".join(ch if ch.isalnum() else " " for ch in text.casefold()).split())


async def _actor(intent_obj: intent.Intent, manager: MixtapeManager, queue_id: str) -> Actor:
    """Who speaks: the person behind the voice assistant, otherwise whoever the player plays for."""
    user_id = intent_obj.context.user_id if intent_obj.context else None
    user = await intent_obj.hass.auth.async_get_user(user_id) if user_id else None
    if user is not None and not user.system_generated:
        return Actor(await manager.async_profile_for_user(user), user.id, ORIGIN_VOICE)
    return Actor(manager.player_profile(queue_id), None, ORIGIN_VOICE)


def _preset(manager: MixtapeManager, wanted: str, profile: int | None = None) -> dict[str, Any] | None:
    """A preset by its spoken name: "neu und gut" finds "Neu & gut"."""
    spoken = _plain(wanted)
    for preset in manager.presets_of(profile or manager.main_profile):
        if spoken in {_plain(preset["name"].replace("&", word)) for word in (" und ", " and ", " ")}:
            return preset
    return None


def _player(
    intent_obj: intent.Intent, manager: MixtapeManager, area_id: str | None, needs_rotation: bool
) -> str | None:
    """The queue a sentence means: the named room, the room of the voice device, or the only one in question."""
    hass = intent_obj.hass
    entities = er.async_get(hass)
    devices = dr.async_get(hass)
    if area_id is None and intent_obj.device_id and (device := devices.async_get(intent_obj.device_id)):
        area_id = device.area_id
    if area_id is not None:
        for queue_id in manager.queues:
            entity_id = manager.entity_for_queue(queue_id)
            entity = entities.async_get(entity_id) if entity_id else None
            if entity is None:
                continue
            device = devices.async_get(entity.device_id) if entity.device_id else None
            if (entity.area_id or (device.area_id if device else None)) == area_id:
                return queue_id
        if "area" in intent_obj.slots:
            return None  # a room was named, and no player is there
    if needs_rotation:
        running = manager.engine.active_queues
        if len(running) == 1:
            return running[0]
    playing = [queue_id for queue_id, queue in manager.queues.items() if queue.state == "playing"]
    if len(playing) == 1:
        return playing[0]
    return None


def async_register_intents(hass: HomeAssistant) -> None:
    for handler in (
        RateIntent(),
        FavoriteIntent(),
        StartRotationIntent(),
        PlayTagIntent(),
        AdjustRotationIntent(),
        StopRotationIntent(),
    ):
        intent.async_register(hass, handler)


async def async_sync_sentences(hass: HomeAssistant, enabled: bool) -> None:
    """Put the sentences for Assist where Home Assistant reads them, or take them away again."""
    changed = await hass.async_add_executor_job(_sync_sentences, hass.config.path("custom_sentences"), enabled)
    if changed and hass.services.has_service("conversation", "reload"):
        await hass.services.async_call("conversation", "reload", {})


def _sync_sentences(target: str, enabled: bool) -> bool:
    changed = False
    for source in SENTENCES.glob("*.yaml"):
        path = Path(target) / source.stem / SENTENCE_FILE
        if enabled:
            text = source.read_text(encoding="utf-8")
            if not path.is_file() or path.read_text(encoding="utf-8") != text:
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(text, encoding="utf-8")
                changed = True
        elif path.is_file():
            path.unlink()
            changed = True
    return changed
