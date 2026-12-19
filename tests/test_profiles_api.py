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
    seen = (await send(hass, other, "profiles"))["result"]
    assert sorted(entry["id"] for entry in seen) == sorted([own, main]) and "users" not in seen[0]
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


async def test_a_library_of_its_own_in_the_card(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    fake_ma: FakeMusicAssistant,
    hass_ws_client,
    hass_read_only_access_token,
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], album="Heroes", provider_id="a1", year=1977))
    fake_ma.add(ma_track(2, "Beauty and the Beast", ["David Bowie"], album="Heroes", provider_id="a2", year=1977))
    fake_ma.add(ma_track(3, "Halo", ["Beyoncé"], album="I Am... Sasha Fierce", provider_id="a3", favorite=True))
    fake_ma.tracks["1"]["album"]["image"] = {"type": "thumb", "path": "https://img.example/heroes.jpg"}
    fake_ma.add_queue("kitchen", "Kitchen")
    er.async_get(hass).async_get_or_create("media_player", "music_assistant", "kitchen", suggested_object_id="kitchen")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    playing = entry.runtime_data
    admin = await hass_ws_client(hass)
    await send(hass, admin, "lookup", uris=[])
    other = await hass_ws_client(hass, hass_read_only_access_token)

    # Empty at first; then Lena takes over the main profile's favorites and adds an album
    assert (await send(hass, other, "library/list", media_type="track"))["result"]["items"] == []
    copied = await send(hass, other, "profiles/copy_library", source=playing.main_profile, favorites_only=True)
    assert copied["result"] == {"songs": 1}
    fake_ma.answers["music/albums/album_tracks"] = [fake_ma.tracks["1"], fake_ma.tracks["2"]]
    assert (await send(hass, other, "library/add", uri="library://album/1"))["success"]

    tracks = (await send(hass, other, "library/list", media_type="track"))["result"]["items"]
    assert [item["title"] for item in tracks] == ["Beauty and the Beast", "Halo", "Heroes"]
    assert tracks[2]["image"] == "https://img.example/heroes.jpg" and tracks[2]["uri"] == "library://track/1"
    assert all(item["in_library"] for item in tracks)
    albums = (await send(hass, other, "library/list", media_type="album"))["result"]["items"]
    assert [(item["title"], item["artists"], item["year"]) for item in albums] == [
        ("Heroes", ["David Bowie"], 1977),
        ("I Am... Sasha Fierce", ["Beyoncé"], None),
    ]
    artists = (await send(hass, other, "library/list", media_type="artist"))["result"]["items"]
    assert [item["title"] for item in artists] == ["Beyoncé", "David Bowie"]
    favorites = (await send(hass, other, "library/list", media_type="track", favorite=True))["result"]["items"]
    assert favorites == []  # hearts were not copied
    assert [
        i["title"]
        for i in (await send(hass, other, "library/list", media_type="track", search="beyonce"))["result"]["items"]
    ] == ["Halo"]

    # Opening and playing an album of her own
    heroes = albums[0]
    opened = await send(hass, other, "library/open", media_type="album", item_id=heroes["item_id"], provider="mixtape")
    assert [item["title"] for item in opened["result"]["tracks"]] == ["Heroes", "Beauty and the Beast"]
    bowie = await send(
        hass, other, "library/open", media_type="artist", item_id=artists[1]["item_id"], provider="mixtape"
    )
    assert [item["title"] for item in bowie["result"]["albums"]] == ["Heroes"]
    # From a song of hers to its album and artist, as her own library has them
    related = (await send(hass, other, "library/related", uri="library://track/1"))["result"]
    assert related["album"]["item_id"] == heroes["item_id"] and related["album"]["provider"] == "mixtape"
    assert [artist["item_id"] for artist in related["artists"]] == [artists[1]["item_id"]]
    assert (await send(hass, other, "library/related", uri="library://track/99"))["result"] == {
        "album": None,
        "artists": [],
    }
    response = await send(hass, other, "queue/add", player_id=PLAYER, uris=[heroes["uri"]], mode="play")
    assert response["success"], response
    played = [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]]
    assert played == ["library://track/1", "library://track/2"]

    # Search: what she has comes first, the rest of the house counts as catalog
    library_album = {
        "item_id": "1",
        "provider": "library",
        "name": "Heroes",
        "uri": "library://album/1",
        "media_type": "album",
    }
    fake_ma.answers["music/search"] = {"tracks": [fake_ma.tracks["1"]], "albums": [library_album]}
    found = await send(hass, other, "library/search", query="heroes")
    assert found["success"], found
    found = found["result"]
    assert found["album"][0]["provider"] == "mixtape" and found["album"][0]["in_library"] is True
    assert found["album"][1]["uri"] == "library://album/1" and found["album"][1]["in_library"] is False
    assert [item["song_id"] for item in found["track"]] == [2, 1]  # by album name too, and each song once

    # Taking the album out can be undone exactly
    removed = await send(hass, other, "library/remove", uri=heroes["uri"])
    restore = removed["result"]["restore_uri"]
    assert restore.startswith("mixtape://songs/")
    assert [
        item["title"] for item in (await send(hass, other, "library/list", media_type="track"))["result"]["items"]
    ] == ["Halo"]
    response = await send(hass, other, "library/add", uri=restore)
    assert response["success"], response
    assert len((await send(hass, other, "library/list", media_type="track"))["result"]["items"]) == 3
    # The main profile still sees Music Assistant's library
    assert len((await send(hass, admin, "library/list", media_type="track"))["result"]["items"]) == 3
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_managing_profiles(
    hass: HomeAssistant, playing, hass_ws_client, hass_admin_user, hass_read_only_user, hass_read_only_access_token
) -> None:
    admin = await hass_ws_client(hass)
    await send(hass, admin, "lookup", uris=[])
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await send(hass, other, "lookup", uris=[])
    own = playing.cached_profile_for_user(hass_read_only_user.id)

    users = {user["user_id"]: user for user in (await send(hass, admin, "profiles/users"))["result"]}
    assert users[hass_read_only_user.id]["profile"] == own and users[hass_admin_user.id]["admin"] is True
    assert (await send(hass, other, "profiles/users"))["success"] is False

    assert (await send(hass, other, "profiles/rename", target=own, name="Lena"))["success"]
    assert playing.profile_name(own) == "Lena"
    assert (await send(hass, other, "profiles/rename", target=playing.main_profile, name="Nope"))["success"] is False
    assert (await send(hass, other, "profiles/copy_library", source=own))["success"]
    assert (await send(hass, admin, "profiles/copy_library", source=own))["error"]["code"] == "unsupported"

    # A new profile of their own, then the old one goes
    await send(hass, admin, "profiles/assign", user_id=hass_read_only_user.id, target=None)
    fresh = playing.cached_profile_for_user(hass_read_only_user.id)
    assert fresh not in (own, playing.main_profile)
    result = (await send(hass, admin, "profiles/delete", target=own))["result"]
    assert own not in [entry["id"] for entry in result]
    assert (await send(hass, admin, "profiles/delete", target=playing.main_profile))["error"]["code"] == "main_profile"


