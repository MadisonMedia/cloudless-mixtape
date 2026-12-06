"""Profiles through Home Assistant: who is signed in decides whose ratings, library and mixes are meant."""

from __future__ import annotations

import asyncio

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"
SENSOR = "sensor.cloudless_mixtape_kitchen_rating"


@pytest.fixture
async def playing(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """Heroes plays in the kitchen."""
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], provider_id="a1"))
    fake_ma.add(ma_track(2, "Low", ["David Bowie"], favorite=True))
    fake_ma.add_queue("kitchen", "Kitchen")
    fake_ma.play_media("kitchen", ["library://track/1", "library://track/2"], "replace")
    er.async_get(hass).async_get_or_create("media_player", "music_assistant", "kitchen", suggested_object_id="kitchen")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def send(hass, client, command: str, **data):
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    response = await client.receive_json()
    await settle(hass)
    return response


async def test_two_people_rate_apart(
    hass: HomeAssistant,
    playing,
    fake_ma: FakeMusicAssistant,
    hass_ws_client,
    hass_admin_user,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    admin = await hass_ws_client(hass)
    other = await hass_ws_client(hass, hass_read_only_access_token)

    # The first admin takes the main profile; the other person gets one of their own
    assert (await send(hass, admin, "rate", player_id=PLAYER, rating=100))["result"]["favorite"] is True
    assert fake_ma.tracks["1"]["favorite"] is True
    response = await send(hass, other, "rate", player_id=PLAYER, rating=40)
    assert response["result"] == {"song_id": 1, "rating": 40, "favorite": False}
    assert fake_ma.tracks["1"]["favorite"] is True  # only the main profile reaches Music Assistant
    main = playing.main_profile
    own = playing.cached_profile_for_user(hass_read_only_user.id)
    assert own is not None and own != main
    assert playing.cached_profile_for_user(hass_admin_user.id) == main

    # Each sees their own rating, in lists and in the player
    looked = await send(hass, other, "lookup", uris=["library://track/1", "library://track/2"])
    assert looked["result"]["library://track/1"]["rating"] == 40
    assert looked["result"]["library://track/2"]["in_library"] is False
    viewer = await hass_ws_client(hass, hass_read_only_access_token)
    await viewer.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await viewer.receive_json())["success"]
    event = (await viewer.receive_json())["event"]
    assert event["profile"]["id"] == own and event["profile"]["main"] is False
    assert event["players"][0]["song"]["rating"] == 40
    assert event["players"][0]["profile"]["id"] == main
    assert [preset["name"] for preset in event["presets"]] == ["Whole library", "New & good", "Top 6 months"]

    # The player plays for the main profile: the sensor shows its rating
    assert hass.states.get(SENSOR).state == "5.0"
    assert hass.states.get(SENSOR).attributes["profile"] == playing.profile_name(main)

    # Someone else's profile only for admins
    response = await send(hass, other, "rate", player_id=PLAYER, rating=20, profile=main)
    assert response["success"] is False and response["error"]["code"] == "unauthorized"
    response = await send(hass, admin, "rate", player_id=PLAYER, rating=20, profile=own)
    assert response["success"] and playing.song_view("kitchen", own)["rating"] == 20
    assert playing.song_view("kitchen", main)["rating"] == 100

    # Who sees which profiles, and what was changed
    assert [entry["id"] for entry in (await send(hass, other, "profiles"))["result"]] == [own]
    assert len((await send(hass, admin, "profiles"))["result"]) == 2
    changes = (await send(hass, other, "changes"))["result"]
    assert [(change["kind"], change["new"]["rating"]) for change in changes if change["kind"] == "rating"] == [
        ("rating", 20),
        ("rating", 40),
    ]
    assert changes[0]["user_id"] == hass_admin_user.id
    assert (await send(hass, other, "changes", all=True))["success"] is False
    assert len((await send(hass, admin, "changes", all=True))["result"]) > len(changes)


