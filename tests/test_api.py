"""Rating through actions and the websocket API."""

from __future__ import annotations

import asyncio
import json
from pathlib import Path
import time
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_send
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.manager import stars_to_rating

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


async def ws(hass, hass_ws_client, command: str, **data):
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    response = await client.receive_json()
    await settle(hass)
    return response


def test_stars_to_rating() -> None:
    assert [stars_to_rating(stars) for stars in (0, 0.2, 0.5, 1, 2.5, 4.4, 5, 9)] == [
        None,
        None,
        10,
        20,
        50,
        90,
        100,
        100,
    ]


async def test_player_sensor_shows_the_current_song(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant) -> None:
    state = hass.states.get(SENSOR)
    assert state.state == "unknown"
    assert state.attributes["title"] == "Heroes"
    assert state.attributes["favorite"] is False
    assert state.attributes["media_player"] == PLAYER
    assert state.attributes["rotation"] is False

    # Rated while Heroes plays: the next song comes with its rating and its place in the library
    low = playing.library.song_for_uri("library://track/2")
    await hass.services.async_call(DOMAIN, "rate", {"song_id": low, "stars": 5}, blocking=True)
    await settle(hass)

    fake_ma.advance("kitchen")
    await settle(hass)
    state = hass.states.get(SENSOR)
    assert state.attributes["title"] == "Low"
    assert state.attributes["favorite"] is True
    assert state.attributes["in_library"] is True
    assert state.attributes["rating"] == 100


async def test_rate_and_favorite_actions(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant) -> None:
    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 4.5}, blocking=True)
    await settle(hass)
    state = hass.states.get(SENSOR)
    assert state.state == "4.5"
    assert state.attributes["rating"] == 90

    await hass.services.async_call(DOMAIN, "set_favorite", {"entity_id": PLAYER, "favorite": True}, blocking=True)
    await settle(hass)
    assert fake_ma.tracks["1"]["favorite"] is True
    assert hass.states.get(SENSOR).attributes["favorite"] is True

    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "clear": True}, blocking=True)
    await settle(hass)
    assert hass.states.get(SENSOR).state == "unknown"

    song_id = hass.states.get(SENSOR).attributes["song_id"]
    await hass.services.async_call(DOMAIN, "rate", {"song_id": song_id, "stars": 2}, blocking=True)
    await settle(hass)
    assert hass.states.get(SENSOR).state == "2.0"

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "rate", {"stars": 3}, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "rate", {"song_id": 9999, "stars": 3}, blocking=True)


async def test_song_outside_the_library_can_be_rated(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant) -> None:
    radio_track = ma_track("xyz", "Starman", ["David Bowie"], isrc="GBX")
    radio_track.update(provider="apple_music--abc", uri="apple_music--abc://track/xyz")
    fake_ma.play_media("kitchen", [radio_track], "replace")
    await settle(hass)
    assert hass.states.get(SENSOR).attributes["song_id"] is None

    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 5}, blocking=True)
    await settle(hass)
    state = hass.states.get(SENSOR)
    assert state.state == "5.0"
    assert state.attributes["in_library"] is False
    assert playing.stats.unlinked == 1

    # Added to the library later: the rating is there
    fake_ma.add(ma_track(50, "Starman", ["David Bowie"], isrc="GBX", provider_id="xyz"))
    fake_ma.emit("media_item_added", "library://track/50", fake_ma.tracks["50"])
    await settle(hass)
    assert (await playing.async_lookup(["library://track/50"]))["library://track/50"]["rating"] == 100
    assert playing.stats.unlinked == 0


