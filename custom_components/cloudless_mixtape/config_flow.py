"""Config flow: where Music Assistant is and the token to sign in."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.const import CONF_TOKEN, CONF_URL
from homeassistant.core import callback
from homeassistant.helpers import selector
from homeassistant.helpers.aiohttp_client import async_get_clientsession
import voluptuous as vol

from .const import (
    CONF_PRESET_PLAYLISTS,
    CONF_SIDEBAR,
    CONF_SYNC_INTERVAL,
    CONF_VOICE_COMMANDS,
    DEFAULT_SYNC_INTERVAL,
    DEFAULT_URL,
    DOMAIN,
    NAME,
)
from .ma.client import MAAuthError, MAClient, MAConnectionError

_TOKEN = selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD))
_URL = selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.URL))


class MixtapeConfigFlow(ConfigFlow, domain=DOMAIN):
    """Connect Mixtape to Music Assistant."""

    VERSION = 1

    async def _async_try(self, url: str, token: str) -> tuple[dict[str, Any] | None, str | None]:
        """Sign in once. Returns the server's description or the key of an error."""
        client = MAClient(async_get_clientsession(self.hass), url, token)
        try:
            info = await client.connect()
        except MAAuthError:
            return None, "invalid_auth"
        except MAConnectionError:
            return None, "cannot_connect"
        finally:
            await client.disconnect()
        return info, None

    def _async_update_entry(self, entry: ConfigEntry, data_updates: dict[str, Any]) -> ConfigFlowResult:
        # A loaded entry reloads itself through its update listener; one that failed to set up has none.
        if entry.update_listeners:
            return self.async_update_and_abort(entry, data_updates=data_updates)
        return self.async_update_reload_and_abort(entry, data_updates=data_updates)

    def _suggested_url(self) -> str:
        """The address the official Music Assistant integration uses, if it is set up."""
        for entry in self.hass.config_entries.async_entries("music_assistant"):
            if url := entry.data.get(CONF_URL):
                return str(url)
        return DEFAULT_URL

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            url, token = user_input[CONF_URL].strip().rstrip("/"), user_input[CONF_TOKEN].strip()
            info, error = await self._async_try(url, token)
            if info is not None:
                await self.async_set_unique_id(str(info["server_id"]))
                self._abort_if_unique_id_configured()
                return self.async_create_entry(title=NAME, data={CONF_URL: url, CONF_TOKEN: token})
            errors["base"] = error or "cannot_connect"
        schema = vol.Schema({vol.Required(CONF_URL): _URL, vol.Required(CONF_TOKEN): _TOKEN})
        suggested = user_input or {CONF_URL: self._suggested_url()}
        return self.async_show_form(
            step_id="user", data_schema=self.add_suggested_values_to_schema(schema, suggested), errors=errors
        )

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        entry = self._get_reauth_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            token = user_input[CONF_TOKEN].strip()
            info, error = await self._async_try(entry.data[CONF_URL], token)
            if info is not None:
                return self._async_update_entry(entry, {CONF_TOKEN: token})
            errors["base"] = error or "cannot_connect"
        return self.async_show_form(
            step_id="reauth_confirm", data_schema=vol.Schema({vol.Required(CONF_TOKEN): _TOKEN}), errors=errors
        )

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Point Mixtape at another address of the same Music Assistant, e.g. after a move to another app."""
        entry = self._get_reconfigure_entry()
        errors: dict[str, str] = {}
        if user_input is not None:
            url, token = user_input[CONF_URL].strip().rstrip("/"), user_input[CONF_TOKEN].strip()
            info, error = await self._async_try(url, token)
            if info is not None:
                await self.async_set_unique_id(str(info["server_id"]))
                self._abort_if_unique_id_mismatch(reason="wrong_server")
                return self._async_update_entry(entry, {CONF_URL: url, CONF_TOKEN: token})
            errors["base"] = error or "cannot_connect"
        schema = vol.Schema({vol.Required(CONF_URL): _URL, vol.Required(CONF_TOKEN): _TOKEN})
        suggested = user_input or {CONF_URL: entry.data[CONF_URL], CONF_TOKEN: entry.data[CONF_TOKEN]}
        return self.async_show_form(
            step_id="reconfigure", data_schema=self.add_suggested_values_to_schema(schema, suggested), errors=errors
        )

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return MixtapeOptionsFlow()


class MixtapeOptionsFlow(OptionsFlow):
    """How often the whole library is compared, and what Mixtape sets up beside itself."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(
                data={
                    CONF_SYNC_INTERVAL: int(user_input[CONF_SYNC_INTERVAL]),
                    CONF_VOICE_COMMANDS: bool(user_input.get(CONF_VOICE_COMMANDS)),
                    CONF_PRESET_PLAYLISTS: bool(user_input.get(CONF_PRESET_PLAYLISTS)),
                    CONF_SIDEBAR: bool(user_input.get(CONF_SIDEBAR)),
                }
            )
        options = self.config_entry.options
        schema = vol.Schema(
            {
                vol.Required(
                    CONF_SYNC_INTERVAL, default=options.get(CONF_SYNC_INTERVAL, DEFAULT_SYNC_INTERVAL)
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(
                        min=5, max=1440, step=5, unit_of_measurement="min", mode=selector.NumberSelectorMode.BOX
                    )
                ),
                vol.Required(
                    CONF_VOICE_COMMANDS, default=bool(options.get(CONF_VOICE_COMMANDS))
                ): selector.BooleanSelector(),
                vol.Required(
                    CONF_PRESET_PLAYLISTS, default=bool(options.get(CONF_PRESET_PLAYLISTS))
                ): selector.BooleanSelector(),
                vol.Required(CONF_SIDEBAR, default=bool(options.get(CONF_SIDEBAR))): selector.BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="init", data_schema=schema)
