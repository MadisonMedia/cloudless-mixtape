"""Lyrics, the sleep timer, "More like this", playlists, the library and the start view."""

from __future__ import annotations

from itertools import pairwise
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.lyrics import parse_lrc, strip_lrc
from custom_components.cloudless_mixtape.ma.client import MAError
from custom_components.cloudless_mixtape.manager import LRCLIB_URL

from .conftest import FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"
LRC = "[ar:David Bowie]\n[00:12.50]I, I will be king\n[00:20.00][01:05.2]And you, you will be queen\n[00:30]\n"


@pytest.fixture
async def playing(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], album="Heroes", duration=371))
    fake_ma.add(ma_track(2, "Low", ["David Bowie"]))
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


def test_parse_lrc() -> None:
    assert parse_lrc(LRC) == [
        (12.5, "I, I will be king"),
        (20.0, "And you, you will be queen"),
        (30.0, ""),
        (65.2, "And you, you will be queen"),
    ]
    assert parse_lrc("Just words\nwithout times") == []
    assert parse_lrc(None) == []
    assert strip_lrc(LRC) == "I, I will be king\nAnd you, you will be queen"


async def test_lyrics_from_music_assistant(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.answers["music/item_by_uri"] = {**fake_ma.tracks["1"], "metadata": {"lyrics": None, "lrc_lyrics": LRC}}
    response = await ws(hass, hass_ws_client, "lyrics", player_id=PLAYER)
    assert response["success"], response
    result = response["result"]
    assert result["source"] == "backend"
    assert result["synced"][0] == [12.5, "I, I will be king"]
    assert result["plain"].startswith("I, I will be king")

    # asked once, then remembered
    await ws(hass, hass_ws_client, "lyrics", player_id=PLAYER)
    assert [command for command, _ in fake_ma.commands].count("music/item_by_uri") == 1


async def test_lyrics_from_lrclib_only_when_allowed(
    hass: HomeAssistant, aioclient_mock, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.answers["music/item_by_uri"] = fake_ma.tracks["1"]
    fake_ma.answers["metadata/get_track_lyrics"] = [None, None]
    aioclient_mock.get(LRCLIB_URL, json={"plainLyrics": "I, I will be king", "syncedLyrics": LRC})

    result = (await ws(hass, hass_ws_client, "lyrics", player_id=PLAYER, online=False))["result"]
    assert result["source"] is None and result["synced"] is None and result["plain"] is None
    assert aioclient_mock.call_count == 0

    result = (await ws(hass, hass_ws_client, "lyrics", player_id=PLAYER))["result"]
    assert result["source"] == "lrclib"
    assert len(result["synced"]) == 4
    url = str(aioclient_mock.mock_calls[0][1])
    assert "track_name=Heroes" in url and "artist_name=David+Bowie" in url and "duration=371" in url


async def test_sleep_timer(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client) -> None:
    response = await ws(hass, hass_ws_client, "sleep", player_id=PLAYER, minutes=30)
    assert response["result"]["sleep_until"] == 4_000_000_000.0 + 1800
    assert playing.player_state("kitchen")["sleep_until"] == 4_000_000_000.0 + 1800
    response = await ws(hass, hass_ws_client, "sleep", player_id=PLAYER, minutes=0)
    assert response["result"]["sleep_until"] is None
    assert playing.player_state("kitchen")["sleep_until"] is None
    assert "kitchen" not in fake_ma.sleep


def similar(*item_ids: str) -> list[dict]:
    """Similar tracks the way a provider sends them."""
    return [
        {
            "media_type": "track",
            "item_id": item_id,
            "provider": "apple_music",
            "name": f"Song {item_id}",
            "uri": f"apple_music://track/{item_id}",
        }
        for item_id in item_ids
    ]


async def test_radio_keeps_the_song_that_plays_and_rotation_goes_on(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    assert (await ws(hass, hass_ws_client, "rotation/start", player_id=PLAYER))["success"]
    fake_ma.answers["music/tracks/similar_tracks"] = similar("a1", "a2", "a3")
    current = fake_ma.queues["kitchen"]["current_item"]["queue_item_id"]
    waiting = fake_ma.upcoming("kitchen")
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER)
    assert response["success"], response
    assert response["result"]["added"] == 3
    assert response["result"]["item_ids"] == fake_ma.upcoming("kitchen")[:3]
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "music/tracks/similar_tracks")
    assert (args["item_id"], args["provider_instance_id_or_domain"], args["limit"]) == ("1", "library", 25)
    _, args = next(
        entry
        for entry in fake_ma.commands
        if entry[0] == "player_queues/play_media" and "apple_music://track/a1" in entry[1]["media"]
    )
    assert "radio_mode" not in args
    # Next by default: the song that plays goes on, nothing that waits is taken away
    assert args["option"] == "next"
    assert fake_ma.queues["kitchen"]["current_item"]["queue_item_id"] == current
    assert set(waiting) <= set(fake_ma.upcoming("kitchen"))
    await settle(hass)
    assert playing.player_state("kitchen")["rotation"] is not None


async def test_radio_plays_at_once_or_at_the_end_and_can_stay_in_the_library(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.play_media("kitchen", ["library://track/2"] * 12, "add")
    waiting = len(fake_ma.upcoming("kitchen"))
    fake_ma.answers["music/tracks/similar_tracks"] = [*similar("a1"), fake_ma.tracks["1"], fake_ma.tracks["2"]]
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER, source="library", mode="end")
    # the song that plays is not drawn again, and the provider's track is not in the library
    assert response["result"]["added"] == 1
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "player_queues/play_media")
    assert (args["option"], args["media"]) == ("add", ["library://track/2"])
    assert response["result"]["item_ids"] == fake_ma.upcoming("kitchen")[-1:]
    assert len(fake_ma.upcoming("kitchen")) == waiting + 1

    fake_ma.answers["music/tracks/similar_tracks"] = similar("a7")
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER, mode="play")
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "player_queues/play_media")
    assert args["option"] == "play"
    assert fake_ma.queues["kitchen"]["current_item"]["queue_item_id"] == response["result"]["item_ids"][0]
    # the song that played gives way, everything that waited stays
    assert len(fake_ma.upcoming("kitchen")) == waiting + 1

    fake_ma.answers["music/tracks/similar_tracks"] = [fake_ma.tracks["1"]]
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER, uri="library://track/1")
    assert response["error"]["code"] == "no_similar"


