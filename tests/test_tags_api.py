"""Tags and former songs through the websocket API the card uses."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from .conftest import FakeMusicAssistant, ma_track, settle
from .test_profiles_api import send

PLAYER = "media_player.kitchen"


@pytest.fixture
async def playing(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """Three songs in the library, Heroes plays in the kitchen."""
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], album="Heroes", provider_id="a1"))
    fake_ma.add(ma_track(2, "Low", ["David Bowie"], album="Heroes", provider_id="a2"))
    fake_ma.add(ma_track(3, "Halo", ["Beyoncé"], provider_id="a3"))
    fake_ma.add_queue("kitchen", "Kitchen")
    fake_ma.play_media("kitchen", ["library://track/1", "library://track/2"], "replace")
    er.async_get(hass).async_get_or_create("media_player", "music_assistant", "kitchen", suggested_object_id="kitchen")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_tags_in_the_card(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client, hass_read_only_access_token
) -> None:
    admin = await hass_ws_client(hass)
    party = (await send(hass, admin, "tags/save", name="Party", color="pink"))["result"]
    assert party["name"] == "Party" and party["shared"] is False
    assert (await send(hass, admin, "tags/save", name="party"))["error"]["code"] == "tag_exists"

    # The playing song, a whole album at once
    assert (await send(hass, admin, "tags/set", uris=["library://track/1"], add=[party["id"]]))["result"] == {
        "songs": 1,
        "changed": 1,
    }
    fake_ma.answers["music/albums/album_tracks"] = [fake_ma.tracks["1"], fake_ma.tracks["2"]]
    state = await send(hass, admin, "tags/state", uris=["library://album/1"])
    assert state["result"] == {"songs": 2, "tags": {str(party["id"]): 1}}
    fake_ma.answers["music/item_by_uri"] = {
        "media_type": "album",
        "uri": "library://album/1",
        "item_id": "1",
        "provider": "library",
        "name": "Heroes",
        "artists": [{"name": "David Bowie"}],
    }
    result = await send(hass, admin, "tags/set", uris=["library://album/1"], add=[party["id"]])
    assert result["result"] == {"songs": 2, "changed": 1}
    change = next(c for c in (await send(hass, admin, "changes"))["result"] if c["kind"] == "tag")
    assert change["parts"] == 1 and change["label"] == "David Bowie – Heroes"

    # Tags show up in the snapshot, at the playing song, in the queue and in lists
    snapshot = playing.snapshot(playing.main_profile)
    assert snapshot["tags"] == [
        {"id": party["id"], "name": "Party", "color": "pink", "shared": False, "own": True, "can_edit": True}
    ]
    assert snapshot["players"][0]["song"]["tags"] == [party["id"]]
    queue = (await send(hass, admin, "queue", player_id=PLAYER))["result"]
    assert queue["items"][0]["tags"] == [party["id"]]
    tags = (await send(hass, admin, "library/list", media_type="tag"))["result"]["items"]
    assert [(item["title"], item["songs"], item["uri"]) for item in tags] == [
        ("Party", 2, f"mixtape://tag/{party['id']}")
    ]
    opened = await send(hass, admin, "library/open", media_type="tag", item_id=str(party["id"]), provider="mixtape")
    assert [item["title"] for item in opened["result"]["tracks"]] == ["Heroes", "Low"]

    # A mix by the tag
    preview = await send(hass, admin, "rotation/preview", settings={"tags": [party["id"]]})
    assert preview["result"]["songs"] == 2

    # Another person does not see it; once it is shared, she can use it and edit it
    other = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await send(hass, other, "tags"))["result"] == []
    shared = await send(hass, admin, "tags/save", tag_id=party["id"], name="Party", color="pink", shared=True)
    assert shared["result"]["shared"] is True
    seen = (await send(hass, other, "tags"))["result"]
    assert [(tag["name"], tag["own"], tag["shared"]) for tag in seen] == [("Party", False, True)]
    renamed = await send(hass, other, "tags/save", tag_id=party["id"], name="Feier", color="pink")
    assert renamed["result"]["name"] == "Feier"  # everybody edits a shared tag, unless its owner closes it
    closed = await send(hass, admin, "tags/save", tag_id=party["id"], name="Party", color="pink", editable=False)
    assert closed["result"]["editable"] is False
    denied = await send(hass, other, "tags/save", tag_id=party["id"], name="Meins")
    assert denied["error"]["code"] == "not_owner"
    assert (await send(hass, other, "tags/set", uris=["library://track/3"], add=[party["id"]]))["success"]
    # Her mix with it plays all three, though her library is empty
    preview = await send(hass, other, "rotation/preview", settings={"tags": [party["id"]]})
    assert preview["result"]["songs"] == 3
    assert (await send(hass, other, "rotation/preview", settings={}))["result"]["songs"] == 0

    deleted = await send(hass, admin, "tags/delete", tag_id=party["id"])
    assert deleted["result"] == {"songs": 3}
    assert (await send(hass, other, "tags"))["result"] == []


async def test_former_songs_in_the_card(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    admin = await hass_ws_client(hass)
    assert (await send(hass, admin, "rate", uri="library://track/3", rating=100))["success"]
    assert (await send(hass, admin, "library/remove", uri="library://track/3"))["success"]
    await settle(hass)

    page = (await send(hass, admin, "former"))["result"]
    assert page["total"] == 1
    (halo,) = page["items"]
    assert (halo["title"], halo["rating"], halo["uri"]) == ("Halo", 100, "apple_music://track/a3")
    assert halo["removed_at"] is not None
    assert (await send(hass, admin, "former", filter="never"))["result"]["total"] == 0

    # Back into the library over Music Assistant
    fake_ma.answers["music/library/add_item"] = {"provider": "library", "uri": "library://track/9"}
    restored = await send(hass, admin, "former/restore", song_ids=[halo["song_id"]])
    assert restored["result"] == {"restored": 1, "failed": []}
    assert fake_ma.commands[-1] == ("music/library/add_item", {"item": "apple_music://track/a3"})

    # Forgetting for good: a preview first
    preview = await send(hass, admin, "former/delete", removed_days=0, preview=True)
    assert preview["result"] == {"songs": 1, "rated": 1, "plays": 0}
    assert (await send(hass, admin, "former/delete"))["error"]["code"] == "no_target"
    done = await send(hass, admin, "former/delete", song_ids=[halo["song_id"]])
    assert done["result"]["songs"] == 1
    assert (await send(hass, admin, "former"))["result"]["total"] == 0
