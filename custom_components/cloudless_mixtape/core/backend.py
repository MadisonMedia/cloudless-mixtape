"""What Mixtape needs from the system that holds the library and plays the music."""

from __future__ import annotations

from collections.abc import AsyncIterator
from typing import Any, Protocol

from .models import BackendTrack, MediaEntry, PartyInfo, QueueEntry, QueueInfo

ENQUEUE_REPLACE = "replace"  # replace the queue and start playing
ENQUEUE_ADD = "add"  # append to the end
ENQUEUE_NEXT = "next"  # right behind the current song
ENQUEUE_REPLACE_NEXT = "replace_next"  # replace everything after the current song, which plays on
ENQUEUE_PLAY = "play"  # right behind the current song, and playing at once; the rest stays


class BackendError(Exception):
    """The backend could not do what was asked."""


class MusicBackend(Protocol):
    """A music backend. Music Assistant is the first one."""

    name: str

    def library_tracks(self) -> AsyncIterator[list[BackendTrack]]:
        """All tracks of the library, in pages."""

    async def set_favorite(self, item_id: str, favorite: bool) -> None:
        """Set or clear the favorite of a library track."""

    async def import_settings(self, account: str) -> dict[str, Any] | None:
        """Whether the backend takes more into an account's library than the service holds there.

        `album_tracks`: every track of each album; `playlist_tracks`: the playlists whose tracks it takes.
        None if the backend does not say.
        """

    async def queues(self) -> list[QueueInfo]:
        """All queues, one per player."""

    async def queue(self, queue_id: str) -> QueueInfo | None:
        """The state of one queue."""

    async def queue_items(self, queue_id: str) -> list[QueueEntry]:
        """All items of a queue in their order."""

    async def enqueue(self, queue_id: str, uris: list[str], option: str) -> None:
        """Put tracks into a queue: ENQUEUE_REPLACE, ENQUEUE_ADD, ENQUEUE_NEXT, ENQUEUE_REPLACE_NEXT or ENQUEUE_PLAY."""

    async def delete_queue_item(self, queue_id: str, item_id: str) -> None:
        """Take one item out of a queue."""

    async def move_queue_item(self, queue_id: str, item_id: str, shift: int) -> None:
        """Move an item up (negative) or down (positive) by this many places."""

    async def play_queue_item(self, queue_id: str, item_id: str) -> None:
        """Jump to an item of a queue and play it."""

    async def transfer_queue(self, source_id: str, target_id: str) -> None:
        """Move what plays and what waits from one queue to another."""

    async def browse(
        self, media_type: str, *, search: str | None, favorite: bool | None, limit: int, offset: int
    ) -> list[MediaEntry]:
        """A page of the library: tracks, albums, artists or playlists, by name."""

    async def search(self, query: str, limit: int) -> dict[str, list[MediaEntry]]:
        """Search the library and the providers. Results by media type."""

    async def children(self, media_type: str, item_id: str, provider: str) -> dict[str, list[MediaEntry]]:
        """What is inside an album, a playlist or an artist: "tracks" and, for an artist, "albums"."""

    async def similar_tracks(self, uri: str, limit: int) -> list[MediaEntry]:
        """Tracks like this one, chosen by the backend or its providers."""

    async def track_artists(self, uri: str) -> list[MediaEntry]:
        """The artists of a track, with URIs to ask about them."""

    async def track_links(self, uri: str) -> tuple[MediaEntry | None, list[MediaEntry]]:
        """The album and the artists of a track, to open them; None and an empty list where it knows none."""

    async def similar_artists(self, uri: str, limit: int) -> list[MediaEntry]:
        """Artists like this one, chosen by the backend or its providers."""

    async def artist_top_tracks(self, uri: str, limit: int) -> list[MediaEntry]:
        """The best-known tracks of an artist."""

    async def add_to_library(self, uri: str) -> str | None:
        """Take an item of a provider into the library. Returns the URI it has there."""

    async def provider_uri(self, uri: str) -> str | None:
        """Where a library item comes from, so it can be taken into the library again later."""

    async def track(self, uri: str) -> BackendTrack | None:
        """A track with its identifiers, from the library or straight from a provider."""

    async def remove_from_library(self, media_type: str, item_id: str) -> None:
        """Take a track or an album out of the library, an album with its tracks."""

    async def recently_played(self, limit: int) -> list[MediaEntry]:
        """Playlists and albums that were played lately, newest first."""

    async def track_lyrics(self, uri: str) -> tuple[str | None, str | None]:
        """The lyrics of a track: plain, and with times in LRC form. None where the backend has none."""

    async def party(self) -> PartyInfo | None:
        """The party guests can join with their phones; None where the backend has nothing of the kind."""

    async def set_sleep_timer(self, queue_id: str, seconds: int) -> float | None:
        """Stop the player after this time, or clear the timer with 0. Returns when it runs out."""

    async def sleep_timer(self, queue_id: str) -> float | None:
        """When the sleep timer of a player runs out, as unix seconds."""

    async def write_playlist(self, name: str, uris: list[str]) -> None:
        """Create the playlist with this name if it is missing and make these tracks its content."""

    async def add_to_playlist(self, playlist_id: str, uris: list[str]) -> None:
        """Append tracks to a playlist of the library."""

    async def create_playlist(self, name: str) -> MediaEntry:
        """A new, empty playlist of the library."""

    async def playlist_positions(self, playlist_id: str) -> list[tuple[int, str]]:
        """The tracks of a library playlist as (position, URI), in their order."""

    async def remove_playlist_positions(self, playlist_id: str, positions: list[int]) -> None:
        """Take the tracks at these positions out of a library playlist."""

    async def set_shuffle(self, queue_id: str, enabled: bool) -> None:
        """Switch the backend's own shuffle."""

    async def set_autoplay(self, queue_id: str, enabled: bool) -> None:
        """Switch the backend's own refilling of the queue."""
