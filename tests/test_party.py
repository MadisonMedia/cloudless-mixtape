"""The party view: what the Party plugin says, and which songs guests asked for."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
import pytest

from custom_components.cloudless_mixtape.core.models import PartyInfo
from custom_components.cloudless_mixtape.ma.backend import parse_party, parse_queue_item
from custom_components.cloudless_mixtape.ma.client import ERROR_INVALID_COMMAND, MAError

from .conftest import FakeMusicAssistant, ma_track, settle
from .test_extras import PLAYER, playing, ws

__all__ = ["playing"]

CONFIG = {
    "karaoke_mode": True,
    "highlight_ahead": False,
    "anti_burn_in": False,
    "enable_add_queue": True,
    "enable_boost": False,
    "request_badge_color": "#2D6A4F",
    "boost_badge_color": "red;x",
    "party_name": " Silvester ",
    "qr_text": None,
}


def _fail(code: int):
    def answer(_args):
        raise MAError(code, "Nope")

    return answer


def test_parse_party() -> None:
    party = parse_party(CONFIG, "https://music.example.com/?join=ABC", "kitchen")
    assert (party.url, party.queue_id) == ("https://music.example.com/?join=ABC", "kitchen")
    assert (party.name, party.text) == ("Silvester", "")
    assert (party.karaoke, party.lyrics_ahead, party.burn_in_guard) == (True, False, False)
    assert (party.can_add, party.can_boost) == (True, False)
    # only colours get through to the page
    assert (party.request_color, party.boost_color) == ("#2D6A4F", "")
    assert parse_party(None, "javascript:alert(1)", None) == PartyInfo()


def test_guest_marks() -> None:
    item = {"queue_item_id": "q1", "name": "Song"}
    assert parse_queue_item(item).guest is None
    assert parse_queue_item({**item, "extra_attributes": {"party_guest": True}}).guest == "request"
    assert parse_queue_item({**item, "extra_attributes": {"party_guest": True, "party_boosted": True}}).guest == "boost"


async def test_party_command(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client) -> None:
    fake_ma.answers["party/config"] = CONFIG
    fake_ma.answers["party/url"] = "https://music.example.com/?join=ABC"
    fake_ma.answers["party/player"] = "kitchen"
    result = (await ws(hass, hass_ws_client, "party"))["result"]
    assert result["player_id"] == "kitchen"
    assert result["url"].endswith("join=ABC")
    assert result["name"] == "Silvester"

    # guests have no access: the view goes without a code
    fake_ma.answers["party/url"] = fake_ma.answers["party/player"] = None
    result = (await ws(hass, hass_ws_client, "party"))["result"]
    assert (result["url"], result["player_id"]) == (None, None)


@pytest.mark.parametrize(("code", "success"), [(ERROR_INVALID_COMMAND, True), (7, False)])
async def test_party_without_the_plugin(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client, code: int, success: bool
) -> None:
    fake_ma.answers["party/config"] = _fail(code)
    response = await ws(hass, hass_ws_client, "party")
    assert response["success"] is success
    if success:
        assert response["result"] is None
    else:
        assert response["error"]["code"] == "backend_failed"


async def test_requests_stay_ahead_of_rotation(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    for number in range(3, 30):
        fake_ma.add(ma_track(number, f"Song {number}", [f"Artist {number}"]))
    await playing.async_sync()
    assert (await ws(hass, hass_ws_client, "rotation/start", player_id=PLAYER, upcoming="replace"))["success"]

    # as the Party plugin puts them in: right behind the current song
    items = fake_ma.queue_items["kitchen"]
    current = fake_ma.queues["kitchen"]["current_index"]
    wish, boost = fake_ma._make_items(["library://track/28", "library://track/29"])
    wish["extra_attributes"] = {"party_guest": True}
    boost["extra_attributes"] = {"party_guest": True, "party_boosted": True}
    items[current + 1 : current + 1] = [boost, wish]
    fake_ma._refresh("kitchen")
    await settle(hass)

    queue = (await ws(hass, hass_ws_client, "queue", player_id=PLAYER))["result"]
    assert [entry["guest"] for entry in queue["items"][:3]] == ["boost", "request", None]
    assert [entry["auto"] for entry in queue["items"][:3]] == [False, False, True]
    assert playing.engine.session("kitchen") is not None

    fake_ma.advance("kitchen")
    await settle(hass)
    queue = (await ws(hass, hass_ws_client, "queue", player_id=PLAYER))["result"]
    assert queue["current_guest"] == "boost"
    assert [entry["guest"] for entry in queue["items"][:2]] == ["request", None]
