// Cyrillic in German spelling, for people who cannot read it. The card shows names as the profile chose:
// as the service writes them, in German spelling, or both. The integration compares names the same way
// (core/normalize.py, `latin`), so a search finds a song under either name.

import type { Hass } from "./types";

export type ScriptMode = "original" | "latin" | "both";

// After Duden; the same table as the integration's
const CYRILLIC: Record<string, string> = {
  а: "a", б: "b", в: "w", г: "g", д: "d", е: "e", ё: "jo", ж: "sch", з: "s", и: "i",
  й: "j", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "ch", ц: "z", ч: "tsch", ш: "sch", щ: "schtsch", ъ: "", ы: "y",
  ь: "", э: "e", ю: "ju", я: "ja", і: "i", ї: "ji", є: "je", ґ: "g", ў: "u",
}; // prettier-ignore
// After these, and at the start of a word, "е" is spoken "je"
const SOFT_E = new Set("аеёиоуыэюяіїєъь");
const HAS_CYRILLIC = /[Ѐ-ӿ]/;
const LETTER = /\p{L}/u;

/** A text with Cyrillic letters in German spelling; anything else stays as it is. */
export function latin(text: string): string {
  if (!text || !HAS_CYRILLIC.test(text)) return text;
  let out = "";
  let previous = "";
  const chars = [...text];
  chars.forEach((char, index) => {
    const lower = char.toLowerCase();
    let mapped = CYRILLIC[lower];
    if (mapped === undefined) {
      out += char;
    } else {
      if (lower === "е" && (!LETTER.test(previous) || SOFT_E.has(previous.toLowerCase()))) mapped = "je";
      if (char !== lower && mapped) {
        const following = chars[index + 1] ?? "";
        const upper = following !== following.toLowerCase();
        mapped = upper ? mapped.toUpperCase() : mapped[0].toUpperCase() + mapped.slice(1);
      }
      out += mapped;
    }
    previous = char;
  });
  return out;
}

/** A name as the profile wants to see it: both spellings put German first, the service's after it. */
export function scriptText(text: string, mode: ScriptMode): string {
  if (mode === "original" || typeof text !== "string" || !HAS_CYRILLIC.test(text)) return text;
  const spelled = latin(text);
  return mode === "latin" ? spelled : `${spelled} · ${text}`;
}

// The fields that name songs, albums, artists and playlists in what the integration sends
const TEXT_KEYS = new Set(["title", "name", "artist", "album", "album_artist", "owner", "label", "version"]);
const LIST_KEYS = new Set(["artists"]);

const converted = new WeakMap<object, { mode: ScriptMode; value: unknown }>();

/** Data from the integration with its names written as the profile chose. The same input gives the same output. */
export function scriptData<T>(data: T, mode: ScriptMode): T {
  if (mode === "original" || data === null || typeof data !== "object") return data;
  const known = converted.get(data as object);
  if (known && known.mode === mode) return known.value as T;
  let changed = false;
  let value: unknown;
  if (Array.isArray(data)) {
    const items = data.map((item) => {
      const next = scriptData(item, mode);
      if (next !== item) changed = true;
      return next;
    });
    value = changed ? items : data;
  } else {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(data as Record<string, unknown>)) {
      let next = item;
      if (TEXT_KEYS.has(key) && typeof item === "string") next = scriptText(item, mode);
      else if (LIST_KEYS.has(key) && Array.isArray(item)) {
        const names = item.map((entry) => (typeof entry === "string" ? scriptText(entry, mode) : entry));
        next = names.some((entry, index) => entry !== item[index]) ? names : item;
      } else if (item !== null && typeof item === "object") next = scriptData(item, mode);
      if (next !== item) changed = true;
      result[key] = next;
    }
    value = changed ? result : data;
  }
  converted.set(data as object, { mode, value });
  return value as T;
}

// What a media player tells about the song it plays
const STATE_KEYS = ["media_title", "media_artist", "media_album_name", "media_album_artist"];

function scriptState<T extends { attributes?: Record<string, unknown> }>(state: T, mode: ScriptMode): T {
  const attributes = state?.attributes;
  if (!attributes || !STATE_KEYS.some((key) => typeof attributes[key] === "string" && HAS_CYRILLIC.test(attributes[key] as string))) return state;
  const known = converted.get(state);
  if (known && known.mode === mode) return known.value as T;
  const changed = { ...attributes };
  for (const key of STATE_KEYS) if (typeof changed[key] === "string") changed[key] = scriptText(changed[key] as string, mode);
  const value = { ...state, attributes: changed };
  converted.set(state, { mode, value });
  return value;
}

const wrapped = new WeakMap<object, { mode: ScriptMode; hass: Hass }>();

/**
 * Home Assistant as the card's parts see it: Mixtape's answers and the players' songs with their names written
 * as the profile chose. The same Home Assistant object gives the same wrapper, so nothing redraws for it.
 */
export function scriptedHass(hass: Hass, mode: ScriptMode): Hass {
  if (mode === "original") return hass;
  const known = wrapped.get(hass);
  if (known && known.mode === mode) return known.hass;
  const states = new Proxy(hass.states, {
    get: (target, key) => {
      const state = Reflect.get(target, key);
      return typeof key === "string" && state && typeof state === "object" ? scriptState(state, mode) : state;
    },
  });
  const callWS = <R>(message: Record<string, unknown>): Promise<R> => hass.callWS<R>(message).then((answer) => scriptData(answer, mode));
  const proxy = new Proxy(hass, {
    get: (target, key) => {
      if (key === "states") return states;
      if (key === "callWS") return callWS;
      const value = Reflect.get(target, key, target);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
  wrapped.set(hass, { mode, hass: proxy });
  return proxy;
}
