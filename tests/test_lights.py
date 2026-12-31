"""The light show in Home Assistant: start, end, interventions, the bridge, and what comes back afterwards."""

from __future__ import annotations

import asyncio
from typing import Any
from unittest.mock import patch

from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.cloudless_mixtape.const import DOMAIN
from custom_components.cloudless_mixtape.core.light_music import SongMemory
from custom_components.cloudless_mixtape.lights import SETTING_BEFORE, house
from custom_components.cloudless_mixtape.lights.hue import Bridge, HueError

from .conftest import FakeMusicAssistant, settle
from .test_extras import playing, ws

__all__ = ["playing"]

PLAYER = "kitchen"  # the queue
BRIDGE = "bridge1"
SOFA, SHELF, CEILING = "light.sofa", "light.shelf", "light.ceiling"
COLOR = {"supported_color_modes": ["color_temp", "xy"], "supported_features": 32}


class FakeBridge:
    """What the bridge of a test does, instead of HTTP."""

    def __init__(self) -> None:
        self.lights = {"rid-sofa": "ent-sofa", "rid-shelf": "ent-shelf"}
        self.busy: list[tuple[str, str]] = []
        self.pressed = False
        self.streams: list[FakeStream] = []


class FakeStream:
    hue: FakeBridge

    def __init__(self, bridge: Bridge) -> None:
        self.bridge, self.lamps, self.running, self.pictures = bridge, {}, False, []

    async def start(self, lamps: dict[str, str], take_over: bool = False) -> None:
        if self.hue.busy and not take_over:
            raise HueError("bridge_busy", self.hue.busy[0][1])
        self.hue.busy.clear()
        self.lamps, self.running = dict(lamps), True
        self.hue.streams.append(self)

    def send(self, picture: Any) -> None:
        self.pictures.append(picture)

    async def alive(self) -> bool:
        return self.running

    async def stop(self) -> None:
        self.running = False


@pytest.fixture
def hue(hass: HomeAssistant):
    fake = FakeBridge()
    FakeStream.hue = fake

    async def lights(_self: Bridge) -> dict[str, str]:
        return fake.lights

    async def streaming(_self: Bridge) -> list[tuple[str, str]]:
        return fake.busy

    async def pair(_session: Any, host: str) -> dict[str, str]:
        assert host == "192.0.2.5"
        if not fake.pressed:
            raise HueError("bridge_button")
        return {"app_key": "app", "client_key": "secret-client-key"}

    MockConfigEntry(
        domain="hue", unique_id=BRIDGE, title="Hue Bridge", data={"host": "192.0.2.5", "api_version": 2}
    ).add_to_hass(hass)
    with (
        patch.object(Bridge, "lights", lights),
        patch.object(Bridge, "streaming", streaming),
        patch("custom_components.cloudless_mixtape.lights.pair", pair),
        patch("custom_components.cloudless_mixtape.lights.show.HueStream", FakeStream),
    ):
        yield fake


@pytest.fixture
async def lights(hass: HomeAssistant, hue: FakeBridge):
    """A living room with two Hue lights, a lamp that only knows white, and what is asked of them."""
    room = ar.async_get(hass).async_create("Living room")
    registry = er.async_get(hass)
    for entity_id, unique_id, platform in (
        (SOFA, "rid-sofa", "hue"),
        (SHELF, "rid-shelf", "hue"),
        (CEILING, "m1", "matter"),
    ):
        entity = registry.async_get_or_create("light", platform, unique_id, suggested_object_id=entity_id.split(".")[1])
        registry.async_update_entity(entity.entity_id, area_id=room.id)
    hass.states.async_set(SOFA, "on", {**COLOR, "brightness": 120, "color_mode": "xy", "xy_color": (0.4, 0.3)})
    hass.states.async_set(SHELF, "off", COLOR)
    hass.states.async_set(
        CEILING,
        "on",
        {
            "supported_color_modes": ["color_temp"],
            "brightness": 80,
            "color_mode": "color_temp",
            "color_temp_kelvin": 2700,
        },
    )
    calls: list[ServiceCall] = []

    async def handle(call: ServiceCall) -> None:
        calls.append(call)
        entities = call.data["entity_id"]
        for entity_id in [entities] if isinstance(entities, str) else entities:
            state = hass.states.get(entity_id)
            if state is None:
                continue
            extra = {key: value for key, value in call.data.items() if key not in ("entity_id", "transition")}
            on = "on" if call.service == "turn_on" else "off"
            hass.states.async_set(entity_id, on, {**state.attributes, **extra}, context=call.context)

    hass.services.async_register("light", "turn_on", handle)
    hass.services.async_register("light", "turn_off", handle)
    return calls


