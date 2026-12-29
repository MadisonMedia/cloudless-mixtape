"""Fixtures for Cloudless Mixtape: a Music Assistant that lives in memory."""

from __future__ import annotations

import asyncio
import hashlib
import inspect
from typing import Any
from unittest.mock import patch

from homeassistant.const import CONF_TOKEN, CONF_URL
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.database import Database
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.ma.client import MAAuthError, MAConnectionError

pytest_plugins = "pytest_homeassistant_custom_component"

TOKEN = "good-token"
SERVER_ID = "server-1"


@pytest.fixture(autouse=True)
def _enable(hass: HomeAssistant, enable_custom_integrations: None) -> None:
    """Allow the custom integration to load. The frontend of Home Assistant counts as set up."""
    for component in ("frontend", "lovelace"):
        hass.config.components.add(component)


@pytest.fixture(autouse=True)
def _no_frontend():
    """The card needs the web server of Home Assistant, which most tests do without."""
    with (
        patch("custom_components.cloudless_mixtape.async_register_frontend", return_value=None),
        patch("custom_components.cloudless_mixtape.async_set_panel", return_value=None),
        patch("custom_components.cloudless_mixtape.async_remove_panel", return_value=None),
    ):
        yield


@pytest.fixture(autouse=True)
def db_path(tmp_path):
    """Every test gets a database file of its own."""
    with patch("custom_components.cloudless_mixtape.manager.DATABASE_DIR", str(tmp_path)):
        yield tmp_path / "mixtape.db"


def ma_track(
    item_id: int | str,
    name: str,
    artists: list[str],
    *,
    album: str = "",
    duration: int = 200,
    favorite: bool = False,
    isrc: str | None = None,
    provider_id: str | None = None,
    date_added: str | None = "2024-03-01T10:00:00+00:00",
    year: int | None = None,
) -> dict[str, Any]:
    """A library track the way Music Assistant sends it."""
    return {
        "item_id": str(item_id),
        "provider": "library",
        "name": name,
        "version": "",
        "uri": f"library://track/{item_id}",
        "media_type": "track",
        "external_ids": [["isrc", isrc]] if isrc else [],
        "provider_mappings": [
            {"item_id": provider_id, "provider_domain": "apple_music", "provider_instance": "apple_music--abc"}
        ]
        if provider_id
        else [],
        "metadata": {"genres": ["Pop"], "release_date": None},
        "favorite": favorite,
        "date_added": date_added,
        "duration": duration,
        "artists": [
            {"item_id": str(index), "provider": "library", "name": artist} for index, artist in enumerate(artists)
        ],
        "album": {"item_id": "1", "provider": "library", "name": album, "year": year} if album else None,
    }


