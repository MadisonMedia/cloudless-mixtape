"""Rotation on a queue, through the integration and a pretend Music Assistant."""

from __future__ import annotations

import random

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"


@pytest.fixture
async def rotation(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """Forty songs, a kitchen player and a loaded integration."""
    for index in range(1, 41):
        fake_ma.add(ma_track(index, f"Song {index}", [f"Artist {index % 10}"], favorite=index <= 5, date_added=None))
    fake_ma.add_queue("kitchen", "Kitchen")
    er.async_get(hass).async_get_or_create("media_player", "music_assistant", "kitchen", suggested_object_id="kitchen")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    manager = entry.runtime_data
    manager.engine._rng = random.Random(5)
    yield manager
    assert await hass.config_entries.async_unload(entry.entry_id)


async def call(hass: HomeAssistant, service: str, **data) -> None:
    await hass.services.async_call(DOMAIN, service, {"entity_id": PLAYER, **data}, blocking=True)
    await settle(hass)


def auto(manager) -> list[str]:
    return list(manager.engine.session("kitchen").auto_items)


async def test_start_on_an_idle_player_fills_the_queue_and_plays(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.queues["kitchen"]["autoplay_enabled"] = True
    fake_ma.queues["kitchen"]["shuffle_enabled"] = True
    await call(hass, "start_rotation")

    queue = fake_ma.queues["kitchen"]
    assert queue["state"] == "playing" and queue["current_index"] == 0
    assert len(fake_ma.queue_items["kitchen"]) == 11  # one plays, ten wait
    uris = [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]]
    assert len(set(uris)) == 11
    assert queue["autoplay_enabled"] is False and queue["shuffle_enabled"] is False
    assert auto(rotation) == [item["queue_item_id"] for item in fake_ma.queue_items["kitchen"]]
    state = rotation.player_state("kitchen")
    assert state["rotation"]["preset"] == "Whole library"
    assert state["entity_id"] == PLAYER


async def test_queue_is_refilled_as_songs_pass(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    await call(hass, "start_rotation")
    for _ in range(12):
        fake_ma.advance("kitchen")
        await settle(hass)
        upcoming = fake_ma.upcoming("kitchen")
        assert len(upcoming) == 10  # topped up at every change
        index = fake_ma.queues["kitchen"]["current_index"]
        uris = [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"][index:]]
        assert len(set(uris)) == len(uris)
    assert set(fake_ma.upcoming("kitchen")) <= set(auto(rotation))


async def test_playing_song_and_waiting_songs_stay_in_front(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    mine = fake_ma.play_media("kitchen", ["library://track/1", "library://track/2", "library://track/3"], "replace")
    await settle(hass)
    await call(hass, "start_rotation")
    items = [item["queue_item_id"] for item in fake_ma.queue_items["kitchen"]]
    assert items[:3] == mine
    assert len(items) == 11  # one playing, ten waiting
    assert auto(rotation) == items[3:]
    assert fake_ma.queues["kitchen"]["current_index"] == 0


async def test_long_waiting_list_is_replaced_on_start(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    album = fake_ma.play_media("kitchen", [f"library://track/{n}" for n in range(1, 16)], "replace")
    await settle(hass)
    await call(hass, "start_rotation")  # actions decide by themselves: fifteen waiting is a long list
    items = [item["queue_item_id"] for item in fake_ma.queue_items["kitchen"]]
    assert items[0] == album[0]  # the playing song goes on
    assert fake_ma.queues["kitchen"]["current_index"] == 0
    assert len(items) == 11
    assert not set(album[1:]) & set(items)
    assert auto(rotation) == items[1:]
    uris = [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]]
    assert len(set(uris)) == 11


async def test_choice_for_waiting_songs(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)

    async def start(upcoming: str):
        await client.send_json_auto_id({"type": f"{DOMAIN}/rotation/start", "player_id": PLAYER, "upcoming": upcoming})
        response = await client.receive_json()
        await settle(hass)
        return response

    # Keep: a long list stays in front, Rotation follows behind it
    album = fake_ma.play_media("kitchen", [f"library://track/{n}" for n in range(1, 16)], "replace")
    await settle(hass)
    assert (await start("keep"))["success"]
    items = [item["queue_item_id"] for item in fake_ma.queue_items["kitchen"]]
    assert items[:15] == album
    assert auto(rotation) == items[15:] and len(auto(rotation)) == 2
    await rotation.async_stop_rotation("kitchen")

    # Replace: even a short list goes, the playing song stays
    mine = fake_ma.play_media("kitchen", ["library://track/1", "library://track/2", "library://track/3"], "replace")
    await settle(hass)
    assert (await start("replace"))["success"]
    items = [item["queue_item_id"] for item in fake_ma.queue_items["kitchen"]]
    assert items[0] == mine[0] and not set(mine[1:]) & set(items)
    assert auto(rotation) == items[1:] and len(items) == 11

    # A running Rotation keeps the listener's part, whatever the choice
    (requested,) = fake_ma.play_media("kitchen", [ma_track(900, "Requested", ["Guest"])], "next")
    await settle(hass)
    assert (await start("replace"))["success"]
    assert fake_ma.upcoming("kitchen")[0] == requested
    assert len(fake_ma.upcoming("kitchen")) == 10  # the request and nine drawn anew

    assert (await start("everything"))["success"] is False


async def test_what_the_listener_adds_moves_in_front_of_the_automatic_part(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    await call(hass, "start_rotation")
    before = auto(rotation)
    (appended,) = fake_ma.play_media("kitchen", [ma_track(900, "Requested", ["Guest"])], "add")
    await settle(hass)
    (next_up,) = fake_ma.play_media("kitchen", [ma_track(901, "Next up", ["Guest"])], "next")
    await settle(hass)
    assert fake_ma.upcoming("kitchen")[:2] == [next_up, appended]
    assert auto(rotation) == before
    assert fake_ma.upcoming("kitchen")[2:] == before[1:]


async def test_song_pulled_up_becomes_the_listeners(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    await call(hass, "start_rotation")
    before = auto(rotation)
    pulled = before[5]
    fake_ma.move_to_front("kitchen", pulled)
    await settle(hass)
    assert pulled not in auto(rotation)
    assert fake_ma.upcoming("kitchen")[0] == pulled

    # New settings replace the automatic part only
    await call(hass, "set_rotation", settings={"steepness": 0})
    upcoming = fake_ma.upcoming("kitchen")
    assert upcoming[0] == pulled
    assert not (set(before[1:]) - {pulled}) & set(upcoming)
    assert len(upcoming) == 10
    assert rotation.engine.session("kitchen").settings["steepness"] == 0
    assert rotation.player_state("kitchen")["rotation"]["preset"] is None


async def test_every_change_tops_up_to_ten(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    await call(hass, "start_rotation")
    assert len(fake_ma.upcoming("kitchen")) == 10
    fake_ma.advance("kitchen")  # a song played to the end
    await settle(hass)
    assert len(fake_ma.upcoming("kitchen")) == 10
    fake_ma.advance("kitchen")  # skipped
    await settle(hass)
    assert len(fake_ma.upcoming("kitchen")) == 10
    removed = fake_ma.upcoming("kitchen")[3]
    client_items = fake_ma.queue_items["kitchen"]
    client_items[:] = [item for item in client_items if item["queue_item_id"] != removed]
    fake_ma._refresh("kitchen")
    await settle(hass)
    assert removed not in fake_ma.upcoming("kitchen")
    assert len(fake_ma.upcoming("kitchen")) == 10


async def test_a_new_start_replaces_what_the_last_rotation_left(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    await call(hass, "start_rotation")
    old = auto(rotation)
    await call(hass, "stop_rotation")
    (mine,) = fake_ma.play_media("kitchen", [ma_track(900, "Mine", ["Guest"])], "add")
    await settle(hass)

    await call(hass, "start_rotation")
    upcoming = fake_ma.upcoming("kitchen")
    # The old Rotation's waiting songs are gone; what the listener added stays in front
    assert not set(old[1:]) & set(upcoming)
    assert upcoming[0] == mine
    assert auto(rotation) == upcoming[1:]
    assert len(upcoming) == 10

    # A stop remembers exactly the songs of this Rotation, for the next start
    await call(hass, "stop_rotation")
    stored = await rotation.engine.last_used("kitchen")
    assert stored["auto_items"] == upcoming[1:]
    assert mine not in stored["auto_items"]


async def test_dragging_in_the_queue(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    await call(hass, "start_rotation")
    client = await hass_ws_client(hass)

    async def move(item_id: str, position: int):
        await client.send_json_auto_id(
            {"type": f"{DOMAIN}/queue/move", "player_id": PLAYER, "item_id": item_id, "position": position}
        )
        response = await client.receive_json()
        await settle(hass)
        return response

    before = fake_ma.upcoming("kitchen")
    # Pulled up in front of other songs of Rotation: the listener's now, and in front of the automatic part
    assert (await move(before[5], 1))["success"]
    upcoming = fake_ma.upcoming("kitchen")
    assert upcoming[0] == before[5]
    assert before[5] not in auto(rotation)
    assert len(upcoming) == 10

    # Pushed down: still Rotation's, and where the listener put it
    first_auto = upcoming[1]
    assert (await move(first_auto, 6))["success"]
    upcoming = fake_ma.upcoming("kitchen")
    assert upcoming[6] == first_auto
    assert first_auto in auto(rotation)
    assert set(upcoming[1:]) <= set(auto(rotation))
    assert len(upcoming) == 10

    # Past the end it goes last; unknown items are refused
    assert (await move(upcoming[2], 99))["success"]
    assert fake_ma.upcoming("kitchen")[-1] == upcoming[2]
    response = await move("nothing", 0)
    assert response["error"]["code"] == "unknown_item"


async def test_filters_decide_what_is_drawn(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    for index in (1, 2, 3, 4, 5, 6, 7):
        song_id = rotation.library.song_for_uri(f"library://track/{index}")
        await rotation.async_rate(song_id, 100)
    await call(hass, "start_rotation", settings={"min_rating": 80, "include_unrated": False})
    uris = {item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]}
    assert uris == {f"library://track/{index}" for index in range(1, 8)}

    with pytest.raises(ServiceValidationError):
        await call(hass, "set_rotation", settings={"genres": ["Nothing like it"]})
    assert rotation.engine.session("kitchen") is not None


async def test_presets_by_name_and_last_used(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    await call(hass, "start_rotation", preset="top 6 months")
    session = rotation.engine.session("kitchen")
    assert session.settings["added_last_months"] == 6
    assert rotation.player_state("kitchen")["rotation"]["preset"] == "Top 6 months"
    await call(hass, "adjust_rotation", direction="newer")
    assert rotation.engine.session("kitchen").settings["steepness"] == 0.5
    await call(hass, "stop_rotation")
    assert rotation.engine.session("kitchen") is None

    # Without anything named, the queue takes what it used last
    await call(hass, "start_rotation")
    assert rotation.engine.session("kitchen").settings["steepness"] == 0.5
    with pytest.raises(ServiceValidationError):
        await call(hass, "start_rotation", preset="No such preset")


async def test_stop_keeps_the_queue_and_restores_autoplay(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.queues["kitchen"]["autoplay_enabled"] = True
    await call(hass, "start_rotation")
    await call(hass, "stop_rotation")
    assert len(fake_ma.queue_items["kitchen"]) == 11
    assert fake_ma.queues["kitchen"]["autoplay_enabled"] is True
    fake_ma.advance("kitchen", 5)
    await settle(hass)
    assert len(fake_ma.upcoming("kitchen")) == 5  # nothing is refilled any more


async def test_playing_something_else_ends_rotation(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    await call(hass, "start_rotation")
    fake_ma.play_media("kitchen", ["library://track/1", "library://track/2"], "replace")
    await settle(hass)
    assert rotation.engine.session("kitchen") is None
    assert len(fake_ma.queue_items["kitchen"]) == 2
    assert rotation.player_state("kitchen")["rotation"] is None


async def test_rotation_survives_a_restart(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant, entry: MockConfigEntry
) -> None:
    await call(hass, "start_rotation", preset="New & good")
    before = auto(rotation)
    assert await hass.config_entries.async_unload(entry.entry_id)
    fake_ma.advance("kitchen", 4)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    manager = entry.runtime_data
    session = manager.engine.session("kitchen")
    assert session is not None and session.settings["steepness"] == 2
    assert len(fake_ma.upcoming("kitchen")) == 10
    assert session.auto_items[:7] == before[4:]


async def test_actions_need_a_known_player(hass: HomeAssistant, rotation) -> None:
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "start_rotation", {"entity_id": "media_player.unknown"}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "start_rotation", {}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await call(hass, "set_rotation", settings={"steepness": 1})


async def test_playlist_as_the_source(hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant) -> None:
    members = [fake_ma.tracks[str(number)] for number in (3, 7, 11, 19)]
    fake_ma.answers["music/playlists/playlist_tracks"] = members
    playlist = {"item_id": "4", "provider": "library", "name": "Morning"}
    await call(hass, "start_rotation", settings={"playlist": playlist})

    uris = {item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]}
    assert uris == {f"library://track/{number}" for number in (3, 7, 11, 19)}
    assert rotation.player_state("kitchen")["rotation"]["settings"]["playlist"] == playlist
    assert (await rotation.async_preview({"playlist": playlist}))["songs"] == 4
    # the members are asked for once and then remembered
    assert [command for command, _ in fake_ma.commands].count("music/playlists/playlist_tracks") == 1


async def test_explain_and_statistics(
    hass: HomeAssistant, rotation, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    song_id = await rotation.async_song_for_uri("library://track/1")
    await rotation.async_rate(song_id, 100)
    rotation.library.add_play(song_id, 1_700_000_000, "kitchen", 200, True)

    await client.send_json_auto_id({"type": f"{DOMAIN}/rotation/explain", "song_id": song_id, "settings": {}})
    response = await client.receive_json()
    assert response["success"], response
    assert response["result"]["songs"] == 40
    assert response["result"]["rank"] == 1
    assert response["result"]["rating"] == 100

    await client.send_json_auto_id(
        {"type": f"{DOMAIN}/rotation/explain", "song_id": song_id, "settings": {"only_unrated": True}}
    )
    assert (await client.receive_json())["result"]["excluded"] is True

    await client.send_json_auto_id({"type": f"{DOMAIN}/rotation/explain", "song_id": song_id, "player_id": PLAYER})
    assert (await client.receive_json())["error"]["code"] == "rotation_not_running"

    await client.send_json_auto_id({"type": f"{DOMAIN}/statistics"})
    stats = (await client.receive_json())["result"]
    assert stats["songs"] == 40
    # Favorites from Music Assistant came in with four stars, the rated song has five
    assert stats["ratings"][5] == 1
    assert stats["ratings"][4] == stats["favorites"] - 1
    assert stats["rated"] == sum(stats["ratings"]) == stats["favorites"]
    assert stats["plays"] == 1
    assert stats["top_ever"][0]["title"] == "Song 1"
    assert stats["forgotten"][0]["song_id"] == song_id
    assert len(stats["days"]) == 14
