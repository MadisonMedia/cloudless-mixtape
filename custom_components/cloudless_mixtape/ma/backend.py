"""Music Assistant behind the backend interface of the core."""

from __future__ import annotations

import asyncio
from collections.abc import AsyncIterator
from datetime import UTC, datetime
import hashlib
import re
from typing import Any

from ..core.backend import BackendError
from ..core.models import (
    GUEST_BOOST,
    GUEST_REQUEST,
    MEDIA_TYPES,
    BackendAlbum,
    BackendTrack,
    MediaEntry,
    PartyInfo,
    QueueEntry,
    QueueInfo,
)
from .client import ERROR_INVALID_COMMAND, MAAuthError, MAClient, MAConnectionError, MAError

PAGE_SIZE = 500
PLAYLIST_WAIT = 20  # seconds to wait for a playlist to empty

EVENT_ADDED = "media_item_added"
EVENT_UPDATED = "media_item_updated"
EVENT_DELETED = "media_item_deleted"
EVENT_PLAYED = "media_item_played"
EVENT_SYNC_COMPLETED = "music_sync_completed"
EVENT_QUEUE_ADDED = "queue_added"
EVENT_QUEUE_UPDATED = "queue_updated"
EVENT_QUEUE_ITEMS_UPDATED = "queue_items_updated"
EVENT_PLAYER_UPDATED = "player_updated"  # also tells when a player comes and goes; its queue may stay silent

# Pictures only Music Assistant can serve go through a view of the integration
IMAGE_PATH = "/api/cloudless_mixtape/image/{}"
IMAGE_ID = re.compile(r"[0-9a-f]{64}")

_ISRC = "isrc"
_MB_RECORDING = "musicbrainz_recordingid"
_MB_ARTIST = "musicbrainz_artistid"

PARTY_PLUGIN = "party"
BUILTIN_PROVIDER = "builtin"  # Music Assistant's own provider, the one that can create playlists
_LOCAL_PROVIDERS = {"library", BUILTIN_PROVIDER}


def split_uri(uri: str) -> tuple[str, str, str]:
    """Provider, media type and item id of a URI such as library://track/12."""
    provider, _, rest = (uri or "").partition("://")
    media_type, _, item_id = rest.partition("/")
    return provider, media_type, item_id


