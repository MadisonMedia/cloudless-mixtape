"""Voice commands through Assist, and presets written into playlists."""

from __future__ import annotations

from pathlib import Path

from hassil.intents import Intents, TextSlotList
from hassil.recognize import recognize
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import intent
from homeassistant.util.yaml import load_yaml
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape import intents as mixtape_intents
from custom_components.cloudless_mixtape.const import CONF_PRESET_PLAYLISTS, CONF_VOICE_COMMANDS, DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

SENTENCES = Path(mixtape_intents.__file__).parent / "sentences"


@pytest.fixture
async def manager(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """Heroes plays in the kitchen, the bath is silent. Home Assistant speaks German, so do the presets."""
    hass.config.language = "de"
    for number in range(1, 21):
        fake_ma.add(ma_track(number, "Heroes" if number == 1 else f"Song {number}", [f"Artist {number}"]))
    for queue_id in ("kitchen", "bath"):
        fake_ma.add_queue(queue_id, queue_id.title())
    fake_ma.play_media("kitchen", ["library://track/1", "library://track/2"], "replace")
    areas = ar.async_get(hass)
    for queue_id in ("kitchen", "bath"):
        area = areas.async_create(queue_id.title())
        entity = er.async_get(hass).async_get_or_create(
            "media_player", "music_assistant", queue_id, suggested_object_id=queue_id
        )
        er.async_get(hass).async_update_entity(entity.entity_id, area_id=area.id)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def say(hass: HomeAssistant, intent_type: str, language: str = "de", **slots) -> str:
    response = await intent.async_handle(
        hass, "test", intent_type, {key: {"value": value} for key, value in slots.items()}, language=language
    )
    await settle(hass)
    return response.speech["plain"]["speech"]


@pytest.mark.parametrize(
    ("language", "sentence", "intent_name", "slots"),
    [
        ("de", "bewerte dieses lied mit fünf sternen", "CloudlessMixtapeRate", {"stars": 5}),
        ("de", "gib dem lied einen stern", "CloudlessMixtapeRate", {"stars": 1}),
        ("de", "gib dem song 1 stern in der küche", "CloudlessMixtapeRate", {"stars": 1, "area": "kitchen"}),
        ("de", "dieses lied gefällt mir", "CloudlessMixtapeFavorite", {}),
        ("de", "spiel meinen mix neu und gut", "CloudlessMixtapeStartRotation", {"preset": "neu und gut"}),
        ("de", "starte die rotation im bad", "CloudlessMixtapeStartRotation", {"area": "bath"}),
        ("de", "spiel den tag party", "CloudlessMixtapePlayTag", {"tag": "party"}),
        (
            "de",
            "spiele tag gute laune der reihe nach in der küche",
            "CloudlessMixtapePlayTag",
            {"tag": "gute laune", "order": "list", "area": "kitchen"},
        ),
        ("en", "play the tag party in order", "CloudlessMixtapePlayTag", {"tag": "party", "order": "list"}),
        ("de", "mehr neue songs", "CloudlessMixtapeAdjustRotation", {"direction": "newer"}),
        ("de", "mehr ältere lieder", "CloudlessMixtapeAdjustRotation", {"direction": "older"}),
        ("de", "beende die rotation", "CloudlessMixtapeStopRotation", {}),
        ("en", "rate this song with four stars", "CloudlessMixtapeRate", {"stars": 4}),
        ("en", "play my mix new and good", "CloudlessMixtapeStartRotation", {"preset": "new and good"}),
        (
            "en",
            "more older songs in the kitchen",
            "CloudlessMixtapeAdjustRotation",
            {"direction": "older", "area": "kitchen"},
        ),
        ("en", "stop the rotation", "CloudlessMixtapeStopRotation", {}),
    ],
)
def test_sentences_are_understood(language: str, sentence: str, intent_name: str, slots: dict) -> None:
    intents = Intents.from_dict(load_yaml(str(SENTENCES / f"{language}.yaml")))
    rooms = TextSlotList.from_tuples(
        [("Küche", "kitchen"), ("Kitchen", "kitchen"), ("Bad", "bath"), ("Bath", "bath")], name="area"
    )
    result = recognize(sentence, intents, slot_lists={"area": rooms}, language=language)
    assert result is not None, sentence
    assert result.intent.name == intent_name
    found = {name: entity.value for name, entity in result.entities.items()}
    normal = lambda values: {  # noqa: E731
        name: float(value) if name == "stars" else str(value).strip() for name, value in values.items()
    }
    assert normal(found) == normal(slots)


async def test_rate_and_favorite_by_voice(hass: HomeAssistant, manager) -> None:
    assert await say(hass, "CloudlessMixtapeRate", stars=4) == "4 Sterne für Heroes."
    assert manager.song_view("kitchen", manager.main_profile)["rating"] == 80
    assert await say(hass, "CloudlessMixtapeRate", language="en", stars=1) == "One star for Heroes."
    assert await say(hass, "CloudlessMixtapeFavorite") == "Heroes ist jetzt ein Favorit."
    assert manager.song_view("kitchen", manager.main_profile)["favorite"] is True
    assert await say(hass, "CloudlessMixtapeRate", stars=0) == "Die Bewertung von Heroes ist gelöscht."
    assert manager.song_view("kitchen", manager.main_profile)["rating"] is None

    # nothing plays in the bath
    with pytest.raises(intent.IntentHandleError, match="kein Lied"):
        await say(hass, "CloudlessMixtapeRate", stars=3, area=ar.async_get(hass).async_get_area_by_name("Bath").id)


async def test_rotation_by_voice(hass: HomeAssistant, manager) -> None:
    assert await say(hass, "CloudlessMixtapeStartRotation", preset="neu und gut") == "Dein Mix Neu & gut läuft."
    assert manager.player_state("kitchen")["rotation"]["preset"] == "Neu & gut"
    before = manager.engine.session("kitchen").settings["steepness"]
    assert await say(hass, "CloudlessMixtapeAdjustRotation", direction="newer") == "Es kommen mehr neue Songs."
    assert manager.engine.session("kitchen").settings["steepness"] == before + 0.5
    assert await say(hass, "CloudlessMixtapeStopRotation") == "Rotation ist beendet."
    assert manager.engine.session("kitchen") is None
    assert await say(hass, "CloudlessMixtapeStopRotation") == "Rotation läuft dort gerade nicht."

    with pytest.raises(intent.IntentHandleError, match="kenne ich nicht"):
        await say(hass, "CloudlessMixtapeStartRotation", preset="gibt es nicht")

    bath = ar.async_get(hass).async_get_area_by_name("Bath").id
    assert await say(hass, "CloudlessMixtapeStartRotation", area=bath) == "Rotation läuft."
    assert manager.engine.session("bath") is not None


async def test_a_tag_by_voice_and_by_action(hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant) -> None:
    tag = await manager.async_save_tag("Gute Laune", "pink")
    songs = ["library://track/5", "library://track/3", "library://track/4"]
    await manager.async_set_tags(songs, [], [tag["id"]], [])
    await settle(hass)

    # In the order of the tag's list (by title), at once
    assert await say(hass, "CloudlessMixtapePlayTag", tag="gute laune", order="list") == "Der Tag Gute Laune läuft."
    in_order = [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]]
    assert in_order == ["library://track/3", "library://track/4", "library://track/5"]

    # As an action, shuffled by default: the same songs
    await hass.services.async_call(
        DOMAIN, "play_tag", {"entity_id": "media_player.bath", "tag": "GUTE LAUNE"}, blocking=True
    )
    await settle(hass)
    assert sorted(item["media_item"]["uri"] for item in fake_ma.queue_items["bath"]) == sorted(songs)

    with pytest.raises(intent.IntentHandleError, match="Tag kenne ich nicht"):
        kitchen = ar.async_get(hass).async_get_area_by_name("Kitchen").id
        await say(hass, "CloudlessMixtapePlayTag", tag="gibt es nicht", area=kitchen)


