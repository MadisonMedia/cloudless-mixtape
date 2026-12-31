"""Serve the player card."""

from __future__ import annotations

import hashlib
import logging
from pathlib import Path

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.start import async_at_started

from .const import PANEL_URL, URL_STATIC
from .files import ExportView, ImportUploadView
from .image import ImageView
from .preview import PreviewView

_LOGGER = logging.getLogger(__name__)

FILES = Path(__file__).parent / "frontend"
CARD_FILE = "cloudless-mixtape-card.js"
ICON_FILE = "logo-icon.js"
LOGO_FILE = "logo.svg"
DATA_CARD_URL = "cloudless_mixtape_card_url"


def card_version() -> str:
    """A short hash of the card, so browsers pick up a new version at once."""
    try:
        return hashlib.sha256((FILES / CARD_FILE).read_bytes()).hexdigest()[:10]
    except OSError:
        return "0"


def icon_version() -> str:
    """The same for the logo as an icon, together with its picture."""
    try:
        return hashlib.sha256((FILES / ICON_FILE).read_bytes() + (FILES / LOGO_FILE).read_bytes()).hexdigest()[:10]
    except OSError:
        return "0"


async def async_register_frontend(hass: HomeAssistant) -> None:
    """Register the static files, the card and the views for pictures, clips and files."""
    hass.http.register_view(ImageView(hass))
    hass.http.register_view(PreviewView(hass))
    hass.http.register_view(ExportView(hass))
    hass.http.register_view(ImportUploadView(hass))
    await hass.http.async_register_static_paths([StaticPathConfig(URL_STATIC, str(FILES), cache_headers=True)])
    card_url = f"{URL_STATIC}/{CARD_FILE}?v={await hass.async_add_executor_job(card_version)}"
    hass.data[DATA_CARD_URL] = card_url

    # The extra module makes the card available everywhere. The dashboard resource makes
    # sure it is ready before a dashboard renders, also in companion apps.
    frontend.add_extra_js_url(hass, card_url)
    # The logo as an icon for the sidebar, "cloudless:mixtape".
    version = await hass.async_add_executor_job(icon_version)
    frontend.add_extra_js_url(hass, f"{URL_STATIC}/{ICON_FILE}?v={version}")

    @callback
    def _register_resource(_hass: HomeAssistant) -> None:
        hass.async_create_task(_async_register_resource(hass, card_url))

    async_at_started(hass, _register_resource)


async def async_set_panel(hass: HomeAssistant, sidebar: bool) -> None:
    """The large player as a page of its own. In the sidebar only when asked for; by its address always."""
    card_url = hass.data.get(DATA_CARD_URL)
    if card_url is None:
        return
    async_remove_panel(hass)
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL,
        webcomponent_name="cloudless-mixtape-panel",
        sidebar_title="Mixtape" if sidebar else None,
        sidebar_icon="cloudless:mixtape" if sidebar else None,
        module_url=card_url,
        require_admin=False,
    )


@callback
def async_remove_panel(hass: HomeAssistant) -> None:
    if PANEL_URL in hass.data.get(frontend.DATA_PANELS, {}):
        frontend.async_remove_panel(hass, PANEL_URL)


async def _async_register_resource(hass: HomeAssistant, url: str) -> None:
    """Add or update the card in the dashboard resources, for dashboards in storage mode."""
    try:
        from homeassistant.components.lovelace.const import LOVELACE_DATA, MODE_STORAGE
    except ImportError:
        return
    data = hass.data.get(LOVELACE_DATA)
    if data is None or data.resource_mode != MODE_STORAGE:
        return
    resources = data.resources
    try:
        if not getattr(resources, "loaded", True):
            await resources.async_load()
            resources.loaded = True
        base = url.split("?", 1)[0]
        for item in resources.async_items():
            if str(item.get("url", "")).split("?", 1)[0] == base:
                if item["url"] != url:
                    await resources.async_update_item(item["id"], {"res_type": "module", "url": url})
                return
        await resources.async_create_item({"res_type": "module", "url": url})
    except Exception:
        _LOGGER.warning("Could not add the Mixtape card to the dashboard resources", exc_info=True)
