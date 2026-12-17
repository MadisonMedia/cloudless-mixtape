"""Setting up, signing in again and the options."""

from __future__ import annotations

from homeassistant.config_entries import SOURCE_USER, ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import CONF_SYNC_INTERVAL, DOMAIN

from .conftest import TOKEN, FakeMusicAssistant, settle


async def test_user_flow(hass: HomeAssistant, fake_ma: FakeMusicAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.FORM

    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://ma:8095/", "token": "bad"}
    )
    assert result["errors"] == {"base": "invalid_auth"}

    fake_ma.reachable = False
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://ma:8095/", "token": TOKEN}
    )
    assert result["errors"] == {"base": "cannot_connect"}

    fake_ma.reachable = True
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://ma:8095/", "token": f" {TOKEN} "}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {"url": "http://ma:8095", "token": TOKEN}
    assert result["result"].unique_id == "server-1"
    await settle(hass)
    assert await hass.config_entries.async_unload(result["result"].entry_id)


async def test_same_server_only_once(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://other:8095", "token": TOKEN}
    )
    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_address_of_the_official_integration_is_suggested(
    hass: HomeAssistant, fake_ma: FakeMusicAssistant
) -> None:
    MockConfigEntry(domain="music_assistant", data={"url": "http://d5369777-music-assistant:8095"}).add_to_hass(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    defaults = {str(key): (key.description or {}).get("suggested_value") for key in result["data_schema"].schema}
    assert defaults["url"] == "http://d5369777-music-assistant:8095"


async def test_reauth(hass: HomeAssistant, fake_ma: FakeMusicAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id="server-1", data={"url": "http://ma:8095", "token": "old"})
    entry.add_to_hass(hass)
    result = await entry.start_reauth_flow(hass)
    assert result["step_id"] == "reauth_confirm"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"token": "still-bad"})
    assert result["errors"] == {"base": "invalid_auth"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"token": TOKEN})
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reauth_successful"
    assert entry.data["token"] == TOKEN
    await settle(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_reconfigure(hass: HomeAssistant, fake_ma: FakeMusicAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id="server-1", data={"url": "http://old:8094", "token": TOKEN})
    entry.add_to_hass(hass)
    result = await entry.start_reconfigure_flow(hass)
    assert result["step_id"] == "reconfigure"
    fake_ma.reachable = False
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://new:8094", "token": TOKEN}
    )
    assert result["errors"] == {"base": "cannot_connect"}
    fake_ma.reachable = True
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://new:8094/", "token": TOKEN}
    )
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reconfigure_successful"
    assert entry.data == {"url": "http://new:8094", "token": TOKEN}
    await settle(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_reconfigure_while_loaded_reloads_once(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, caplog: pytest.LogCaptureFixture
) -> None:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    result = await entry.start_reconfigure_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://new:8094", "token": TOKEN}
    )
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "reconfigure_successful"
    await settle(hass)
    assert entry.state is ConfigEntryState.LOADED
    assert entry.data["url"] == "http://new:8094"
    assert "update listener" not in caplog.text
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_reconfigure_refuses_another_server(hass: HomeAssistant, fake_ma: FakeMusicAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id="server-2", data={"url": "http://old:8094", "token": TOKEN})
    entry.add_to_hass(hass)
    result = await entry.start_reconfigure_flow(hass)
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"url": "http://new:8094", "token": TOKEN}
    )
    assert result["type"] is FlowResultType.ABORT and result["reason"] == "wrong_server"
    assert entry.data["url"] == "http://old:8094"


async def test_options(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant) -> None:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {CONF_SYNC_INTERVAL: 30, "voice_commands": False, "preset_playlists": False, "sidebar": True}
    )
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options == {
        CONF_SYNC_INTERVAL: 30,
        "voice_commands": False,
        "preset_playlists": False,
        "sidebar": True,
    }
    await settle(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
