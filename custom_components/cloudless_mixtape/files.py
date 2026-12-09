"""Files of Mixtape over HTTP: exports to download."""

from __future__ import annotations

from pathlib import Path
import re

from aiohttp import web
from homeassistant.components.http import HomeAssistantView
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant

from .const import DOMAIN

# mixtape_<date>_<time>_p<profile>.<ext> or ..._all.<ext>
EXPORT_NAME = re.compile(r"mixtape_\d{4}-\d{2}-\d{2}_\d{6}_(p(?P<profile>\d+)|all)\.(oml\.json(\.gz)?|csv|zip)")
CONTENT_TYPES = {
    ".json": "application/oml+json",
    ".gz": "application/gzip",
    ".csv": "text/csv",
    ".zip": "application/zip",
}


class ExportView(HomeAssistantView):
    """An export file. Signed in, or with a signed path; a person gets their own profile's, an admin every one."""

    url = "/api/cloudless_mixtape/export/{name}"
    name = "api:cloudless_mixtape:export"
    requires_auth = True

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def get(self, request: web.Request, name: str) -> web.StreamResponse:
        match = EXPORT_NAME.fullmatch(name)
        manager = next(
            (
                entry.runtime_data
                for entry in self._hass.config_entries.async_entries(DOMAIN)
                if entry.state is ConfigEntryState.LOADED
            ),
            None,
        )
        if match is None or manager is None:
            return web.Response(status=404)
        user = request["hass_user"]
        if not user.is_admin:
            own = await manager.async_profile_for_user(user)
            if match.group("profile") is None or int(match.group("profile")) != own:
                return web.Response(status=403)
        path: Path = manager.export_dir / name
        if not await self._hass.async_add_executor_job(path.is_file):
            return web.Response(status=404)
        return web.FileResponse(
            path,
            headers={
                "Content-Type": CONTENT_TYPES.get(path.suffix, "application/octet-stream"),
                "Content-Disposition": f'attachment; filename="{name}"',
            },
        )
