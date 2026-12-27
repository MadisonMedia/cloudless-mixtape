"""A small client for the websocket API of Music Assistant.

Mixtape talks to the API directly and reads plain dictionaries. That keeps it free of
the client library, whose version is tied to the official integration.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
import contextlib
import json
import logging
from typing import Any

import aiohttp

_LOGGER = logging.getLogger(__name__)

ERROR_INVALID_COMMAND = 12
ERROR_AUTH_REQUIRED = 20
ERROR_AUTH_FAILED = 21
ERROR_PERMISSIONS = 22
ERROR_INVALID_TOKEN = 23
ERROR_SETUP_REQUIRED = 503

CONNECT_TIMEOUT = 15
COMMAND_TIMEOUT = 120

EventCallback = Callable[[str, str | None, Any], None]


class MAError(Exception):
    """Music Assistant answered with an error."""

    def __init__(self, code: int, details: str | None) -> None:
        super().__init__(details or f"Error {code}")
        self.code = code


class MAConnectionError(Exception):
    """Music Assistant cannot be reached, or the connection broke."""


class MAAuthError(Exception):
    """The token is missing, wrong or not allowed to do this."""


def websocket_url(url: str) -> str:
    """Turn the address of Music Assistant into the address of its websocket."""
    url = url.strip().rstrip("/")
    if "://" not in url:
        url = f"http://{url}"
    scheme, _, rest = url.partition("://")
    scheme = {"http": "ws", "https": "wss"}.get(scheme.lower(), scheme.lower())
    if rest.endswith("/ws"):
        return f"{scheme}://{rest}"
    return f"{scheme}://{rest}/ws"


class MAClient:
    """One connection to Music Assistant."""

    def __init__(self, session: aiohttp.ClientSession, url: str, token: str) -> None:
        self._session = session
        self._base = url.rstrip("/")
        self._url = websocket_url(url)
        self._token = token
        self._ws: aiohttp.ClientWebSocketResponse | None = None
        self._next_id = 0
        self._pending: dict[str, asyncio.Future[Any]] = {}
        self._partial: dict[str, list[Any]] = {}
        self._listeners: list[EventCallback] = []
        self.server_info: dict[str, Any] = {}

    @property
    def connected(self) -> bool:
        return self._ws is not None and not self._ws.closed

    def subscribe(self, callback: EventCallback) -> Callable[[], None]:
        """Call `callback(event, object_id, data)` for every event of the server."""
        self._listeners.append(callback)
        return lambda: self._listeners.remove(callback)

    async def connect(self) -> dict[str, Any]:
        """Connect and sign in. Returns the server's description of itself."""
        try:
            async with asyncio.timeout(CONNECT_TIMEOUT):
                self._ws = await self._session.ws_connect(self._url, heartbeat=55, max_msg_size=0)
                info = await self._receive()
                if "server_id" not in info:
                    raise MAConnectionError("This is not a Music Assistant server")
                self.server_info = info
                await self._ws.send_json({"message_id": "auth", "command": "auth", "args": {"token": self._token}})
                while True:
                    answer = await self._receive()
                    if answer.get("message_id") in ("auth", "connection"):
                        break
        except (aiohttp.ClientError, TimeoutError, OSError) as err:
            await self.disconnect()
            raise MAConnectionError(str(err) or type(err).__name__) from err
        except MAConnectionError:
            await self.disconnect()
            raise
        if "error_code" in answer:
            await self.disconnect()
            if answer["error_code"] == ERROR_SETUP_REQUIRED:
                raise MAConnectionError("Music Assistant has not been set up yet")
            raise MAAuthError(answer.get("details") or "Sign-in failed")
        return self.server_info

    async def capabilities(self) -> dict[str, Any]:
        """What a server with Mixtape's additions offers; empty for the official Music Assistant."""
        try:
            async with self._session.get(
                f"{self._base}/mixtape/capabilities",
                headers={"Authorization": f"Bearer {self._token}"},
                timeout=aiohttp.ClientTimeout(total=10),
            ) as response:
                if response.status != 200:
                    return {}
                answer = await response.json(content_type=None)
        except (aiohttp.ClientError, TimeoutError, OSError, ValueError) as err:
            _LOGGER.debug("No capabilities from Music Assistant: %s", err)
            return {}
        return answer if isinstance(answer, dict) else {}

    async def _receive(self) -> dict[str, Any]:
        assert self._ws is not None
        message = await self._ws.receive()
        if message.type != aiohttp.WSMsgType.TEXT:
            raise MAConnectionError("Connection closed")
        try:
            data = json.loads(message.data)
        except ValueError as err:
            raise MAConnectionError("Unreadable answer") from err
        if not isinstance(data, dict):
            raise MAConnectionError("Unreadable answer")
        return data

    async def listen(self) -> None:
        """Read messages until the connection ends. Run this as a task after `connect`."""
        ws = self._ws
        if ws is None:
            raise MAConnectionError("Not connected")
        try:
            async for message in ws:
                if message.type != aiohttp.WSMsgType.TEXT:
                    continue
                try:
                    data = json.loads(message.data)
                except ValueError:
                    continue
                if isinstance(data, dict):
                    self._handle(data)
        finally:
            self._fail_pending(MAConnectionError("Connection closed"))
            with contextlib.suppress(Exception):
                await ws.close()

    def _handle(self, data: dict[str, Any]) -> None:
        if "event" in data:
            for listener in list(self._listeners):
                try:
                    listener(data["event"], data.get("object_id"), data.get("data"))
                except Exception:
                    _LOGGER.exception("Error while handling the event %s", data["event"])
            return
        message_id = data.get("message_id")
        future = self._pending.get(message_id)
        if future is None or future.done():
            return
        if "error_code" in data:
            self._pending.pop(message_id, None)
            self._partial.pop(message_id, None)
            code = data["error_code"]
            if code in (ERROR_AUTH_REQUIRED, ERROR_AUTH_FAILED, ERROR_PERMISSIONS, ERROR_INVALID_TOKEN):
                future.set_exception(MAAuthError(data.get("details") or f"Error {code}"))
            else:
                future.set_exception(MAError(code, data.get("details")))
            return
        result = data.get("result")
        if data.get("partial"):
            # long lists arrive in pieces
            self._partial.setdefault(message_id, []).extend(result or [])
            return
        self._pending.pop(message_id, None)
        pieces = self._partial.pop(message_id, None)
        if pieces is not None:
            result = pieces + list(result or [])
        future.set_result(result)

    def _fail_pending(self, error: Exception) -> None:
        for future in self._pending.values():
            if not future.done():
                future.set_exception(error)
        self._pending.clear()
        self._partial.clear()

    async def command(self, command: str, **args: Any) -> Any:
        """Send a command and wait for its result."""
        if not self.connected:
            raise MAConnectionError("Not connected")
        assert self._ws is not None
        self._next_id += 1
        message_id = str(self._next_id)
        future: asyncio.Future[Any] = asyncio.get_running_loop().create_future()
        self._pending[message_id] = future
        try:
            await self._ws.send_json({"message_id": message_id, "command": command, "args": args})
            async with asyncio.timeout(COMMAND_TIMEOUT):
                return await future
        except (aiohttp.ClientError, ConnectionError) as err:
            raise MAConnectionError(str(err) or type(err).__name__) from err
        except TimeoutError as err:
            raise MAConnectionError(f"No answer to {command}") from err
        finally:
            self._pending.pop(message_id, None)
            self._partial.pop(message_id, None)

    async def disconnect(self) -> None:
        ws, self._ws = self._ws, None
        if ws is not None:
            with contextlib.suppress(Exception):
                await ws.close()
            # aiohttp can leave its keep-alive timer running when we close first
            if (cancel := getattr(ws, "_cancel_heartbeat", None)) is not None:
                with contextlib.suppress(Exception):
                    cancel()
        self._fail_pending(MAConnectionError("Connection closed"))
