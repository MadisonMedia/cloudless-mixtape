"""The lights of the house as Home Assistant knows them: what there is, how they were, and slow changes."""

from __future__ import annotations

from typing import Any

from homeassistant.components.light import (
    ATTR_BRIGHTNESS,
    ATTR_COLOR_MODE,
    ATTR_COLOR_TEMP_KELVIN,
    ATTR_EFFECT,
    ATTR_HS_COLOR,
    ATTR_MAX_COLOR_TEMP_KELVIN,
    ATTR_MIN_COLOR_TEMP_KELVIN,
    ATTR_RGBW_COLOR,
    ATTR_RGBWW_COLOR,
    ATTR_SUPPORTED_COLOR_MODES,
    ATTR_TRANSITION,
    ATTR_XY_COLOR,
    ColorMode,
    LightEntityFeature,
)
from homeassistant.components.light import (
    DOMAIN as LIGHT,
)
from homeassistant.const import ATTR_ENTITY_ID, ATTR_SUPPORTED_FEATURES, STATE_OFF, STATE_ON
from homeassistant.core import Context, HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from ..core.light_effects import SlowLight
from ..core.lights import Lamp

# The parent of every command of a show. Other automations see by it that a light belongs to one.
LIGHTS_CONTEXT = "01JM1XTAPE71GHTSH0W0000000"

ROOM = "room"
GROUP = "group"
OWN = "own"

_COLORED = {ColorMode.HS, ColorMode.XY, ColorMode.RGB, ColorMode.RGBW, ColorMode.RGBWW}


def show_context() -> Context:
    return Context(parent_id=LIGHTS_CONTEXT)


def is_ours(context: Context) -> bool:
    return context.parent_id == LIGHTS_CONTEXT


def read_house(
    hass: HomeAssistant, streams: dict[str, tuple[str, str]]
) -> tuple[dict[str, Lamp], list[dict[str, Any]]]:
    """All lights, and the rooms and groups made of them. `streams`: registry id -> bridge and its name there."""
    entities, devices, areas = er.async_get(hass), dr.async_get(hass), ar.async_get(hass)
    lamps: dict[str, Lamp] = {}
    rooms: dict[str, list[str]] = {}
    groups: list[tuple[State, bool]] = []
    for state in hass.states.async_all(LIGHT):
        entry = entities.async_get(state.entity_id)
        if entry is not None and (entry.hidden_by is not None or entry.entity_category is not None):
            continue
        if state.attributes.get(ATTR_ENTITY_ID) or state.attributes.get("is_hue_group"):
            groups.append((state, True))
            continue
        modes = set(state.attributes.get(ATTR_SUPPORTED_COLOR_MODES) or [])
        bridge, service = (
            streams.get(entry.unique_id, (None, None)) if entry and entry.platform == "hue" else (None, None)
        )
        lamps[state.entity_id] = Lamp(
            state.entity_id,
            state.name,
            color=bool(modes & _COLORED),
            white=ColorMode.COLOR_TEMP in modes,
            bridge=bridge,
            service=service,
            system=entry.platform if entry else "",
        )
        area = entry.area_id if entry else None
        if area is None and entry and entry.device_id and (device := devices.async_get(entry.device_id)):
            area = device.area_id
        if area is not None:
            rooms.setdefault(area, []).append(state.entity_id)
    found: list[dict[str, Any]] = []
    seen: set[frozenset[str]] = set()
    for area_id, members in rooms.items():
        if (area := areas.async_get_area(area_id)) is not None:
            seen.add(frozenset(members))
            found.append({"key": f"area:{area_id}", "name": area.name, "kind": ROOM, "lamps": sorted(members)})
    for state, _ in groups:
        members = [lamp for lamp in state.attributes.get(ATTR_ENTITY_ID) or [] if lamp in lamps]
        # A Hue room with the same lights as the room in Home Assistant is the same place
        if members and frozenset(members) not in seen:
            seen.add(frozenset(members))
            found.append({"key": state.entity_id, "name": state.name, "kind": GROUP, "lamps": sorted(members)})
    return lamps, sorted(found, key=lambda area: area["name"].casefold())