async def test_stars_mode_through_the_websocket(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    # Heart and stars agree in the heart mode too: four stars make a favorite at once
    response = await ws(hass, hass_ws_client, "rate", player_id=PLAYER, rating=80)
    assert response["result"]["rating"] == 80 and response["result"]["favorite"] is True
    await settle(hass)
    assert fake_ma.tracks["1"]["favorite"] is True

    # Nothing to bring into line, so the switch changes no rating
    response = await ws(hass, hass_ws_client, "settings/preview", rating_mode="stars", favorite_threshold=80)
    assert response["result"] == {"changes": 0}
    response = await ws(
        hass, hass_ws_client, "settings/set", rating_mode="stars", favorite_threshold=80, half_stars=True
    )
    assert response["result"] == {
        "rating_mode": "stars",
        "favorite_threshold": 80,
        "half_stars": True,
        "grouping": "all",
        "library_mode": "ma",
        "card": None,
    }
    # The favorite Low from Music Assistant got four stars when it came in
    assert fake_ma.tracks["1"]["favorite"] is True
    lookup = (await ws(hass, hass_ws_client, "lookup", uris=["library://track/1", "library://track/2", "x://track/1"]))[
        "result"
    ]
    assert lookup["library://track/1"]["favorite"] is True
    assert lookup["library://track/2"]["rating"] == 80
    assert "x://track/1" not in lookup

    response = await ws(hass, hass_ws_client, "rate", uri="library://track/2", rating=40)
    assert response["result"]["favorite"] is False
    assert fake_ma.tracks["2"]["favorite"] is False
    response = await ws(hass, hass_ws_client, "favorite", song_id=response["result"]["song_id"], favorite=True)
    assert response["result"]["rating"] == 80

    response = await ws(hass, hass_ws_client, "rate", uri="nothing://track/1", rating=40)
    assert response["success"] is False and response["error"]["code"] == "unknown_song"
    response = await ws(hass, hass_ws_client, "rate", player_id="media_player.nope", rating=40)
    assert response["error"]["code"] == "unknown_player"


async def test_subscription_sends_state_and_changes(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await client.receive_json())["success"]
    snapshot = (await client.receive_json())["event"]
    assert snapshot["connected"] is True
    assert snapshot["settings"]["rating_mode"] == "heart"
    assert [preset["name"] for preset in snapshot["presets"]] == ["Whole library", "New & good", "Top 6 months"]
    (player,) = snapshot["players"]
    assert player["player_id"] == "kitchen" and player["entity_id"] == PLAYER
    assert player["song"]["title"] == "Heroes" and player["rotation"] is None

    await playing.async_start_rotation("kitchen", "New & good")
    seen = []
    for _ in range(30):
        event = (await client.receive_json())["event"]
        seen.append(event["players"][0]["rotation"])
        if seen[-1] is not None:
            break
    assert seen[-1]["preset"] == "New & good"
    assert seen[-1]["settings"]["steepness"] == 2


async def test_presets_preview_and_lists(hass: HomeAssistant, playing, hass_ws_client) -> None:
    response = await ws(hass, hass_ws_client, "presets/save", name="Evening", settings={"steepness": -1, "bogus": 1})
    preset_id = response["result"]["preset_id"]
    assert playing.presets_of(playing.main_profile)[-1] == {
        "id": preset_id,
        "name": "Evening",
        "settings": playing.presets_of(playing.main_profile)[-1]["settings"],
    }
    assert (
        playing.presets_of(playing.main_profile)[-1]["settings"]["steepness"] == -1
        and "bogus" not in playing.presets_of(playing.main_profile)[-1]["settings"]
    )
    await ws(hass, hass_ws_client, "presets/save", name="Night", settings={}, preset_id=preset_id)
    assert [preset["name"] for preset in playing.presets_of(playing.main_profile)][-1] == "Night" and len(
        playing.presets_of(playing.main_profile)
    ) == 4
    await ws(hass, hass_ws_client, "presets/delete", preset_id=preset_id)
    assert len(playing.presets_of(playing.main_profile)) == 3

    response = await ws(hass, hass_ws_client, "rotation/preview", settings={"steepness": 1})
    assert response["result"]["songs"] == 2
    assert response["result"]["plays_per_day"] == 30
    assert (await ws(hass, hass_ws_client, "genres"))["result"] == ["Pop"]
    assert (await ws(hass, hass_ws_client, "unlinked"))["result"] == []

    response = await ws(hass, hass_ws_client, "rotation/start", player_id="kitchen", preset="Whole library")
    assert response["result"]["rotation"]["preset"] == "Whole library"
    response = await ws(hass, hass_ws_client, "rotation/stop", player_id=PLAYER)
    assert response["result"]["rotation"] is None


async def test_rating_settings_belong_to_a_profile(
    hass: HomeAssistant, playing, hass_ws_client, hass_admin_user
) -> None:
    # Everybody chooses how they rate, in their own profile
    await ws(hass, hass_ws_client, "settings/set", rating_mode="stars", favorite_threshold=100)
    own = playing.main_profile
    assert playing.settings_of(own)["rating_mode"] == "stars"
    other = await hass.async_add_executor_job(playing.library.create_profile, "Lena")
    await hass.async_add_executor_job(playing._seed_presets, other)
    await playing._async_refresh_settings()
    assert playing.settings_of(other)["rating_mode"] == "heart"

    # An admin may act in another profile, somebody else may not
    response = await ws(hass, hass_ws_client, "settings/set", rating_mode="stars", favorite_threshold=80, profile=other)
    assert response["success"] and playing.settings_of(other)["favorite_threshold"] == 80
    assert playing.settings_of(own)["favorite_threshold"] == 100
    hass_admin_user.groups = []
    response = await ws(hass, hass_ws_client, "settings/set", rating_mode="heart", favorite_threshold=80, profile=other)
    assert response["success"] is False and response["error"]["code"] == "unauthorized"
    response = await ws(hass, hass_ws_client, "settings/set", rating_mode="heart", favorite_threshold=80)
    assert response["success"] and playing.settings_of(own)["rating_mode"] == "heart"
    # A heart from three stars on; two stars are too few
    response = await ws(hass, hass_ws_client, "settings/set", rating_mode="stars", favorite_threshold=60)
    assert response["success"] and playing.settings_of(own)["favorite_threshold"] == 60
    response = await ws(hass, hass_ws_client, "settings/preview", rating_mode="stars", favorite_threshold=40)
    assert response["success"] is False


async def test_news_go_where_the_profile_wants(hass: HomeAssistant, playing, hass_ws_client) -> None:
    calls = async_mock_service(hass, "notify", "mobile_app_pixel_10_pro")
    MockConfigEntry(domain="mobile_app", data={"device_name": "Pixel 10 Pro"}).add_to_hass(hass)
    response = await ws(hass, hass_ws_client, "settings/notify")
    assert response["result"] == {
        "releases": True,
        "changes": True,
        "target": "ha",
        "targets": [{"service": "mobile_app_pixel_10_pro", "name": "Pixel 10 Pro"}],
    }
    assert (await ws(hass, hass_ws_client, "settings/notify", target="mobile_app_gone"))["success"] is False
    response = await ws(hass, hass_ws_client, "settings/notify", target="mobile_app_pixel_10_pro", changes=False)
    assert (response["result"]["target"], response["result"]["changes"]) == ("mobile_app_pixel_10_pro", False)

    own = playing.main_profile
    await playing._async_tell(own, "releases", "New", "Kraftklub", "cloudless_mixtape_releases_1")
    assert len(calls) == 1
    assert calls[0].data == {"title": "New", "message": "Kraftklub", "data": {"tag": "cloudless_mixtape_releases_1"}}
    await playing._async_tell(own, "changes", "Changed", "Two changes", "cloudless_mixtape_someone_1")
    assert len(calls) == 1  # turned off

    # A phone that went away: Home Assistant shows it instead
    hass.services.async_remove("notify", "mobile_app_pixel_10_pro")
    with patch("custom_components.cloudless_mixtape.manager.persistent_notification.async_create") as shown:
        await playing._async_tell(own, "releases", "New", "Kraftklub", "cloudless_mixtape_releases_1")
    shown.assert_called_once()
    # Nothing at all once releases are off too
    await ws(hass, hass_ws_client, "settings/notify", releases=False, target="ha")
    with patch("custom_components.cloudless_mixtape.manager.persistent_notification.async_create") as shown:
        await playing._async_tell(own, "releases", "New", "Kraftklub", "cloudless_mixtape_releases_1")
    shown.assert_not_called()


async def test_card_preferences_belong_to_a_profile(hass: HomeAssistant, playing, hass_ws_client) -> None:
    own = playing.main_profile
    # Nothing stored yet: the card brings what it kept in the browser
    assert playing.settings_of(own)["card"] is None
    response = await ws(hass, hass_ws_client, "settings/card", confirm_library_remove=False, library_swipe_right="next")
    assert response["result"] == {"confirm_library_remove": False, "library_swipe_right": "next"}
    # Only what is given changes; the snapshot carries it at once
    response = await ws(hass, hass_ws_client, "settings/card", room_headings=True, radio_source="library")
    assert response["result"] == {
        "confirm_library_remove": False,
        "library_swipe_right": "next",
        "room_headings": True,
        "radio_source": "library",
    }
    assert playing.settings_of(own)["card"] == response["result"]
    assert (await ws(hass, hass_ws_client, "settings/card", library_swipe_right="left"))["success"] is False
    # What a tap in the library does, asking before music is replaced, and the tab the player opens with
    response = await ws(
        hass, hass_ws_client, "settings/card", library_tap="next", confirm_replace=False, start_tab="mix"
    )
    assert {key: response["result"][key] for key in ("library_tap", "confirm_replace", "start_tab")} == {
        "library_tap": "next",
        "confirm_replace": False,
        "start_tab": "mix",
    }
    assert (await ws(hass, hass_ws_client, "settings/card", start_tab="devices"))["success"] is False
    assert (await ws(hass, hass_ws_client, "settings/card", library_tap="twice"))["success"] is False
    # Another profile keeps its own
    other = await hass.async_add_executor_job(playing.library.create_profile, "Lena")
    await playing._async_refresh_settings()
    assert playing.settings_of(other)["card"] is None
    assert playing.settings_of(own)["card"]["room_headings"] is True


async def test_queue_lists_what_comes_next(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.add(ma_track(3, "Ashes to Ashes", ["David Bowie"], album="Scary Monsters", duration=263))
    fake_ma.play_media("kitchen", ["library://track/3"], "add")
    await settle(hass)

    response = await ws(hass, hass_ws_client, "queue", player_id=PLAYER)
    assert response["success"]
    result = response["result"]
    assert result["total"] == 2
    assert [item["title"] for item in result["items"]] == ["Low", "Ashes to Ashes"]
    low, ashes = result["items"]
    assert low["favorite"] is True
    assert low["in_library"] is True
    assert low["auto"] is False
    assert ashes["album"] == "Scary Monsters"
    assert ashes["duration"] == 263
    assert ashes["artists"] == ["David Bowie"]


async def test_queue_items_can_be_moved_played_and_removed(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.add(ma_track(3, "Ashes to Ashes", ["David Bowie"]))
    fake_ma.play_media("kitchen", ["library://track/3"], "add")
    await settle(hass)
    low, ashes = fake_ma.upcoming("kitchen")
    before = playing.player_state("kitchen")["queue_revision"]

    assert (await ws(hass, hass_ws_client, "queue/next", player_id=PLAYER, item_id=ashes))["success"]
    assert fake_ma.upcoming("kitchen") == [ashes, low]
    assert playing.player_state("kitchen")["queue_revision"] > before

    assert (await ws(hass, hass_ws_client, "queue/remove", player_id=PLAYER, item_id=ashes))["success"]
    assert fake_ma.upcoming("kitchen") == [low]

    assert (await ws(hass, hass_ws_client, "queue/play", player_id=PLAYER, item_id=low))["success"]
    assert playing.player_state("kitchen")["current_item_id"] == low

    response = await ws(hass, hass_ws_client, "queue/next", player_id=PLAYER, item_id="nope")
    assert response["error"]["code"] == "unknown_item"


async def test_queue_marks_what_rotation_put_in(hass: HomeAssistant, playing, hass_ws_client) -> None:
    assert (await ws(hass, hass_ws_client, "rotation/start", player_id=PLAYER))["success"]
    result = (await ws(hass, hass_ws_client, "queue", player_id=PLAYER))["result"]
    assert result["items"]
    assert any(item["auto"] for item in result["items"])
    assert [item["auto"] for item in result["items"]] == sorted(item["auto"] for item in result["items"])


async def test_removed_title_can_be_put_back(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    for number, name in ((3, "Ashes to Ashes"), (4, "Fame")):
        fake_ma.add(ma_track(number, name, ["David Bowie"]))
    fake_ma.play_media("kitchen", ["library://track/3", "library://track/4"], "add")
    await settle(hass)
    titles = lambda: [item["name"] for item in fake_ma.queue_items["kitchen"][1:]]  # noqa: E731
    assert titles() == ["Low", "Ashes to Ashes", "Fame"]

    ashes = fake_ma.upcoming("kitchen")[1]
    assert (await ws(hass, hass_ws_client, "queue/remove", player_id=PLAYER, item_id=ashes))["success"]
    assert titles() == ["Low", "Fame"]
    response = await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/3"], position=1)
    assert response["success"]
    assert titles() == ["Low", "Ashes to Ashes", "Fame"]

    assert (await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/1"], position=9))[
        "success"
    ]
    assert titles() == ["Low", "Ashes to Ashes", "Fame", "Heroes"]
    assert (await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/4"], mode="next"))[
        "success"
    ]
    assert titles()[0] == "Fame"


async def test_transfer_takes_rotation_along(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.add_queue("bath", "Bath")
    er.async_get(hass).async_get_or_create("media_player", "music_assistant", "bath", suggested_object_id="bath")
    fake_ma.emit("queue_added", "bath", dict(fake_ma.queues["bath"]))
    await settle(hass)
    assert (await ws(hass, hass_ws_client, "rotation/start", player_id=PLAYER, preset=2))["success"]
    await settle(hass)

    def waiting(queue: str) -> list[tuple[str, bool]]:
        ours = set(playing.engine.session(queue).auto_items)
        return [(item["media_item"]["uri"], item["queue_item_id"] in ours) for item in fake_ma.queue_items[queue][1:]]

    before = waiting("kitchen")
    assert any(auto for _, auto in before) and not all(auto for _, auto in before)

    response = await ws(hass, hass_ws_client, "transfer", source_player_id=PLAYER, player_id="media_player.bath")
    assert response["success"], response
    await settle(hass)
    assert fake_ma.queue_items["kitchen"] == []
    assert fake_ma.queue_items["bath"][0]["name"] == "Heroes"
    assert playing.player_state("kitchen")["rotation"] is None
    assert playing.player_state("bath")["rotation"]["preset_id"] == 2
    # What Rotation brought along stays Rotation's on the new player, in front of anything it adds
    after = waiting("bath")
    assert after[: len(before)] == before and all(auto for _, auto in after[len(before) :])

    response = await ws(hass, hass_ws_client, "transfer", source_player_id="media_player.bath", player_id=PLAYER)
    assert response["success"], response
    await settle(hass)
    back = waiting("kitchen")
    assert back[: len(after)] == after


async def test_export_writes_oml_csv_and_playlists(
    hass: HomeAssistant, playing, db_path, hass_client, hass_ws_client
) -> None:
    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 4}, blocking=True)
    result = await hass.services.async_call(DOMAIN, "export", {}, blocking=True, return_response=True)
    assert result["songs"] == 2
    assert result["name"].endswith(".oml.json")
    document = json.loads(await hass.async_add_executor_job(Path(result["path"]).read_text, "utf-8"))
    assert document["format"] == "oml/1.0"
    assert document["contents"]["plays"] == "sum"
    heroes = next(item for item in document["items"] if item["title"] == "Heroes")
    assert heroes["artist_names"] == ["David Bowie"]
    (profile,) = document["profiles"]
    entry = next(entry for entry in document["library"][profile["id"]] if entry["item"] == heroes["id"])
    assert (entry["rating"], entry["loved"], entry["in_library"]) == (80, True, True)
    assert Path(result["path"]).parent == db_path.parent / "export"

    # It can be downloaded by a signed-in person
    from custom_components.cloudless_mixtape.files import ExportView

    hass.http.register_view(ExportView(hass))
    client = await hass_client()
    response = await client.get(result["url"])
    assert response.status == 200
    assert (await response.json())["format"] == "oml/1.0"
    assert (await client.get("/api/cloudless_mixtape/export/../../secrets.yaml")).status == 404

    result = await hass.services.async_call(DOMAIN, "export", {"format": "csv"}, blocking=True, return_response=True)
    lines = (await hass.async_add_executor_job(Path(result["path"]).read_text, "utf-8-sig")).splitlines()
    assert lines[0].startswith("title,artist,album,isrc,platform,trackId,duration,addedDate,addedBy,url,version,rating")
    assert any(line.startswith("Heroes,David Bowie") for line in lines[1:])

    ws = await hass_ws_client(hass)
    await ws.send_json_auto_id({"type": f"{DOMAIN}/export", "format": "csv_plays"})
    response = await ws.receive_json()
    assert response["success"], response
    await ws.send_json_auto_id({"type": f"{DOMAIN}/export", "format": "jspf"})
    response = await ws.receive_json()
    assert response["result"]["name"].endswith(".zip")
    await ws.send_json_auto_id({"type": f"{DOMAIN}/export", "format": "oml", "packed": True, "everyone": True})
    response = await ws.receive_json()
    assert response["result"]["name"].endswith("_all.oml.json.gz")


async def test_subscription_sends_only_what_changed(hass: HomeAssistant, playing, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await client.receive_json())["success"]
    assert (await client.receive_json())["event"]["connected"] is True
    await settle(hass)
    while True:  # whatever the setup still had to say
        try:
            await asyncio.wait_for(client.receive_json(), 0.1)
        except TimeoutError:
            break

    # Signals without a change send nothing
    for _ in range(3):
        async_dispatcher_send(hass, playing.signal)
    await settle(hass)
    with pytest.raises(TimeoutError):
        await asyncio.wait_for(client.receive_json(), 0.2)

    # A change sends one message, however many signals came in the same turn
    playing.sleep_until["kitchen"] = time.time() + 600
    for _ in range(3):
        async_dispatcher_send(hass, playing.signal)
    await settle(hass)
    event = (await client.receive_json())["event"]
    assert event["players"][0]["sleep_until"] is not None
    with pytest.raises(TimeoutError):
        await asyncio.wait_for(client.receive_json(), 0.2)


async def test_subscription_survives_a_reload(hass: HomeAssistant, playing, entry, hass_ws_client) -> None:
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await client.receive_json())["success"]
    assert (await client.receive_json())["event"]["connected"] is True

    assert await hass.config_entries.async_reload(entry.entry_id)
    await settle(hass)
    await hass.services.async_call(DOMAIN, "rate", {"entity_id": PLAYER, "stars": 5}, blocking=True)
    await settle(hass)

    # Events keep coming, and the latest one is from the new manager with the new rating
    latest = None
    while True:
        try:
            message = await asyncio.wait_for(client.receive_json(), 0.2)
        except TimeoutError:
            break
        latest = message["event"]
    assert latest is not None
    kitchen = next(player for player in latest["players"] if player["player_id"] == "kitchen")
    assert kitchen["song"]["rating"] == 100


async def test_a_player_coming_back_is_noticed_without_its_queue(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant
) -> None:
    # A player in a group plays from its leader's queue; only the player event tells it is back
    fake_ma.emit("player_updated", "kitchen", {"player_id": "kitchen", "available": False})
    await settle(hass)
    assert playing.player_state("kitchen")["available"] is False
    fake_ma.emit("player_updated", "kitchen", {"player_id": "kitchen", "available": True})
    await settle(hass)
    assert playing.player_state("kitchen")["available"] is True


async def test_the_snapshot_tells_what_the_server_can_do(
    hass: HomeAssistant, entry, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    # A server with Mixtape's additions
    fake_ma.capabilities = {  # type: ignore[attr-defined]
        "version": 2,
        "queue_files": {"path": "/mixtape/queue_item"},
        "own_tracks": {"path": "/mixtape/own_track"},
        "local_playback": {"path": "/mixtape/control", "protocol": 1},
        "offline_plays": True,
        "play_item": True,
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/subscribe"})
    assert (await client.receive_json())["success"]
    snapshot = (await client.receive_json())["event"]
    assert snapshot["api_version"] == 1
    backend = snapshot["backend"]
    assert backend["mixtape"] is True and backend["player_integration"] == "music_assistant"
    assert backend["capabilities"] == ["song_files", "own_files", "local_playback", "offline_plays", "play_item"]

    # The interface describes itself
    await client.send_json_auto_id({"type": f"{DOMAIN}/info"})
    info = (await client.receive_json())["result"]
    assert info["api_version"] == 1 and f"{DOMAIN}/subscribe" in info["commands"]
    assert f"{DOMAIN}/library/list" in info["commands"]


async def test_the_official_server_adds_nothing(hass: HomeAssistant, playing) -> None:
    assert playing.backend_view()["mixtape"] is False and playing.backend_view()["capabilities"] == []