class FakeMusicAssistant:
    """The state of a pretend Music Assistant, shared by all clients of a test."""

    def __init__(self) -> None:
        self.tracks: dict[str, dict[str, Any]] = {}
        self.reachable = True
        self.commands: list[tuple[str, dict[str, Any]]] = []
        self.clients: list[FakeClient] = []
        self.queues: dict[str, dict[str, Any]] = {}
        self.queue_items: dict[str, list[dict[str, Any]]] = {}
        self.answers: dict[str, Any] = {}  # canned results for other commands
        self.albums: dict[str, dict[str, Any]] = {}  # library albums by item id
        self.artists: dict[str, dict[str, Any]] = {}  # library artists by item id
        self.tokens: list[dict[str, Any]] = []  # what auth/tokens answers
        self.users: list[dict[str, Any]] = [{"user_id": "admin1", "username": "matt", "role": "admin"}]
        self.sleep: dict[str, float] = {}
        self.playlists: dict[str, list[str]] = {}  # library playlist id -> track URIs
        self.provider_settings: dict[tuple[str, str], Any] = {}  # (account, key) -> value
        self._next_item = 0

    # ------------------------------------------------------------------ queues

    def add_queue(self, queue_id: str, name: str | None = None) -> None:
        self.queues[queue_id] = {
            "queue_id": queue_id,
            "display_name": name or queue_id.title(),
            "available": True,
            "state": "idle",
            "current_index": None,
            "items": 0,
            "shuffle_enabled": False,
            "autoplay_enabled": False,
            "current_item": None,
        }
        self.queue_items[queue_id] = []

    def _refresh(self, queue_id: str, *, items_changed: bool = True) -> None:
        queue, items = self.queues[queue_id], self.queue_items[queue_id]
        queue["items"] = len(items)
        index = queue["current_index"]
        queue["current_item"] = items[index] if index is not None and 0 <= index < len(items) else None
        if items_changed:
            self.emit("queue_items_updated", queue_id, dict(queue))
        self.emit("queue_updated", queue_id, dict(queue))

    def _make_items(self, media: list[Any]) -> list[dict[str, Any]]:
        made = []
        for uri in media:
            if isinstance(uri, str) and uri.startswith("library://"):
                track = self.tracks[uri.rsplit("/", 1)[1]]
            elif isinstance(uri, str):
                # a track straight from a provider
                track = {"item_id": uri.rsplit("/", 1)[1], "provider": uri.split("://")[0], "name": uri}
                track.update(uri=uri, media_type="track", artists=[], duration=180)
            else:
                track = uri
            self._next_item += 1
            made.append({"queue_item_id": f"q{self._next_item}", "name": track["name"], "media_item": track})
        return made

    def play_media(self, queue_id: str, media: list[Any], option: str) -> list[str]:
        """What Music Assistant does on player_queues/play_media. Returns the new item ids."""
        queue, items = self.queues[queue_id], self.queue_items[queue_id]
        made = self._make_items(media)
        if option == "replace":
            items[:] = made
            queue["current_index"], queue["state"] = 0, "playing"
        elif option == "next":
            position = (queue["current_index"] if queue["current_index"] is not None else -1) + 1
            items[position:position] = made
        elif option == "play":
            position = (queue["current_index"] if queue["current_index"] is not None else -1) + 1
            items[position:position] = made
            queue["current_index"], queue["state"] = position, "playing"
        elif option == "replace_next":
            position = (queue["current_index"] if queue["current_index"] is not None else -1) + 1
            items[position:] = made
        else:
            items.extend(made)
        self._refresh(queue_id)
        return [item["queue_item_id"] for item in made]

    def advance(self, queue_id: str, steps: int = 1) -> None:
        """The player moves on to the next song."""
        self.queues[queue_id]["current_index"] += steps
        self._refresh(queue_id, items_changed=False)

    def upcoming(self, queue_id: str) -> list[str]:
        index = self.queues[queue_id]["current_index"]
        return [item["queue_item_id"] for item in self.queue_items[queue_id][(-1 if index is None else index) + 1 :]]

    def move_to_front(self, queue_id: str, item_id: str) -> None:
        """The listener drags an item to the top of what comes next."""
        items = self.queue_items[queue_id]
        item = next(entry for entry in items if entry["queue_item_id"] == item_id)
        items.remove(item)
        items.insert(self.queues[queue_id]["current_index"] + 1, item)
        self._refresh(queue_id)

    def add(self, track: dict[str, Any]) -> dict[str, Any]:
        self.tracks[track["item_id"]] = track
        return track

    def emit(self, event: str, object_id: str | None, data: Any) -> None:
        for client in self.clients:
            for listener in list(client.listeners):
                listener(event, object_id, data)

    def drop_connections(self) -> None:
        for client in list(self.clients):
            client.closed.set()


