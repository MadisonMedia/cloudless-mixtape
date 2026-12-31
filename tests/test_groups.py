"""Active kept groups: Mixtape holds a kept group together, also with speakers that went away."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import FakeMusicAssistant, settle

A, B, C, D = (f"media_player.{name}" for name in ("a", "b", "c", "d"))


def put(hass: HomeAssistant, entity_id: str, state: str = "idle", members: list[str] | None = None) -> None:
    hass.states.async_set(entity_id, state, {"group_members": members or [entity_id]})


@pytest.fixture
async def keeper(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    for entity in (A, B, C, D):
        put(hass, entity)
    with patch("custom_components.cloudless_mixtape.groups.SETTLE", 0):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await settle(hass)
        yield entry.runtime_data
        assert await hass.config_entries.async_unload(entry.entry_id)


@pytest.fixture
def joins(hass: HomeAssistant):
    return async_mock_service(hass, "media_player", "join")


@pytest.fixture
def unjoins(hass: HomeAssistant):
    return async_mock_service(hass, "media_player", "unjoin")


async def ws(hass, hass_ws_client, command: str, **data):
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    response = await client.receive_json()
    await settle(hass)
    return response


def active(manager) -> dict:
    return {entry["leader"]: entry for entry in manager.groups.snapshot()}


async def save(hass, hass_ws_client, members: list[str], name: str = "Downstairs") -> str:
    response = await ws(hass, hass_ws_client, "groups/save", name=name, members=members)
    assert response["success"], response
    return response["result"]["id"]


async def test_a_group_holds_a_speaker_that_cannot_be_reached(
    hass: HomeAssistant, keeper, joins, hass_ws_client
) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    put(hass, C, "unavailable")
    await settle(hass)

    response = await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    assert response["result"] == {"leader": A}
    assert [call.data["group_members"] for call in joins] == [[B]]
    put(hass, A, "playing", [A, B])
    await settle(hass)
    entry = active(keeper)[A]
    assert (entry["members"], entry["added"], entry["removed"], entry["waiting"]) == ([A, B, C], [], [], [])
    assert keeper.snapshot()["active_groups"][0]["leader"] == A

    # MA drops nothing it never had; the group stays active with C wanted
    put(hass, A, "playing", [A, B])
    await settle(hass)
    assert active(keeper)[A]["members"] == [A, B, C]

    # C comes back and plays nothing: it is brought in by itself
    put(hass, C, "idle")
    await settle(hass)
    assert [call.data["group_members"] for call in joins][-1] == [C]


async def test_a_member_that_plays_something_else_waits(hass: HomeAssistant, keeper, joins, hass_ws_client) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    put(hass, C, "unavailable")
    await settle(hass)
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)

    put(hass, C, "playing")
    await settle(hass)
    assert active(keeper)[A]["waiting"] == [C]
    assert [call.data["group_members"] for call in joins] == [[B]]

    assert (await ws(hass, hass_ws_client, "groups/rejoin", leader=A, member=C))["success"]
    assert joins[-1].data == {"entity_id": A, "group_members": [C]}


async def test_nothing_reachable_is_refused(hass: HomeAssistant, keeper, joins, hass_ws_client) -> None:
    group_id = await save(hass, hass_ws_client, [A, B])
    put(hass, A, "unavailable")
    put(hass, B, "unavailable")
    await settle(hass)
    response = await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    assert response["error"]["code"] == "group_unreachable"


async def test_changes_by_hand_can_be_kept_or_reset(
    hass: HomeAssistant, keeper, joins, unjoins, hass_ws_client
) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B, C])
    await settle(hass)

    # D joins by hand, B leaves by hand
    put(hass, A, "playing", [A, C, D])
    await settle(hass)
    entry = active(keeper)[A]
    assert (entry["added"], entry["removed"]) == ([D], [B])

    # reset: B comes back, D leaves
    assert (await ws(hass, hass_ws_client, "groups/reset", leader=A))["success"]
    assert joins[-1].data == {"entity_id": A, "group_members": [B]}
    assert [call.data["entity_id"] for call in unjoins] == [D]
    put(hass, A, "playing", [A, B, C])
    await settle(hass)
    assert (active(keeper)[A]["added"], active(keeper)[A]["removed"]) == ([], [])

    # D again, and this time it is kept
    put(hass, A, "playing", [A, B, C, D])
    await settle(hass)
    assert (await ws(hass, hass_ws_client, "groups/adopt", leader=A))["success"]
    assert next(group for group in keeper.saved_groups if group["id"] == group_id)["members"] == [A, B, C, D]
    assert active(keeper)[A]["added"] == []


async def test_dissolving_ends_the_active_group(hass: HomeAssistant, keeper, joins, hass_ws_client) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B, C])
    await settle(hass)
    assert A in active(keeper)
    put(hass, A, "playing")
    await settle(hass)
    assert active(keeper) == {}


async def test_a_live_group_like_a_kept_one_becomes_active(hass: HomeAssistant, keeper, hass_ws_client) -> None:
    await save(hass, hass_ws_client, [A, B])
    put(hass, B, "playing", [B, A])
    await settle(hass)
    assert active(keeper)[B]["members"] == [A, B]
    assert keeper.saved_groups[0]["last_used"] > 0


async def test_editing_an_active_group_works_at_once(
    hass: HomeAssistant, keeper, joins, unjoins, hass_ws_client
) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B, C])
    await settle(hass)

    response = await ws(hass, hass_ws_client, "groups/save", group_id=group_id, name="Downstairs", members=[A, B, D])
    assert response["success"], response
    assert joins[-1].data == {"entity_id": A, "group_members": [D]}
    assert [call.data["entity_id"] for call in unjoins] == [C]
    assert active(keeper)[A]["members"] == [A, B, D]


async def test_the_active_group_survives_a_restart(
    hass: HomeAssistant, entry: MockConfigEntry, keeper, joins, hass_ws_client
) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    put(hass, C, "unavailable")
    await settle(hass)
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)

    with patch("custom_components.cloudless_mixtape.groups.SETTLE", 0):
        await hass.config_entries.async_reload(entry.entry_id)
        await settle(hass)
    assert active(entry.runtime_data)[A]["members"] == [A, B, C]


async def test_deleting_the_kept_group_ends_it(hass: HomeAssistant, keeper, joins, hass_ws_client) -> None:
    group_id = await save(hass, hass_ws_client, [A, B])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)
    await ws(hass, hass_ws_client, "groups/delete", group_id=group_id)
    assert active(keeper) == {}


async def test_a_member_that_cannot_be_reached_can_be_taken_out(
    hass: HomeAssistant, keeper, joins, hass_ws_client
) -> None:
    group_id = await save(hass, hass_ws_client, [A, B, C])
    put(hass, C, "unavailable")
    await settle(hass)
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)
    assert (await ws(hass, hass_ws_client, "groups/drop", leader=A, member=C))["success"]
    entry = active(keeper)[A]
    assert (entry["members"], entry["removed"]) == ([A, B], [C])
    # and it stays out when it comes back
    put(hass, C, "idle")
    await settle(hass)
    assert [call.data["group_members"] for call in joins] == [[B]]


async def test_taking_out_the_last_reachable_member_keeps_the_group_while_one_is_away(
    hass: HomeAssistant, keeper, joins, unjoins, hass_ws_client
) -> None:
    put(hass, C, "unavailable")
    group_id = await save(hass, hass_ws_client, [A, B, C])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)
    # B leaves by hand: A stands alone, but C still belongs to the group, so it stays, with a change
    put(hass, A, "playing")
    await settle(hass)
    entry = active(keeper)[A]
    assert set(entry["members"]) == {A, C}
    assert entry["removed"] == [B]


async def test_dissolving_on_purpose_ends_the_group_and_lets_everyone_go(
    hass: HomeAssistant, keeper, joins, unjoins, hass_ws_client
) -> None:
    put(hass, C, "unavailable")
    group_id = await save(hass, hass_ws_client, [A, B, C])
    await ws(hass, hass_ws_client, "groups/activate", group_id=group_id)
    put(hass, A, "playing", [A, B])
    await settle(hass)
    assert (await ws(hass, hass_ws_client, "groups/dissolve", leader=A))["success"]
    assert active(keeper) == {}
    assert [call.data["entity_id"] for call in unjoins] == [B]