async def test_two_players_playing_need_a_room(hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant) -> None:
    fake_ma.play_media("bath", ["library://track/3"], "replace")
    await settle(hass)
    with pytest.raises(intent.IntentHandleError, match="welcher Player"):
        await say(hass, "CloudlessMixtapeFavorite")


async def test_sentences_are_installed_only_when_asked(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, tmp_path
) -> None:
    hass.config.config_dir = str(tmp_path)
    files = [tmp_path / "custom_sentences" / language / "cloudless_mixtape.yaml" for language in ("de", "en")]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    assert not any(file.exists() for file in files)

    hass.config_entries.async_update_entry(entry, options={CONF_VOICE_COMMANDS: True})
    await settle(hass)
    assert all(file.is_file() for file in files)

    hass.config_entries.async_update_entry(entry, options={CONF_VOICE_COMMANDS: False})
    await settle(hass)
    assert not any(file.exists() for file in files)
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_presets_are_written_into_playlists(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    for number in range(1, 31):
        fake_ma.add(ma_track(number, f"Song {number}", [f"Artist {number}"]))
    playlists: dict[str, list[str]] = {}
    known = {"Rotation · Whole library": "7"}
    playlists["7"] = ["library://track/1", "library://track/2"]

    def create(args):
        known[args["name"]] = str(100 + len(known))
        playlists[known[args["name"]]] = []
        return {"item_id": known[args["name"]], "name": args["name"], "is_editable": True}

    def remove(args):
        assert args["positions_to_remove"] == list(range(1, len(playlists[args["db_playlist_id"]]) + 1))
        playlists[args["db_playlist_id"]] = []

    fake_ma.answers["music/playlists/library_items"] = lambda args: [
        {"item_id": item_id, "name": name, "is_editable": True} for name, item_id in known.items()
    ]
    fake_ma.answers["music/playlists/create_playlist"] = create
    fake_ma.answers["music/playlists/playlist_tracks"] = lambda args: [
        {"uri": uri} for uri in playlists[args["item_id"]]
    ]
    fake_ma.answers["music/playlists/remove_playlist_tracks"] = remove
    fake_ma.answers["music/playlists/add_playlist_tracks"] = lambda args: playlists[args["db_playlist_id"]].extend(
        args["uris"]
    )

    hass.config_entries.async_update_entry(entry, options={CONF_PRESET_PLAYLISTS: True})
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)

    assert set(known) == {"Rotation · Whole library", "Rotation · New & good", "Rotation · Top 6 months"}
    whole = playlists["7"]
    assert len(whole) == 30 and len(set(whole)) == 30  # the old content went, every song is in once
    assert DOMAIN and all(uri.startswith("library://track/") for uri in whole)
    assert await hass.config_entries.async_unload(entry.entry_id)


def test_playlist_names_are_safe() -> None:
    from custom_components.cloudless_mixtape.manager import playlist_name

    assert playlist_name("Neu & gut") == "Rotation · Neu & gut"
    assert playlist_name("Rock/Pop ..") == "Rotation · Rock-Pop ."
    assert "\\" not in playlist_name("a\\b")