def snapshot(state: State | None) -> dict[str, Any] | None:
    """How a light is, so it can be made that way again. Nothing while nobody knows."""
    if state is None or state.state not in (STATE_ON, STATE_OFF):
        return None
    if state.state == STATE_OFF:
        return {"on": False}
    kept: dict[str, Any] = {"on": True}
    attributes = state.attributes
    if attributes.get(ATTR_BRIGHTNESS) is not None:
        kept[ATTR_BRIGHTNESS] = attributes[ATTR_BRIGHTNESS]
    mode = attributes.get(ATTR_COLOR_MODE)
    source = {
        ColorMode.COLOR_TEMP: ATTR_COLOR_TEMP_KELVIN,
        ColorMode.XY: ATTR_XY_COLOR,
        ColorMode.HS: ATTR_HS_COLOR,
        ColorMode.RGB: ATTR_HS_COLOR,
        ColorMode.RGBW: ATTR_RGBW_COLOR,
        ColorMode.RGBWW: ATTR_RGBWW_COLOR,
    }.get(mode)
    if source and (value := attributes.get(source)) is not None:
        kept[source] = list(value) if isinstance(value, (list, tuple)) else value
    effect = attributes.get(ATTR_EFFECT)
    if isinstance(effect, str) and effect.casefold() not in ("off", "none", "unknown"):
        kept[ATTR_EFFECT] = effect
    return kept


async def restore(hass: HomeAssistant, lamp: str, kept: dict[str, Any], context: Context) -> None:
    """Make a light the way it was."""
    data: dict[str, Any] = {ATTR_ENTITY_ID: lamp, **_fade(hass.states.get(lamp), 1)}
    if not kept.get("on"):
        await hass.services.async_call(LIGHT, "turn_off", data, blocking=True, context=context)
        return
    data.update({key: value for key, value in kept.items() if key != "on"})
    if ATTR_EFFECT in data:
        data.pop(ATTR_TRANSITION, None)
    await hass.services.async_call(LIGHT, "turn_on", data, blocking=True, context=context)


async def wake(hass: HomeAssistant, lamps: list[str], context: Context) -> None:
    """Switch lights on, dimly, before a stream takes them."""
    await hass.services.async_call(
        LIGHT, "turn_on", {ATTR_ENTITY_ID: lamps, ATTR_BRIGHTNESS: 3}, blocking=True, context=context
    )


async def change(hass: HomeAssistant, lamp: Lamp, look: SlowLight, context: Context) -> None:
    """One slow change, as far as the light can do it."""
    state = hass.states.get(lamp.id)
    if state is None or state.state not in (STATE_ON, STATE_OFF):
        return
    data: dict[str, Any] = {ATTR_ENTITY_ID: lamp.id, **_fade(state, look.fade)}
    modes = set(state.attributes.get(ATTR_SUPPORTED_COLOR_MODES) or [])
    if modes and modes != {ColorMode.ONOFF}:
        data[ATTR_BRIGHTNESS] = max(1, round(255 * look.brightness))
    if lamp.color:
        data[ATTR_HS_COLOR] = [round(look.hue % 360, 1), round(100 * look.saturation, 1)]
    elif lamp.white:
        low = state.attributes.get(ATTR_MIN_COLOR_TEMP_KELVIN) or 2200
        high = min(4000, state.attributes.get(ATTR_MAX_COLOR_TEMP_KELVIN) or 4000)
        data[ATTR_COLOR_TEMP_KELVIN] = round(low + max(0, high - low) * look.warmth)
    await hass.services.async_call(LIGHT, "turn_on", data, blocking=True, context=context)


def _fade(state: State | None, seconds: float) -> dict[str, Any]:
    features = state.attributes.get(ATTR_SUPPORTED_FEATURES, 0) if state else 0
    return {ATTR_TRANSITION: seconds} if features & LightEntityFeature.TRANSITION else {}
