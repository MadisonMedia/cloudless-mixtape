"""Switching who leads the library through Home Assistant, and what Music Assistant is told."""

from __future__ import annotations

import asyncio
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.models import Actor, BackendTrack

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


async def test_switch_to_mixtape_and_back(hass: HomeAssistant, manager, hass_ws_client, fake_ma) -> None:
    ws = await hass_ws_client(hass)
    state = (await send(hass, ws, "library_mode"))["result"]
    assert (state["mode"], state["can_switch"], state["songs"]) == ("ma", True, 2)

    result = await send(hass, ws, "library_mode/set", mode="mixtape", how="take", share="everyone")
    assert result["success"], result
    assert manager.settings_of(manager.main_profile)["library_mode"] == "mixtape"
    assert (await send(hass, ws, "sources"))["result"]["own"][0]["everyone"] is True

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


async def test_a_slow_add_at_music_assistant_holds_up_nothing(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    assert (await send(hass, ws, "library/remove", uri="library://track/2"))["success"]
    # Music Assistant looks up metadata before it answers, after a big import for hours
    answer = asyncio.Event()

    async def slow_add(args: dict[str, Any]) -> None:
        await answer.wait()
        fake_ma.added.append(args["item"])

    fake_ma.answers["music/library/add_item"] = slow_add
    fake_ma.answers["music/playlists/library_items"] = []
    song = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/2")
    async with asyncio.timeout(5):
        assert (await send(hass, ws, "former/restore", song_ids=[song]))["success"]
        # Comparisons go on meanwhile, and so do the events and plays that wait for them
        assert await manager.async_sync()
    assert fake_ma.added == []
    assert len(await hass.async_add_executor_job(manager.library.pending_pushes)) == 1

    answer.set()
    await settle(hass)
    assert fake_ma.added == [f"{ACCOUNT}://track/a2"]
    assert await hass.async_add_executor_job(manager.library.pending_pushes) == []


async def test_account_directions(hass: HomeAssistant, manager, hass_ws_client) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "accounts/sync", account=ACCOUNT, direction="read", on_removed="remove"))["success"]
    state = (await send(hass, ws, "library_mode"))["result"]
    (account,) = state["accounts"]
    assert (account["direction"], account["effective_on_removed"]) == ("read", "remove")
    assert not (await send(hass, ws, "accounts/sync", account="nope", direction=None))["success"]


async def test_rotation_passes_over_what_cannot_play(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    # A song Mixtape knows but no service offers
    lost = BackendTrack(item_id="x", uri="nowhere://track/x", title="Lost", artists=["Nobody"])
    song = await hass.async_add_executor_job(manager.library.song_for_track, lost, True)
    await hass.async_add_executor_job(manager.library.set_many_in_library, [song], True, Actor(manager.main_profile))
    unavailable = (await send(hass, ws, "unavailable"))["result"]
    assert unavailable["nowhere"] == 1 and unavailable["items"][0]["title"] == "Lost"

    manager.engine._rng.seed(1)
    await hass.services.async_call(DOMAIN, "start_rotation", {"entity_id": "media_player.kitchen"}, blocking=True)
    await settle(hass)
    uris = {item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]}
    assert uris and all(uri.startswith("library://") for uri in uris)
    queue = await send(hass, ws, "queue", player_id="kitchen")
    assert queue["success"], queue
    assert [entry["title"] for entry in queue["result"]["unavailable"]] == ["Lost"]


