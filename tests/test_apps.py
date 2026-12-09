"""Apps sign in with Home Assistant and get their Music Assistant token from Mixtape."""

from __future__ import annotations

import time

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.apps import RENEW_BEFORE, sendspin_endpoints
from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

PHONE = "phone-1234-abcd"


@pytest.fixture
async def mixtape(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def call(client, command: str, **data):
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    return await client.receive_json()


def test_sendspin_endpoints_come_from_what_music_assistant_tells() -> None:
    info = {
        "internal_url": "http://192.168.1.2:8095",
        "base_url": "https://m.example",
        "external_url": "https://m.example/",
    }
    assert sendspin_endpoints(info) == ["ws://192.168.1.2:8095/sendspin", "wss://m.example/sendspin"]
    assert sendspin_endpoints({"base_url": None, "external_url": ""}) == []


async def test_register_hands_out_a_token_of_the_app_user(
    hass: HomeAssistant, mixtape, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    reply = await call(client, "app/register", device_id=PHONE, name="Pixel 10 Pro")
    assert reply["success"], reply
    result = reply["result"]
    assert result["endpoints"] == ["ws://192.168.1.2:8095/sendspin", "wss://music.example.org/sendspin"]
    assert result["renew_after"] == result["expires_at"] - RENEW_BEFORE
    # A user of its own with normal rights, never Mixtape's admin token
    app_user = next(user for user in fake_ma.users if user["username"] == "mixtape_app")
    assert app_user["role"] == "user"
    assert [(token["user_id"], token["name"]) for token in fake_ma.tokens] == [
        (app_user["user_id"], "Mixtape App · Pixel 10 Pro (Mock User)")
    ]
    assert result["token"] == "token-1"


async def test_registering_again_renews_and_stops_the_old_token(
    hass: HomeAssistant, mixtape, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    await call(client, "app/register", device_id=PHONE, name="Pixel")
    reply = await call(client, "app/register", device_id=PHONE, name="Pixel")
    assert reply["result"]["token"] == "token-2"
    assert [token["token_id"] for token in fake_ma.tokens] == ["t2"]
    # The user is created only once
    assert [user["username"] for user in fake_ma.users].count("mixtape_app") == 1


async def test_unregister_stops_the_token_and_only_for_its_person(
    hass: HomeAssistant,
    mixtape,
    fake_ma: FakeMusicAssistant,
    hass_ws_client,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    admin = await hass_ws_client(hass)
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await call(admin, "app/register", device_id=PHONE, name="Pixel")
    await call(other, "app/register", device_id="tablet-5678-efgh", name="Tablet")

    devices = (await call(other, "app/devices"))["result"]
    assert [device["device_id"] for device in devices] == ["tablet-5678-efgh"]
    assert "token_id" not in devices[0]
    assert len((await call(admin, "app/devices"))["result"]) == 2

    reply = await call(other, "app/unregister", device_id=PHONE)
    assert reply["error"]["code"] == "unauthorized"
    assert len(fake_ma.tokens) == 2

    assert (await call(other, "app/unregister", device_id="tablet-5678-efgh"))["success"]
    assert [token["name"] for token in fake_ma.tokens] == ["Mixtape App · Pixel (Mock User)"]
    # Forgetting a device that is gone already is fine
    assert (await call(admin, "app/unregister", device_id="tablet-5678-efgh"))["success"]


async def test_devices_survive_a_reload(
    hass: HomeAssistant, entry: MockConfigEntry, mixtape, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    await call(client, "app/register", device_id=PHONE, name="Pixel")
    assert await hass.config_entries.async_reload(entry.entry_id)
    await settle(hass)
    client = await hass_ws_client(hass)
    assert (await call(client, "app/unregister", device_id=PHONE))["success"]
    assert fake_ma.tokens == []


async def test_register_needs_music_assistant(
    hass: HomeAssistant, mixtape, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    mixtape.backend = None
    client = await hass_ws_client(hass)
    reply = await call(client, "app/register", device_id=PHONE, name="Pixel")
    assert reply["error"]["code"] == "backend_failed"


async def test_an_app_finds_the_speaker_it_plays_on(
    hass: HomeAssistant, mixtape, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    sendspin_id = "Vew0_f5na5dou2CqiDwSa7IqUneBKMHRvPguY49xKng"
    fake_ma.answers["players/all"] = [
        {"player_id": "up11111111", "output_protocols": [{"output_protocol_id": "someone-else"}]},
        {"player_id": "up238922fe", "output_protocols": [{"output_protocol_id": sendspin_id, "name": "Sendspin"}]},
    ]
    er.async_get(hass).async_get_or_create(
        "media_player", "music_assistant", "up238922fe", suggested_object_id="pixel_mixtape_app"
    )
    client = await hass_ws_client(hass)
    reply = await call(client, "app/player", sendspin_id=sendspin_id)
    assert reply["result"] == {
        "player_id": "up238922fe",
        "entity_id": "media_player.pixel_mixtape_app",
        "group_members": [],
    }

    # Who plays with the phone, so the app knows whether pausing would stop others too
    hass.states.async_set(
        "media_player.buro", "playing", {"group_members": ["media_player.buro", "media_player.pixel_mixtape_app"]}
    )
    hass.states.async_set("media_player.pixel_mixtape_app", "playing", {"group_members": []})
    reply = await call(client, "app/player", sendspin_id=sendspin_id)
    assert reply["result"]["group_members"] == ["media_player.buro", "media_player.pixel_mixtape_app"]

    # Before Music Assistant knows the client, there is no speaker yet
    reply = await call(client, "app/player", sendspin_id="not-there-yet-123")
    assert reply["success"] and reply["result"] is None


@pytest.fixture
async def heroes(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """A library with one song."""
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], provider_id="a1"))
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    manager = entry.runtime_data
    yield manager, await manager.async_song_for_uri("library://track/1")
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_changes_made_offline_land_with_their_own_time(hass: HomeAssistant, heroes, hass_ws_client) -> None:
    manager, song_id = heroes
    made = int(time.time()) - 3600
    client = await hass_ws_client(hass)
    reply = await call(
        client,
        "app/replay",
        changes=[
            {"at": made, "message": {"type": f"{DOMAIN}/rate", "song_id": song_id, "rating": 80}},
            {"at": made + 1, "message": {"type": f"{DOMAIN}/queue/add", "player_id": "x", "uris": []}},
        ],
    )
    assert reply["result"] == {
        "applied": 1,
        "overtaken": 0,
        "failed": [{"type": f"{DOMAIN}/queue/add", "error": "not_replayable"}],
    }
    assert manager.library.get_song(song_id)["rating"] == 80
    entry = manager.library.select_changes(origin="app_offline")[0]
    assert entry["at"] == made


async def test_a_later_change_at_home_wins_over_one_made_offline(hass: HomeAssistant, heroes, hass_ws_client) -> None:
    manager, song_id = heroes
    client = await hass_ws_client(hass)
    made = int(time.time()) - 3600
    # Meanwhile at home: rated 2 stars
    assert (await call(client, "rate", song_id=song_id, rating=40))["success"]
    reply = await call(
        client,
        "app/replay",
        changes=[{"at": made, "message": {"type": f"{DOMAIN}/rate", "song_id": song_id, "rating": 80}}],
    )
    assert reply["result"] == {"applied": 0, "overtaken": 1, "failed": []}
    assert manager.library.get_song(song_id)["rating"] == 40
