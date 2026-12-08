"""Apps on phones and computers: they sign in with Home Assistant, Mixtape opens Music Assistant for them.

An app plays as its own Sendspin player. Sendspin goes straight to Music Assistant, at home and through
Music Assistant's own proxy when away, so the app needs a Music Assistant token. Mixtape hands out one
per device. It belongs to a Music Assistant user of its own with normal rights, never to Mixtape's
admin token. The person only ever signs in with Home Assistant.
"""

from __future__ import annotations

import logging
import secrets
import time
from typing import Any

from homeassistant.auth.models import User
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .core.backend import BackendError
from .ma.backend import MusicAssistantBackend

_LOGGER = logging.getLogger(__name__)

APP_USERNAME = "mixtape_app"
APP_DISPLAY_NAME = "Mixtape App"
TOKEN_PREFIX = "Mixtape App · "
RENEW_BEFORE = 30 * 86400  # an app asks for a new token this long before the old one runs out

STORE_VERSION = 1
STORE_KEY = f"{DOMAIN}.apps"


class AppError(Exception):
    """The app cannot get what it asked for. `key` names the reason."""

    def __init__(self, key: str, detail: str | None = None) -> None:
        super().__init__(detail or key)
        self.key = key


def sendspin_endpoints(server_info: dict[str, Any]) -> list[str]:
    """Where an app reaches Music Assistant's Sendspin proxy, the home address first.

    Mixtape's own address of Music Assistant often only works inside Home Assistant (an app's host name),
    so the addresses come from what Music Assistant says about itself.
    """
    endpoints: list[str] = []
    for key in ("internal_url", "base_url", "external_url"):
        url = server_info.get(key)
        if isinstance(url, str) and url.startswith(("http://", "https://")):
            endpoint = "ws" + url[len("http") :].rstrip("/") + "/sendspin"
            if endpoint not in endpoints:
                endpoints.append(endpoint)
    return endpoints


class AppAccess:
    """The devices that got a Music Assistant token, and the tokens' life cycle."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, STORE_KEY)
        self._devices: dict[str, dict[str, Any]] | None = None

    async def _load(self) -> dict[str, dict[str, Any]]:
        if self._devices is None:
            data = await self._store.async_load() or {}
            self._devices = dict(data.get("devices", {}))
        return self._devices

    async def _save(self) -> None:
        await self._store.async_save({"devices": await self._load()})

    async def register(
        self,
        backend: MusicAssistantBackend | None,
        server_info: dict[str, Any],
        user: User,
        device_id: str,
        name: str,
    ) -> dict[str, Any]:
        """A new token for the device. Its previous token stops working.

        An app calls this after signing in and again once `renew_after` has passed. Signing in on a
        device with another person replaces the device's token, too.
        """
        if backend is None:
            raise AppError("backend_failed", "Not connected")
        endpoints = sendspin_endpoints(server_info)
        if not endpoints:
            raise AppError("no_endpoint", "Music Assistant does not tell its address")
        devices = await self._load()
        try:
            ma_user = await backend.find_or_create_user(APP_USERNAME, APP_DISPLAY_NAME, secrets.token_urlsafe(32))
            token, token_id, expires = await backend.create_token(f"{TOKEN_PREFIX}{name} ({user.name})", ma_user)
        except BackendError as err:
            raise AppError("backend_failed", str(err)) from err
        previous = devices.get(device_id)
        now = int(time.time())
        devices[device_id] = {
            "name": name,
            "user_id": user.id,
            "token_id": token_id,
            "expires_at": expires,
            "registered_at": previous["registered_at"] if previous else now,
            "renewed_at": now,
        }
        await self._save()
        if previous and previous.get("token_id") != token_id:
            await _revoke(backend, previous["token_id"])
        return {
            "device_id": device_id,
            "token": token,
            "expires_at": expires,
            "renew_after": expires - RENEW_BEFORE if expires else None,
            "endpoints": endpoints,
        }

    async def unregister(self, backend: MusicAssistantBackend | None, user: User, device_id: str) -> None:
        """Forget the device and stop its token. Only its own person or an admin may."""
        devices = await self._load()
        device = devices.get(device_id)
        if device is None:
            return
        if device["user_id"] != user.id and not user.is_admin:
            raise AppError("unauthorized", "Not your device")
        if backend is None:
            raise AppError("backend_failed", "Not connected")
        await _revoke(backend, device["token_id"])
        del devices[device_id]
        await self._save()

    async def player(self, backend: MusicAssistantBackend | None, sendspin_id: str) -> str | None:
        """The Music Assistant player of an app's Sendspin client, once Music Assistant knows it."""
        if backend is None:
            raise AppError("backend_failed", "Not connected")
        try:
            return await backend.player_for_output(sendspin_id)
        except BackendError as err:
            raise AppError("backend_failed", str(err)) from err

    async def devices(self, user: User) -> list[dict[str, Any]]:
        """The person's devices, for an admin everybody's."""
        devices = await self._load()
        return [
            {"device_id": device_id, **{key: value for key, value in device.items() if key != "token_id"}}
            for device_id, device in devices.items()
            if user.is_admin or device["user_id"] == user.id
        ]


async def _revoke(backend: MusicAssistantBackend, token_id: str) -> None:
    """Stop a token. One that is gone already is fine."""
    try:
        await backend.revoke_token(token_id)
    except BackendError as err:
        _LOGGER.warning("Could not revoke an app's Music Assistant token: %s", err)