async def test_accounts_hold_no_more_than_a_library_mixtape_leads(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.provider_settings[(ACCOUNT, "library_sync_album_tracks")] = True
    fake_ma.provider_settings[(ACCOUNT, "library_sync_playlist_tracks")] = ["Replay 2022"]
    ws = await hass_ws_client(hass)
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert account["imports"] == {"album_tracks": True, "playlist_tracks": ["Replay 2022"]}

    # Only Music Assistant leads: nothing to align
    assert not (await send(hass, ws, "library_mode/align"))["success"]

    def entry(kind: str, item_id: str, name: str, artists: list[str] | None = None) -> dict[str, Any]:
        found = {"media_type": kind, "item_id": item_id, "provider": "library", "name": name,
                 "uri": f"library://{kind}/{item_id}"}  # fmt: skip
        return {**found, "artists": [{"name": artist} for artist in artists]} if artists is not None else found

    # Heroes is on the first album; the second belongs to no song in the library
    fake_ma.tracks["1"]["album"] = {"name": "Heroes", "item_id": "a1"}
    fake_ma.albums.update(
        {"a1": entry("album", "a1", "Heroes", ["David Bowie"]), "a2": entry("album", "a2", "Low", ["David Bowie"])}
    )
    fake_ma.artists.update({"r1": entry("artist", "r1", "David Bowie"), "r2": entry("artist", "r2", "Brian Eno")})
    assert await manager.async_sync()

    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="empty"))["success"]
    song = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/1")
    await hass.async_add_executor_job(manager.library.set_many_in_library, [song], True, Actor(manager.main_profile))
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert account["extra"] == 1

    # An account that is only read is left alone
    assert (await send(hass, ws, "accounts/sync", account=ACCOUNT, direction="read"))["success"]
    assert (await send(hass, ws, "library_mode/align"))["result"] == {"queued": 0}

    assert (await send(hass, ws, "accounts/sync", account=ACCOUNT, direction="both"))["success"]
    assert (await send(hass, ws, "library_mode/align"))["result"] == {"queued": 1}
    await settle(hass)
    assert set(fake_ma.tracks) == {"1"}
    # Albums and artists no song of the library belongs to go too; the album artist of a kept album stays
    assert (set(fake_ma.albums), set(fake_ma.artists)) == ({"a1"}, {"r1"})
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert (account["extra"], account["removing"]) == (0, 0)


