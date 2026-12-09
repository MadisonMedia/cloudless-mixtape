"""The third step of the search: songs none of a person's services has, from MusicBrainz.

MusicBrainz is an open database (its core data is public domain) that asks for at most one request
per second and a User-Agent that names the application. Results are only shown, never stored.
"""

from __future__ import annotations

import asyncio
import time
from typing import Any

import aiohttp

from .core.normalize import artist_key, title_key

SEARCH_URL = "https://musicbrainz.org/ws/2/recording"
USER_AGENT = "CloudlessMixtape/{version} ( https://github.com/MadisonMedia/cloudless-mixtape )"
MIN_GAP = 1.1  # seconds between two requests
TIMEOUT = aiohttp.ClientTimeout(total=10)


class MusicBrainzError(Exception):
    """MusicBrainz did not answer as expected."""


class MusicBrainz:
    """A small client for recording searches, one request at a time."""

    def __init__(self, session: aiohttp.ClientSession, version: str = "") -> None:
        self._session = session
        self._agent = USER_AGENT.format(version=version or "0")
        self._lock = asyncio.Lock()
        self._last = 0.0

    async def search(self, query: str, limit: int = 15) -> list[dict[str, Any]]:
        """Recordings matching a free search, best first, folded so one song appears once."""
        async with self._lock:
            wait = self._last + MIN_GAP - time.monotonic()
            if wait > 0:
                await asyncio.sleep(wait)
            try:
                async with self._session.get(
                    SEARCH_URL,
                    params={"query": query, "fmt": "json", "limit": str(limit)},
                    headers={"User-Agent": self._agent, "Accept": "application/json"},
                    timeout=TIMEOUT,
                ) as response:
                    if response.status != 200:
                        raise MusicBrainzError(f"HTTP {response.status}")
                    data = await response.json()
            except (aiohttp.ClientError, TimeoutError, ValueError) as err:
                raise MusicBrainzError(str(err)) from err
            finally:
                self._last = time.monotonic()
        return parse_recordings(data)


def parse_recordings(data: Any) -> list[dict[str, Any]]:
    """Recordings from a MusicBrainz search answer; the same title by the same artists only once."""
    found: list[dict[str, Any]] = []
    seen: set[tuple[str, str]] = set()
    for recording in (data or {}).get("recordings") or []:
        if not isinstance(recording, dict) or not recording.get("title"):
            continue
        artists = [
            str(credit.get("name") or (credit.get("artist") or {}).get("name") or "")
            for credit in recording.get("artist-credit") or []
            if isinstance(credit, dict)
        ]
        artists = [name for name in artists if name]
        key = (title_key(recording["title"]), artist_key(artists))
        if key in seen:
            continue
        seen.add(key)
        releases = [r for r in recording.get("releases") or [] if isinstance(r, dict)]
        first = recording.get("first-release-date") or next((r.get("date") for r in releases if r.get("date")), "")
        found.append(
            {
                "mbid": recording.get("id"),
                "title": recording["title"],
                "version": recording.get("disambiguation") or "",
                "artists": artists,
                "album": next((r.get("title") for r in releases if r.get("title")), ""),
                "year": int(first[:4]) if str(first)[:4].isdigit() else None,
                "duration": round(recording["length"] / 1000) if isinstance(recording.get("length"), int) else 0,
                "isrcs": [str(value) for value in recording.get("isrcs") or []],
                "score": recording.get("score"),
            }
        )
    return found
