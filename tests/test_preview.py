"""Listening in: clips of Music Assistant reach the card through Home Assistant."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.cloudless_mixtape import frontend

from .conftest import ma_track, settle
from .test_profiles_api import send


async def test_a_clip_is_passed_on(
    hass: HomeAssistant, hass_client_no_auth, hass_ws_client, aioclient_mock, entry, fake_ma
) -> None:
    for component in ("http", "websocket_api", "panel_custom"):
        assert await async_setup_component(hass, component, {})
    with patch.object(frontend.frontend, "add_extra_js_url"):
        await frontend.async_register_frontend(hass)
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], provider_id="a1"))
    fake_ma.add(ma_track(2, "Nowhere", ["Nobody"]))
    fake_ma.answers["music/tracks/preview"] = "/preview?token=abc"
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    ws = await hass_ws_client(hass)
    client = await hass_client_no_auth()

    # Music Assistant is asked for the song at its service, not in the library
    url = (await send(hass, ws, "library/preview", uri="library://track/1"))["result"]["url"]
    asked = [args for command, args in fake_ma.commands if command == "music/tracks/preview"]
    assert asked == [{"provider_instance_id_or_domain": "apple_music--abc", "item_id": "a1"}]
    assert url.startswith("/api/cloudless_mixtape/preview/")

    aioclient_mock.get("http://ma:8095/preview?token=abc", content=b"0123456789", headers={"Content-Type": "audio/aac"})
    response = await client.get(url)
    assert response.status == 200
    assert response.headers["Content-Type"] == "audio/aac"
    assert await response.read() == b"0123456789"

    # Safari asks for parts; the clip is fetched only once
    part = await client.get(url, headers={"Range": "bytes=0-1"})
    assert part.status == 206
    assert part.headers["Content-Range"] == "bytes 0-1/10"
    assert await part.read() == b"01"
    assert await (await client.get(url, headers={"Range": "bytes=8-"})).read() == b"89"
    assert (await client.get(url, headers={"Range": "bytes=50-"})).status == 416
    assert aioclient_mock.call_count == 1

    # A service may keep clips of its own; something that is no sound does not pass
    fake_ma.answers["music/tracks/preview"] = "https://clips.example/1"
    url = (await send(hass, ws, "library/preview", uri="library://track/1"))["result"]["url"]
    aioclient_mock.get("https://clips.example/1", text="<html>", headers={"Content-Type": "text/html"})
    assert (await client.get(url)).status == 502

    # No service has it, and a made-up token
    assert (await send(hass, ws, "library/preview", uri="library://track/2"))["error"]["code"] == "not_playable"
    assert (await client.get("/api/cloudless_mixtape/preview/nothing")).status == 404
    assert await hass.config_entries.async_unload(entry.entry_id)
