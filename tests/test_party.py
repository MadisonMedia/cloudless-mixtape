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


class PartyPlugin:
    """The Party plugin as far as Mixtape changes it."""

    def __init__(self, fake_ma: FakeMusicAssistant) -> None:
        self.values = {**CONFIG, "enable_guest_access": False, "player": "__auto__"}
        self.away = 0  # it is gone for so many looks after a change
        fake_ma.answers["config/providers"] = [
            {"domain": "tidal", "instance_id": "tidal--1", "enabled": True},
            {"domain": "party", "instance_id": "party", "enabled": True},
        ]
        fake_ma.answers["config/providers/save"] = self._save
        fake_ma.answers["party/config"] = self._config
        fake_ma.answers["party/url"] = lambda _args: "https://m.example.com/?join=ABC" if self.on else None
        fake_ma.answers["party/player"] = lambda _args: self.values["player"] if self.on else None

    @property
    def on(self) -> bool:
        return self.values["enable_guest_access"]

    def _save(self, args):
        assert (args["provider_domain"], args["instance_id"]) == ("party", "party")
        self.values.update(args["values"])
        self.away = 2

    def _config(self, _args):
        if self.away:
            self.away -= 1
            raise MAError(ERROR_INVALID_COMMAND, "Invalid command")
        return self.values


@pytest.fixture
def plugin(fake_ma: FakeMusicAssistant, monkeypatch) -> PartyPlugin:
    monkeypatch.setattr("custom_components.cloudless_mixtape.party.RELOAD_WAIT", 0)
    return PartyPlugin(fake_ma)


