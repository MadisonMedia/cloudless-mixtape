// How the card behaves. Most of it belongs to the profile and lives in the integration, so it follows the
// person to every device; which player is this device, and a stage folded by hand, stay in the browser.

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

/** What the profile keeps; everything else stays on this device. */
const PROFILE_KEYS = ["confirm_library_remove", "library_swipe_right", "room_headings", "radio_source"] as const;
type ProfileKey = (typeof PROFILE_KEYS)[number];
type ProfilePrefs = Partial<Pick<Prefs, ProfileKey>>;

/** The profile's values as the integration last told them; null while it told nothing. */
let profilePrefs: ProfilePrefs | null = null;
/** Hands a change to the integration; null without one that keeps preferences. */
let send: ((change: ProfilePrefs) => Promise<unknown>) | null = null;
/** The profile whose empty preferences got this device's values, so that happens once. */
let seeded: number | null = null;

const DEFAULTS: Prefs = {
  confirm_library_remove: true,
  library_swipe_right: "end",
  radio_source: "catalog",
  stage_folded: false,
  device_player: null,
  room_headings: false,
};

export function getPrefs(): Prefs {
  return { ...localPrefs(), ...(profilePrefs ?? {}) };
}

function localPrefs(): Prefs {
  try {
    return clean(JSON.parse(lsGet(STORE) ?? "{}"));
  } catch {
    return { ...DEFAULTS };
  }
}

/** Only values that make sense, each falling back to its default. */
function clean(stored: any): Prefs {
  const prefs = { ...DEFAULTS };
  if (typeof stored?.confirm_library_remove === "boolean") prefs.confirm_library_remove = stored.confirm_library_remove;
  if (stored?.library_swipe_right === "next" || stored?.library_swipe_right === "end") prefs.library_swipe_right = stored.library_swipe_right;
  if (stored?.radio_source === "library" || stored?.radio_source === "catalog") prefs.radio_source = stored.radio_source;
  if (typeof stored?.stage_folded === "boolean") prefs.stage_folded = stored.stage_folded;
  if (typeof stored?.device_player === "string" && stored.device_player) prefs.device_player = stored.device_player;
  if (typeof stored?.room_headings === "boolean") prefs.room_headings = stored.room_headings;
  return prefs;
}

function pick(prefs: Prefs): ProfilePrefs {
  return Object.fromEntries(PROFILE_KEYS.map((key) => [key, prefs[key]])) as ProfilePrefs;
}

export function setPref<K extends keyof Prefs>(key: K, value: Prefs[K]): void {
  // The browser keeps every value too, for a profile that cannot store them
  lsSet(STORE, JSON.stringify({ ...localPrefs(), [key]: value }));
  if (send && (PROFILE_KEYS as readonly string[]).includes(key)) {
    const change = { [key]: value } as ProfilePrefs;
    profilePrefs = { ...(profilePrefs ?? {}), ...change };
    void send(change).catch(() => undefined);
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Take the profile's preferences from a snapshot. `stored` is null while the profile has none: it then gets
 * this device's values once. Undefined means an integration that keeps none, so the browser's values hold.
 */
export function useProfilePrefs(profile: number | undefined, stored: Record<string, unknown> | null | undefined, sender: (change: ProfilePrefs) => Promise<unknown>): void {
  if (stored === undefined || profile === undefined) {
    send = null;
    if (profilePrefs !== null) {
      profilePrefs = null;
      window.dispatchEvent(new CustomEvent(EVENT));
    }
    return;
  }
  send = sender;
  let next: ProfilePrefs;
  if (stored === null) {
    next = pick(localPrefs());
    if (seeded !== profile) {
      seeded = profile;
      void sender(next).catch(() => undefined);
    }
  } else next = pick(clean({ ...pick(localPrefs()), ...stored }));
  if (JSON.stringify(next) === JSON.stringify(profilePrefs)) return;
  profilePrefs = next;
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Call back whenever a preference changes, in any card on the page. Returns the way to stop. */
export function onPrefs(callback: () => void): () => void {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
}