async def test_the_history_and_taking_back(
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
    await send(hass, admin, "rate", player_id=PLAYER, rating=100)
    assert fake_ma.tracks["1"]["favorite"] is True
    await send(hass, other, "rate", player_id=PLAYER, rating=40)
    own = playing.cached_profile_for_user(hass_read_only_user.id)

    # The history names who did what; an admin may look at everybody's
    history = (await send(hass, admin, "changes", kind="rating"))["result"]
    assert history[0]["profile_name"] == playing.profile_name(playing.main_profile)
    assert history[0]["user_name"]
    everybody = (await send(hass, admin, "changes", all=True, kind="rating"))["result"]
    assert {entry["profile_id"] for entry in everybody} == {own, playing.main_profile}

    # Preview, then taking back: the heart leaves Music Assistant again
    entry = history[0]
    preview = (await send(hass, admin, "changes/undo", ids=[entry["id"]], preview=True))["result"]
    assert preview["steps"] == 1 and preview["group"] is None
    assert fake_ma.tracks["1"]["favorite"] is True
    result = (await send(hass, admin, "changes/undo", ids=[entry["id"]]))["result"]
    assert result["steps"] == 1 and not result["failed"], (result, history[:2])
    assert fake_ma.tracks["1"]["favorite"] is False
    assert playing.song_view("kitchen", playing.main_profile)["rating"] is None

    # Somebody else's changes only for admins
    theirs = next(item for item in everybody if item["profile_id"] == playing.main_profile)
    response = await send(hass, other, "changes/undo", ids=[theirs["id"]])
    assert response["error"]["code"] == "unauthorized"
    assert (await send(hass, other, "changes/undo"))["error"]["code"] == "no_target"

    # An admin who changes Lena's profile gets a notification, kept current
    await send(hass, admin, "rate", player_id=PLAYER, rating=60, profile=own)
    await send(hass, admin, "rate", player_id=PLAYER, rating=80, profile=own)
    notifications = hass.data["persistent_notification"]
    (note,) = [item for key, item in notifications.items() if key.startswith("cloudless_mixtape_")]
    assert "2 " in note["message"]

    # How long the log keeps entries
    choices = [30, 90, 180, 365, 730, 1825]
    assert (await send(hass, other, "changes/days"))["result"] == {"days": 365, "choices": choices}
    assert (await send(hass, other, "changes/days", days=30))["success"] is False
    assert (await send(hass, admin, "changes/days", days=30))["result"] == {"days": 30, "choices": choices}


async def test_accounts_belong_to_profiles(
    hass: HomeAssistant,
    entry: MockConfigEntry,
    fake_ma: FakeMusicAssistant,
    hass_ws_client,
    hass_admin_user,
    hass_read_only_user,
    hass_read_only_access_token,
) -> None:
    def held_by(track: dict, account: str) -> dict:
        domain = account.split("--")[0]
        track["provider_mappings"] = [
            {"item_id": track["item_id"], "provider_domain": domain, "provider_instance": account, "in_library": True}
        ]
        return track

    fake_ma.add(held_by(ma_track(1, "Heroes", ["David Bowie"]), "apple_music--matt"))
    fake_ma.add(held_by(ma_track(2, "Hers", ["Someone"]), "spotify--anna"))
    fake_ma.answers["providers"] = [
        {"instance_id": "apple_music--matt", "name": "Apple Music", "type": "music"},
        {"instance_id": "spotify--anna", "name": "Spotify Anna", "type": "music"},
        {"instance_id": "lrclib", "name": "LRCLIB", "type": "metadata"},
    ]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    manager = entry.runtime_data
    admin = await hass_ws_client(hass)
    other = await hass_ws_client(hass, hass_read_only_access_token)

    accounts = (await send(hass, admin, "accounts"))["result"]
    assert [(a["id"], a["name"], a["profile_id"], a["songs"]) for a in accounts] == [
        ("apple_music--matt", "Apple Music", manager.main_profile, 1),
        ("spotify--anna", "Spotify Anna", manager.main_profile, 1),
    ]
    # The other person gets a profile on first use; only an admin hands out accounts
    await send(hass, other, "profile")
    anna = await manager.async_profile_for_user(hass_read_only_user)
    assert (await send(hass, other, "accounts/assign", account="spotify--anna", target=anna))["success"] is False
    assert (await send(hass, admin, "accounts/assign", account="spotify--anna", target=anna))["success"] is True
    assert manager.library.accounts_of(anna) == ["spotify--anna"]
    assert (await send(hass, admin, "accounts/assign", account="nope", target=None))["error"][
        "code"
    ] == "unknown_account"
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_recently_played_is_a_profiles_own(
    hass: HomeAssistant, playing, hass_ws_client, hass_read_only_user, hass_read_only_access_token
) -> None:
    other = await hass_ws_client(hass, hass_read_only_access_token)
    await send(hass, other, "lookup", uris=[])  # gets a profile of its own
    own = playing.cached_profile_for_user(hass_read_only_user.id)
    song = await hass.async_add_executor_job(playing.library.song_for_uri, "library://track/1")

    def listen() -> None:
        with playing.library.db.transaction() as conn:
            conn.execute("UPDATE songs SET album = 'Heroes', album_key = 'heroes' WHERE id = ?", (song,))
            conn.execute(
                """INSERT INTO profile_songs (profile_id, song_id, in_library) VALUES (?, ?, 1)
                   ON CONFLICT (profile_id, song_id) DO UPDATE SET in_library = 1""",
                (own, song),
            )
        playing.library.add_play(song, 1_765_000_000, "kitchen", 200, True, profile=own)

    await hass.async_add_executor_job(listen)
    recent = (await send(hass, other, "library/recent"))["result"]
    assert [item["title"] for item in recent] == ["Heroes"]
    assert recent[0]["provider"] == "mixtape" and recent[0]["media_type"] == "album"