@pytest.fixture(autouse=True)
def feed():
    """A client that hears a steady song without any network."""
    heard: dict[str, Any] = {"plays": True}

    async def run(self) -> None:
        heard["feed"] = self
        self.connected = True
        self._on_connected()
        loop = asyncio.get_running_loop()
        stamp = 0
        start = loop.time()
        while True:
            now = loop.time()
            if heard["plays"] != self.playing:
                self._streaming = self._group_plays = heard["plays"]
                if not heard["plays"]:
                    self._music.clear(now)
                self._on_change()
            while heard["plays"] and start + stamp / 30 < now + 3:
                at = start + stamp / 30
                if at > now - 0.1:
                    self._music.loudness(stamp, at, 48000)
                    self._music.spectrum(stamp, at, [40000 + 9000 * (stamp % 15 < 3)] * 16)
                    if stamp % 15 == 0:
                        self._music.beat(at)
                stamp += 1
            await asyncio.sleep(0.02)

    package = "custom_components.cloudless_mixtape.lights"
    with (
        patch(f"{package}.feed.Feed.run", run),
        patch(f"{package}.new_identity", return_value="key"),
        patch(f"{package}.identity_id", return_value="client1"),
        patch(f"{package}.feed.identity_id", return_value="client1"),
        patch(f"{package}.show.IDLE_END", 0.3),
        patch(f"{package}.SETTLE", 0.0),
    ):
        yield heard


async def until(check: Any, seconds: float = 4) -> None:
    async with asyncio.timeout(seconds):
        while not check():  # noqa: ASYNC110
            await asyncio.sleep(0.02)


async def paired(hass, hass_ws_client, hue: FakeBridge) -> None:
    hue.pressed = True
    assert (await ws(hass, hass_ws_client, "lights/bridge/pair", bridge_id=BRIDGE))["result"] == {"paired": True}


async def test_a_show_from_start_to_end(hass, playing, lights, hue, feed, hass_ws_client, fake_ma) -> None:
    view = (await ws(hass, hass_ws_client, "lights", player_id=PLAYER))["result"]
    assert view["show"] is None
    assert [(area["name"], area["kind"], area["lamps"]) for area in view["areas"]] == [
        ("Living room", "room", [CEILING, SHELF, SOFA])
    ]
    assert not any(lamp["fast"] for lamp in view["lamps"])
    room = view["areas"][0]["key"]

    # the button of the bridge first
    assert (await ws(hass, hass_ws_client, "lights/bridge/pair", bridge_id=BRIDGE))["result"] == {"paired": False}
    await paired(hass, hass_ws_client, hue)
    view = (await ws(hass, hass_ws_client, "lights"))["result"]
    assert {lamp["id"] for lamp in view["lamps"] if lamp["fast"]} == {SOFA, SHELF}
    assert "secret-client-key" not in str(view)

    answer = await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={room: "party"}, strength=70)
    assert answer["success"]
    show = playing.lights.shows[PLAYER]
    await until(lambda: hue.streams and hue.streams[-1].pictures)
    assert ("players/cmd/set_members", {"target_player": PLAYER, "player_ids_to_add": ["client1"]}) in fake_ma.commands
    assert set(hue.streams[-1].pictures[-1]) == {SOFA, SHELF}
    await until(lambda: any(call.data["entity_id"] == CEILING for call in lights))
    assert all(house.is_ours(call.context) for call in lights)
    assert playing.player_state(PLAYER)["light_show"]["state"] == "running"
    # how it was survives a restart
    assert playing.library.get_setting(SETTING_BEFORE)[SHELF] == {"on": False}

    # on pause the pictures stop at once, and a little later the light from before is back
    show.owner.pause_seconds = 0
    feed["plays"] = False
    await until(lambda: not show.held)
    sent = len(hue.streams[-1].pictures)
    await asyncio.sleep(0.15)
    assert len(hue.streams[-1].pictures) == sent
    assert not hue.streams[-1].running
    await until(lambda: playing.library.get_setting(SETTING_BEFORE) == {})
    assert hass.states.get(SHELF).state == "off"
    sofa = [call for call in lights if call.data["entity_id"] == SOFA][-1]
    assert (sofa.data["brightness"], sofa.data["xy_color"]) == (120, [0.4, 0.3])

    # it goes on with the music, and ends when asked to
    feed["plays"] = True
    await until(lambda: show.held)
    assert (await ws(hass, hass_ws_client, "lights/stop", player_id=PLAYER))["result"]["show"] is None
    assert hass.states.get(CEILING).attributes["color_temp_kelvin"] == 2700
    view = (await ws(hass, hass_ws_client, "lights", player_id=PLAYER))["result"]
    assert view["last"] == {"choice": {room: "party"}, "strength": 70, "brightness": 100}


