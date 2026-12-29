"""Listens in on what a player plays: a Sendspin client that gets the description of the music, not the sound."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
import contextlib
import logging
from typing import Any

import aiohttp

from ..core.light_music import BINS, RATE, Music
from ..core.lights import Color, cover_palette
from ..ma.client import websocket_url

_LOGGER = logging.getLogger(__name__)

CLIENT_NAME = "Mixtape Lichtshow"
BUFFER = 8 * 1024 * 1024
RETRY_MIN = 2.0
RETRY_MAX = 60.0
AUTH_TIMEOUT = 15


class _Door:
    """Opens the websocket for the client. Music Assistant's own address asks for the token first."""

    closed = False

    def __init__(self, session: aiohttp.ClientSession, token: str) -> None:
        self._session = session
        self._token = token

    async def ws_connect(self, url: str, **options: Any) -> aiohttp.ClientWebSocketResponse:
        ws = await self._session.ws_connect(url, **options)
        try:
            await ws.send_json({"type": "auth", "token": self._token})
            async with asyncio.timeout(AUTH_TIMEOUT):
                answer = await ws.receive()
            if answer.type is not aiohttp.WSMsgType.TEXT or answer.json().get("type") != "auth_ok":
                raise ConnectionError("Music Assistant did not let the light show listen in")
        except BaseException:
            await ws.close()
            raise
        return ws

    async def close(self) -> None:
        """The session belongs to Home Assistant."""


def new_identity() -> str:
    """A fresh key for a client. Its id at Music Assistant comes from it, so it is kept."""
    from aiosendspin.noise.keys import Identity

    return Identity.generate().private_b64u


def identity_id(private: str) -> str:
    from aiosendspin.noise.keys import Identity, b64url_decode

    return Identity.from_private_bytes(b64url_decode(private)).peer_id


class Feed:
    """The connection of one show. It tells the music what it hears, and its owner when something changes."""

    def __init__(
        self,
        session: aiohttp.ClientSession,
        url: str,
        token: str,
        identity: str,
        music: Music,
        on_connected: Callable[[], None],
        on_change: Callable[[], None],
    ) -> None:
        self._session = session
        self._url = websocket_url(url).removesuffix("/ws") + "/sendspin"
        self._token = token
        self._identity = identity
        self._music = music
        self._on_connected = on_connected
        self._on_change = on_change
        self._client: Any = None
        self._streaming = False
        self._group_plays = False
        self.player_id = identity_id(identity)
        self.connected = False
        self.cover: tuple[Color, ...] = ()

    @property
    def playing(self) -> bool:
        return self.connected and self._streaming and self._group_plays

    async def run(self) -> None:
        """Stay connected until cancelled."""
        delay = RETRY_MIN
        while True:
            gone = asyncio.Event()
            try:
                await self._connect(gone)
                delay = RETRY_MIN
                self.connected = True
                self._on_connected()
                await gone.wait()
            except (aiohttp.ClientError, OSError, RuntimeError, TimeoutError, ValueError) as err:
                _LOGGER.debug("The light show cannot listen in: %s", err)
            finally:
                await self._close()
            await asyncio.sleep(delay)
            delay = min(delay * 2, RETRY_MAX)

    async def _connect(self, gone: asyncio.Event) -> None:
        from aiosendspin.client import SendspinClient
        from aiosendspin.models.types import Roles
        from aiosendspin.models.visualizer import (
            ClientHelloVisualizerSpectrum,
            ClientHelloVisualizerSupport,
            VisualizerStatePayload,
        )
        from aiosendspin.noise.keys import Identity, b64url_decode
        from aiosendspin.noise.trust_store import InMemoryClientPairingStore

        client = SendspinClient(
            Identity.from_private_bytes(b64url_decode(self._identity)),
            CLIENT_NAME,
            [Roles.VISUALIZER, Roles.COLOR],
            pairing_store=InMemoryClientPairingStore(),
            visualizer_support=ClientHelloVisualizerSupport(buffer_capacity=BUFFER),
            visualizer_state=VisualizerStatePayload(
                types=["loudness", "spectrum", "beat", "peak"],
                rate_max=RATE,
                spectrum=ClientHelloVisualizerSpectrum(n_disp_bins=BINS, scale="mel", f_min=30, f_max=16000),
            ),
            session=_Door(self._session, self._token),  # type: ignore[arg-type]
        )
        self._client = client
        client.add_visualizer_listener(self._heard)
        client.add_stream_start_listener(self._started)
        client.add_stream_end_listener(self._ended)
        client.add_stream_clear_listener(self._cleared)
        client.add_group_update_listener(self._group)
        client.add_color_listener(self._colors)
        client.add_disconnect_listener(gone.set)
        # It only listens and has nothing to protect, so Music Assistant needs no pairing
        await client.set_unpaired_access(enabled=True)
        await client.connect(self._url)

    async def _close(self) -> None:
        client, self._client = self._client, None
        was = self.playing
        self.connected = self._streaming = self._group_plays = False
        if client is not None:
            with contextlib.suppress(Exception):
                await client.disconnect()
        if was:
            self._music.clear(asyncio.get_running_loop().time())
            self._on_change()

    # --------------------------------------------------------------- listeners

    def _heard(self, frames: list[Any]) -> None:
        client = self._client
        if client is None or not client.is_time_synchronized():
            return
        ahead = asyncio.get_running_loop().time() - client.now_us() / 1e6
        for frame in frames:
            stamp = frame.timestamp_us
            at = client.compute_play_time(stamp) / 1e6 + ahead
            if frame.loudness is not None:
                self._music.loudness(stamp, at, frame.loudness)
            elif frame.spectrum is not None:
                self._music.spectrum(stamp, at, frame.spectrum)
            elif frame.peak_strength is not None:
                self._music.peak(at, frame.peak_strength)
            elif frame.is_downbeat is not None:
                self._music.beat(at)

    def _started(self, _message: Any) -> None:
        # Comes again when the beats of a song arrive, so it means no new beginning
        if not self._streaming:
            self._streaming = True
            self._on_change()

    def _ended(self, roles: list[str] | None) -> None:
        if _ours(roles) and self._streaming:
            self._streaming = False
            self._music.clear(asyncio.get_running_loop().time())
            self._on_change()

    def _cleared(self, roles: list[str] | None) -> None:
        if _ours(roles):
            self._music.clear(asyncio.get_running_loop().time(), jumped=True)
            self._on_change()

    def _group(self, update: Any) -> None:
        state = getattr(update, "playback_state", None)
        if state is None:
            return
        plays = getattr(state, "value", state) == "playing"
        if plays != self._group_plays:
            self._group_plays = plays
            self._on_change()

    def _colors(self, update: Any) -> None:
        color = getattr(update, "color", None)
        found = [
            value
            for name in ("primary", "accent", "background_dark", "background_light", "on_dark", "on_light")
            if isinstance(value := getattr(color, name, None), tuple)
        ]
        self.cover = cover_palette(found)


def _ours(roles: list[str] | None) -> bool:
    return roles is None or any(role.startswith("visualizer") for role in roles)
