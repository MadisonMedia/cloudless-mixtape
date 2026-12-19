"""Cloudless Mixtape: ratings and a weighted mix for Music Assistant."""

from __future__ import annotations

import logging

from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    SOURCE_IGNORE,
    ConfigEntry,
    ConfigEntryChange,
)
from homeassistant.const import CONF_URL, Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.typing import ConfigType

from .const import CONF_SIDEBAR, CONF_VOICE_COMMANDS, DOMAIN
from .frontend import async_register_frontend, async_remove_panel, async_set_panel
from .intents import async_register_intents, async_sync_sentences
from .manager import MixtapeManager
from .services import async_register_services
from .websocket_api import async_register_websocket

_LOGGER = logging.getLogger(__name__)

PLATFORMS = [Platform.SENSOR]
MA_DOMAIN = "music_assistant"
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
    for ma_entry in hass.config_entries.async_entries(MA_DOMAIN):
        _follow_music_assistant(hass, entry, ma_entry)

    @callback
    def _ma_entry_changed(change: ConfigEntryChange, ma_entry: ConfigEntry) -> None:
        if change in (ConfigEntryChange.ADDED, ConfigEntryChange.UPDATED):
            _follow_music_assistant(hass, entry, ma_entry)

    entry.async_on_unload(async_dispatcher_connect(hass, SIGNAL_CONFIG_ENTRY_CHANGED, _ma_entry_changed))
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


@callback
def _follow_music_assistant(hass: HomeAssistant, entry: MixtapeConfigEntry, ma_entry: ConfigEntry) -> None:
    """Take the address of Home Assistant's own Music Assistant integration when it means the same server.

    Both name the server by its id. When Music Assistant moves, for example between the official
    app and another one, Mixtape follows without being set up again. A changed address reloads
    Mixtape through its update listener.
    """
    if (
        ma_entry.domain != MA_DOMAIN
        or ma_entry.source == SOURCE_IGNORE
        or ma_entry.disabled_by is not None
        or not entry.unique_id
        or ma_entry.unique_id != entry.unique_id
    ):
        return
    url = str(ma_entry.data.get(CONF_URL) or "").strip().rstrip("/")
    if not url or url == entry.data.get(CONF_URL):
        return
    _LOGGER.info("Music Assistant moved to %s; Mixtape follows", url)
    hass.config_entries.async_update_entry(entry, data={**entry.data, CONF_URL: url})