async def test_whoever_changes_a_light_keeps_it(hass, playing, lights, hue, hass_ws_client) -> None:
    await paired(hass, hass_ws_client, hue)
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={SOFA: "party", CEILING: "calm"})
    show = playing.lights.shows[PLAYER]
    await until(lambda: {SOFA, CEILING} <= set(show.held) and hue.streams and hue.streams[-1].running)
    await asyncio.sleep(0.05)
    # an automation started by the clock has no user and no parent
    await hass.services.async_call("light", "turn_on", {"entity_id": SOFA, "brightness": 200}, context=Context())
    await until(lambda: SOFA not in show.held and not any(stream.running for stream in hue.streams))
    assert show.out == {SOFA}
    assert SOFA not in playing.library.get_setting(SETTING_BEFORE)
    await until(lambda: [call for call in lights if house.is_ours(call.context) and call.data.get("brightness") == 200])

    # taken in again
    view = await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, again=[SOFA])
    assert view["result"]["show"]["out"] == []
    await until(lambda: SOFA in show.held)

    # switched off at the wall: Home Assistant only hears that it is off
    await asyncio.sleep(0.05)
    hass.states.async_set(SOFA, "off", COLOR)
    hass.states.async_set(CEILING, "off", {})
    await until(lambda: PLAYER not in playing.lights.shows)
    assert hass.states.get(SOFA).state == "off"


async def test_somebody_else_streams(hass, playing, lights, hue, hass_ws_client) -> None:
    await paired(hass, hass_ws_client, hue)
    hue.busy = [("tv", "TV area")]
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={SOFA: "party"})
    show = playing.lights.shows[PLAYER]
    await until(lambda: show.blocked and any(call.data["entity_id"] == SOFA for call in lights))
    view = (await ws(hass, hass_ws_client, "lights", player_id=PLAYER))["result"]["show"]
    assert view["problem"] == {"key": "bridge_busy", "detail": "TV area"}
    assert view["zones"] == [{"key": SOFA, "fast": [], "slow": [SOFA]}]
    await ws(hass, hass_ws_client, "lights/take_over", player_id=PLAYER)
    await until(lambda: hue.streams and hue.streams[-1].running)


async def test_a_bridge_gets_free_again(hass, playing, lights, hue, hass_ws_client, monkeypatch) -> None:
    monkeypatch.setattr("custom_components.cloudless_mixtape.lights.show.BLOCKED_AGAIN", 0.1)
    monkeypatch.setattr("custom_components.cloudless_mixtape.lights.show.HEALTH", 0.1)
    await paired(hass, hass_ws_client, hue)
    hue.busy = [("tv", "TV area")]
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={SOFA: "party"})
    show = playing.lights.shows[PLAYER]
    await until(lambda: show.blocked)
    assert not hue.streams
    hue.busy = []
    await until(lambda: hue.streams and hue.streams[-1].running)
    assert not show.blocked


async def test_second_show_and_moving(hass, playing, lights, hue, hass_ws_client, fake_ma: FakeMusicAssistant) -> None:
    fake_ma.add_queue("bath", "Bath")
    fake_ma.emit("queue_updated", "bath", dict(fake_ma.queues["bath"]))
    # the client itself has a queue at Music Assistant that nobody should see
    await settle(hass)
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={SOFA: "calm"})
    fake_ma.add_queue("client1", "Mixtape Lichtshow")
    fake_ma.emit("queue_updated", "client1", dict(fake_ma.queues["client1"]))
    await settle(hass)
    assert "client1" not in playing.queues
    show = playing.lights.shows[PLAYER]
    await until(lambda: SOFA in show.held)
    view = (await ws(hass, hass_ws_client, "lights", player_id="bath"))["result"]
    assert next(lamp for lamp in view["lamps"] if lamp["id"] == SOFA)["player_id"] == PLAYER
    await playing.async_transfer(PLAYER, "bath")
    assert playing.lights.shows == {"bath": show}
    assert show.queue_id == "bath"


async def test_areas_modes_and_settings(hass, playing, lights, hue, hass_ws_client) -> None:
    async def ask(command: str, **data: Any) -> Any:
        answer = await ws(hass, hass_ws_client, command, **data)
        assert answer["success"], answer
        return answer["result"]

    key = (await ask("lights/area/save", name=" Sofa corner ", lamps=[SOFA, SHELF]))["key"]
    mode = (await ask("lights/mode/save", mode={"name": "Cinema", "pulse": 10}))["id"]
    await ask("lights/mode/save", mode={"id": "party", "pulse": 60})
    view = await ask("lights/settings", area=key, mode=mode, offset=-80, pause_seconds=5, include_off=False)
    area = next(entry for entry in view["areas"] if entry["key"] == key)
    assert (area["name"], area["mode"], area["offset"], area["kind"]) == ("Sofa corner", mode, -80, "own")
    modes = {entry["id"]: entry for entry in view["modes"]}
    assert modes["party"]["pulse"] == 60 and modes["party"]["changed"] and modes["party"]["unison"] == 100
    assert modes[mode]["own"]
    assert (view["pause_seconds"], view["include_off"]) == (5, False)

    # a light that is off is left out
    await ask("lights/set", player_id=PLAYER, choice={key: mode})
    show = playing.lights.shows[PLAYER]
    await until(lambda: show.held)
    assert set(show.held) == {SOFA}
    await ask("lights/mode/delete", mode_id=mode)
    await ask("lights/mode/delete", mode_id="party")
    await ask("lights/area/delete", key=key)
    view = await ask("lights", player_id=PLAYER)
    assert view["show"] is None
    assert not next(entry for entry in view["modes"] if entry["id"] == "party")["changed"]


