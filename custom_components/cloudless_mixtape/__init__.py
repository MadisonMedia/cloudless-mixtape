"""Cloudless Mixtape: ratings and a weighted mix for Music Assistant."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import CONF_SIDEBAR, CONF_VOICE_COMMANDS, DOMAIN
from .frontend import async_register_frontend, async_remove_panel, async_set_panel
from .intents import async_register_intents, async_sync_sentences
from .manager import MixtapeManager
from .services import async_register_services
from .websocket_api import async_register_websocket

PLATFORMS = [Platform.SENSOR]
CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

type MixtapeConfigEntry = ConfigEntry[MixtapeManager]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the actions, the websocket API and the card."""
    async_register_services(hass)
    async_register_websocket(hass)
    async_register_intents(hass)
    await async_register_frontend(hass)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: MixtapeConfigEntry) -> bool:
    """Open the database and start talking to Music Assistant."""
    manager = MixtapeManager(hass, entry)
    await manager.async_start()
    entry.runtime_data = manager
    entry.async_on_unload(entry.add_update_listener(_async_options_updated))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    await async_sync_sentences(hass, bool(entry.options.get(CONF_VOICE_COMMANDS)))
    await async_set_panel(hass, bool(entry.options.get(CONF_SIDEBAR)))
    return True


async def async_unload_entry(hass: HomeAssistant, entry: MixtapeConfigEntry) -> bool:
    """Stop and close the database."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        async_remove_panel(hass)
        await entry.runtime_data.async_stop()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: MixtapeConfigEntry) -> None:
    """Take the sentences for Assist away with the integration."""
    await async_sync_sentences(hass, False)


async def _async_options_updated(hass: HomeAssistant, entry: MixtapeConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)