async def test_radio_brings_hits_of_similar_artists_and_artists_take_turns(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    def artist(item_id: str, name: str) -> dict:
        return {
            "media_type": "artist",
            "item_id": item_id,
            "provider": "apple_music",
            "name": name,
            "uri": f"apple_music://artist/{item_id}",
        }

    def tracks_of(name: str, *item_ids: str) -> list[dict]:
        return [
            {**entry, "name": f"{name} {entry['item_id']}", "artists": [{"name": name}]} for entry in similar(*item_ids)
        ]

    fake_ma.answers["music/tracks/similar_tracks"] = tracks_of("Iggy Pop", "s1")
    fake_ma.answers["music/artists/similar_artists"] = [artist(f"a{n}", f"Artist {n}") for n in range(1, 11)]
    top = {f"a{n}": tracks_of(f"Artist {n}", *(f"t{n}-{k}" for k in range(5))) for n in range(1, 11)}
    # the artist of the song itself: the song again, and more of theirs
    top["0"] = [*tracks_of("David Bowie", "own1", "own2", "own3"), {**fake_ma.tracks["1"]}]
    fake_ma.answers["music/artists/top_tracks"] = lambda args: top.get(args["item_id"], [])
    fake_ma.answers["music/item_by_uri"] = lambda args: (
        {**fake_ma.tracks["1"], "artists": [{"item_id": "0", "provider": "apple_music", "name": "David Bowie"}]}
    )

    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER, mode="end")
    assert response["success"], response
    # the picks are shuffled, so find them by their size rather than by one track that may be cut off
    _, args = next(
        entry for entry in fake_ma.commands if entry[0] == "player_queues/play_media" and len(entry[1]["media"]) > 10
    )
    media = args["media"]
    # One similar track, three hits of each of eight similar artists and two more of the song's own
    # artist make 27; the first 25 come
    assert len(media) == 25
    assert len(set(media)) == len(media)
    assert "library://track/1" not in media
    artist_of = {entry["uri"]: entry["artists"][0]["name"] for tracks in top.values() for entry in tracks}
    artist_of["apple_music://track/s1"] = "Iggy Pop"
    names = [artist_of[uri] for uri in media]
    assert names.count("David Bowie") <= 2
    assert all(count <= 3 for count in (names.count(f"Artist {n}") for n in range(1, 11)))
    assert all(a != b for a, b in pairwise(names))
    asked = [entry[1]["item_id"] for entry in fake_ma.commands if entry[0] == "music/artists/top_tracks"]
    assert sorted(asked) == sorted(["0", *(f"a{n}" for n in range(1, 9))])