async def test_starting_music_makes_the_player_play_for_you(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    admin = await hass_ws_client(hass)
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await send(hass, admin, "rate", player_id=PLAYER, rating=100)
    await send(hass, other, "rate", player_id=PLAYER, rating=40)
    own = next(entry["id"] for entry in playing.profiles if not entry["main"])

    # Her library is empty: Rotation has nothing to draw, and the player stays as it is
    response = await send(hass, other, "rotation/start", player_id=PLAYER, preset="Whole library")
    assert response["error"]["code"] == "rotation_failed"
    assert playing.player_profile("kitchen") == playing.main_profile
    for uri in ("library://track/1", "apple_music://track/a1"):
        assert (await send(hass, other, "library/add", uri=uri))["success"]
    assert fake_ma.tracks["1"]["favorite"] is True  # nothing reached Music Assistant's library either

    response = await send(hass, other, "rotation/start", player_id=PLAYER, preset="Whole library")
    assert response["success"], response
    assert response["result"]["profile"]["id"] == own
    assert response["result"]["rotation"]["profile_id"] == own
    assert playing.player_profile("kitchen") == own
    assert hass.states.get(SENSOR).state == "2.0"  # now the sensor shows the listener's rating
    assert playing.engine.session("kitchen").profile_id == own

    # The admin plays something: the player is the admin's again
    await send(hass, admin, "queue/add", player_id=PLAYER, uris=["library://track/2"], mode="play")
    assert playing.player_profile("kitchen") == playing.main_profile
    assert hass.states.get(SENSOR).attributes["profile"] == playing.profile_name(playing.main_profile)


async def test_actions_and_automations_name_a_profile(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await send(hass, other, "rate", player_id=PLAYER, rating=40)
    own = next(entry["id"] for entry in playing.profiles if not entry["main"])
    await hass.async_add_executor_job(playing.library.name_profile, own, "Lena")
    await playing._async_refresh_settings()

    # An automation names the profile; without one it rates for whom the player plays
    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 5, "profile": "lena"}, blocking=True)
    await settle(hass)
    assert playing.song_view("kitchen", own)["rating"] == 100
    assert playing.song_view("kitchen", playing.main_profile)["rating"] is None
    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 3}, blocking=True)
    await settle(hass)
    assert playing.song_view("kitchen", playing.main_profile)["rating"] == 60
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "rate", {"entity_id": PLAYER, "stars": 3, "profile": "Nobody"}, blocking=True
        )

    # A player can play for someone by default
    admin = await hass_ws_client(hass)
    await send(hass, admin, "profiles/player_default", player_id=PLAYER, target=own)
    assert playing.player_profile("kitchen") == own
    assert hass.states.get(SENSOR).state == "5.0"
    response = await send(hass, other, "profiles/player_default", player_id=PLAYER, target=None)
    assert response["success"] is False


async def test_a_shared_screen_acts_as_its_owner(
    hass: HomeAssistant,
    playing,
    hass_ws_client,
    hass_admin_user,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    admin = await hass_ws_client(hass)
    await send(hass, admin, "rate", player_id=PLAYER, rating=100)
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await other.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await other.receive_json())["success"]
    assert (await other.receive_json())["event"]["players"][0]["song"]["rating"] is None

    response = await send(hass, admin, "profiles/assign", user_id=hass_read_only_user.id, target=playing.main_profile)
    assert response["success"], response
    main = next(entry for entry in response["result"] if entry["main"])
    assert hass_read_only_user.id in [user["user_id"] for user in main["users"]]
    latest = None
    while True:
        try:
            message = await asyncio.wait_for(other.receive_json(), 0.2)
        except TimeoutError:
            break
        latest = message["event"]
    assert latest is not None and latest["profile"]["id"] == playing.main_profile
    assert latest["players"][0]["song"]["rating"] == 100


async def test_a_whole_album_into_an_own_library(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    await send(hass, await hass_ws_client(hass), "lookup", uris=[])  # the admin takes the main profile
    other = await hass_ws_client(hass, hass_read_only_access_token)
    catalog = ma_track("c3", "Starman", ["David Bowie"], album="Ziggy Stardust", isrc="GBX3")
    catalog.update(provider="apple_music--abc", uri="apple_music--abc://track/c3")
    fake_ma.answers["music/albums/album_tracks"] = [fake_ma.tracks["1"], fake_ma.tracks["2"], catalog]
    fake_ma.answers["music/item_by_uri"] = lambda args: catalog if args["uri"].endswith("/c3") else None

    response = await send(hass, other, "library/add", uri="apple_music--abc://album/z1")
    assert response["success"], response
    own = next(entry["id"] for entry in playing.profiles if not entry["main"])
    candidates = await hass.async_add_executor_job(playing.library.candidates, own)
    assert len(candidates) == 3
    (change,) = [c for c in (await send(hass, other, "changes"))["result"] if c["kind"] == "library"]
    assert change["parts"] == 3 and change["label"] == "David Bowie – Ziggy Stardust"

    assert (await send(hass, other, "library/remove", uri="library://album/9"))["success"]
    assert await hass.async_add_executor_job(playing.library.candidates, own) == []
    # Music Assistant's library and the main profile are untouched
    assert {"1", "2"} <= set(fake_ma.tracks)
    main = await hass.async_add_executor_job(playing.library.candidates, playing.main_profile)
    assert len(main) == 2
