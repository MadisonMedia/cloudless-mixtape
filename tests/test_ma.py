"""The websocket client against a small server, and reading tracks."""

from __future__ import annotations

import asyncio
from typing import Any

import aiohttp
from aiohttp import web
from aiohttp.test_utils import TestServer
import pytest

from custom_components.cloudless_mixtape.ma.backend import MusicAssistantBackend, parse_track
from custom_components.cloudless_mixtape.ma.client import (
    MAAuthError,
    MAClient,
    MAConnectionError,
    MAError,
    websocket_url,
)

from .conftest import ma_track


@pytest.fixture
def socket_enabled_local(socket_enabled):
    """The test server listens on 127.0.0.1."""


async def _ws_handler(request: web.Request) -> web.WebSocketResponse:
    ws = web.WebSocketResponse()
    await ws.prepare(request)
    await ws.send_json({"server_id": "abc", "server_version": "2.10.12", "schema_version": 32})
    signed_in = False
    async for message in ws:
        data = message.json()
        command, message_id, args = data["command"], data["message_id"], data.get("args") or {}
        if command == "auth":
            if args.get("token") == "good":
                signed_in = True
                await ws.send_json({"message_id": message_id, "result": {"authenticated": True}})
            else:
                await ws.send_json({"message_id": message_id, "error_code": 23, "details": "Invalid or expired token"})
        elif not signed_in:
            await ws.send_json({"message_id": message_id, "error_code": 20, "details": "Authentication required"})
        elif command == "long":
            await ws.send_json({"message_id": message_id, "result": [1, 2], "partial": True})
            await ws.send_json({"event": "queue_updated", "object_id": "kitchen", "data": {"x": 1}})
            await ws.send_json({"message_id": message_id, "result": [3]})
        elif command == "echo":
            await ws.send_json({"message_id": message_id, "result": args})
        elif command == "fail":
            await ws.send_json({"message_id": message_id, "error_code": 7, "details": "Nope"})
        elif command == "hangup":
            await ws.close()
    return ws


@pytest.fixture
async def server(socket_enabled_local):
    app = web.Application()
    app.router.add_get("/ws", _ws_handler)
    test_server = TestServer(app)
    await test_server.start_server()
    yield f"http://127.0.0.1:{test_server.port}"
    await test_server.close()


async def test_commands_events_and_partial_results(server: str) -> None:
    events: list[tuple[str, str | None, Any]] = []
    async with aiohttp.ClientSession() as session:
        client = MAClient(session, server, "good")
        info = await client.connect()
        assert info["server_id"] == "abc"
        client.subscribe(lambda *event: events.append(event))
        listener = asyncio.create_task(client.listen())

        assert await client.command("echo", a=1) == {"a": 1}
        assert await client.command("long") == [1, 2, 3]
        assert events == [("queue_updated", "kitchen", {"x": 1})]
        with pytest.raises(MAError) as error:
            await client.command("fail")
        assert error.value.code == 7

        with pytest.raises(MAConnectionError):
            await client.command("hangup")
        await listener
        assert not client.connected
        with pytest.raises(MAConnectionError):
            await client.command("echo")


async def test_wrong_token_and_wrong_address(server: str) -> None:
    async with aiohttp.ClientSession() as session:
        with pytest.raises(MAAuthError):
            await MAClient(session, server, "bad").connect()
        with pytest.raises(MAConnectionError):
            await MAClient(session, "http://127.0.0.1:1", "good").connect()


def test_websocket_url() -> None:
    assert websocket_url("http://ma.local:8095/") == "ws://ma.local:8095/ws"
    assert websocket_url("https://music.example.com") == "wss://music.example.com/ws"
    assert websocket_url("192.168.1.5:8095") == "ws://192.168.1.5:8095/ws"
    assert websocket_url("ws://ma:8095/ws") == "ws://ma:8095/ws"


def test_parse_track() -> None:
    data = ma_track(
        12,
        "Heroes",
        ["David Bowie"],
        album="“Heroes”",
        duration=371,
        favorite=True,
        isrc="GBAYK7700011",
        provider_id="a1",
        year=1977,
    )
    data["external_ids"].append(["musicbrainz_recordingid", "8f3471b5-7e6a-48da-86a9-c1c07a0f47ae"])
    track = parse_track(data)
    assert track is not None
    assert (track.item_id, track.uri, track.title, track.artists) == (
        "12",
        "library://track/12",
        "Heroes",
        ["David Bowie"],
    )
    assert (track.album, track.duration, track.favorite) == ("“Heroes”", 371, True)
    assert track.isrcs == ["GBAYK7700011"]
    assert track.mbid == "8f3471b5-7e6a-48da-86a9-c1c07a0f47ae"
    assert track.provider_ids == [("apple_music", "a1")]
    assert track.genres == ["Pop"]
    assert track.added_at == 1709287200
    assert track.released == "1977"
    data["metadata"]["release_date"] = "1977-10-14T00:00:00"
    assert parse_track(data).released == "1977-10-14"
    data["metadata"]["genres"] = ["", "  ", '"Rock, allgemein"', "Pop", "pop "]
    assert parse_track(data).genres == ["Rock, allgemein", "Pop"]


def test_parse_track_rejects_what_is_not_a_library_track() -> None:
    assert parse_track(None) is None
    assert parse_track({"media_type": "album", "provider": "library", "item_id": "1", "name": "x"}) is None
    assert parse_track({"media_type": "track", "provider": "apple_music", "item_id": "1", "name": "x"}) is None
    # Sparse data still reads
    sparse = parse_track({"media_type": "track", "provider": "library", "item_id": 3, "name": "x"})
    assert sparse is not None and sparse.artists == [] and sparse.added_at is None


async def test_backend_reads_all_pages() -> None:
    class Client:
        def __init__(self) -> None:
            self.calls: list[dict[str, Any]] = []

        async def command(self, command: str, **args: Any) -> Any:
            self.calls.append(args)
            total = [ma_track(index, f"Song {index}", ["A"]) for index in range(1, 1202)]
            return total[args["offset"] : args["offset"] + args["limit"]]

    client = Client()
    pages = [page async for page in MusicAssistantBackend(client).library_tracks()]
    assert [len(page) for page in pages] == [500, 500, 201]
    assert all(call["summary"] is False for call in client.calls)
