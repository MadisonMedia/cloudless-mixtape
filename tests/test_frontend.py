"""The card is served and announced to the dashboards."""

from __future__ import annotations

import gzip
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component

from custom_components.cloudless_mixtape import frontend
from custom_components.cloudless_mixtape.const import URL_STATIC


async def test_card_is_served(hass: HomeAssistant, hass_client) -> None:
    assert await async_setup_component(hass, "http", {})
    with patch.object(frontend.frontend, "add_extra_js_url") as add_url:
        await frontend.async_register_frontend(hass)
    url, icon_url = (call.args[1] for call in add_url.call_args_list)
    assert url.startswith(f"{URL_STATIC}/{frontend.CARD_FILE}?v=")
    assert icon_url.startswith(f"{URL_STATIC}/{frontend.ICON_FILE}?v=")
    assert (frontend.FILES / frontend.CARD_FILE).is_file()

    client = await hass_client()
    response = await client.get(url)
    assert response.status == 200
    assert "cloudless-mixtape-card" in await response.text()
    for path in (icon_url, f"{URL_STATIC}/{frontend.LOGO_FILE}"):
        assert (await client.get(path)).status == 200

    # Browsers that accept it get the compressed copy, which holds exactly the card
    card = (frontend.FILES / frontend.CARD_FILE).read_bytes()
    assert gzip.decompress((frontend.FILES / f"{frontend.CARD_FILE}.gz").read_bytes()) == card
    response = await client.get(url, headers={"Accept-Encoding": "gzip"})
    assert response.status == 200
    assert response.headers["Content-Encoding"] == "gzip"
    assert response.headers["Content-Type"].startswith("text/javascript")
    assert await response.read() == card


async def test_pictures_of_music_assistant_are_passed_on(
    hass: HomeAssistant, hass_client_no_auth, aioclient_mock, entry, fake_ma
) -> None:
    assert await async_setup_component(hass, "http", {})
    # The test client freezes the router, so everything that registers views comes first
    assert await async_setup_component(hass, "websocket_api", {})
    assert await async_setup_component(hass, "panel_custom", {})
    with patch.object(frontend.frontend, "add_extra_js_url"):
        await frontend.async_register_frontend(hass)
    client = await hass_client_no_auth()
    image_id = "0f" * 32

    # Nothing to ask while Mixtape is not set up
    assert (await client.get(f"/api/cloudless_mixtape/image/{image_id}")).status == 503

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    aioclient_mock.get(
        f"http://ma:8095/imageproxy/{image_id}?size=256", content=b"png-bytes", headers={"Content-Type": "image/png"}
    )
    response = await client.get(f"/api/cloudless_mixtape/image/{image_id}?size=999")
    assert response.status == 200
    assert response.headers["Content-Type"] == "image/png"
    assert "max-age" in response.headers["Cache-Control"]
    assert await response.read() == b"png-bytes"

    assert (await client.get("/api/cloudless_mixtape/image/..%2Fsecret")).status in (400, 404)
    assert (await client.get("/api/cloudless_mixtape/image/" + "zz" * 32)).status == 400

    aioclient_mock.get(
        f"http://ma:8095/imageproxy/{'1a' * 32}?size=256", text="<html>", headers={"Content-Type": "text/html"}
    )
    assert (await client.get(f"/api/cloudless_mixtape/image/{'1a' * 32}")).status == 404
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_sidebar_entry_follows_the_option(hass: HomeAssistant) -> None:
    assert await async_setup_component(hass, "http", {})
    hass.config.components.add("frontend")
    with patch.object(frontend.frontend, "add_extra_js_url"):
        await frontend.async_register_frontend(hass)
    panels = hass.data.setdefault(frontend.frontend.DATA_PANELS, {})

    await frontend.async_set_panel(hass, False)
    assert panels["cloudless-mixtape"].sidebar_title is None
    await frontend.async_set_panel(hass, True)
    assert panels["cloudless-mixtape"].sidebar_title == "Mixtape"
    assert panels["cloudless-mixtape"].config["_panel_custom"]["name"] == "cloudless-mixtape-panel"
    frontend.async_remove_panel(hass)
    assert "cloudless-mixtape" not in panels
