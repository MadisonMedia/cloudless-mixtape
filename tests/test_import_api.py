"""An import through Home Assistant: upload, preview, mapping, apply, take back."""

from __future__ import annotations

import aiohttp
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.files import ImportUploadView

from .conftest import FakeMusicAssistant, ma_track, settle


@pytest.fixture
async def manager(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], duration=371))
    fake_ma.add(ma_track(2, "Low", ["David Bowie"], duration=200))
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    hass.http.register_view(ImportUploadView(hass))
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def upload(hass_client, name: str, data: bytes) -> dict:
    client = await hass_client()
    form = aiohttp.FormData()
    form.add_field("file", data, filename=name)
    response = await client.post("/api/cloudless_mixtape/import", data=form)
    assert response.status == 200, await response.text()
    return await response.json()


async def send(hass, client, command: str, **data):
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    response = await client.receive_json()
    await settle(hass)
    return response


async def test_import_a_csv(hass: HomeAssistant, manager, hass_client, hass_ws_client, fake_ma) -> None:
    sent = await upload(hass_client, "lib.csv", b"title,artist,rating\nHeroes,David Bowie,5\nNope,Nobody,3\n")
    assert sent["files"] == ["lib.csv"]
    ws = await hass_ws_client(hass)
    preview = (await send(hass, ws, "import/preview", upload=sent["upload"]))["result"]
    assert preview["info"]["format"] == "csv"
    assert (preview["stats"]["sure"], preview["stats"]["missing"], preview["stats"]["ratings"]) == (1, 1, 1)

    applied = (await send(hass, ws, "import/apply", job_id=preview["job_id"]))["result"]
    assert applied["questions"] == 1
    # Five stars are a heart, and the main profile's hearts reach Music Assistant
    assert fake_ma.tracks["1"]["favorite"] is True
    jobs = (await send(hass, ws, "import/jobs"))["result"]
    assert jobs[0]["state"] == "applied"
    items = (await send(hass, ws, "open_items"))["result"]
    missing = next(item for item in items if item["kind"] == "import_missing")
    assert missing["song"] is None and missing["data"]["title"] == "Nope"

    assert (await send(hass, ws, "import/undo", job_id=preview["job_id"]))["success"]
    assert fake_ma.tracks["1"]["favorite"] is False


async def test_a_table_without_known_columns_asks(hass: HomeAssistant, manager, hass_client, hass_ws_client) -> None:
    sent = await upload(hass_client, "odd.csv", b"a;b\nHeroes;David Bowie\n")
    ws = await hass_ws_client(hass)
    preview = (await send(hass, ws, "import/preview", upload=sent["upload"]))["result"]
    assert preview["job_id"] is None and preview["info"]["needs_mapping"]
    assert preview["info"]["columns"] == ["a", "b"]
    preview = (await send(hass, ws, "import/preview", upload=sent["upload"], mapping={"title": "a", "artist": "b"}))[
        "result"
    ]
    assert preview["stats"]["sure"] == 1
    # The upload is used up
    assert not (await send(hass, ws, "import/preview", upload=sent["upload"]))["success"]


async def test_regular_export(hass: HomeAssistant, manager, hass_ws_client, tmp_path) -> None:
    ws = await hass_ws_client(hass)
    state = (await send(hass, ws, "export/auto"))["result"]
    assert (state["enabled"], state["keep"], state["monthly"]) == (False, 14, True)
    assert not (await send(hass, ws, "export/auto/set", folder="/etc"))["success"]
    state = (await send(hass, ws, "export/auto/set", enabled=True, keep=2))["result"]
    assert state["enabled"] and state["keep"] == 2
    first = (await send(hass, ws, "export/auto/run"))["result"]
    assert first["name"].endswith("_all.oml.json.gz")
    # Nothing changed: the nightly run writes nothing
    assert await manager.async_auto_export() is None
    state = (await send(hass, ws, "export/auto"))["result"]
    assert state["files"] == [first["name"]]


async def test_songs_not_found_are_looked_for_after_the_import(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, hass_client, hass_ws_client, monkeypatch
) -> None:
    monkeypatch.setattr("custom_components.cloudless_mixtape.manager.IMPORT_PAUSE", 0)
    heroes = ma_track(1, "Heroes", ["David Bowie"], duration=371, provider_id="a1")
    heroes["provider_mappings"][0]["in_library"] = True  # the Apple account's library holds it
    fake_ma.add(heroes)
    found = {
        **ma_track("c9", "Starman", ["David Bowie"], duration=254, provider_id="c9"),
        "provider": "apple_music",
        "uri": "apple_music://track/c9",
    }
    fake_ma.answers["music/search"] = {"tracks": [found]}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    hass.http.register_view(ImportUploadView(hass))

    sent = await upload(hass_client, "lib.csv", b"title,artist,duration,rating\nStarman,David Bowie,254,5\n")
    ws = await hass_ws_client(hass)
    preview = (await send(hass, ws, "import/preview", upload=sent["upload"]))["result"]
    assert preview["stats"]["missing"] == 1
    await send(hass, ws, "import/apply", job_id=preview["job_id"])
    for _ in range(5):
        await settle(hass)
    assert any(command == "music/search" for command, _args in fake_ma.commands)
    # Found at the service: the file's stars are there, and Music Assistant leads, so Mixtape asks to add it
    items = (await send(hass, ws, "open_items"))["result"]
    assert [item["kind"] for item in items] == ["import_add"]
    library = entry.runtime_data.library
    song_id = library.song_for_uri("apple_music://track/c9")
    assert (
        library.db.conn.execute("SELECT rating FROM profile_songs WHERE song_id = ?", (song_id,)).fetchone()[0] == 100
    )
    jobs = (await send(hass, ws, "import/jobs"))["result"]
    assert jobs[0]["stats"]["found_later"] == 1
    assert await hass.config_entries.async_unload(entry.entry_id)