class MusicAssistantBackend:
    """The library of Music Assistant."""

    name = "music_assistant"

    def __init__(self, client: MAClient) -> None:
        self._client = client

    async def _command(self, command: str, **args: Any) -> Any:
        try:
            return await self._client.command(command, **args)
        except (MAError, MAConnectionError, MAAuthError) as err:
            raise BackendError(str(err) or type(err).__name__) from err

    async def library_tracks(self) -> AsyncIterator[list[BackendTrack]]:
        """All library tracks, page by page, with their provider ids."""
        offset = 0
        while True:
            page = await self._command("music/tracks/library_items", limit=PAGE_SIZE, offset=offset, summary=False)
            page = page or []
            tracks = [track for track in map(parse_track, page) if track is not None]
            if tracks:
                yield tracks
            if len(page) < PAGE_SIZE:
                return
            offset += PAGE_SIZE

    async def library_albums(self) -> AsyncIterator[list[BackendAlbum]]:
        """All library albums, page by page, with barcode and label."""
        offset = 0
        while True:
            page = await self._command("music/albums/library_items", limit=PAGE_SIZE, offset=offset, summary=False)
            page = page or []
            albums = [album for album in map(parse_album, page) if album is not None]
            if albums:
                yield albums
            if len(page) < PAGE_SIZE:
                return
            offset += PAGE_SIZE

    async def set_favorite(self, item_id: str, favorite: bool) -> None:
        if favorite:
            await self._command("music/favorites/add_item", item=f"library://track/{item_id}")
        else:
            await self._command("music/favorites/remove_item", media_type="track", library_item_id=item_id)

    async def queues(self) -> list[QueueInfo]:
        return [queue for queue in map(parse_queue, await self._command("player_queues/all") or []) if queue]

    async def queue(self, queue_id: str) -> QueueInfo | None:
        return parse_queue(await self._command("player_queues/get", queue_id=queue_id))

    async def queue_items(self, queue_id: str) -> list[QueueEntry]:
        entries: list[QueueEntry] = []
        offset = 0
        while True:
            page = await self._command("player_queues/items", queue_id=queue_id, limit=PAGE_SIZE, offset=offset) or []
            entries.extend(entry for entry in map(parse_queue_item, page) if entry is not None)
            if len(page) < PAGE_SIZE:
                return entries
            offset += PAGE_SIZE

    async def enqueue(self, queue_id: str, uris: list[str], option: str) -> None:
        await self._command("player_queues/play_media", queue_id=queue_id, media=uris, option=option, shuffle=False)

    async def delete_queue_item(self, queue_id: str, item_id: str) -> None:
        await self._command("player_queues/delete_item", queue_id=queue_id, item_id_or_index=item_id)

    async def move_queue_item(self, queue_id: str, item_id: str, shift: int) -> None:
        await self._command("player_queues/move_item", queue_id=queue_id, queue_item_id=item_id, pos_shift=shift)

    async def play_queue_item(self, queue_id: str, item_id: str) -> None:
        await self._command("player_queues/play_index", queue_id=queue_id, index=item_id)

    async def transfer_queue(self, source_id: str, target_id: str) -> None:
        await self._command("player_queues/transfer", source_queue_id=source_id, target_queue_id=target_id)

    async def browse(
        self,
        media_type: str,
        *,
        search: str | None,
        favorite: bool | None,
        limit: int,
        offset: int,
        accounts: list[str] | None = None,
    ) -> list[MediaEntry]:
        """A page of the library; with `accounts`, only what those accounts hold."""
        args: dict[str, Any] = {"limit": limit, "offset": offset, "order_by": "sort_name"}
        if search:
            args["search"] = search
        if favorite:
            args["favorite"] = True
        if accounts:
            args["provider"] = accounts
        found = await self._command(f"music/{media_type}s/library_items", **args)
        return [entry for entry in map(parse_media, found or []) if entry is not None]

    async def import_settings(self, account: str) -> dict[str, Any] | None:
        try:
            album_tracks = await self._command(
                "config/providers/get_value", instance_id=account, key="library_sync_album_tracks"
            )
            playlist_tracks = await self._command(
                "config/providers/get_value", instance_id=account, key="library_sync_playlist_tracks"
            )
        except BackendError:
            return None  # an older Music Assistant, or a token that may not read settings
        if isinstance(playlist_tracks, str):
            playlist_tracks = [playlist_tracks] if playlist_tracks else []
        return {
            "album_tracks": bool(album_tracks),
            "playlist_tracks": [str(entry) for entry in playlist_tracks or [] if entry],
        }

    async def account_names(self) -> dict[str, str]:
        """How Music Assistant calls its accounts at music services, by their id."""
        found = await self._command("providers") or []
        return {
            str(entry["instance_id"]): str(entry.get("name") or "")
            for entry in found
            if isinstance(entry, dict) and entry.get("instance_id") and entry.get("type") == "music"
        }

    async def search(self, query: str, limit: int) -> dict[str, list[MediaEntry]]:
        found = await self._command("music/search", search_query=query, media_types=list(MEDIA_TYPES), limit=limit)
        found = found if isinstance(found, dict) else {}
        return {
            media_type: [entry for entry in map(parse_media, found.get(f"{media_type}s") or []) if entry is not None]
            for media_type in MEDIA_TYPES
        }

    async def catalog_search(self, query: str, provider: str, limit: int = 10) -> list[BackendTrack]:
        """Tracks a search finds that a service (by its domain) can play, with their ids and ISRCs."""
        found = await self._command("music/search", search_query=query, media_types=["track"], limit=limit)
        tracks = (found or {}).get("tracks") if isinstance(found, dict) else None
        result = []
        for raw in tracks or []:
            track = parse_track(raw, library_only=False)
            if track is not None and any(domain == provider for domain, _ in track.provider_ids):
                result.append(track)
        return result

    async def children(self, media_type: str, item_id: str, provider: str) -> dict[str, list[MediaEntry]]:
        args = {"item_id": item_id, "provider_instance_id_or_domain": provider}
        if media_type == "album":
            commands = {"tracks": "music/albums/album_tracks"}
        elif media_type == "playlist":
            commands = {"tracks": "music/playlists/playlist_tracks"}
        elif media_type == "artist":
            commands = {"albums": "music/artists/artist_albums", "tracks": "music/artists/artist_tracks"}
        else:
            raise BackendError(f"Nothing to open in a {media_type}")
        return {
            key: [entry for entry in map(parse_media, await self._command(command, **args) or []) if entry is not None]
            for key, command in commands.items()
        }

    async def similar_tracks(self, uri: str, limit: int) -> list[MediaEntry]:
        provider, media_type, item_id = split_uri(uri)
        if media_type != "track" or not provider or not item_id:
            raise BackendError(f"Not a track: {uri}")
        found = await self._command(
            "music/tracks/similar_tracks",
            item_id=item_id,
            provider_instance_id_or_domain=provider,
            limit=limit,
            allow_lookup=True,
        )
        return [entry for entry in map(parse_media, found or []) if entry is not None and entry.media_type == "track"]

    async def token_expires(self, token: str) -> int | None:
        """When the token Mixtape signs in with runs out, in unix seconds. None if it does not or is not found."""
        wanted = hashlib.sha256(token.encode()).hexdigest()
        for entry in await self._command("auth/tokens") or []:
            if isinstance(entry, dict) and entry.get("token_hash") == wanted:
                return _timestamp(entry.get("expires_at"))
        return None

    async def find_or_create_user(self, username: str, display_name: str, password: str) -> str:
        """The id of a user with normal rights, created when there is none by that name yet."""
        for user in await self._command("auth/users") or []:
            if isinstance(user, dict) and user.get("username") == username:
                return str(user["user_id"])
        user = await self._command(
            "auth/user/create", username=username, password=password, role="user", display_name=display_name
        )
        return str(user["user_id"])

    async def create_token(self, name: str, user_id: str) -> tuple[str, str, int | None]:
        """A new long-lived token for the user: the token, its id and when it runs out."""
        token = await self._command("auth/token/create", name=name, user_id=user_id)
        wanted = hashlib.sha256(str(token).encode()).hexdigest()
        for entry in await self._command("auth/tokens", user_id=user_id) or []:
            if isinstance(entry, dict) and entry.get("token_hash") == wanted:
                return str(token), str(entry["token_id"]), _timestamp(entry.get("expires_at"))
        raise BackendError("The new token is not in the list of tokens")

    async def player_for_output(self, output_id: str) -> str | None:
        """The player that plays through a device's own output, like an app's Sendspin client.

        Music Assistant wraps such a client in a player of its own with another id and names the
        client among that player's output protocols.
        """
        players = [player for player in await self._command("players/all") or [] if isinstance(player, dict)]
        for player in players:
            for protocol in player.get("output_protocols") or []:
                if isinstance(protocol, dict) and protocol.get("output_protocol_id") == output_id:
                    return str(player["player_id"])
        if any(player.get("player_id") == output_id for player in players):
            return output_id
        return None

    async def revoke_token(self, token_id: str) -> None:
        await self._command("auth/token/revoke", token_id=token_id)

    async def recommendations(self) -> list[dict[str, Any]]:
        """The rows of suggestions the backend and its providers offer, without their items."""
        rows = await self._command("music/recommendations") or []
        return [row for row in rows if isinstance(row, dict)]

    async def recommendation_items(self, provider: str, item_id: str) -> list[MediaEntry]:
        found = await self._command("music/recommendations/items", provider=provider, item_id=item_id) or []
        return [entry for entry in map(parse_media, found) if entry is not None]

    async def artist_albums(self, uri: str) -> list[dict[str, Any]]:
        """Albums and singles of an artist at its provider: uri, name, album type, year and cover."""
        provider, media_type, item_id = split_uri(uri)
        if media_type != "artist" or not provider or not item_id:
            raise BackendError(f"Not an artist: {uri}")
        found = await self._command(
            "music/artists/artist_albums", item_id=item_id, provider_instance_id_or_domain=provider
        )
        albums = []
        for album in found or []:
            if not isinstance(album, dict) or not album.get("uri") or not album.get("name"):
                continue
            year = album.get("year")
            albums.append(
                {
                    "uri": str(album["uri"]),
                    "name": str(album["name"]),
                    "album_type": str(album.get("album_type") or ""),
                    "year": int(year) if isinstance(year, int) or (isinstance(year, str) and year.isdigit()) else None,
                    "image": _image(album.get("image")) or _first_image(album),
                }
            )
        return albums

    async def raw_item(self, uri: str) -> dict[str, Any] | None:
        """An item by URI as the backend sends it, with its provider mappings."""
        found = await self._command("music/item_by_uri", uri=uri)
        return found if isinstance(found, dict) else None

    async def item(self, uri: str) -> MediaEntry | None:
        """Any item by its URI, as lists show it."""
        found = await self._command("music/item_by_uri", uri=uri)
        return parse_media(found) if isinstance(found, dict) else None

    async def track_artists(self, uri: str) -> list[MediaEntry]:
        track = await self._command("music/item_by_uri", uri=uri)
        return _track_artists(track)

    async def track_links(self, uri: str) -> tuple[MediaEntry | None, list[MediaEntry]]:
        track = await self._command("music/item_by_uri", uri=uri)
        if not isinstance(track, dict):
            return None, []
        album = track.get("album")
        entry = None
        if isinstance(album, dict) and album.get("item_id") and album.get("provider"):
            # The album of a track is often a short mapping without a URI of its own
            uri_of = album.get("uri") or f"{album['provider']}://album/{album['item_id']}"
            entry = parse_media({**album, "media_type": "album", "uri": uri_of})
        return entry, _track_artists(track)

    async def similar_artists(self, uri: str, limit: int) -> list[MediaEntry]:
        provider, media_type, item_id = split_uri(uri)
        if media_type != "artist" or not provider or not item_id:
            raise BackendError(f"Not an artist: {uri}")
        found = await self._command(
            "music/artists/similar_artists", item_id=item_id, provider_instance_id_or_domain=provider, limit=limit
        )
        return [entry for entry in map(parse_media, found or []) if entry is not None and entry.media_type == "artist"]

    async def artist_top_tracks(self, uri: str, limit: int) -> list[MediaEntry]:
        provider, media_type, item_id = split_uri(uri)
        if media_type != "artist" or not provider or not item_id:
            raise BackendError(f"Not an artist: {uri}")
        found = await self._command(
            "music/artists/top_tracks", item_id=item_id, provider_instance_id_or_domain=provider
        )
        tracks = [entry for entry in map(parse_media, found or []) if entry is not None and entry.media_type == "track"]
        return tracks[:limit]

    async def add_to_library(self, uri: str) -> str | None:
        added = await self._command("music/library/add_item", item=uri)
        if isinstance(added, dict) and isinstance(added.get("uri"), str) and added.get("provider") == "library":
            return added["uri"]
        return None

    async def provider_uri(self, uri: str) -> str | None:
        item = await self._command("music/item_by_uri", uri=uri)
        if not isinstance(item, dict):
            return None
        media_type = str(item.get("media_type") or split_uri(uri)[1])
        if item.get("provider") not in (None, "library"):
            return str(item.get("uri") or "") or None
        for mapping in item.get("provider_mappings") or []:
            if not isinstance(mapping, dict) or not mapping.get("item_id") or mapping.get("available") is False:
                continue
            provider = mapping.get("provider_instance") or mapping.get("provider_domain")
            if provider and str(mapping.get("provider_domain") or provider) not in _LOCAL_PROVIDERS:
                return f"{provider}://{media_type}/{mapping['item_id']}"
        return None

    async def preview_url(self, uri: str) -> str | None:
        """Where a short clip of a track can be heard: a full address, or a path on the server."""
        source = await self.provider_uri(uri)
        if source is None:
            return None
        provider, _, item_id = split_uri(source)
        found = await self._command("music/tracks/preview", provider_instance_id_or_domain=provider, item_id=item_id)
        return found if isinstance(found, str) and found else None

    async def track(self, uri: str) -> BackendTrack | None:
        return parse_track(await self._command("music/item_by_uri", uri=uri), library_only=False)

    async def remove_from_library(self, media_type: str, item_id: str) -> None:
        await self._command(
            "music/library/remove_item",
            media_type=media_type,
            library_item_id=int(item_id) if item_id.isdigit() else item_id,
            # an album takes its tracks along
            recursive=media_type == "album",
        )

    async def recently_played(self, limit: int) -> list[MediaEntry]:
        found = await self._command("music/recently_played_items", limit=limit, media_types=["playlist", "album"])
        return [entry for entry in map(parse_media, found or []) if entry is not None]

    async def track_lyrics(self, uri: str) -> tuple[str | None, str | None]:
        track = await self._command("music/item_by_uri", uri=uri)
        if not isinstance(track, dict):
            return None, None
        metadata = track.get("metadata") or {}
        plain, timed = metadata.get("lyrics") or None, metadata.get("lrc_lyrics") or None
        if not plain and not timed:
            try:
                found = await self._command("metadata/get_track_lyrics", track=track)
            except BackendError:
                found = None
            if isinstance(found, (list, tuple)) and len(found) == 2:
                plain, timed = found[0] or None, found[1] or None
        return plain, timed

    async def party(self) -> PartyInfo | None:
        """The party guests can join; None when Music Assistant's Party plugin is off."""
        try:
            config = await self._client.command("party/config")
        except MAError as err:
            if err.code == ERROR_INVALID_COMMAND:
                return None
            raise BackendError(str(err)) from err
        except (MAConnectionError, MAAuthError) as err:
            raise BackendError(str(err) or type(err).__name__) from err
        # Both are empty while guests have no access
        return parse_party(config, await self._command("party/url"), await self._command("party/player"))

    async def set_party(self, values: dict[str, Any]) -> bool:
        """Change settings of the Party plugin, the others stay. False when it is off or gone."""
        for entry in await self._command("config/providers") or []:
            if isinstance(entry, dict) and entry.get("domain") == PARTY_PLUGIN and entry.get("enabled"):
                await self._command(
                    "config/providers/save",
                    provider_domain=PARTY_PLUGIN,
                    instance_id=entry["instance_id"],
                    values=values,
                )
                return True
        return False

    async def add_member(self, target_id: str, member_id: str) -> None:
        """Let a player, or a client that only listens in, take part in what another one plays."""
        await self._command("players/cmd/set_members", target_player=target_id, player_ids_to_add=[member_id])

    async def is_member(self, target_id: str, member_id: str) -> bool:
        """Whether a player takes part. Music Assistant drops members it does not know yet without a word."""
        target = await self._command("players/get", player_id=target_id)
        if isinstance(target, dict) and member_id in (target.get("group_members") or []):
            return True
        member = await self._command("players/get", player_id=member_id)
        return isinstance(member, dict) and target_id in (member.get("synced_to"), member.get("active_group"))

    async def set_sleep_timer(self, queue_id: str, seconds: int) -> float | None:
        if seconds <= 0:
            await self._command("players/sleep_timer/clear", player_id=queue_id)
            return None
        expires = await self._command("players/sleep_timer/set", player_id=queue_id, seconds=int(seconds))
        return float(expires) if isinstance(expires, (int, float)) else None

    async def sleep_timer(self, queue_id: str) -> float | None:
        expires = await self._command("players/sleep_timer/get", player_id=queue_id)
        return float(expires) if isinstance(expires, (int, float)) else None

    async def write_playlist(self, name: str, uris: list[str]) -> None:
        found = await self._command("music/playlists/library_items", search=name, limit=50, offset=0)
        playlist = next((entry for entry in found or [] if isinstance(entry, dict) and entry.get("name") == name), None)
        if playlist is None:
            playlist = await self._command("music/playlists/create_playlist", name=name)
        if not isinstance(playlist, dict) or not playlist.get("item_id"):
            raise BackendError(f"Could not create the playlist {name}")
        if playlist.get("is_editable") is False:
            raise BackendError(f"The playlist {name} cannot be changed")
        await self.replace_playlist(str(playlist["item_id"]), uris, name)

    async def replace_playlist(self, playlist_id: str, uris: list[str], name: str = "") -> None:
        """Make a library playlist hold exactly these tracks."""
        name = name or playlist_id
        args = {"item_id": playlist_id, "provider_instance_id_or_domain": "library", "force_refresh": True}
        current = await self._command("music/playlists/playlist_tracks", **args) or []
        if current:
            await self._command(
                "music/playlists/remove_playlist_tracks",
                db_playlist_id=playlist_id,
                positions_to_remove=list(range(1, len(current) + 1)),
            )
            # the backend works its changes off one after the other; wait until the list is empty
            for _ in range(PLAYLIST_WAIT):
                if not (await self._command("music/playlists/playlist_tracks", **args) or []):
                    break
                await asyncio.sleep(1)
            else:
                raise BackendError(f"The playlist {name} did not empty")
        if uris:
            await self._command("music/playlists/add_playlist_tracks", db_playlist_id=playlist_id, uris=uris)

    async def add_to_playlist(self, playlist_id: str, uris: list[str]) -> None:
        await self._command("music/playlists/add_playlist_tracks", db_playlist_id=playlist_id, uris=uris)

    async def create_playlist(self, name: str) -> MediaEntry:
        created = await self._command(
            "music/playlists/create_playlist", name=name, provider_instance_or_domain=BUILTIN_PROVIDER
        )
        entry = parse_media(created)
        if entry is None:
            raise BackendError(f"Could not create the playlist {name}")
        return entry

    async def playlist_positions(self, playlist_id: str) -> list[tuple[int, str]]:
        tracks = await self._command(
            "music/playlists/playlist_tracks",
            item_id=playlist_id,
            provider_instance_id_or_domain="library",
            force_refresh=True,
        )
        result = []
        for index, track in enumerate(tracks or []):
            if not isinstance(track, dict):
                continue
            # positions of a playlist count from 1
            position = track.get("position") if isinstance(track.get("position"), int) else index + 1
            result.append((position, str(track.get("uri") or "")))
        return result

    async def remove_playlist_positions(self, playlist_id: str, positions: list[int]) -> None:
        await self._command(
            "music/playlists/remove_playlist_tracks", db_playlist_id=playlist_id, positions_to_remove=positions
        )

    async def set_shuffle(self, queue_id: str, enabled: bool) -> None:
        await self._command("player_queues/shuffle", queue_id=queue_id, shuffle_enabled=enabled)

    async def set_autoplay(self, queue_id: str, enabled: bool) -> None:
        await self._command("player_queues/autoplay", queue_id=queue_id, autoplay_enabled=enabled)


