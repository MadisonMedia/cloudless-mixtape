// Before a fresh Rotation start: how many songs already wait after the current one.

import type { Hass, PlayerState } from "./types";

/** More waiting songs than this, and the card asks whether Rotation replaces them. Matches the server's queue target. */
export const WAITING_LIMIT = 10;

export type Upcoming = "replace" | "keep";

/**
 * The number of waiting songs worth asking about, or 0. Only a playing or paused player has
 * songs that wait; without an answer from the server it decides by itself.
 */
export async function waitingToAsk(hass: Hass, player: PlayerState): Promise<number> {
  if (player.rotation || (player.state !== "playing" && player.state !== "paused")) return 0;
  try {
    const queue = await hass.callWS<{ total: number }>({ type: "cloudless_mixtape/queue", player_id: player.player_id });
    return queue.total > WAITING_LIMIT ? queue.total : 0;
  } catch {
    return 0;
  }
}

