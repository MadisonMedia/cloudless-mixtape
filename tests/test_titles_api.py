"""Titles and versions through Home Assistant: info, ratings, preferred version, swapping in the queue."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"


def versioned(item_id: int, name: str, version: str = "", duration: int = 200) -> dict:
    track = ma_track(item_id, name, ["New Order"], duration=duration)
    track["version"] = version
    return track


@pytest.fixture
async def library(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    fake_ma.add(versioned(1, "Blue Monday"))
    fake_ma.add(versioned(2, "Blue Monday", "Felix Jaehn Remix", 240))
    fake_ma.add(versioned(3, "Blue Monday", "", 201))  # the same recording from the single
    fake_ma.add(versioned(4, "Blue Monday", "", 206))  # perhaps the same: a question
    fake_ma.add(ma_track(5, "Regret", ["New Order"]))
    fake_ma.add_queue("kitchen", "Kitchen")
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


async def song_of(manager, item_id: int) -> int:
    found = await manager.async_lookup([f"library://track/{item_id}"])
    return found[f"library://track/{item_id}"]["song_id"]


async def test_title_info_and_changes(hass: HomeAssistant, library, hass_ws_client, hass_admin_user) -> None:
    manager = library
    client = await hass_ws_client(hass)
    original = await song_of(manager, 1)
    remix = await song_of(manager, 2)
    # The single was merged into the album version
    assert await song_of(manager, 3) == original

    info = (await send(hass, client, "title", song_id=original))["result"]
    assert info["name"] == "Blue Monday"
    kinds = sorted(v["version_kind"] for v in info["versions"])
    assert kinds == ["original", "original", "remix"]
    assert info["grouping"] == "all"

    # Rows know their title and how many versions it has
    rows = await manager.async_lookup(["library://track/2"])
    assert rows["library://track/2"]["versions"] == 3
    assert rows["library://track/2"]["version_label"] == "Felix Jaehn Remix"

    # Rate the title: the remix inherits it
    assert (await send(hass, client, "title/change", action="rate", song_id=remix, rating=80))["result"]["changed"]
    info = (await send(hass, client, "title", song_id=remix))["result"]
    remix_row = next(v for v in info["versions"] if v["song_id"] == remix)
    assert (remix_row["rating"], remix_row["effective_rating"], remix_row["rating_inherited"]) == (None, 80, True)

    # Prefer the remix for good: choosing always gives it
    await send(hass, client, "title/change", action="prefer", song_id=remix, always=True)
    assert (await send(hass, client, "title/choose", song_id=original))["result"]["song_id"] == remix

    # Take the remix out of its title, then back
    await send(hass, client, "title/change", action="split", song_id=remix)
    rows = await manager.async_lookup(["library://track/1"])
    assert rows["library://track/1"]["versions"] == 2
    await send(hass, client, "title/change", action="reset", song_id=remix)
    rows = await manager.async_lookup(["library://track/1"])
    assert rows["library://track/1"]["versions"] == 3

    # Fewer titles at the level "edits"
    await send(hass, client, "settings/grouping", level="edits")
    rows = await manager.async_lookup(["library://track/1"])
    assert rows["library://track/1"]["versions"] == 2
    assert manager.settings_of(manager.main_profile)["grouping"] == "edits"

    # Block a version
    await send(hass, client, "title/change", action="block", song_id=remix, blocked=True)
    assert (await manager.async_lookup(["library://track/2"]))["library://track/2"]["blocked"] is True

    # Undo through the history
    changes = (await send(hass, client, "changes", kind="title"))["result"]
    blocked = next(change for change in changes if change["new"] == {"blocked": True})
    response = await send(hass, client, "changes/undo", ids=[blocked["id"]])
    assert response["success"], response
    assert (await manager.async_lookup(["library://track/2"]))["library://track/2"]["blocked"] is False


async def test_open_questions(hass: HomeAssistant, library, hass_ws_client, hass_admin_user) -> None:
    manager = library
    client = await hass_ws_client(hass)
    items = (await send(hass, client, "open_items"))["result"]
    assert len(items) == 1
    assert items[0]["kind"] == "same_recording"
    assert items[0]["data"]["gap"] == 6
    assert manager.open_items_count == 1
    assert (await send(hass, client, "open_items/resolve", item_id=items[0]["id"], action="merge"))["success"]
    assert (await send(hass, client, "open_items"))["result"] == []
    assert manager.open_items_count == 0


async def test_swap_a_version_in_the_queue(
    hass: HomeAssistant, library, fake_ma: FakeMusicAssistant, hass_ws_client, hass_admin_user
) -> None:
    manager = library
    client = await hass_ws_client(hass)
    fake_ma.play_media("kitchen", ["library://track/5", "library://track/1", "library://track/5"], "replace")
    await settle(hass)
    queue = (await send(hass, client, "queue", player_id=PLAYER))["result"]
    waiting = queue["items"][0]
    assert waiting["uri"] == "library://track/1"
    remix = await song_of(manager, 2)
    response = await send(hass, client, "queue/swap", player_id=PLAYER, item_id=waiting["item_id"], song_id=remix)
    assert response["success"], response
    queue = (await send(hass, client, "queue", player_id=PLAYER))["result"]
    assert [item["uri"] for item in queue["items"]] == ["library://track/2", "library://track/5"]


async def test_corrections(hass: HomeAssistant, library, hass_ws_client, hass_admin_user) -> None:
    manager = library
    client = await hass_ws_client(hass)
    regret = await song_of(manager, 5)
    response = await send(hass, client, "correct", song_ids=[regret], field="title", value="Regret (fixed)")
    assert response["result"]["changed"] == 1
    rows = await manager.async_lookup(["library://track/5"])
    assert rows["library://track/5"]["corrections"] == {"title": "Regret (fixed)"}
    await send(hass, client, "correct", song_ids=[regret], field="genres", value=["Synthpop", "New Wave"])
    info = (await send(hass, client, "title", song_id=regret))["result"]
    version = info["versions"][0]
    assert version["title"] == "Regret (fixed)" and version["genres"] == ["Synthpop", "New Wave"]
    assert version["source_values"]["title"] == "Regret"
    # A sync does not undo it
    await manager.async_sync()
    assert manager.library.corrections(regret)["title"] == "Regret (fixed)"
    # Bad values are refused, null resets
    assert not (await send(hass, client, "correct", song_ids=[regret], field="released", value="soon"))["success"]
    await send(hass, client, "correct", song_ids=[regret], field="title", value=None)
    assert "title" not in manager.library.corrections(regret)
    # Undo through the history
    changes = (await send(hass, client, "changes", kind="correction"))["result"]
    genres = next(change for change in changes if "genres" in (change["new"] or {}))
    assert (await send(hass, client, "changes/undo", ids=[genres["id"]]))["success"]
    assert manager.library.corrections(regret) == {}
