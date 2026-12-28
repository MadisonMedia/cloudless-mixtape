"""Pass on short clips of songs, to listen in on the device that shows the card, without any player."""

from __future__ import annotations

import asyncio
from dataclasses import dataclass
import secrets
import time

from aiohttp import ClientError, ClientTimeout, web
from homeassistant.components.http import HomeAssistantView
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN

PATH = "/api/cloudless_mixtape/preview/{}"
DATA_CLIPS = f"{DOMAIN}_clips"
KEEP = 10 * 60  # seconds a clip can be asked for
MAX_CLIPS = 12
MAX_BYTES = 8 * 1024 * 1024
TIMEOUT = ClientTimeout(total=45)


@dataclass
class Clip:
    """Where a clip comes from, and its sound once somebody asked for it."""

    source: str
    until: float
    load: asyncio.Task[tuple[bytes, str] | None] | None = None


@callback
def async_offer_clip(hass: HomeAssistant, source: str) -> str:
    """A path of Home Assistant that serves the clip for a while."""
    clips: dict[str, Clip] = hass.data.setdefault(DATA_CLIPS, {})
    now = time.monotonic()
    for token in [token for token, clip in clips.items() if clip.until <= now]:
        del clips[token]
    while len(clips) >= MAX_CLIPS:
        del clips[next(iter(clips))]
    token = secrets.token_urlsafe(24)
    clips[token] = Clip(source, now + KEEP)
    return PATH.format(token)


class PreviewView(HomeAssistantView):
    """A clip by its token.

    Open without signing in: an `<audio>` cannot send a token, and the one in the address
    cannot be guessed and is only given to people who are signed in.
    """

    url = PATH.format("{token}")
    name = "api:cloudless_mixtape:preview"
    requires_auth = False

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def get(self, request: web.Request, token: str) -> web.Response:
        clip: Clip | None = self._hass.data.get(DATA_CLIPS, {}).get(token)
        if clip is None or clip.until <= time.monotonic():
            return web.Response(status=404)
        if clip.load is None:
            # Loaded once and whole: Safari asks several times, for parts, which the source cannot serve
            clip.load = self._hass.async_create_background_task(
                _async_load(self._hass, clip.source), "cloudless_mixtape clip"
            )
        loaded = await asyncio.shield(clip.load)
        if loaded is None:
            return web.Response(status=502)
        body, content_type = loaded
        headers = {"Accept-Ranges": "bytes", "Cache-Control": "no-store"}
        if "Range" not in request.headers:
            return web.Response(body=body, content_type=content_type, headers=headers)
        try:
            start, stop, _ = request.http_range.indices(len(body))
        except ValueError:
            start = stop = 0
        if start >= stop:
            return web.Response(status=416, headers={"Content-Range": f"bytes */{len(body)}"})
        headers["Content-Range"] = f"bytes {start}-{stop - 1}/{len(body)}"
        return web.Response(status=206, body=body[start:stop], content_type=content_type, headers=headers)


async def _async_load(hass: HomeAssistant, source: str) -> tuple[bytes, str] | None:
    try:
        async with async_get_clientsession(hass).get(source, timeout=TIMEOUT) as response:
            content_type = response.headers.get("Content-Type", "").split(";")[0].strip()
            if response.status != 200 or not content_type.startswith("audio/"):
                return None
            body = bytearray()
            async for chunk in response.content.iter_chunked(64 * 1024):
                body += chunk
                if len(body) > MAX_BYTES:
                    return None
    except (ClientError, TimeoutError):
        return None
    return (bytes(body), content_type) if body else None
