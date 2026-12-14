"""Browsing and searching the library for the player card."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.ma.backend import parse_media

from .conftest import FakeMusicAssistant, ma_track, settle

IMAGE = {"type": "thumb", "path": "https://img.example/cover.jpg", "remotely_accessible": True}
ALBUM = {
    "media_type": "album",
    "item_id": "28",
    "provider": "library",
    "name": "Heroes",
    "uri": "library://album/28",
    "version": "2017 Remaster",
    "year": 1977,
    "favorite": True,
    "artists": [{"name": "David Bowie"}],
    "metadata": {"images": [{"type": "fanart", "path": "https://img.example/fan.jpg"}, IMAGE]},
}
PLAYLIST = {
    "media_type": "playlist",
    "item_id": "4",
    "provider": "library",
    "name": "Morning",
    "uri": "library://playlist/4",
    "owner": "Matt",
    "metadata": {
        "images": [{"type": "thumb", "path": "logo.png", "remotely_accessible": False, "proxy_id": "ab" * 32}]
    },
}
CATALOG_TRACK = {
    "media_type": "track",
    "item_id": "a1",
    "provider": "apple_music",
    "name": "Heroes",
    "uri": "apple_music://track/a1",
    "duration": 371,
    "artists": [{"name": "David Bowie"}],
    "album": {"name": "Heroes", "metadata": {"images": [IMAGE]}},
}
UNKNOWN_TRACK = {**CATALOG_TRACK, "item_id": "zz", "uri": "apple_music://track/zz", "name": "Blackstar"}


@pytest.fixture
async def manager(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], provider_id="a1", favorite=True))
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    yield entry.runtime_data
    assert await hass.config_entries.async_unload(entry.entry_id)


async def ws(hass, hass_ws_client, command: str, **data):
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
    return await client.receive_json()


def test_parse_media() -> None:
    album = parse_media(ALBUM)
    assert (album.title, album.artists, album.year, album.version) == ("Heroes", ["David Bowie"], 1977, "2017 Remaster")
    assert album.image == "https://img.example/cover.jpg"
    assert album.in_library
    assert album.favorite
    playlist = parse_media(PLAYLIST)
    assert playlist.owner == "Matt"
    # A picture only Music Assistant itself can serve goes through Mixtape
    assert playlist.image == "/api/cloudless_mixtape/image/" + "ab" * 32
    broken = {**PLAYLIST, "metadata": {"images": [{"type": "thumb", "path": "logo.png", "remotely_accessible": False}]}}
    assert parse_media(broken).image is None
    track = parse_media(CATALOG_TRACK)
    assert (track.album, track.duration, track.in_library) == ("Heroes", 371, False)
    assert track.image == "https://img.example/cover.jpg"
    assert parse_media({"media_type": "radio", "item_id": "1", "name": "x", "uri": "y"}) is None
    assert parse_media({"media_type": "album", "name": "x"}) is None


async def test_list_a_page_of_the_library(
    hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.answers["music/albums/library_items"] = [ALBUM]
    response = await ws(
        hass, hass_ws_client, "library/list", media_type="album", search=" hero ", favorite=True, limit=1
    )
    assert response["success"], response
    assert response["result"]["more"] is True
    (album,) = response["result"]["items"]
    assert album["title"] == "Heroes"
    assert album["in_library"] is True
    assert "rating" not in album
    command, args = fake_ma.commands[-1]
    assert command == "music/albums/library_items"
    assert args == {"limit": 1, "offset": 0, "order_by": "sort_name", "search": "hero", "favorite": True}

    response = await ws(hass, hass_ws_client, "library/list", media_type="radio")
    assert not response["success"]


async def test_tracks_carry_what_mixtape_knows(
    hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    await manager.async_rate(await manager.async_song_for_uri("library://track/1"), 80)
    fake_ma.answers["music/search"] = {"tracks": [CATALOG_TRACK, UNKNOWN_TRACK], "albums": [ALBUM], "radio": [{"x": 1}]}
    response = await ws(hass, hass_ws_client, "library/search", query="heroes")
    assert response["success"], response
    result = response["result"]
    assert set(result) == {"track", "album", "artist", "playlist"}
    known, unknown = result["track"]
    # The catalog track is the song that is in the library under another id
    assert (known["rating"], known["favorite"], known["in_library"]) == (80, True, True)
    assert known["song_id"] is not None
    assert (unknown["rating"], unknown["favorite"], unknown["in_library"], unknown["song_id"]) == (
        None,
        False,
        False,
        None,
    )
    assert result["album"][0]["title"] == "Heroes"

    assert (await ws(hass, hass_ws_client, "library/search", query="  "))["result"]["track"] == []


async def test_open_an_album_and_an_artist(
    hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.answers["music/albums/album_tracks"] = [fake_ma.tracks["1"]]
    response = await ws(hass, hass_ws_client, "library/open", media_type="album", item_id="28", provider="library")
    assert response["success"], response
    assert [track["title"] for track in response["result"]["tracks"]] == ["Heroes"]
    assert fake_ma.commands[-1] == (
        "music/albums/album_tracks",
        {"item_id": "28", "provider_instance_id_or_domain": "library"},
    )

    fake_ma.answers["music/artists/artist_albums"] = [ALBUM]
    fake_ma.answers["music/artists/artist_tracks"] = [fake_ma.tracks["1"]]
    response = await ws(hass, hass_ws_client, "library/open", media_type="artist", item_id="7", provider="library")
    assert set(response["result"]) == {"albums", "tracks"}

    response = await ws(hass, hass_ws_client, "library/open", media_type="track", item_id="1", provider="library")
    assert not response["success"]


async def test_album_and_artists_of_a_song(
    hass: HomeAssistant, manager, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    # Music Assistant sends album and artists of a track as short mappings: the URIs are made from them
    fake_ma.answers["music/item_by_uri"] = {
        **fake_ma.tracks["1"],
        "album": {"item_id": "28", "provider": "library", "name": "Heroes", "media_type": "album"},
        "artists": [
            {"item_id": "7", "provider": "library", "name": "David Bowie"},
            {"item_id": "9", "provider": "library", "name": "Brian Eno"},
        ],
    }
    response = await ws(hass, hass_ws_client, "library/related", uri="library://track/1")
    assert response["success"], response
    album, artists = response["result"]["album"], response["result"]["artists"]
    assert (album["media_type"], album["item_id"], album["provider"], album["uri"]) == (
        "album",
        "28",
        "library",
        "library://album/28",
    )
    assert [(artist["title"], artist["uri"]) for artist in artists] == [
        ("David Bowie", "library://artist/7"),
        ("Brian Eno", "library://artist/9"),
    ]
    # A track without an album, or one Music Assistant does not know, is no error
    fake_ma.answers["music/item_by_uri"] = {**fake_ma.tracks["1"], "album": None}
    response = await ws(hass, hass_ws_client, "library/related", uri="library://track/1")
    assert response["result"]["album"] is None and len(response["result"]["artists"]) == 1
    fake_ma.answers["music/item_by_uri"] = None
    response = await ws(hass, hass_ws_client, "library/related", uri="apple_music://track/x")
    assert response["result"] == {"album": None, "artists": []}