class FakeClient:
    """Stands in for MAClient."""

    server: FakeMusicAssistant

    def __init__(self, session: Any, url: str, token: str) -> None:
        self.token = token
        self.listeners: list[Any] = []
        self.closed = asyncio.Event()
        self.server_info: dict[str, Any] = {}

    @property
    def connected(self) -> bool:
        return self in self.server.clients and not self.closed.is_set()

    def subscribe(self, callback: Any) -> Any:
        self.listeners.append(callback)
        return lambda: self.listeners.remove(callback)

    async def capabilities(self) -> dict[str, Any]:
        return dict(getattr(self.server, "capabilities", {}))

    async def connect(self) -> dict[str, Any]:
        if not self.server.reachable:
            raise MAConnectionError("unreachable")
        if self.token != TOKEN:
            raise MAAuthError("Invalid or expired token")
        self.server.clients.append(self)
        self.server_info = {
            "server_id": SERVER_ID,
            "server_version": "2.10.12",
            "schema_version": 32,
            "base_url": "https://music.example.org",
            "internal_url": "http://192.168.1.2:8095",
            "external_url": "https://music.example.org/",
        }
        return self.server_info

    async def listen(self) -> None:
        await self.closed.wait()
        if self in self.server.clients:
            self.server.clients.remove(self)

    async def disconnect(self) -> None:
        self.closed.set()

    async def command(self, command: str, **args: Any) -> Any:
        if not self.connected:
            raise MAConnectionError("Not connected")
        self.server.commands.append((command, args))
        if command == "players/cmd/set_members" and command not in self.server.answers:
            return None
        if command == "players/get" and command not in self.server.answers:
            joined = [
                member
                for name, given in self.server.commands
                if name == "players/cmd/set_members" and given.get("target_player") == args["player_id"]
                for member in given.get("player_ids_to_add") or []
            ]
            return {"player_id": args["player_id"], "group_members": joined}
        if command == "music/tracks/library_items":
            items = list(self.server.tracks.values())
            return items[args["offset"] : args["offset"] + args["limit"]]
        if command == "music/albums/library_items" and command not in self.server.answers:
            items = list(self.server.albums.values())
            return items[args["offset"] : args["offset"] + args["limit"]]
        if command == "music/favorites/add_item":
            self.server.tracks[args["item"].rsplit("/", 1)[1]]["favorite"] = True
            return None
        if command == "music/favorites/remove_item":
            self.server.tracks[str(args["library_item_id"])]["favorite"] = False
            return None
        server = self.server
        if command in server.answers:
            answer = server.answers[command]
            result = answer(args) if callable(answer) else answer
            return await result if inspect.isawaitable(result) else result
        if command == "config/providers/get_value":
            return server.provider_settings.get((args["instance_id"], args["key"]))
        if command == "music/item_by_uri":
            provider, _, rest = args["uri"].partition("://")
            item_id = rest.rpartition("/")[2]
            return server.tracks.get(item_id) if provider == "library" else None
        if command in ("music/artists/similar_artists", "music/artists/top_tracks"):
            return []
        if command == "player_queues/all":
            return [dict(queue) for queue in server.queues.values()]
        if command == "player_queues/get":
            queue = server.queues.get(args["queue_id"])
            return dict(queue) if queue else None
        if command == "player_queues/items":
            return server.queue_items[args["queue_id"]][args["offset"] : args["offset"] + args["limit"]]
        if command == "player_queues/play_media":
            server.play_media(args["queue_id"], args["media"], args["option"])
            return None
        if command == "players/sleep_timer/get":
            return server.sleep.get(args["player_id"])
        if command == "players/sleep_timer/set":
            server.sleep[args["player_id"]] = 4_000_000_000.0 + args["seconds"]
            return server.sleep[args["player_id"]]
        if command == "players/sleep_timer/clear":
            server.sleep.pop(args["player_id"], None)
            return None
        if command == "player_queues/delete_item":
            items = server.queue_items[args["queue_id"]]
            items[:] = [item for item in items if item["queue_item_id"] != args["item_id_or_index"]]
            server._refresh(args["queue_id"])
            return None
        if command == "player_queues/move_item":
            items = server.queue_items[args["queue_id"]]
            index = next(i for i, item in enumerate(items) if item["queue_item_id"] == args["queue_item_id"])
            item = items.pop(index)
            items.insert(index + args["pos_shift"], item)
            server._refresh(args["queue_id"])
            return None
        if command == "player_queues/play_index":
            items = server.queue_items[args["queue_id"]]
            queue = server.queues[args["queue_id"]]
            queue["current_index"] = next(i for i, item in enumerate(items) if item["queue_item_id"] == args["index"])
            queue["state"] = "playing"
            server._refresh(args["queue_id"], items_changed=False)
            return None
        if command == "player_queues/transfer":
            source, target = args["source_queue_id"], args["target_queue_id"]
            index = server.queues[source]["current_index"] or 0
            moved = [item["media_item"] for item in server.queue_items[source][index:]]
            server.queue_items[source][:] = []
            server.queues[source].update(current_index=None, state="idle")
            server._refresh(source)
            server.play_media(target, moved, "replace")
            return None
        if command == "player_queues/shuffle":
            server.queues[args["queue_id"]]["shuffle_enabled"] = args["shuffle_enabled"]
            return None
        if command == "player_queues/autoplay":
            server.queues[args["queue_id"]]["autoplay_enabled"] = args["autoplay_enabled"]
            return None
        if command == "music/library/remove_item" and args.get("media_type") in ("album", "artist"):
            catalog = server.albums if args["media_type"] == "album" else server.artists
            catalog.pop(str(args["library_item_id"]), None)
            return None
        if command == "music/artists/library_items" and command not in server.answers:
            items = list(server.artists.values())
            return items[args["offset"] : args["offset"] + args["limit"]]
        if command == "music/library/remove_item":
            track = server.tracks.pop(str(args["library_item_id"]), None)
            if track is not None:
                server.emit("media_item_deleted", track["uri"], track)
            return None
        if command == "music/playlists/create_playlist":
            playlist_id = str(len(server.playlists) + 1)
            server.playlists[playlist_id] = []
            return {
                "media_type": "playlist",
                "item_id": playlist_id,
                "provider": "library",
                "name": args["name"],
                "uri": f"library://playlist/{playlist_id}",
                "is_editable": True,
            }
        if command == "music/playlists/add_playlist_tracks":
            server.playlists[str(args["db_playlist_id"])].extend(args["uris"])
            return None
        if command == "music/playlists/playlist_tracks":
            uris = server.playlists[str(args["item_id"])]
            return [
                {"media_type": "track", "uri": uri, "item_id": uri.rsplit("/", 1)[1], "name": uri, "position": i + 1}
                for i, uri in enumerate(uris)
            ]
        if command == "music/playlists/remove_playlist_tracks":
            uris = server.playlists[str(args["db_playlist_id"])]
            uris[:] = [uri for i, uri in enumerate(uris) if i + 1 not in set(args["positions_to_remove"])]
            return None
        if command == "auth/tokens":
            return [token for token in server.tokens if token.get("user_id") == args.get("user_id")]
        if command == "auth/users":
            return server.users
        if command == "auth/user/create":
            user = {"user_id": f"u{len(server.users) + 1}", **args}
            server.users.append(user)
            return user
        if command == "auth/token/create":
            token = f"token-{len(server.tokens) + 1}"
            server.tokens.append(
                {
                    "token_id": f"t{len(server.tokens) + 1}",
                    "user_id": args["user_id"],
                    "name": args["name"],
                    "token_hash": hashlib.sha256(token.encode()).hexdigest(),
                    "expires_at": "2027-12-08T21:00:00+00:00",
                }
            )
            return token
        if command == "auth/token/revoke":
            server.tokens[:] = [token for token in server.tokens if token["token_id"] != args["token_id"]]
            return None
        if command in (
            "music/recommendations",
            "music/recommendations/items",
            "music/artists/artist_albums",
            "music/recently_played_items",
        ):
            return []
        raise AssertionError(f"Unexpected command {command}")


