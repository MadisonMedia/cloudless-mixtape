// How the card behaves on this device. Kept in the browser, not in the integration.

import { lsGet, lsSet } from "./util";

const STORE = "cloudless_mixtape_prefs";
const EVENT = "cloudless-mixtape-prefs";

export interface Prefs {
  /** Ask before a swipe or a button takes something out of the library. */
  confirm_library_remove: boolean;
  /** What a full swipe to the right does in the library. */
  library_swipe_right: "end" | "next";
  /** Where "More like this" finds its songs: only in the library, or in the whole catalog. */
  radio_source: "library" | "catalog";
  /** On a phone, the large player folded to a slim bar by hand. Stays until it is opened by hand. */
  stage_folded: boolean;
  /** The media player that is this device, e.g. the phone's Sendspin player. The card starts with it. */
  device_player: string | null;
  /** Room names as small headings in the device list; the order by room stays either way. */
  room_headings: boolean;
}

const DEFAULTS: Prefs = {
  confirm_library_remove: true,
  library_swipe_right: "end",
  radio_source: "catalog",
  stage_folded: false,
  device_player: null,
  room_headings: false,
};

export function getPrefs(): Prefs {
  try {
    const stored = JSON.parse(lsGet(STORE) ?? "{}");
    const prefs = { ...DEFAULTS };
    if (typeof stored?.confirm_library_remove === "boolean") prefs.confirm_library_remove = stored.confirm_library_remove;
    if (stored?.library_swipe_right === "next" || stored?.library_swipe_right === "end") prefs.library_swipe_right = stored.library_swipe_right;
    if (stored?.radio_source === "library" || stored?.radio_source === "catalog") prefs.radio_source = stored.radio_source;
    if (typeof stored?.stage_folded === "boolean") prefs.stage_folded = stored.stage_folded;
    if (typeof stored?.device_player === "string" && stored.device_player) prefs.device_player = stored.device_player;
    if (typeof stored?.room_headings === "boolean") prefs.room_headings = stored.room_headings;
    return prefs;
  } catch {
    return { ...DEFAULTS };
  }
}

export function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  const prefs = { ...getPrefs(), [key]: value };
  lsSet(STORE, JSON.stringify(prefs));
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Call back whenever a preference changes, in any card on the page. Returns the way to stop. */
export function onPrefs(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