def parse_queue(data: Any) -> QueueInfo | None:
    """Read the state of a queue."""
    if not isinstance(data, dict) or not data.get("queue_id"):
        return None
    current = data.get("current_item") if isinstance(data.get("current_item"), dict) else None
    return QueueInfo(
        queue_id=str(data["queue_id"]),
        name=data.get("display_name") or str(data["queue_id"]),
        available=bool(data.get("available", True)),
        state=str(data.get("state") or "idle"),
        current_index=data.get("current_index") if isinstance(data.get("current_index"), int) else None,
        current_item_id=str(current["queue_item_id"]) if current and current.get("queue_item_id") else None,
        current_track=parse_track(current.get("media_item"), library_only=False) if current else None,
        autoplay=bool(data.get("autoplay_enabled")),
        shuffle=bool(data.get("shuffle_enabled")),
        items=int(data.get("items") or 0),
        elapsed=_number(data.get("elapsed_time")),
        elapsed_at=_number(data.get("elapsed_time_last_updated")),
        media_type=str((current.get("media_item") or {}).get("media_type") or "") if current else "",
    )


def _number(value: Any) -> float | None:
    return float(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def parse_party(config: Any, url: Any, queue_id: Any) -> PartyInfo:
    """Read the settings of the Party plugin."""
    config = config if isinstance(config, dict) else {}
    return PartyInfo(
        url=url if isinstance(url, str) and url.startswith(("http://", "https://")) else None,
        queue_id=str(queue_id) if queue_id else None,
        name=str(config.get("party_name") or "").strip(),
        text=str(config.get("qr_text") or "").strip(),
        karaoke=bool(config.get("karaoke_mode")),
        lyrics_ahead=bool(config.get("highlight_ahead", True)),
        burn_in_guard=bool(config.get("anti_burn_in", True)),
        can_add=bool(config.get("enable_add_queue", True)),
        can_boost=bool(config.get("enable_boost", True)),
        can_skip=bool(config.get("enable_skip_song")),
        request_color=_color(config.get("request_badge_color")),
        boost_color=_color(config.get("boost_badge_color")),
    )


def _color(value: Any) -> str:
    return value if isinstance(value, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", value) else ""


def _guest(attributes: Any) -> str | None:
    """Whether a guest of a party asked for a queue item, or even moved it ahead."""
    if not isinstance(attributes, dict):
        return None
    if attributes.get("party_boosted"):
        return GUEST_BOOST
    return GUEST_REQUEST if attributes.get("party_guest") else None


def parse_queue_item(data: Any) -> QueueEntry | None:
    """Read one item of a queue."""
    if not isinstance(data, dict) or not data.get("queue_item_id"):
        return None
    media = data.get("media_item") if isinstance(data.get("media_item"), dict) else {}
    album = media.get("album") if isinstance(media.get("album"), dict) else {}
    return QueueEntry(
        item_id=str(data["queue_item_id"]),
        uri=str(media.get("uri") or ""),
        name=str(data.get("name") or ""),
        title=str(media.get("name") or data.get("name") or ""),
        artists=[
            artist["name"] for artist in media.get("artists") or [] if isinstance(artist, dict) and artist.get("name")
        ],
        album=str(album.get("name") or ""),
        duration=int(data.get("duration") or media.get("duration") or 0),
        image=_image(data.get("image")) or _image(media.get("image")) or _first_image(media) or _first_image(album),
        guest=_guest(data.get("extra_attributes")),
    )


def _track_artists(track: Any) -> list[MediaEntry]:
    """The artists of a track as Music Assistant sends it, each with a URI to ask about them."""
    if not isinstance(track, dict):
        return []
    found: list[MediaEntry] = []
    for artist in track.get("artists") or []:
        if not isinstance(artist, dict) or not artist.get("item_id") or not artist.get("provider"):
            continue
        # Artists of a track often come as short mappings without a URI of their own
        uri_of = artist.get("uri") or f"{artist['provider']}://artist/{artist['item_id']}"
        entry = parse_media({**artist, "media_type": "artist", "uri": uri_of})
        if entry is not None:
            found.append(entry)
    return found


def parse_media(data: Any) -> MediaEntry | None:
    """Read a track, an album, an artist or a playlist for a list."""
    if not isinstance(data, dict) or data.get("media_type") not in MEDIA_TYPES:
        return None
    if not data.get("uri") or not data.get("name") or not data.get("item_id"):
        return None
    album = data.get("album") if isinstance(data.get("album"), dict) else {}
    return MediaEntry(
        media_type=str(data["media_type"]),
        uri=str(data["uri"]),
        item_id=str(data["item_id"]),
        provider=str(data.get("provider") or ""),
        title=str(data["name"]),
        artists=[
            artist["name"] for artist in data.get("artists") or [] if isinstance(artist, dict) and artist.get("name")
        ],
        album=str(album.get("name") or ""),
        version=str(data.get("version") or ""),
        duration=int(data.get("duration") or 0),
        year=data.get("year") if isinstance(data.get("year"), int) else None,
        owner=str(data.get("owner") or ""),
        image=_image(data.get("image")) or _first_image(data) or _first_image(album),
        favorite=bool(data.get("favorite")),
        editable=bool(data.get("is_editable")),
        origin=next(
            (
                str(mapping["provider_domain"])
                for mapping in data.get("provider_mappings") or []
                if isinstance(mapping, dict) and mapping.get("provider_domain") not in (None, "", "library")
            ),
            "",
        ),
    )


def _image(image: Any) -> str | None:
    """The address of a picture: its own if a browser can load it, otherwise a path through Mixtape."""
    if not isinstance(image, dict) or not isinstance(image.get("path"), str):
        return None
    if image["path"].startswith(("http://", "https://")) and image.get("remotely_accessible", True):
        return image["path"]
    proxy_id = image.get("proxy_id")
    if isinstance(proxy_id, str) and IMAGE_ID.fullmatch(proxy_id):
        return IMAGE_PATH.format(proxy_id)
    return None


def _first_image(item: Any) -> str | None:
    metadata = item.get("metadata") if isinstance(item, dict) else None
    for image in (metadata or {}).get("images") or []:
        if isinstance(image, dict) and image.get("type", "thumb") == "thumb" and (found := _image(image)):
            return found
    return None


def parse_track(data: Any, library_only: bool = True) -> BackendTrack | None:
    """Read a track from the dictionary Music Assistant sends. None if it is not one.

    Without `library_only`, tracks straight from a provider are read too. They have no library id.
    """
    if not isinstance(data, dict) or data.get("media_type") != "track":
        return None
    in_library = data.get("provider") == "library"
    if library_only and not in_library:
        return None
    own_id = str(data.get("item_id") or "")
    name = data.get("name") or ""
    if not own_id or not name:
        return None
    item_id = own_id if in_library else ""
    metadata = data.get("metadata") or {}
    album = data.get("album") or {}

    isrcs: list[str] = []
    mbid: str | None = None
    for entry in data.get("external_ids") or []:
        if not isinstance(entry, (list, tuple)) or len(entry) != 2 or not entry[1]:
            continue
        if entry[0] == _ISRC:
            isrcs.append(str(entry[1]))
        elif entry[0] == _MB_RECORDING:
            mbid = str(entry[1])

    provider_ids = [
        (str(mapping["provider_domain"]), str(mapping["item_id"]))
        for mapping in data.get("provider_mappings") or []
        if isinstance(mapping, dict) and mapping.get("provider_domain") and mapping.get("item_id")
    ]
    if not in_library and data.get("provider"):
        provider_ids.insert(0, (str(data["provider"]).split("--")[0], own_id))
    # Each provider mapping says whether the track is in that account's library
    accounts = sorted(
        {
            str(mapping["provider_instance"])
            for mapping in data.get("provider_mappings") or []
            if isinstance(mapping, dict) and mapping.get("in_library") and mapping.get("provider_instance")
        }
    )

    released = _date(metadata.get("release_date"))
    if released is None and isinstance(album, dict) and album.get("year"):
        released = str(album["year"])

    return BackendTrack(
        item_id=item_id,
        uri=data.get("uri") or (f"library://track/{item_id}" if in_library else ""),
        title=name,
        artists=[
            artist["name"] for artist in data.get("artists") or [] if isinstance(artist, dict) and artist.get("name")
        ],
        album=(album.get("name") or "") if isinstance(album, dict) else "",
        version=data.get("version") or "",
        duration=int(data.get("duration") or 0),
        favorite=bool(data.get("favorite")),
        isrcs=isrcs,
        mbid=mbid,
        provider_ids=provider_ids,
        genres=_genres(metadata.get("genres")),
        added_at=_timestamp(data.get("date_added")),
        released=released,
        image=_image(data.get("image"))
        or _first_image(data)
        or (_image(album.get("image")) or _first_image(album) if isinstance(album, dict) else None),
        accounts=accounts if in_library else [],
        album_item=str(album["item_id"])
        if isinstance(album, dict) and album.get("item_id") and album.get("provider") == "library"
        else None,
        artist_items=[
            (
                str(artist["name"]),
                str(artist["item_id"]) if artist.get("item_id") and artist.get("provider") == "library" else None,
                _external(artist, _MB_ARTIST),
            )
            for artist in data.get("artists") or []
            if isinstance(artist, dict) and artist.get("name")
        ],
    )


def parse_album(data: Any) -> BackendAlbum | None:
    """Read an album of Music Assistant's library. None if it is not one."""
    if not isinstance(data, dict) or data.get("media_type", "album") != "album" or data.get("provider") != "library":
        return None
    item_id, name = str(data.get("item_id") or ""), data.get("name") or ""
    if not item_id or not name:
        return None
    metadata = data.get("metadata") or {}
    year = data.get("year")
    label = metadata.get("label") if isinstance(metadata, dict) else None
    return BackendAlbum(
        item_id=item_id,
        title=name,
        artists=[a["name"] for a in data.get("artists") or [] if isinstance(a, dict) and a.get("name")],
        year=int(year) if isinstance(year, int) and year > 0 else None,
        barcode=_external(data, "barcode"),
        mbid=_external(data, "musicbrainz_releasegroupid") or _external(data, "musicbrainz_albumid"),
        label=str(label) if label else None,
        image=_image(data.get("image")) or _first_image(data),
    )


def _external(item: Any, kind: str) -> str | None:
    """The first external id of a kind, e.g. a barcode or a MusicBrainz id."""
    for entry in (item.get("external_ids") if isinstance(item, dict) else None) or []:
        if isinstance(entry, (list, tuple)) and len(entry) == 2 and entry[0] == kind and entry[1]:
            return str(entry[1])
    return None


def _genres(value: Any) -> list[str]:
    """Genres without blanks, stray quotes from file tags or doubles."""
    result: list[str] = []
    for raw in value or []:
        genre = str(raw).strip().strip("\"'“”„").strip()
        if genre and genre.casefold() not in {known.casefold() for known in result}:
            result.append(genre)
    return result


def _timestamp(value: Any) -> int | None:
    """Unix seconds from an ISO date or a number."""
    if isinstance(value, (int, float)) and value > 0:
        return int(value)
    if isinstance(value, str) and value:
        try:
            parsed = datetime.fromisoformat(value)
        except ValueError:
            return None
        if parsed.tzinfo is None:
            parsed = parsed.replace(tzinfo=UTC)
        return int(parsed.timestamp())
    return None


def _date(value: Any) -> str | None:
    """The day part of an ISO date."""
    if isinstance(value, str) and len(value) >= 4 and value[:4].isdigit():
        return value[:10]
    return None
