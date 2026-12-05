// One live subscription to Mixtape per Home Assistant connection, shared by every card on the page.

import type { Hass, Snapshot } from "./types";

const RETRY_MS = 10_000;
const LINGER_MS = 5_000;

export class Store {
  snapshot: Snapshot | null = null;
  /** Set when Mixtape does not answer, for example while it is not set up. */
  error: string | null = null;

  private listeners = new Set<() => void>();
  private unsubscribe: (() => void) | null = null;
  private starting = false;
  private retry: number | undefined;
  private linger: number | undefined;

  constructor(private connection: Hass["connection"]) {}

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    window.clearTimeout(this.linger);
    this.start();
    return () => {
      this.listeners.delete(listener);
      if (!this.listeners.size) {
        // A dashboard that redraws takes its cards out and puts them back
        this.linger = window.setTimeout(() => this.stop(), LINGER_MS);
      }
    };
  }

  private async start(): Promise<void> {
    if (this.unsubscribe || this.starting) return;
    this.starting = true;
    window.clearTimeout(this.retry);
    try {
      const unsubscribe = await this.connection.subscribeMessage<Snapshot>(
        (snapshot) => {
          this.snapshot = snapshot;
          this.error = null;
          this.notify();
        },
        { type: "cloudless_mixtape/subscribe" },
      );
      if (this.listeners.size) this.unsubscribe = unsubscribe;
      else unsubscribe();
    } catch (err: any) {
      this.error = String(err?.code ?? err?.message ?? err);
      this.snapshot = null;
      this.notify();
      if (this.listeners.size) this.retry = window.setTimeout(() => this.start(), RETRY_MS);
    } finally {
      this.starting = false;
    }
  }

  private stop(): void {
    if (this.listeners.size) return;
    window.clearTimeout(this.retry);
    this.unsubscribe?.();
    this.unsubscribe = null;
  }

  private notify(): void {
    for (const listener of [...this.listeners]) listener();
  }
}

const stores = new WeakMap<object, Store>();

export function storeFor(hass: Hass): Store {
  let store = stores.get(hass.connection);
  if (!store) {
    store = new Store(hass.connection);
    stores.set(hass.connection, store);
  }
  return store;
}
