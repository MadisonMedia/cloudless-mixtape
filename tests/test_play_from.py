"""A list plays on from one of its songs: the order, the versions, and the parts it goes into the queue in."""

from __future__ import annotations

import asyncio

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape import manager as manager_module
from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.backend import BackendError
from custom_components.cloudless_mixtape.ma.backend import MusicAssistantBackend

from .conftest import FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"
SONGS = [f"library://track/{number}" for number in range(1, 41)]


@pytest.fixture
async def loaded(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, monkeypatch):
    monkeypatch.setattr(manager_module, "RUN_PAUSE", 0)
    for number in range(1, 41):
        fake_ma.add(ma_track(number, f"Song {number:02}", [f"Artist {number}"]))
    remix = ma_track(50, "Song 03", ["Artist 3"], duration=300)
    remix["version"] = "Club Remix"
    fake_ma.add(remix)
    for queue_id, name in (("kitchen", "Kitchen"), ("bath", "Bath")):
        fake_ma.add_queue(queue_id, name)
        er.async_get(hass).async_get_or_create(
            "media_player", "music_assistant", queue_id, suggested_object_id=queue_id
        )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def send(hass, client, command: str, **data):
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    return await client.receive_json()


async def filled(hass: HomeAssistant) -> None:
    await hass.async_block_till_done(wait_background_tasks=False)
    for _ in range(40):
        await asyncio.sleep(0.005)
    await settle(hass)


def queue_of(fake_ma: FakeMusicAssistant, queue_id: str = "kitchen") -> list[str]:
    return [item["media_item"]["uri"] for item in fake_ma.queue_items[queue_id]]


async def song_id(manager, uri: str) -> int:
    return (await manager.async_lookup([uri]))[uri]["song_id"]


async def test_a_list_plays_on_in_its_order(hass: HomeAssistant, loaded, fake_ma, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    fake_ma.queues["kitchen"]["shuffle_enabled"] = True
    wanted = list(reversed(SONGS))
    response = await send(hass, client, "queue/play_from", player_id=PLAYER, uris=wanted)
    assert response["result"] == {"songs": 40}
    # The music starts with the first few songs, the rest follows
    assert queue_of(fake_ma)[: manager_module.RUN_FIRST] == wanted[: manager_module.RUN_FIRST]
    assert fake_ma.queues["kitchen"]["current_index"] == 0
    await filled(hass)
    assert queue_of(fake_ma) == wanted
    assert fake_ma.queues["kitchen"]["shuffle_enabled"] is False


async def test_after_the_song_that_plays(hass: HomeAssistant, loaded, fake_ma, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    await send(hass, client, "queue/add", player_id=PLAYER, uris=SONGS[30:33], mode="play")
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS[:25], after=True)
    await filled(hass)
    # What waited is replaced, what plays goes on
    assert queue_of(fake_ma) == [SONGS[30], *SONGS[:25]]
    assert fake_ma.queues["kitchen"]["current_index"] == 0


async def test_after_without_music_starts(hass: HomeAssistant, loaded, fake_ma, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS[:3], after=True)
    assert queue_of(fake_ma) == SONGS[:3]
    assert fake_ma.queues["kitchen"]["state"] == "playing"


async def test_the_rest_stays_out_once_something_else_plays(
    hass: HomeAssistant, loaded, fake_ma, hass_ws_client, monkeypatch
) -> None:
    client = await hass_ws_client(hass)
    monkeypatch.setattr(manager_module, "RUN_PAUSE", 0.05)
    # Played through Mixtape
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS)
    await send(hass, client, "queue/add", player_id=PLAYER, uris=["library://track/40"], mode="play")
    await asyncio.sleep(0.2)
    assert queue_of(fake_ma) == ["library://track/40"]
    # Played past it, e.g. in Music Assistant itself
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS)
    fake_ma.play_media("kitchen", ["library://track/39"], "replace")
    await asyncio.sleep(0.2)
    await settle(hass)
    assert queue_of(fake_ma) == ["library://track/39"]


async def test_the_rest_follows_to_another_player(
    hass: HomeAssistant, loaded, fake_ma, hass_ws_client, monkeypatch
) -> None:
    client = await hass_ws_client(hass)
    monkeypatch.setattr(manager_module, "RUN_PAUSE", 0.05)
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS)
    response = await send(hass, client, "transfer", source_player_id=PLAYER, player_id="media_player.bath")
    assert response["success"], response
    await asyncio.sleep(0.5)
    await settle(hass)
    assert queue_of(fake_ma, "bath") == SONGS
    assert queue_of(fake_ma) == []


async def test_a_part_that_fails_does_not_end_the_list(
    hass: HomeAssistant, loaded, fake_ma, hass_ws_client, monkeypatch
) -> None:
    client = await hass_ws_client(hass)
    enqueue = MusicAssistantBackend.enqueue
    calls = []

    async def flaky(self, queue_id, uris, option):
        calls.append(option)
        if len(calls) == 2:
            raise BackendError("No playable items found")
        await enqueue(self, queue_id, uris, option)

    monkeypatch.setattr(MusicAssistantBackend, "enqueue", flaky)
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=SONGS)
    await filled(hass)
    assert queue_of(fake_ma) == SONGS[:5] + SONGS[15:]


async def test_each_title_once_in_its_preferred_version(hass: HomeAssistant, loaded, fake_ma, hass_ws_client) -> None:
    manager = loaded
    client = await hass_ws_client(hass)
    original, remix = "library://track/3", "library://track/50"
    listed = [SONGS[0], original, SONGS[4], remix, SONGS[5]]

    # Without a preferred version, the one the list has first
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=listed, titles=True)
    assert queue_of(fake_ma) == [SONGS[0], original, SONGS[4], SONGS[5]]
    # The preferred one, at the place of the title
    await send(hass, client, "title/change", action="prefer", song_id=await song_id(manager, remix), always=False)
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=listed, titles=True)
    assert queue_of(fake_ma) == [SONGS[0], remix, SONGS[4], SONGS[5]]
    # An album or a playlist plays as it stands
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=[*listed, SONGS[0]])
    await filled(hass)
    assert queue_of(fake_ma) == [*listed, SONGS[0]]
    # A song not to be played is passed over, unless it is the one asked for
    response = await send(
        hass, client, "title/change", action="block", song_id=await song_id(manager, SONGS[4]), blocked=True
    )
    assert response["success"], response
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=[SONGS[0], SONGS[4], SONGS[5]], titles=True)
    assert queue_of(fake_ma) == [SONGS[0], SONGS[5]]
    await send(hass, client, "queue/play_from", player_id=PLAYER, uris=[SONGS[4], SONGS[5]], titles=True)
    assert queue_of(fake_ma) == [SONGS[4], SONGS[5]]


async def test_a_tap_can_play_from_there(hass: HomeAssistant, loaded, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    response = await send(hass, client, "settings/card", library_tap="from")
    assert response["result"]["library_tap"] == "from"