async def test_only_admins_change_areas(
    hass, playing, lights, hue, hass_ws_client, hass_read_only_access_token
) -> None:
    client = await hass_ws_client(hass, hass_read_only_access_token)
    for command, data in (
        ("lights/area/save", {"name": "x", "lamps": [SOFA]}),
        ("lights/bridge/pair", {"bridge_id": BRIDGE}),
        ("lights/settings", {"include_off": True}),
    ):
        await client.send_json_auto_id({"type": f"{DOMAIN}/{command}", **data})
        assert (await client.receive_json())["error"]["code"] == "unauthorized"


async def test_actions(hass, playing, lights, hue) -> None:
    target = {"entity_id": "media_player.kitchen"}
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "start_light_show", target, blocking=True)
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(DOMAIN, "start_light_show", {**target, "areas": ["Attic"]}, blocking=True)
    await hass.services.async_call(
        DOMAIN, "start_light_show", {**target, "areas": ["living ROOM"], "mode": "party"}, blocking=True
    )
    show = playing.lights.shows[PLAYER]
    assert list(show.choice.values()) == ["party"]
    await hass.services.async_call(DOMAIN, "stop_light_show", target, blocking=True)
    assert not playing.lights.shows
    # without areas: as the last time
    await hass.services.async_call(DOMAIN, "start_light_show", target, blocking=True)
    assert playing.lights.shows[PLAYER].choice == show.choice


async def test_songs_are_remembered(hass, playing, lights, hue, hass_ws_client) -> None:
    song_id = playing.songs[PLAYER]["song_id"]
    memory = SongMemory(0.7, -18, -9, -31, [0.2, 0.9])
    await playing.lights.remember(song_id, memory)
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={SOFA: "calm"})
    show = playing.lights.shows[PLAYER]
    assert show.music.known and show.music.level == pytest.approx(0.7)
    assert (await ws(hass, hass_ws_client, "lights/song", player_id=PLAYER, steps=2))["result"] == {"steps": 2}
    assert show.adjust == 2
    assert await playing.lights.song(song_id) == (2, memory)


async def test_lights_come_back_after_a_crash(hass, playing, lights, hue) -> None:
    await hass.async_add_executor_job(
        playing.library.set_setting, SETTING_BEFORE, {SOFA: {"on": False}, "light.gone": {"on": True}}
    )
    playing.lights._before = {SOFA: {"on": False}}
    await playing.lights._bring_back(hass)
    assert hass.states.get(SOFA).state == "off"
    assert playing.library.get_setting(SETTING_BEFORE) == {}


async def test_the_show_ends_with_the_playback(hass, playing, lights, hue, feed, fake_ma) -> None:
    await playing.lights.async_set(PLAYER, {SOFA: "calm"})
    show = playing.lights.shows[PLAYER]
    show.owner.pause_seconds = 0
    await until(lambda: show.held)
    feed["plays"] = False
    fake_ma.queues[PLAYER]["state"] = "idle"
    fake_ma.emit("queue_updated", PLAYER, dict(fake_ma.queues[PLAYER]))
    await until(lambda: not playing.lights.shows)
    assert hass.states.get(SOFA).attributes["brightness"] == 120


async def test_joins_again_until_the_server_took_it(hass, playing, lights, fake_ma, hass_ws_client) -> None:
    """Music Assistant says yes to a client it does not know yet, and leaves it out."""
    fake_ma.answers["players/get"] = {"player_id": PLAYER, "group_members": []}
    await ws(hass, hass_ws_client, "lights/set", player_id=PLAYER, choice={CEILING: "calm"})
    show = playing.lights.shows[PLAYER]

    def asked() -> int:
        return len([command for command, _ in fake_ma.commands if command == "players/cmd/set_members"])

    await until(lambda: asked() >= 2)
    fake_ma.answers["players/get"] = {"player_id": PLAYER, "group_members": ["client1"]}
    await until(lambda: not show._joining)
    assert show.problem is None
    count = asked()
    await asyncio.sleep(0.6)
    assert asked() == count
