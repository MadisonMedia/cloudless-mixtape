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
}

const DEFAULTS: Prefs = { confirm_library_remove: true, library_swipe_right: "end", radio_source: "catalog" };

export function getPrefs(): Prefs {
  try {
    const stored = JSON.parse(lsGet(STORE) ?? "{}");
    const prefs = { ...DEFAULTS };
    if (typeof stored?.confirm_library_remove === "boolean") prefs.confirm_library_remove = stored.confirm_library_remove;
    if (stored?.library_swipe_right === "next" || stored?.library_swipe_right === "end") prefs.library_swipe_right = stored.library_swipe_right;
    if (stored?.radio_source === "library" || stored?.radio_source === "catalog") prefs.radio_source = stored.radio_source;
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
