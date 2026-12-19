"""The integration in Home Assistant, against a pretend Music Assistant."""

from __future__ import annotations

from pathlib import Path

from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import CONF_URL
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape import backup
from custom_components.cloudless_mixtape.const import DOMAIN

from .conftest import SERVER_ID, FakeMusicAssistant, ma_track, settle

SENSOR = "sensor.cloudless_mixtape_library"


async def start(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)


async def test_setup_compares_the_library(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, db_path: Path
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], favorite=True, isrc="AAA"))
    fake_ma.add(ma_track(2, "Low", ["David Bowie"]))
    await start(hass, entry)

    state = hass.states.get(SENSOR)
    assert state.state == "2"
    assert state.attributes["connected"] is True
    assert state.attributes["favorites"] == 1
    assert state.attributes["last_sync"] is not None
    assert await hass.async_add_executor_job(db_path.exists)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.state is ConfigEntryState.NOT_LOADED


async def test_events_keep_the_library_in_step(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    manager = entry.runtime_data

    added = fake_ma.add(ma_track(2, "Low", ["David Bowie"]))
    fake_ma.emit("media_item_added", added["uri"], added)
    await settle(hass)
    assert hass.states.get(SENSOR).state == "2"

    # A heart set in Music Assistant arrives
    added["favorite"] = True
    fake_ma.emit("media_item_updated", added["uri"], added)
    await settle(hass)
    song_id = manager.library.song_for_uri("library://track/2")
    assert manager.library.get_song(song_id)["favorite"] is True

    fake_ma.emit("media_item_deleted", added["uri"], added)
    await settle(hass)
    assert hass.states.get(SENSOR).state == "1"
    assert manager.library.get_song(song_id)["favorite"] is True
    assert hass.states.get(SENSOR).attributes["not_in_library"] == 1

    # Albums and other media are ignored
    fake_ma.emit(
        "media_item_added",
        "library://album/1",
        {"media_type": "album", "provider": "library", "item_id": "1", "name": "x"},
    )
    await settle(hass)
    assert hass.states.get(SENSOR).attributes["known_songs"] == 2


async def test_rebuilt_music_assistant_gets_favorites_back(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], favorite=True, isrc="AAA"))
    await start(hass, entry)

    fake_ma.tracks.clear()
    fake_ma.add(ma_track(40, "Heroes", ["David Bowie"], favorite=False, isrc="AAA"))
    fake_ma.emit("music_sync_completed", None, None)
    await settle(hass)

    assert fake_ma.tracks["40"]["favorite"] is True
    assert ("music/favorites/add_item", {"item": "library://track/40"}) in fake_ma.commands
    assert hass.states.get(SENSOR).attributes["known_songs"] == 1


async def test_plays_are_logged(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    report = {
        "uri": "library://track/1",
        "media_type": "track",
        "seconds_played": 198,
        "fully_played": True,
        "is_playing": False,
        "player_id": "kitchen",
    }
    fake_ma.emit("media_item_played", report["uri"], report)
    await settle(hass)
    await entry.runtime_data._async_refresh_stats()
    assert hass.states.get(SENSOR).attributes["plays"] == 1


async def test_plays_from_a_time_without_network_count_once_with_their_start(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    report = {
        "uri": "library://track/1",
        "media_type": "track",
        "seconds_played": 198,
        "fully_played": True,
        "is_playing": False,
        "player_id": "pixel",
        "played_at": 1_765_000_000,
    }
    # Music Assistant saw the start before the phone went quiet, in part
    partial = {**report, "seconds_played": 40, "fully_played": False, "is_playing": False}
    del partial["played_at"]
    manager = entry.runtime_data
    manager.tracker._clock = lambda: 1_765_000_045
    fake_ma.emit("media_item_played", partial["uri"], partial)
    await settle(hass)
    for _ in range(2):  # the phone sends the whole listen, again after a lost connection
        fake_ma.emit("media_item_played", report["uri"], report)
        await settle(hass)
    manager.tracker.flush()
    rows = await hass.async_add_executor_job(
        lambda: manager.library.db.conn.execute("SELECT played_at, player, seconds, completed FROM plays").fetchall()
    )
    assert [tuple(row) for row in rows] == [(1_765_000_000, "pixel", 198, 1)]
    assert hass.states.get(SENSOR).attributes["plays"] == 1


async def test_reconnects_after_a_lost_connection(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    first = fake_ma.clients[0]
    fake_ma.add(ma_track(2, "Low", ["David Bowie"]))
    first.closed.set()
    for _ in range(20):
        await settle(hass)
        if hass.states.get(SENSOR).state == "2":
            break
    assert hass.states.get(SENSOR).state == "2"
    assert hass.states.get(SENSOR).attributes["connected"] is True


async def test_unreachable_server_keeps_known_songs(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    assert await hass.config_entries.async_unload(entry.entry_id)
    fake_ma.reachable = False
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    state = hass.states.get(SENSOR)
    assert state.state == "1"
    assert state.attributes["connected"] is False
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_wrong_token_asks_to_sign_in_again(hass: HomeAssistant, fake_ma: FakeMusicAssistant) -> None:
    entry = MockConfigEntry(domain=DOMAIN, unique_id="server-1", data={"url": "http://ma:8095", "token": "old"})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    flows = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert [flow["context"]["source"] for flow in flows] == ["reauth"]


async def test_backup_writes_the_database_out(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, db_path: Path
) -> None:
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"]))
    await start(hass, entry)
    await backup.async_pre_backup(hass)
    wal = db_path.with_name(db_path.name + "-wal")
    assert await hass.async_add_executor_job(lambda: not wal.exists() or wal.stat().st_size == 0)
    await backup.async_post_backup(hass)


async def test_follows_the_address_of_home_assistants_music_assistant(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    # The official integration already knows a newer address of the same server: taken at setup
    official = MockConfigEntry(domain="music_assistant", unique_id=SERVER_ID, data={CONF_URL: "http://ma-new:8095"})
    official.add_to_hass(hass)
    other = MockConfigEntry(domain="music_assistant", unique_id="another-server", data={CONF_URL: "http://elsewhere"})
    other.add_to_hass(hass)
    await start(hass, entry)
    assert entry.data[CONF_URL] == "http://ma-new:8095"
    assert entry.state is ConfigEntryState.LOADED

    # It moves while Mixtape runs: Mixtape follows and reloads
    hass.config_entries.async_update_entry(official, data={CONF_URL: "http://ma-moved:8094/"})
    await settle(hass)
    assert entry.data[CONF_URL] == "http://ma-moved:8094"
    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get(SENSOR).attributes["connected"] is True

    # Another server's address changes nothing
    hass.config_entries.async_update_entry(other, data={CONF_URL: "http://elsewhere-2"})
    await settle(hass)
    assert entry.data[CONF_URL] == "http://ma-moved:8094"
