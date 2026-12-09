"""Switching who leads the library through Home Assistant, and what Music Assistant is told."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, ma_track, settle

ACCOUNT = "apple_music--abc"


def owned(item_id: int, name: str) -> dict[str, Any]:
    track = ma_track(item_id, name, ["David Bowie"], provider_id=f"a{item_id}", duration=200 + item_id)
    track["provider_mappings"][0]["in_library"] = True
    return track


@pytest.fixture
async def manager(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    fake_ma.add(owned(1, "Heroes"))
    fake_ma.add(owned(2, "Low"))
    added: list[str] = []
    fake_ma.answers["music/library/add_item"] = lambda args: added.append(args["item"])
    fake_ma.added = added  # type: ignore[attr-defined]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def send(hass, client, command: str, **data):
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    response = await client.receive_json()
    await settle(hass)
    return response


async def test_switch_to_mixtape_and_back(hass: HomeAssistant, manager, hass_ws_client, fake_ma) -> None:
    ws = await hass_ws_client(hass)
    state = (await send(hass, ws, "library_mode"))["result"]
    assert (state["mode"], state["can_switch"], state["songs"]) == ("ma", True, 2)

    result = await send(hass, ws, "library_mode/set", mode="mixtape", how="take")
    assert result["success"], result
    assert manager.settings_of(manager.main_profile)["library_mode"] == "mixtape"

    # The library now lives in Mixtape: browsing reads it from there
    page = (await send(hass, ws, "library/list", media_type="track"))["result"]
    assert {item["title"] for item in page["items"]} == {"Heroes", "Low"}

    # Taking a song out tells Music Assistant, which drops it from its library
    assert (await send(hass, ws, "library/remove", uri="library://track/2"))["success"]
    assert "2" not in fake_ma.tracks
    page = (await send(hass, ws, "library/list", media_type="track"))["result"]
    assert {item["title"] for item in page["items"]} == {"Heroes"}

    # Putting it back goes through the account's own address
    song = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/2")
    assert (await send(hass, ws, "former/restore", song_ids=[song]))["success"]
    assert fake_ma.added == [f"{ACCOUNT}://track/a2"]

    # Back to Music Assistant
    result = await send(hass, ws, "library_mode/set", mode="ma", only_mixtape="keep")
    assert result["success"], result
    state = (await send(hass, ws, "library_mode"))["result"]
    assert state["mode"] == "ma" and state["saved"] == 2


async def test_account_directions(hass: HomeAssistant, manager, hass_ws_client) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "accounts/sync", account=ACCOUNT, direction="read", on_removed="remove"))["success"]
    state = (await send(hass, ws, "library_mode"))["result"]
    (account,) = state["accounts"]
    assert (account["direction"], account["effective_on_removed"]) == ("read", "remove")
    assert not (await send(hass, ws, "accounts/sync", account="nope", direction=None))["success"]
