// Recently played playlists and albums, shared by the start view, the pause view and the library.

import type { Hass, MediaItem } from "./types";

const KEEP_MS = 5 * 60 * 1000;
let cached: { at: number; items: MediaItem[] } | null = null;
let pending: Promise<MediaItem[]> | null = null;

export function recentItems(hass: Hass, fresh = false): Promise<MediaItem[]> {
  if (!fresh && cached && Date.now() - cached.at < KEEP_MS) return Promise.resolve(cached.items);
  if (pending) return pending;
  pending = hass
    .callWS<MediaItem[]>({ type: "cloudless_mixtape/library/recent", limit: 12 })
    .then((items) => {
      cached = { at: Date.now(), items };
      return items;
    })
    .catch(() => cached?.items ?? [])
    .finally(() => {
      pending = null;
    });
  return pending;
}
