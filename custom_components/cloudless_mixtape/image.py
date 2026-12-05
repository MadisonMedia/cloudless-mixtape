"""Pass on pictures that only Music Assistant can serve, such as the covers of playlists."""

from __future__ import annotations

from typing import Any

from aiohttp import ClientError, ClientTimeout, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_URL
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .ma.backend import IMAGE_ID

SIZES = (80, 160, 256, 512)
DEFAULT_SIZE = 256
MAX_BYTES = 4 * 1024 * 1024
TIMEOUT = ClientTimeout(total=15)


class ImageView(HomeAssistantView):
    """A picture by the id Music Assistant gave it.

    Open without signing in, like the same picture is at Music Assistant: an `<img>` cannot
    send a token, and the id is a hash that cannot be guessed.
    """

    url = "/api/cloudless_mixtape/image/{image_id}"
    name = "api:cloudless_mixtape:image"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def get(self, request: web.Request, image_id: str) -> web.Response:
        if not IMAGE_ID.fullmatch(image_id):
            return web.Response(status=400)
        try:
            size = int(request.query.get("size", DEFAULT_SIZE))
        except ValueError:
            return web.Response(status=400)
        if size not in SIZES:
            size = DEFAULT_SIZE
        base = _server(self._hass)
        if base is None:
            return web.Response(status=503)
        try:
            async with async_get_clientsession(self._hass).get(
                f"{base}/imageproxy/{image_id}", params={"size": str(size)}, timeout=TIMEOUT
            ) as response:
                content_type = response.headers.get("Content-Type", "")
                if response.status != 200 or not content_type.startswith("image/"):
                    return web.Response(status=404)
                body = await response.content.read(MAX_BYTES + 1)
        except (ClientError, TimeoutError):
            return web.Response(status=502)
        if len(body) > MAX_BYTES:
            return web.Response(status=502)
        headers: dict[str, Any] = {"Cache-Control": "public, max-age=86400"}
        return web.Response(body=body, content_type=content_type.split(";")[0], headers=headers)


def _server(hass: HomeAssistant) -> str | None:
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is ConfigEntryState.LOADED:
            return str(entry.data[CONF_URL]).rstrip("/")
    return None
