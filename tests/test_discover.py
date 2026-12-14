"""Rotation that something else interrupted, the token warning, following artists, discovering, playing shuffled."""

from __future__ import annotations

from datetime import UTC, datetime, timedelta
import hashlib
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.library import Library
from custom_components.cloudless_mixtape.repairs import async_create_fix_flow

from .conftest import TOKEN, FakeMusicAssistant, ma_track, settle

PLAYER = "media_player.kitchen"


@pytest.fixture
async def playing(hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant):
    """Twenty songs, Heroes plays in the kitchen."""
    fake_ma.add(ma_track(1, "Heroes", ["David Bowie"], album="Heroes", provider_id="a1"))
    for number in range(2, 21):
        fake_ma.add(ma_track(number, f"Song {number}", [f"Artist {number % 4}"], provider_id=f"a{number}"))
    fake_ma.add_queue("kitchen", "Kitchen")
    fake_ma.play_media("kitchen", ["library://track/1", "library://track/2"], "replace")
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


def queue_uris(fake_ma: FakeMusicAssistant) -> list[str]:
    return [item["media_item"]["uri"] for item in fake_ma.queue_items["kitchen"]]


async def test_an_interrupted_rotation_can_go_on_or_come_back(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    assert (await send(hass, client, "rotation/start", player_id=PLAYER))["success"]
    fake_ma.advance("kitchen")  # the queue moves on, Rotation looks at it again
    await settle(hass)
    session = playing.engine.session("kitchen")
    index = fake_ma.queues["kitchen"]["current_index"]
    before = [
        (item["media_item"]["uri"], item["queue_item_id"] in set(session.auto_items))
        for item in fake_ma.queue_items["kitchen"][index:]
    ]
    assert any(ours for _, ours in before)

    # Somebody plays an album in the Music Assistant app
    fake_ma.play_media("kitchen", ["apple_music://track/x1", "apple_music://track/x2"], "replace")
    await settle(hass)
    state = playing.player_state("kitchen")
    assert state["rotation"] is None
    assert state["interrupted"]["undo"] is True and state["interrupted"]["profile_id"] == playing.main_profile

    # Undo: the queue from before comes back, and what was Rotation's stays Rotation's
    response = await send(hass, client, "rotation/resume", player_id=PLAYER, restore=True)
    assert response["success"], response
    assert queue_uris(fake_ma)[: len(before)] == [uri for uri, _ in before]
    session = playing.engine.session("kitchen")
    ours = set(session.auto_items)
    restored = [item["queue_item_id"] in ours for item in fake_ma.queue_items["kitchen"][: len(before)]]
    assert restored[1:] == [flag for _, flag in before][1:]
    assert playing.player_state("kitchen")["interrupted"] is None

    # Replaced again: going on keeps the album in front, the mix comes after it
    fake_ma.play_media("kitchen", ["apple_music://track/x1", "apple_music://track/x2"], "replace")
    await settle(hass)
    response = await send(hass, client, "rotation/resume", player_id=PLAYER)
    assert response["success"], response
    assert queue_uris(fake_ma)[:2] == ["apple_music://track/x1", "apple_music://track/x2"]
    assert len(fake_ma.upcoming("kitchen")) >= 10
    assert playing.player_state("kitchen")["rotation"] is not None

    # Too late for the old queue, and forgetting it
    fake_ma.play_media("kitchen", ["apple_music://track/x3"], "replace")
    await settle(hass)
    playing.engine._interrupted["kitchen"]["at"] -= 700
    assert playing.player_state("kitchen")["interrupted"]["undo"] is False
    response = await send(hass, client, "rotation/resume", player_id=PLAYER, restore=True)
    assert response["error"]["code"] == "too_late"
    assert (await send(hass, client, "rotation/dismiss", player_id=PLAYER))["success"]
    assert playing.player_state("kitchen")["interrupted"] is None
    assert (await send(hass, client, "rotation/resume", player_id=PLAYER))["error"]["code"] == "nothing_to_resume"

    # Stopping on purpose is no interruption
    assert (await send(hass, client, "rotation/start", player_id=PLAYER))["success"]
    assert (await send(hass, client, "rotation/stop", player_id=PLAYER))["success"]
    fake_ma.play_media("kitchen", ["apple_music://track/x4"], "replace")
    await settle(hass)
    assert playing.player_state("kitchen")["interrupted"] is None


async def test_the_interruption_outlives_a_restart(
    hass: HomeAssistant, playing, entry: MockConfigEntry, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    assert (await send(hass, client, "rotation/start", player_id=PLAYER))["success"]
    fake_ma.play_media("kitchen", ["apple_music://track/x1"], "replace")
    await settle(hass)
    assert await hass.config_entries.async_reload(entry.entry_id)
    await settle(hass)
    assert entry.runtime_data.player_state("kitchen")["interrupted"] is not None


def token_entry(days: float) -> dict:
    expires = datetime.now(UTC) + timedelta(days=days)
    return {"token_hash": hashlib.sha256(TOKEN.encode()).hexdigest(), "expires_at": expires.isoformat()}


async def test_a_token_that_runs_out_soon_is_a_repair(
    hass: HomeAssistant, entry: MockConfigEntry, fake_ma: FakeMusicAssistant
) -> None:
    fake_ma.tokens = [{"token_hash": "other", "expires_at": datetime.now(UTC).isoformat()}, token_entry(20)]
    assert await hass.config_entries.async_setup(entry.entry_id)
    await settle(hass)
    manager = entry.runtime_data
    issue = ir.async_get(hass).async_get_issue(DOMAIN, "token_expiring")
    assert issue is not None and issue.severity == ir.IssueSeverity.WARNING and issue.is_fixable
    assert issue.translation_placeholders["days"] in ("19", "20")
    assert manager.snapshot()["token_expires"] == manager.token_expires

    fake_ma.tokens = [token_entry(3)]
    await manager._async_check_token()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "token_expiring").severity == ir.IssueSeverity.ERROR

    # Fixing it opens the sign-in for the new token
    flow = await async_create_fix_flow(hass, "token_expiring", {"entry_id": entry.entry_id})
    flow.hass = hass
    assert (await flow.async_step_init())["type"] == "form"
    assert (await flow.async_step_confirm({}))["type"] == "create_entry"
    await hass.async_block_till_done()
    assert any(
        flow["context"]["source"] == "reauth" for flow in hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    )

    fake_ma.tokens = [token_entry(200)]
    await manager._async_check_token()
    assert ir.async_get(hass).async_get_issue(DOMAIN, "token_expiring") is None
    assert await hass.config_entries.async_unload(entry.entry_id)


def test_releases_count_as_new_only_after_the_first_look(library: Library) -> None:
    library.follow("Kraftklub", "apple_music://artist/145", "library://artist/7")
    year = datetime.fromtimestamp(library.clock["now"], UTC).year
    old = {"uri": "apple_music://album/1", "name": "KARGO", "year": year - 4, "album_type": "album"}
    recent = {"uri": "apple_music://album/2", "name": "Sterben", "year": year, "album_type": "album"}
    assert library.record_releases("apple_music://artist/145", [old, recent], year) == []
    assert [release["name"] for release in library.new_releases()] == ["Sterben"]
    library.clock["now"] += 86400
    fresh = {"uri": "apple_music://album/3", "name": "Unsterblich", "year": year, "album_type": "single"}
    assert [release["name"] for release in library.record_releases("apple_music://artist/145", [old, fresh], year)] == [
        "Unsterblich"
    ]
    assert [release["name"] for release in library.announced_since(1, library.clock["now"] - 10)] == ["Unsterblich"]
    assert library.follows()[0]["new_releases"] == 2

    # Following again by name is the same artist; an automatic one that was taken away stays away
    assert library.follow_state("library://artist/7")["name"] == "Kraftklub"
    assert library.follow_state("", "kraftklub ") is not None
    auto = library.follow("Selig", "apple_music://artist/9", auto=True)
    library.unfollow(auto["id"])
    assert library.follow_state("apple_music://artist/9") is None
    library.follow("Selig", "apple_music://artist/9", auto=True)
    assert [entry["name"] for entry in library.follows()] == ["Kraftklub"]


async def test_following_artists(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client) -> None:
    year = datetime.now(UTC).year
    albums = {
        "145": [
            {
                "uri": "apple_music://album/1",
                "name": "KARGO",
                "year": year - 4,
                "album_type": "album",
                "media_type": "album",
            },
            {
                "uri": "apple_music://album/2",
                "name": "Sterben",
                "year": year,
                "album_type": "album",
                "media_type": "album",
            },
        ]
    }
    artist = {
        "media_type": "artist",
        "item_id": "7",
        "provider": "library",
        "name": "Kraftklub",
        "uri": "library://artist/7",
        "provider_mappings": [
            {"provider_domain": "apple_music", "provider_instance": "apple_music--abc", "item_id": "Kraftklub"},
            {"provider_domain": "apple_music", "provider_instance": "apple_music--abc", "item_id": "145"},
        ],
    }

    def item(args):
        if args["uri"] == "library://artist/7":
            return artist
        track = fake_ma.tracks.get(args["uri"].rsplit("/", 1)[1])
        if track is None:
            return None
        name = track["artists"][0]["name"]
        return {**track, "artists": [{"item_id": name, "provider": "apple_music", "name": name}]}

    fake_ma.answers["music/item_by_uri"] = item
    fake_ma.answers["music/artists/artist_albums"] = lambda args: albums.get(args["item_id"], [])
    client = await hass_ws_client(hass)

    followed = await send(hass, client, "follow/add", uri="library://artist/7")
    assert followed["success"], followed
    assert (followed["result"]["name"], followed["result"]["uri"]) == ("Kraftklub", "apple_music--abc://artist/145")
    assert followed["result"]["new_releases"] == 1  # this year's album shows as new
    state = await send(hass, client, "follow/state", uri="library://artist/7")
    assert state["result"] == {"following": True, "follow_id": followed["result"]["id"]}

    discovered = (await send(hass, client, "discover"))["result"]
    (row,) = [row for row in discovered["rows"] if row["id"] == "new_releases"]
    assert [entry["title"] for entry in row["items"]] == ["Sterben"]
    assert row["items"][0]["artists"] == ["Kraftklub"] and row["items"][0]["media_type"] == "album"

    # Kinds of rows can be hidden, and come back at once
    families = ["new_releases", "provider", "similar", "fresh_tracks", "recent"]
    assert (await send(hass, client, "settings/discover"))["result"] == {"families": families, "hidden": []}
    hidden = await send(hass, client, "settings/discover", hidden=["recent", "new_releases"])
    assert hidden["result"] == {"families": families, "hidden": ["new_releases", "recent"]}
    rows = (await send(hass, client, "discover"))["result"]["rows"]
    assert not [row for row in rows if row["id"] in ("new_releases", "recent")]
    assert (await send(hass, client, "settings/discover", hidden=["nonsense"]))["success"] is False
    await send(hass, client, "settings/discover", hidden=[])
    rows = (await send(hass, client, "discover"))["result"]["rows"]
    assert [row["id"] for row in rows if row["id"] == "new_releases"] == ["new_releases"]

    # A new single turns up: the daily check tells about it
    albums["145"].append(
        {
            "uri": "apple_music://album/3",
            "name": "Unsterblich",
            "year": year,
            "album_type": "single",
            "media_type": "album",
        }
    )
    with patch("custom_components.cloudless_mixtape.manager.persistent_notification.async_create") as notify:
        checked = await send(hass, client, "follow/check")
    assert checked["result"] == {"artists": 1, "new": 1}
    notify.assert_called_once()
    assert "Kraftklub – Unsterblich" in notify.call_args.args[1]
    with patch("custom_components.cloudless_mixtape.manager.persistent_notification.async_create") as notify:
        await send(hass, client, "follow/check")
    notify.assert_not_called()  # once is enough

    # Artists with enough hearts are followed by themselves
    for number in (5, 9):  # both by "Artist 1"
        assert (await send(hass, client, "favorite", uri=f"library://track/{number}", favorite=True))["success"]
    albums["Artist 1"] = [{"uri": "apple_music://album/9", "name": "Eins", "year": 2001, "media_type": "album"}]
    artist_one = {"media_type": "artist", "item_id": "Artist 1", "provider": "apple_music", "name": "Artist 1"}
    fake_ma.answers["music/item_by_uri"] = lambda args: (
        {**artist_one, "uri": args["uri"]} if "/artist/" in args["uri"] else item(args)
    )
    assert (await send(hass, client, "follow/settings", auto_min=2))["result"] == {"auto_min": 2, "auto_rating": 0}
    await send(hass, client, "follow/check")
    listing = (await send(hass, client, "follow/list"))["result"]
    assert [(entry["name"], entry["auto"]) for entry in listing["artists"]] == [
        ("Artist 1", True),
        ("Kraftklub", False),
    ]
    assert listing["auto_min"] == 2 and listing["auto_rating"] == 0 and listing["checked_at"]
    # Stars instead of hearts, set on their own
    result = (await send(hass, client, "follow/settings", auto_rating=80))["result"]
    assert result == {"auto_min": 2, "auto_rating": 80}
    assert (await send(hass, client, "follow/list"))["result"]["auto_rating"] == 80
    assert (await send(hass, client, "follow/settings", auto_rating=70))["success"] is False

    assert (await send(hass, client, "follow/remove", follow_id=followed["result"]["id"]))["success"]
    assert (await send(hass, client, "follow/state", uri="library://artist/7"))["result"] == {"following": False}
    assert (await send(hass, client, "follow/remove", follow_id=999))["error"]["code"] == "unknown_follow"


async def test_discover_brings_the_providers_picks_and_similar_artists(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    client = await hass_ws_client(hass)
    for number in (2, 3, 6):
        await send(hass, client, "favorite", uri=f"library://track/{number}", favorite=True)
    fake_ma.answers["music/recommendations"] = [
        {"provider": "apple_music--abc", "item_id": "for_you", "name": "Sender für dich"},
        {"provider": "recommendations", "item_id": "random_albums", "name": "Random albums"},
    ]
    station = {"media_type": "playlist", "item_id": "ra.1", "provider": "apple_music--abc", "name": "Musik entdecken"}
    station["uri"] = "apple_music--abc://playlist/ra.1"
    fake_ma.answers["music/recommendations/items"] = lambda args: [station] if args["item_id"] == "for_you" else []

    def item(args):
        track = fake_ma.tracks.get(args["uri"].rsplit("/", 1)[1])
        name = track["artists"][0]["name"]
        return {**track, "artists": [{"item_id": name, "provider": "apple_music", "name": name}]}

    fake_ma.answers["music/item_by_uri"] = item
    similar = [
        {"media_type": "artist", "item_id": f"s{n}", "provider": "apple_music", "name": f"Similar {n}"}
        for n in range(1, 4)
    ] + [{"media_type": "artist", "item_id": "a1", "provider": "apple_music", "name": "Artist 1"}]
    for entry in similar:
        entry["uri"] = f"apple_music://artist/{entry['item_id']}"
    fake_ma.answers["music/artists/similar_artists"] = similar
    fake_ma.answers["music/artists/top_tracks"] = lambda args: [
        {
            "media_type": "track",
            "item_id": f"{args['item_id']}-{k}",
            "provider": "apple_music",
            "name": f"Hit {k}",
            "uri": f"apple_music://track/{args['item_id']}-{k}",
            "artists": [{"name": args["item_id"]}],
        }
        for k in range(4)
    ]

    rows = (await send(hass, client, "discover"))["result"]["rows"]
    by_id = {row["id"]: row for row in rows}
    provider = by_id["provider:apple_music--abc:for_you"]
    assert (provider["title"], provider["source"], provider["kind"]) == ("Sender für dich", "apple_music", "playlists")
    assert "provider:recommendations:random_albums" not in by_id
    similar_rows = [row for row in rows if row["id"].startswith("similar:")]
    assert similar_rows and all(row["seed"].startswith("Artist") for row in similar_rows)
    # artists of the library are left out
    assert all(entry["title"] != "Artist 1" for row in similar_rows for entry in row["items"])
    fresh = by_id["fresh_tracks"]["items"]
    assert fresh and all(not entry["in_library"] for entry in fresh)
    assert len(fresh) <= 16

    # Kept for a while; a refresh asks again
    asked = len([c for c in fake_ma.commands if c[0] == "music/recommendations"])
    await send(hass, client, "discover")
    assert len([c for c in fake_ma.commands if c[0] == "music/recommendations"]) == asked
    await send(hass, client, "discover", refresh=True)
    assert len([c for c in fake_ma.commands if c[0] == "music/recommendations"]) == asked + 1


async def test_albums_and_artists_play_shuffled(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    tracks = [fake_ma.tracks[str(number)] for number in range(1, 13)]
    fake_ma.answers["music/albums/album_tracks"] = tracks
    client = await hass_ws_client(hass)
    response = await send(
        hass, client, "queue/add", player_id=PLAYER, uris=["library://album/1"], mode="play", shuffle=True
    )
    assert response["success"], response
    _, args = [c for c in fake_ma.commands if c[0] == "player_queues/play_media"][-1]
    assert sorted(args["media"]) == sorted(track["uri"] for track in tracks)
    assert args["option"] == "replace"
    assert not fake_ma.queues["kitchen"]["shuffle_enabled"]  # Music Assistant's own shuffle stays off