async def test_start_and_end(
    hass: HomeAssistant, playing, plugin: PartyPlugin, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    for number in range(3, 30):
        fake_ma.add(ma_track(number, f"Song {number}", [f"Artist {number}"]))
    await playing.async_sync()
    party = (await ws(hass, hass_ws_client, "party"))["result"]
    assert (party["url"], party["can_manage"], party["idle_hours"]) == (None, True, 6)

    preset = playing.presets_of(playing.main_profile)[0]["id"]
    response = await ws(hass, hass_ws_client, "party/start", player_id=PLAYER, preset=preset)
    assert response["success"], response
    assert response["result"]["url"] and response["result"]["player_id"] == "kitchen"
    assert plugin.values["party_name"] == " Silvester "  # the other settings stay
    assert playing.engine.session("kitchen").preset_id == preset
    assert len(fake_ma.queue_items["kitchen"]) >= 10

    assert (await ws(hass, hass_ws_client, "party/end"))["success"]
    assert plugin.on is False
    assert playing.engine.session("kitchen") is not None  # the music plays on


async def test_start_without_the_plugin(hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client):
    fake_ma.answers["config/providers"] = [{"domain": "party", "instance_id": "party", "enabled": False}]
    response = await ws(hass, hass_ws_client, "party/start", player_id=PLAYER)
    assert response["error"]["code"] == "party_missing"


async def test_settings(hass: HomeAssistant, playing, plugin: PartyPlugin, hass_ws_client) -> None:
    changes = {"name": " Sommer ", "karaoke": False, "can_skip": True, "idle_hours": 3}
    assert (await ws(hass, hass_ws_client, "party/settings", **changes))["success"]
    party = (await ws(hass, hass_ws_client, "party"))["result"]
    assert (party["name"], party["karaoke"], party["can_skip"], party["idle_hours"]) == ("Sommer", False, True, 3)
    assert plugin.on is False
    assert (await ws(hass, hass_ws_client, "party/settings", idle_hours=-1))["success"] is False


async def test_view_and_code_size(hass: HomeAssistant, playing, plugin: PartyPlugin, hass_ws_client) -> None:
    async def look() -> tuple:
        party = (await ws(hass, hass_ws_client, "party"))["result"]
        return party["view"], party["karaoke"], party["code_size"]

    # until a view is chosen, the plugin's karaoke decides
    assert await look() == ("karaoke", True, "medium")
    assert (await ws(hass, hass_ws_client, "party/settings", view="poster", code_size="large"))["success"]
    assert await look() == ("poster", False, "large")
    assert plugin.values["karaoke_mode"] is True
    stored = await hass.async_add_executor_job(playing.library.get_setting, "party", {})
    assert (stored["view"], stored["code_size"]) == ("poster", "large")
    # a card from before the views switches karaoke
    assert (await ws(hass, hass_ws_client, "party/settings", karaoke=True))["success"]
    assert await look() == ("karaoke", True, "large")
    for wrong in ({"view": "disco"}, {"code_size": "huge"}):
        assert (await ws(hass, hass_ws_client, "party/settings", **wrong))["success"] is False


async def test_rights(
    hass: HomeAssistant, playing, plugin: PartyPlugin, hass_ws_client, hass_read_only_access_token
) -> None:
    other = await hass_ws_client(hass, hass_read_only_access_token)

    async def ask(command: str, **args):
        await other.send_json_auto_id({"type": f"cloudless_mixtape/{command}", **args})
        return await other.receive_json()

    assert (await ask("party"))["result"]["can_manage"] is True  # everybody may at first
    assert (await ask("party/start", player_id=PLAYER))["success"]
    assert (await ask("party/rights", denied=[]))["error"]["code"] == "unauthorized"

    own = next(entry["id"] for entry in playing.profiles if not entry["main"])
    rights = await ws(hass, hass_ws_client, "party/rights", denied=[own, playing.main_profile, 999])
    assert rights["result"] == {"denied": sorted([own, playing.main_profile])}
    assert (await ask("party"))["result"]["can_manage"] is False
    for command, args in (("start", {"player_id": PLAYER}), ("end", {}), ("settings", {"name": "X"})):
        assert (await ask(f"party/{command}", **args))["error"]["code"] == "unauthorized"
    assert plugin.on is True
    assert (await ws(hass, hass_ws_client, "party/end"))["success"]  # admins always may


async def test_ends_when_unused(
    hass: HomeAssistant, playing, plugin: PartyPlugin, fake_ma: FakeMusicAssistant, hass_ws_client, monkeypatch
) -> None:
    now = [1_000_000.0]
    monkeypatch.setattr("custom_components.cloudless_mixtape.party.time.time", lambda: now[0])
    assert (await ws(hass, hass_ws_client, "party/start", player_id=PLAYER))["success"]
    party = playing.party

    async def later(hours: float) -> bool:
        now[0] += hours * 3600
        await party.async_check()
        return plugin.on

    assert await later(5)
    # a guest's request is use
    wish = fake_ma._make_items(["library://track/2"])[0]
    wish["extra_attributes"] = {"party_guest": True}
    fake_ma.queue_items["kitchen"].append(wish)
    fake_ma._refresh("kitchen")
    await settle(hass)
    assert await later(5)
    # so is moving it ahead
    wish["extra_attributes"] = {"party_guest": True, "party_boosted": True}
    fake_ma._refresh("kitchen")
    await settle(hass)
    assert await later(5)
    # and a screen that shows the party while music plays, but not a mere look at the settings
    await ws(hass, hass_ws_client, "party", watching=True)
    assert await later(5)
    await ws(hass, hass_ws_client, "party")
    assert not await later(1)

    # it is remembered over a restart, and what waits in the queue then is no new use
    assert (await ws(hass, hass_ws_client, "party/start", player_id=PLAYER))["success"]
    party.stop()
    again = type(party)(playing)
    await again.async_load()
    now[0] += 5 * 3600
    await again.async_queue_changed("kitchen")
    now[0] += 3600
    await again.async_check()
    again.stop()
    assert plugin.on is False


async def test_a_party_started_elsewhere_stays(
    hass: HomeAssistant, playing, plugin: PartyPlugin, hass_ws_client, monkeypatch
) -> None:
    plugin.values.update(enable_guest_access=True, player="kitchen")
    assert (await ws(hass, hass_ws_client, "party", watching=True))["result"]["url"]
    monkeypatch.setattr("custom_components.cloudless_mixtape.party.time.time", lambda: 9e9)
    await playing.party.async_check()
    assert plugin.on is True


async def test_never_ends_by_itself(
    hass: HomeAssistant, playing, plugin: PartyPlugin, hass_ws_client, monkeypatch
) -> None:
    assert (await ws(hass, hass_ws_client, "party/settings", idle_hours=0))["success"]
    assert (await ws(hass, hass_ws_client, "party/start", player_id=PLAYER))["success"]
    monkeypatch.setattr("custom_components.cloudless_mixtape.party.time.time", lambda: 9e9)
    await playing.party.async_check()
    assert plugin.on is True


async def test_rotation_gives_requested_songs_away(
    hass: HomeAssistant, playing, fake_ma: FakeMusicAssistant, hass_ws_client
) -> None:
    for number in range(3, 30):
        fake_ma.add(ma_track(number, f"Song {number}", [f"Artist {number}"]))
    await playing.async_sync()
    assert (await ws(hass, hass_ws_client, "rotation/start", player_id=PLAYER, upcoming="replace"))["success"]

    # a guest asks for the very next song of Rotation, then another one for a new song
    items = fake_ma.queue_items["kitchen"]
    following = fake_ma.queues["kitchen"]["current_index"] + 1
    first = items[following]
    first["extra_attributes"] = {"party_guest": True}
    fake_ma._refresh("kitchen")
    await settle(hass)
    known = {item["media_item"]["uri"] for item in items}
    new = next(track["uri"] for track in fake_ma.tracks.values() if track["uri"] not in known)
    second = fake_ma._make_items([new])[0]
    second["extra_attributes"] = {"party_guest": True}
    items.insert(following + 1, second)
    fake_ma._refresh("kitchen")
    await settle(hass)

    queue = (await ws(hass, hass_ws_client, "queue", player_id=PLAYER))["result"]
    waiting = [first["queue_item_id"], second["queue_item_id"]]
    assert [entry["item_id"] for entry in queue["items"][:2]] == waiting  # in the order they asked
    assert [entry["auto"] for entry in queue["items"][:3]] == [False, False, True]