async def test_radio_goes_on_when_the_provider_does_not_answer(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    def broken(args):
        raise MAError(999, "Not supported")

    fake_ma.answers["music/tracks/similar_tracks"] = similar("a1", "a2")
    fake_ma.answers["music/artists/similar_artists"] = broken
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER)
    assert response["success"], response
    assert response["result"]["added"] == 2

    fake_ma.answers["music/tracks/similar_tracks"] = broken
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER)
    assert response["error"]["code"] == "no_similar"


async def test_radio_starts_playing_when_nothing_plays(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.queues["kitchen"]["state"] = "idle"
    fake_ma.answers["music/tracks/similar_tracks"] = similar("a1", "a2")
    response = await ws(hass, hass_ws_client, "radio", player_id=PLAYER, uri="apple_music://track/x9", mode="end")
    assert response["result"]["added"] == 2
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "music/tracks/similar_tracks")
    assert (args["item_id"], args["provider_instance_id_or_domain"]) == ("x9", "apple_music")
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "player_queues/play_media")
    assert args["option"] == "replace"


async def test_recently_played_and_add_to_library(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    fake_ma.answers["music/recently_played_items"] = [
        {
            "media_type": "playlist",
            "item_id": "4",
            "provider": "library",
            "name": "Morning",
            "uri": "library://playlist/4",
            "image": {"type": "thumb", "path": "https://img.example/p.jpg", "remotely_accessible": True},
        },
        {"media_type": "track", "item_id": "1", "provider": "library", "name": "skip me"},
    ]
    result = (await ws(hass, hass_ws_client, "library/recent"))["result"]
    assert [(item["title"], item["image"]) for item in result] == [("Morning", "https://img.example/p.jpg")]

    fake_ma.answers["music/library/add_item"] = {}
    response = await ws(hass, hass_ws_client, "library/add", uri="apple_music://album/9")
    assert response["result"] == {"uri": None}
    assert fake_ma.commands[-1] == ("music/library/add_item", {"item": "apple_music://album/9"})
    fake_ma.answers["music/library/add_item"] = {"provider": "library", "uri": "library://album/12"}
    response = await ws(hass, hass_ws_client, "library/add", uri="apple_music://album/9")
    assert response["result"] == {"uri": "library://album/12"}


async def test_remove_from_library_keeps_the_song(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    await playing.async_rate(await playing.async_song_for_uri("library://track/2"), 80)
    fake_ma.answers["music/item_by_uri"] = {
        **fake_ma.tracks["2"],
        "provider_mappings": [
            {"item_id": "2", "provider_domain": "builtin", "provider_instance": "builtin"},
            {"item_id": "i.Low", "provider_domain": "apple_music", "provider_instance": "apple_music--abc"},
        ],
    }
    response = await ws(hass, hass_ws_client, "library/remove", uri="library://track/2")
    assert response["success"], response
    assert response["result"] == {"restore_uri": "apple_music--abc://track/i.Low"}
    assert ("music/library/remove_item", {"media_type": "track", "library_item_id": 2, "recursive": False}) in (
        fake_ma.commands
    )
    song_id = await playing.async_song_for_uri("library://track/2")
    song = playing.library.get_song(song_id)
    assert (song["in_library"], song["rating"]) == (False, 80)

    response = await ws(hass, hass_ws_client, "library/remove", uri="library://album/5")
    assert ("music/library/remove_item", {"media_type": "album", "library_item_id": 5, "recursive": True}) in (
        fake_ma.commands
    )
    response = await ws(hass, hass_ws_client, "library/remove", uri="library://playlist/5")
    assert response["error"]["code"] == "unsupported"
    response = await ws(hass, hass_ws_client, "library/remove", uri="apple_music://track/nothing")
    assert response["error"]["code"] == "not_in_library"


async def test_playlists_can_be_created_and_additions_taken_back(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    response = await ws(hass, hass_ws_client, "library/create_playlist", name="  Mixtape / Test ")
    assert response["success"], response
    playlist = response["result"]
    assert (playlist["title"], playlist["uri"], playlist["media_type"]) == (
        "Mixtape - Test",
        "library://playlist/1",
        "playlist",
    )
    _, args = next(entry for entry in reversed(fake_ma.commands) if entry[0] == "music/playlists/create_playlist")
    assert args["provider_instance_or_domain"] == "builtin"

    uris = ["library://track/1", "library://track/2", "library://track/1"]
    assert (await ws(hass, hass_ws_client, "library/add_to_playlist", playlist_id="1", uris=uris))["success"]
    response = await ws(
        hass, hass_ws_client, "library/remove_from_playlist", playlist_id="1", uris=["library://track/1"]
    )
    assert response["result"] == {"removed": 1}
    assert fake_ma.playlists["1"] == ["library://track/1", "library://track/2"]
    response = await ws(
        hass, hass_ws_client, "library/remove_from_playlist", playlist_id="1", uris=["library://track/9"]
    )
    assert response["result"] == {"removed": 0}
    assert (await ws(hass, hass_ws_client, "library/create_playlist", name="   "))["error"]["code"] == "no_name"


async def test_queue_add_names_the_new_items(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    response = await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/2"] * 2)
    assert response["success"], response
    ids = response["result"]["item_ids"]
    assert ids == fake_ma.upcoming("kitchen")[-2:]
    response = await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/1"], mode="next")
    assert response["result"]["item_ids"] == fake_ma.upcoming("kitchen")[:1]
    response = await ws(hass, hass_ws_client, "queue/add", player_id=PLAYER, uris=["library://track/1"], position=2)
    assert response["result"]["item_ids"] == [fake_ma.upcoming("kitchen")[2]]


async def test_lyrics_offset_per_player(hass: HomeAssistant, playing, hass_ws_client) -> None:
    assert playing.player_state("kitchen")["lyrics_offset"] == 0
    response = await ws(hass, hass_ws_client, "lyrics/offset", player_id=PLAYER, seconds=1.26)
    assert response["result"] == {"seconds": 1.3}
    assert playing.player_state("kitchen")["lyrics_offset"] == 1.3
    assert (await ws(hass, hass_ws_client, "lyrics/offset", player_id=PLAYER, seconds=11))["success"] is False
    # kept across a restart
    await hass.config_entries.async_reload(playing.entry.entry_id)
    await settle(hass)
    assert playing.entry.runtime_data.player_state("kitchen")["lyrics_offset"] == 1.3
    await ws(hass, hass_ws_client, "lyrics/offset", player_id=PLAYER, seconds=0)
    assert playing.entry.runtime_data.player_state("kitchen")["lyrics_offset"] == 0


async def test_snapshot_names_the_card_version(hass: HomeAssistant, playing) -> None:
    version = playing.snapshot()["frontend_version"]
    assert isinstance(version, str) and len(version) == 10


async def test_groups_are_kept_under_a_name(hass: HomeAssistant, playing, hass_ws_client) -> None:
    assert playing.snapshot()["saved_groups"] == []
    response = await ws(
        hass,
        hass_ws_client,
        "groups/save",
        name="  Erdgeschoss ",
        members=["media_player.kitchen", "media_player.bath", "media_player.kitchen", "light.lamp"],
    )
    assert response["success"], response
    group = response["result"]
    assert (group["name"], group["members"]) == ("Erdgeschoss", ["media_player.kitchen", "media_player.bath"])
    assert playing.snapshot()["saved_groups"] == [group]

    # one player is not a group
    response = await ws(hass, hass_ws_client, "groups/save", name="Solo", members=["media_player.kitchen", "light.x"])
    assert response["error"]["code"] == "bad_group"

    # renaming keeps the id and the place
    second = (await ws(hass, hass_ws_client, "groups/save", name="Oben", members=["media_player.a", "media_player.b"]))[
        "result"
    ]
    renamed = (
        await ws(hass, hass_ws_client, "groups/save", group_id=group["id"], name="Unten", members=group["members"])
    )["result"]
    assert [entry["name"] for entry in (await ws(hass, hass_ws_client, "groups"))["result"]] == ["Unten", "Oben"]
    assert renamed["id"] == group["id"]

    # kept across a restart
    await hass.config_entries.async_reload(playing.entry.entry_id)
    await settle(hass)
    assert [entry["id"] for entry in playing.entry.runtime_data.saved_groups] == [group["id"], second["id"]]

    # deleting answers with the group, so it can be taken back
    response = await ws(hass, hass_ws_client, "groups/delete", group_id=second["id"])
    assert response["result"] == second
    assert [entry["id"] for entry in playing.entry.runtime_data.saved_groups] == [group["id"]]
    assert (await ws(hass, hass_ws_client, "groups/delete", group_id="nope"))["result"] is None

    # using a group notes when, and renaming keeps that time
    with patch("custom_components.cloudless_mixtape.manager.time.time", return_value=2_000_000_000):
        assert (await ws(hass, hass_ws_client, "groups/use", group_id=group["id"]))["success"]
    assert playing.entry.runtime_data.saved_groups[0]["last_used"] == 2_000_000_000
    await ws(hass, hass_ws_client, "groups/save", group_id=group["id"], name="Unten 2", members=group["members"])
    assert playing.entry.runtime_data.saved_groups[0]["last_used"] == 2_000_000_000
    assert not (await ws(hass, hass_ws_client, "groups/use", group_id="nope"))["success"]