@pytest.fixture
def fake_ma():
    """A pretend Music Assistant behind every client the integration creates."""
    server = FakeMusicAssistant()
    client_class = type("BoundFakeClient", (FakeClient,), {"server": server})
    with (
        patch("custom_components.cloudless_mixtape.manager.MAClient", client_class),
        patch("custom_components.cloudless_mixtape.config_flow.MAClient", client_class),
        patch("custom_components.cloudless_mixtape.manager.RECONNECT_MIN", 0),
        patch("custom_components.cloudless_mixtape.manager.SYNC_DEBOUNCE", 0),
        patch("custom_components.cloudless_mixtape.manager.PROCESS_DELAY", 0),
    ):
        yield server


@pytest.fixture
def entry(hass: HomeAssistant) -> MockConfigEntry:
    config_entry = MockConfigEntry(
        domain=DOMAIN,
        title="Cloudless Mixtape",
        unique_id=SERVER_ID,
        data={CONF_URL: "http://ma:8095", CONF_TOKEN: TOKEN},
    )
    config_entry.add_to_hass(hass)
    return config_entry


async def settle(hass: HomeAssistant) -> None:
    """Let the comparison and its worker jobs finish. The connection itself keeps running."""
    for _ in range(8):
        await hass.async_block_till_done()
        await asyncio.sleep(0.01)


@pytest.fixture
def library() -> Library:
    """A library in memory with a clock that tests can set."""
    db = Database(":memory:")
    db.open()
    clock = {"now": 1_800_000_000}
    lib = Library(db, clock=lambda: clock["now"])
    lib.clock = clock  # type: ignore[attr-defined]
    yield lib
    db.close()