async def test_what_apple_keeps_stays_out_of_the_library(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    """Music Assistant cannot delete at Apple Music: its next sync brings a removed song back."""
    fake_ma.answers["music/playlists/library_items"] = []
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert account["can_remove"] is False

    assert (await send(hass, ws, "library/remove", uri="library://track/2"))["success"]
    await settle(hass)
    assert "2" not in fake_ma.tracks

    # Apple still has it, so Music Assistant takes it in again
    fake_ma.add(owned(2, "Low"))
    assert await manager.async_sync()
    await settle(hass)
    page = (await send(hass, ws, "library/list", media_type="track"))["result"]
    assert {item["title"] for item in page["items"]} == {"Heroes"}
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert (account["left"], account["extra"]) == (1, 0)
    left = (await send(hass, ws, "library_mode/left"))["result"]
    assert [song["title"] for song in left] == ["Low"]

    # Put back in Mixtape, it is no longer left behind
    song = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/2")
    assert (await send(hass, ws, "former/restore", song_ids=[song]))["success"]
    await settle(hass)
    (account,) = (await send(hass, ws, "library_mode"))["result"]["accounts"]
    assert account["left"] == 0


async def test_sources_and_sharing(hass: HomeAssistant, manager, hass_ws_client) -> None:
    ws = await hass_ws_client(hass)
    sources = (await send(hass, ws, "sources"))["result"]
    assert sources["order"] == ["apple_music"] and sources["own"][0]["id"] == ACCOUNT
    assert (await send(hass, ws, "sources/order", providers=["spotify", "apple_music"]))["success"]
    assert (await send(hass, ws, "sources"))["result"]["order"] == ["spotify", "apple_music"]
    assert (await send(hass, ws, "accounts/share", account=ACCOUNT, everyone=True))["success"]
    assert (await send(hass, ws, "sources"))["result"]["own"][0]["everyone"] is True


async def test_catalog_round_finds_what_could_not_play(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    lost = BackendTrack(item_id="x", uri="nowhere://track/x", title="Lost", artists=["David Bowie"], duration=250)
    song = await hass.async_add_executor_job(manager.library.song_for_track, lost, True)
    await hass.async_add_executor_job(manager.library.set_many_in_library, [song], True, Actor(manager.main_profile))
    result = ma_track("a9", "Lost", ["David Bowie"], provider_id="a9", duration=251)
    result.update(provider=ACCOUNT, uri=f"{ACCOUNT}://track/a9")
    fake_ma.answers["music/search"] = {"tracks": [result]}
    assert await manager._async_catalog_round() == 1
    await settle(hass)
    assert (await send(hass, ws, "unavailable"))["result"]["nowhere"] == 0


async def test_playlists_once_mixtape_leads(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.playlists["1"] = ["library://track/1"]

    def listed(args: dict[str, Any]) -> list[dict[str, Any]]:
        return [
            {"media_type": "playlist", "item_id": key, "provider": "library", "name": f"List {key}",
             "uri": f"library://playlist/{key}", "is_editable": True}
            for key in fake_ma.playlists
        ] + [
            # An automatic one of the service, and one of Music Assistant's own that draws from its library
            {"media_type": "playlist", "item_id": "50", "provider": "library", "name": "Replay 2022",
             "uri": "library://playlist/50", "is_editable": False,
             "provider_mappings": [{"provider_domain": "apple_music", "item_id": "pl.1"}]},
            {"media_type": "playlist", "item_id": "51", "provider": "library", "name": "500 Random tracks",
             "uri": "library://playlist/51", "is_editable": False,
             "provider_mappings": [{"provider_domain": "builtin", "item_id": "random_tracks"}]},
        ]  # fmt: skip

    fake_ma.answers["music/playlists/library_items"] = listed
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    assert await manager._async_playlist_round() == 0
    page = (await send(hass, ws, "library/list", media_type="playlist"))["result"]
    (own,) = [item for item in page["items"] if item["provider"] == "mixtape"]
    assert own["title"] == "List 1" and own["songs"] == 1
    assert [item["title"] for item in page["items"] if item.get("automatic")] == ["Replay 2022"]

    # Adding in Mixtape goes back to Music Assistant
    targets = (await send(hass, ws, "library/playlists"))["result"]
    assert [item["item_id"] for item in targets] == [own["item_id"]]
    assert (await send(hass, ws, "library/add_to_playlist", playlist_id=own["item_id"], uris=["library://track/2"]))[
        "success"
    ]
    await manager._async_playlist_round()
    assert fake_ma.playlists["1"] == ["library://track/1", "library://track/2"]
    children = await send(hass, ws, "library/open", media_type="playlist", item_id=own["item_id"], provider="mixtape")
    assert children["success"], children
    assert [track["title"] for track in children["result"]["tracks"]] == ["Heroes", "Low"]
    assert (await send(hass, ws, "playlists/change", playlist_id=int(own["item_id"]), remove_positions=[0]))["success"]
    await manager._async_playlist_round()
    assert fake_ma.playlists["1"] == ["library://track/2"]


MB_ANSWER = {
    "recordings": [
        {
            "id": "mb-1",
            "title": "Heroes",
            "length": 371000,
            "artist-credit": [{"name": "David Bowie"}],
            "releases": [{"title": "Heroes", "date": "1977-09-23"}],
            "first-release-date": "1977-09-23",
        },
        {"id": "mb-2", "title": "Heroes", "artist-credit": [{"name": "David Bowie"}]},
        {
            "id": "mb-3",
            "title": "Warszawa",
            "length": 380000,
            "artist-credit": [{"name": "David Bowie"}],
            "isrcs": ["GBAYK7700099"],
            "first-release-date": "1977",
        },
    ]
}


async def test_search_elsewhere_shows_what_cannot_play(
    hass: HomeAssistant, manager, hass_ws_client, aioclient_mock
) -> None:
    from custom_components.cloudless_mixtape.musicbrainz import SEARCH_URL, MusicBrainz

    aioclient_mock.get(SEARCH_URL, json=MB_ANSWER)
    session = aioclient_mock.create_session(hass.loop)
    manager._musicbrainz = MusicBrainz(session, "1.0")
    ws = await hass_ws_client(hass)
    result = (await send(hass, ws, "library/search_elsewhere", query="bowie"))["result"]
    # Heroes plays from the library; Warszawa nobody has
    assert [(r["title"], r["year"], r["duration"], r["song_id"]) for r in result] == [("Warszawa", 1977, 380, None)]
    assert result[0]["youtube"].startswith("https://music.youtube.com/search?q=David%20Bowie%20Warszawa")
    assert aioclient_mock.mock_calls[0][3]["User-Agent"].startswith("CloudlessMixtape/")
    assert (await send(hass, ws, "library/search_elsewhere", query="bo"))["result"] == []
    await session.close()


async def test_lists_sort_by_added_released_and_rating(hass: HomeAssistant, manager, hass_ws_client) -> None:
    ws = await hass_ws_client(hass)
    main = manager.main_profile
    heroes = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/1")
    low = await hass.async_add_executor_job(manager.library.song_for_uri, "library://track/2")

    def fill() -> None:
        with manager.library.db.transaction() as conn:
            conn.execute(
                "UPDATE songs SET released = ?, album = 'Heroes', album_key = 'heroes' WHERE id = ?",
                ("1977-10-14", heroes),
            )
            conn.execute(
                "UPDATE songs SET released = ?, album = 'Low', album_key = 'low' WHERE id = ?", ("1977-01-14", low)
            )
            conn.execute(
                "UPDATE profile_songs SET added_at = ?, rating = ? WHERE song_id = ? AND profile_id = ?",
                (2000, 60, heroes, main),
            )
            conn.execute(
                "UPDATE profile_songs SET added_at = ?, rating = NULL WHERE song_id = ? AND profile_id = ?",
                (1000, low, main),
            )

    await hass.async_add_executor_job(fill)

    async def titles(media_type: str = "track", **sort) -> list[str]:
        page = (await send(hass, ws, "library/list", media_type=media_type, **sort))["result"]
        return [item["title"] for item in page["items"]]

    # While Music Assistant leads, by name as it gives them; sorted otherwise from Mixtape's own knowledge
    assert await titles() == ["Heroes", "Low"]
    assert await titles(sort="name", reverse=True) == ["Low", "Heroes"]
    assert await titles(sort="added") == ["Heroes", "Low"]
    assert await titles(sort="added", reverse=True) == ["Low", "Heroes"]
    assert await titles(sort="released") == ["Heroes", "Low"]
    assert await titles(sort="released", reverse=True) == ["Low", "Heroes"]
    # Without a rating last, either way
    assert await titles(sort="rating") == ["Heroes", "Low"]
    assert await titles(sort="rating", reverse=True) == ["Heroes", "Low"]
    assert await titles("album", sort="released", reverse=True) == ["Low", "Heroes"]

    response = await send(hass, ws, "library/list", media_type="track", sort="loudness")
    assert response["success"] is False


async def test_an_uploaded_file_is_at_its_account_already(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    # An own file uploaded to Apple Music: its id lives only in that account's library
    upload = BackendTrack(
        item_id="",
        uri="apple_music://track/i.up3",
        title="Own Song",
        artists=["Me"],
        provider_ids=[("apple_music", "i.up3")],
    )
    library = manager.library
    song = await hass.async_add_executor_job(library.song_for_track, upload, True)
    await hass.async_add_executor_job(library.set_many_in_library, [song], True, Actor(manager.main_profile))
    assert await hass.async_add_executor_job(library.library_pushes, manager.main_profile, [song], True)
    assert await manager._async_flush_pushes() == 1
    assert fake_ma.added == []
    assert await hass.async_add_executor_job(library.pending_pushes) == []


async def test_a_song_only_an_own_file_has_is_no_failure_at_the_service(
    hass: HomeAssistant, manager, hass_ws_client, fake_ma: FakeMusicAssistant
) -> None:
    ws = await hass_ws_client(hass)
    assert (await send(hass, ws, "library_mode/set", mode="mixtape", how="take"))["success"]
    own = BackendTrack(
        item_id="", uri="filesystem_local--music://track/a.mp3", title="Own", artists=["Me"],
        provider_ids=[("filesystem_local", "a.mp3")],
    )  # fmt: skip
    library = manager.library
    song = await hass.async_add_executor_job(library.song_for_track, own, True)
    await hass.async_add_executor_job(library.set_many_in_library, [song], True, Actor(manager.main_profile))
    assert await hass.async_add_executor_job(library.library_pushes, manager.main_profile, [song], True)
    assert await manager._async_flush_pushes() == 1
    assert fake_ma.added == []
    assert await hass.async_add_executor_job(library.failed_pushes, manager.main_profile) == 0
