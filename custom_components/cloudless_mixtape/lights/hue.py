"""Hue bridges: pair with one, and stream pictures to its color lights."""

from __future__ import annotations

import contextlib
from dataclasses import dataclass
import logging
from typing import Any

import aiohttp

from ..core.light_effects import Picture

_LOGGER = logging.getLogger(__name__)

AREA = "Mixtape"  # the entertainment area Mixtape makes for itself; others stay as they are
DEVICE_TYPE = "cloudless_mixtape#lights"
TIMEOUT = aiohttp.ClientTimeout(total=10)
ERROR_BUTTON = 101  # the button on the bridge was not pressed


class HueError(Exception):
    """The bridge refused, or cannot be reached. `key` names the reason."""

    def __init__(self, key: str, detail: str = "") -> None:
        super().__init__(detail or key)
        self.key = key


async def pair(session: aiohttp.ClientSession, host: str) -> dict[str, str]:
    """Ask the bridge for keys. Its button must have been pressed within the last half minute."""
    try:
        async with session.post(
            f"https://{host}/api",
            json={"devicetype": DEVICE_TYPE, "generateclientkey": True},
            ssl=False,
            timeout=TIMEOUT,
        ) as response:
            answer = await response.json(content_type=None)
    except (aiohttp.ClientError, TimeoutError, ValueError) as err:
        raise HueError("bridge_unreachable", str(err) or type(err).__name__) from err
    entry = answer[0] if isinstance(answer, list) and answer and isinstance(answer[0], dict) else {}
    if isinstance(success := entry.get("success"), dict) and success.get("clientkey"):
        return {"app_key": str(success["username"]), "client_key": str(success["clientkey"])}
    error = entry.get("error") if isinstance(entry.get("error"), dict) else {}
    if error.get("type") == ERROR_BUTTON:
        raise HueError("bridge_button")
    raise HueError("bridge_failed", str(error.get("description") or "No keys"))


@dataclass
class Bridge:
    """A paired bridge."""

    id: str
    host: str
    app_key: str
    client_key: str
    session: aiohttp.ClientSession

    async def _request(self, method: str, path: str, body: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        try:
            async with self.session.request(
                method,
                f"https://{self.host}/clip/v2/resource/{path}",
                json=body,
                headers={"hue-application-key": self.app_key},
                ssl=False,
                timeout=TIMEOUT,
            ) as response:
                answer = await response.json(content_type=None)
                if response.status in (401, 403):
                    raise HueError("bridge_unpaired")
        except (aiohttp.ClientError, TimeoutError, ValueError) as err:
            raise HueError("bridge_unreachable", str(err) or type(err).__name__) from err
        if response.status >= 400 or not isinstance(answer, dict) or answer.get("errors"):
            errors = answer.get("errors") if isinstance(answer, dict) else None
            raise HueError("bridge_failed", f"{method} {path.split('/')[0]}: {response.status} {errors}")
        return answer.get("data") or []

    async def lights(self) -> dict[str, str]:
        """The lights that can stream: the id Home Assistant knows -> the one the stream needs."""
        services = {
            entry["owner"]["rid"]: entry["id"]
            for entry in await self._request("GET", "entertainment")
            if entry.get("renderer")
        }
        return {
            light["id"]: services[light["owner"]["rid"]]
            for light in await self._request("GET", "light")
            if light["owner"]["rid"] in services and light.get("color")
        }

    async def streaming(self) -> list[tuple[str, str]]:
        """The areas somebody streams to right now, as (id, name)."""
        return [
            (area["id"], str(area.get("metadata", {}).get("name") or ""))
            for area in await self._request("GET", "entertainment_configuration")
            if area.get("status") == "active"
        ]

    async def stop(self, area: str) -> None:
        await self._request("PUT", f"entertainment_configuration/{area}", {"action": "stop"})

    async def use(self, services: list[str]) -> tuple[str, dict[str, list[int]]]:
        """Make Mixtape's own area hold exactly these lights. Gives back its id and the channels of each."""
        last = max(1, len(services) - 1)
        places = {
            "service_locations": [
                {
                    "service": {"rid": service, "rtype": "entertainment"},
                    "positions": [{"x": round(-1 + 2 * index / last, 3), "y": 0.6, "z": 0.0}],
                    "equalization_factor": 1.0,
                }
                for index, service in enumerate(services)
            ]
        }
        areas = await self._request("GET", "entertainment_configuration")
        area = next((entry["id"] for entry in areas if entry.get("metadata", {}).get("name") == AREA), None)
        if area is not None:
            await self._request("PUT", f"entertainment_configuration/{area}", {"locations": places})
        else:
            made = await self._request(
                "POST",
                "entertainment_configuration",
                {
                    "type": "entertainment_configuration",
                    "metadata": {"name": AREA},
                    "configuration_type": "music",
                    "locations": places,
                },
            )
            area = made[0]["rid"]
        found = (await self._request("GET", f"entertainment_configuration/{area}"))[0]
        channels: dict[str, list[int]] = {}
        for channel in found.get("channels") or []:
            for member in channel.get("members") or []:
                channels.setdefault(member["service"]["rid"], []).append(channel["channel_id"])
        return area, channels


class HueStream:
    """The stream to one bridge while a show runs."""

    def __init__(self, bridge: Bridge) -> None:
        self.bridge = bridge
        self.lamps: dict[str, str] = {}  # light -> what the bridge calls it
        self._channels: dict[str, list[int]] = {}
        self._session: Any = None
        self._area: str | None = None

    @property
    def running(self) -> bool:
        return self._session is not None and self._session.is_streaming

    async def start(self, lamps: dict[str, str], take_over: bool = False) -> None:
        """Begin to stream. Somebody else's stream only ends when that was asked for."""
        from hue_entertainment import EntertainmentSession

        await self.stop()
        for area, name in await self.bridge.streaming():
            if name != AREA and not take_over:
                raise HueError("bridge_busy", name)
            await self.bridge.stop(area)
        self.lamps = dict(lamps)
        self._area, channels = await self.bridge.use(list(lamps.values()))
        self._channels = {lamp: channels[service] for lamp, service in lamps.items() if service in channels}
        session = EntertainmentSession(self.bridge.host, self.bridge.app_key, self.bridge.client_key, idle_timeout=0)
        try:
            await session.start(self._area, stop_others=False)
        except Exception as err:
            with contextlib.suppress(Exception):
                await session.aclose()
            raise HueError("bridge_failed", str(err) or type(err).__name__) from err
        self._session = session

    def send(self, picture: Picture) -> None:
        from hue_entertainment import LightColorCommand

        if self._session is None:
            return
        self._session.send(
            [
                LightColorCommand(channel, *(min(65535, max(0, round(65535 * part))) for part in picture[lamp]))
                for lamp, channels in self._channels.items()
                if lamp in picture
                for channel in channels
            ]
        )

    async def alive(self) -> bool:
        """Whether the bridge still shows our stream. The stream itself would not tell."""
        if not self.running:
            return False
        try:
            return any(area == self._area for area, _ in await self.bridge.streaming())
        except HueError:
            return True  # no answer is no proof

    async def stop(self) -> None:
        session, self._session = self._session, None
        if session is not None:
            with contextlib.suppress(Exception):
                await session.aclose()
