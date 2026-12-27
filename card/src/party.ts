// The party view: the whole screen for the song, what comes next and the code guests join with.
// Made for a television across the room, so everything is large and the controls stay hidden.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { Ticker, livePosition } from "./clock";
import { translator, type Translate } from "./i18n";
import { icon } from "./icons";
import "./lyrics";
import { flip, measure, motionStyles } from "./motion";
import { getPrefs, withDisplay } from "./prefs";
import { qrPath } from "./qr";
import { scriptData } from "./script";
import { storeFor } from "./store";
import { controls } from "./styles";
import type { CardConfig, Guest, Hass, HassEntity, PartyInfo, PlayerState, QueueData, QueueItem, Snapshot } from "./types";
import { accentOf } from "./util";

/** The address for guests runs out and the settings change: ask again this often. */
const ASK_MS = 30_000;
/** The controls go this long after the last key or movement. */
const CONTROLS_MS = 5_000;
/** A question or a choice takes longer. */
const QUESTION_MS = 20_000;
/** Against burn-in the sides change places, and in between everything moves a little. */
const SWAP_MS = 600_000;
/** Arrows, OK and the space bar bring the hidden controls; everything else keeps its meaning. */
const WAKE_KEYS = [13, 32, 37, 38, 39, 40];
const DRIFT_MS = 60_000;
const DRIFT: [number, number][] = [[0, 0], [1, 0.6], [0.4, -0.8], [-0.8, -0.4], [-1, 0.8], [0.2, 1]]; // prettier-ignore

export class MixtapeParty extends LitElement {
  @property({ attribute: false }) config: CardConfig = {};
  /** The media player to show while the party has none of its own. */
  @property() entity: string | null = null;

  @state() private _snapshot: Snapshot | null = null;
  @state() private _party: PartyInfo | null = null;
  @state() private _queue: QueueData | null = null;
  @state() private _accent: string | null = null;
  @state() private _now = Date.now();
  @state() private _awake = false;
  @state() private _swapped = false;
  @state() private _drift = 0;
  /** Karaoke switched here, over what the party is set to. */
  @state() private _karaoke: boolean | null = null;
  /** The song without lyrics: it shows as usual, also with karaoke. */
  @state() private _wordless = "";
  /** What fills the queue behind the guests' requests: a preset, or null for requests alone. */
  @state() private _filler: number | null | undefined;
  @state() private _busy = false;
  @state() private _ending = false;
  @state() private _error = "";

  private _hass?: Hass;
  private _unsubscribe: (() => void) | null = null;
  private _timers: number[] = [];
  private _awakeTimer: number | undefined;
  private _queueKey = "";
  /** The queue did not come: tried again together with the party. */
  private _queueFailed = false;
  private _accentFor = "";
  private _asked = 0;
  private _rows: Map<string, number> | null = null;
  private _qrFor = "";
  private _qr: ReturnType<typeof qrPath> = null;
  private _fullscreen = false;
  private _wakeLock: { release(): Promise<void> } | null = null;
  private _previousFocus: Element | null = null;
  private _ticker = new Ticker(() => (this._now = Date.now()));

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1001;
        display: block;
        overflow: hidden;
        outline: none;
        background: #101014;
        color: #fff;
        font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, "Roboto", system-ui, sans-serif));
        line-height: 1.2;
        user-select: none;
        -webkit-user-select: none;
        --mx-text: #fff;
        --mx-line: rgba(255, 255, 255, 0.14);
        --mx-on-accent: #101014;
        --mx-accent: hsl(252 85% 76%);
        animation: come 0.3s ease;
      }
      :host([lite]) {
        animation: none;
        --mx-motion: 0;
      }
      :host([asleep]) {
        cursor: none;
      }
      .backdrop {
        position: absolute;
        inset: -12%;
        background-size: cover;
        background-position: center;
        filter: blur(48px) saturate(1.4) brightness(0.36);
        transform: scale(1.1);
      }
      .backdrop.plain {
        inset: 0;
        filter: none;
        transform: none;
        background: radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--mx-accent) 28%, transparent), transparent 60%), #121218;
      }
      .page {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr);
        grid-column-gap: 7vmin;
        padding: 6vmin 7vmin;
        transition: transform 3s ease;
      }
      .name {
        grid-column: 1 / -1;
        padding-bottom: 3vmin;
        font-size: 5.4vmin;
        font-weight: 800;
        letter-spacing: -0.02em;
        text-align: center;
        color: var(--mx-accent);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .now {
        grid-row: 2;
        grid-column: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-width: 0;
        text-align: center;
      }
      .side {
        grid-row: 2;
        grid-column: 2;
        display: flex;
        flex-direction: column;
        justify-content: center;
        min-width: 0;
        min-height: 0;
      }
      .swap .now {
        grid-column: 2;
      }
      .swap .side {
        grid-column: 1;
      }
      .cover {
        flex: none;
        display: grid;
        place-items: center;
        width: 50vmin;
        height: 50vmin;
        border-radius: 2.4vmin;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        box-shadow: 0 2vmin 7vmin rgba(0, 0, 0, 0.5);
      }
      .cover .ic {
        width: 18vmin;
        height: 18vmin;
        opacity: 0.5;
      }
      .title {
        max-width: 100%;
        margin-top: 3.4vmin;
        font-size: 5vmin;
        font-weight: 800;
        letter-spacing: -0.02em;
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        overflow: hidden;
      }
      .artist {
        max-width: 100%;
        margin-top: 1vmin;
        font-size: 3.3vmin;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.75);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bar {
        width: 50vmin;
        max-width: 100%;
        height: 0.8vmin;
        margin-top: 2.6vmin;
        border-radius: 1vmin;
        background: rgba(255, 255, 255, 0.2);
        overflow: hidden;
      }
      .bar div {
        height: 100%;
        border-radius: 1vmin;
        background: var(--mx-accent);
        transform-origin: left center;
      }
      .badge {
        flex: none;
        display: inline-block;
        padding: 0.7vmin 1.6vmin;
        border-radius: 3vmin;
        font-size: 2.1vmin;
        font-weight: 700;
        white-space: nowrap;
      }
      .now .badge {
        margin-top: 1.8vmin;
      }
      h2 {
        flex: none;
        margin: 0 0 1.6vmin;
        font-size: 2.6vmin;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.6);
      }
      .entry {
        flex: none;
        display: flex;
        align-items: center;
        height: 9.4vmin;
      }
      .thumb {
        flex: none;
        display: grid;
        place-items: center;
        width: 7.6vmin;
        height: 7.6vmin;
        border-radius: 1vmin;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
      }
      .thumb .ic {
        width: 4vmin;
        height: 4vmin;
        opacity: 0.5;
      }
      .words {
        flex: 1;
        min-width: 0;
        margin: 0 2vmin;
      }
      .words div {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song {
        font-size: 3vmin;
        font-weight: 700;
      }
      .by {
        margin-top: 0.5vmin;
        font-size: 2.3vmin;
        color: rgba(255, 255, 255, 0.65);
      }
      .entry.guest {
        animation: arrive calc(var(--mx-motion, 1) * 0.6s) ease both;
      }
      .join {
        flex: none;
        display: flex;
        align-items: center;
        margin-top: 4vmin;
      }
      .code {
        flex: none;
        display: block;
        width: 30vmin;
        height: 30vmin;
        border-radius: 2vmin;
        background: #fff;
      }
      .invite {
        min-width: 0;
        margin-left: 4vmin;
        font-size: 3.6vmin;
        font-weight: 700;
        line-height: 1.3;
        overflow-wrap: anywhere;
      }
      .hint {
        margin-top: 2vmin;
        font-size: 3vmin;
        color: rgba(255, 255, 255, 0.7);
      }

      /* The party has not begun: what plays between the requests, and off it goes */
      .begin h2 {
        margin-top: 4vmin;
      }
      .invite-title {
        font-size: 5vmin;
        font-weight: 800;
      }
      .options {
        display: flex;
        flex-wrap: wrap;
        margin: -0.8vmin;
      }
      .options button,
      .question button,
      .go {
        max-width: 100%;
        min-height: 44px;
        padding: 1.4vmin 3vmin;
        border-radius: 6vmin;
        font-size: 2.6vmin;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .options button {
        margin: 0.8vmin;
      }
      .options button.on {
        background: rgba(255, 255, 255, 0.9);
        color: #101014;
      }
      .go {
        margin-top: 4vmin;
        padding: 2vmin 5vmin;
        font-size: 3.4vmin;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .begin button:focus-visible,
      .question button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }
      .question {
        position: absolute;
        top: 3vmin;
        right: 5vmin;
        max-width: 80vmin;
        padding: 3.4vmin;
        border-radius: 3vmin;
        background: rgba(30, 30, 36, 0.98);
        box-shadow: 0 2vmin 7vmin rgba(0, 0, 0, 0.5);
        font-size: 2.8vmin;
        line-height: 1.35;
      }
      .question b {
        display: block;
        margin-bottom: 1vmin;
        font-size: 3.4vmin;
      }
      .question div {
        display: flex;
        margin-top: 3vmin;
      }
      .question button {
        margin-right: 2vmin;
      }

      /* Karaoke: the words take the screen, the rest is a strip below them */
      .page.karaoke {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr) auto;
      }
      .karaoke cloudless-mixtape-lyrics {
        grid-row: 2;
        min-height: 0;
      }
      .strip {
        grid-row: 3;
        display: flex;
        align-items: center;
        min-width: 0;
        padding-top: 2.4vmin;
      }
      .strip.swap {
        flex-direction: row-reverse;
      }
      .part {
        flex: 1;
        min-width: 0;
        padding-right: 4vmin;
      }
      .part .words {
        margin: 0;
      }
      .part h2 {
        margin-bottom: 0.6vmin;
        font-size: 2.2vmin;
      }
      .strip .code {
        width: 24vmin;
        height: 24vmin;
      }

      /* An upright screen: one above the other */
      @media (max-aspect-ratio: 1/1) {
        .page:not(.karaoke) {
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: auto auto minmax(0, 1fr);
        }
        .page:not(.karaoke) .now {
          grid-row: 2;
          grid-column: 1;
        }
        .page:not(.karaoke) .side {
          grid-row: 3;
          grid-column: 1;
          margin-top: 5vmin;
        }
      }

      .keys {
        position: absolute;
        top: 3vmin;
        right: 5vmin;
        display: flex;
        transition:
          opacity 0.25s ease,
          visibility 0s;
      }
      :host([asleep]) .keys {
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.6s ease,
          visibility 0s linear 0.6s;
      }
      .keys button {
        display: grid;
        place-items: center;
        width: 60px;
        height: 60px;
        margin: 0 8px;
        border-radius: 50%;
        background: rgba(30, 30, 36, 0.94);
      }
      .keys button.on {
        color: var(--mx-accent);
      }
      .keys button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }
      .keys .ic {
        width: 30px;
        height: 30px;
      }
      @keyframes come {
        from {
          opacity: 0;
        }
      }
      @keyframes arrive {
        from {
          opacity: 0;
          transform: translateX(6vmin);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host,
        .entry.guest {
          animation: none;
        }
        .page {
          transition: none;
        }
      }
    `,
  ];

  // ------------------------------------------------------------- lifecycle

  set hass(hass: Hass | undefined) {
    const old = this._hass;
    this._hass = hass;
    if (!hass) return;
    if (this.isConnected) this._connect();
    const id = this._player?.entity_id ?? this.entity;
    // Home Assistant hands over a new object on every change anywhere in the house
    if (!old || old.language !== hass.language || (id && old.states[id] !== hass.states[id])) this.requestUpdate();
  }

  get hass(): Hass | undefined {
    return this._hass;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("role", "dialog");
    this.setAttribute("aria-modal", "true");
    this.setAttribute("aria-label", translator(this._hass)("party_view"));
    this.setAttribute("asleep", "");
    this.toggleAttribute("lite", this._lite);
    this.tabIndex = -1;
    this._previousFocus = document.activeElement;
    window.addEventListener("keydown", this._onKey, true);
    this.addEventListener("pointermove", this._wake);
    this.addEventListener("pointerdown", this._wake);
    document.addEventListener("fullscreenchange", this._onFullscreen);
    document.addEventListener("visibilitychange", this._onVisible);
    const started = Date.now();
    this._timers = [
      window.setInterval(() => void this._ask(), ASK_MS),
      window.setInterval(() => {
        if (!this._guard) return;
        this._drift = (this._drift + 1) % DRIFT.length;
        this._swapped = Math.floor((Date.now() - started) / SWAP_MS) % 2 === 1;
      }, DRIFT_MS),
    ];
    this._connect();
    void this._ask();
    void this._keepScreenOn();
    this._fillScreen();
    this.focus({ preventScroll: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey, true);
    this.removeEventListener("pointermove", this._wake);
    this.removeEventListener("pointerdown", this._wake);
    document.removeEventListener("fullscreenchange", this._onFullscreen);
    document.removeEventListener("visibilitychange", this._onVisible);
    this._timers.forEach((timer) => window.clearInterval(timer));
    window.clearTimeout(this._awakeTimer);
    this._ticker.stop();
    this._unsubscribe?.();
    this._unsubscribe = null;
    void this._wakeLock?.release().catch(() => undefined);
    this._wakeLock = null;
    if (this._fullscreen && document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    this.dispatchEvent(new CustomEvent("mx-closed"));
    if (this._previousFocus instanceof HTMLElement) this._previousFocus.focus?.();
  }

  close(): void {
    this.remove();
  }

  private _connect(): void {
    if (this._unsubscribe || !this._hass) return;
    const store = storeFor(this._hass);
    const take = () => (this._snapshot = scriptData(store.snapshot, getPrefs().script));
    this._unsubscribe = store.subscribe(take);
    take();
  }

  private async _ask(): Promise<void> {
    if (!this._hass || document.hidden) return;
    const asked = ++this._asked;
    if (this._queueFailed) {
      this._queueKey = "";
      this.requestUpdate();
    }
    try {
      const party = await this._hass.callWS<PartyInfo | null>({ type: "cloudless_mixtape/party", watching: true });
      if (asked === this._asked) this._party = party;
    } catch (err: any) {
      // An older integration knows no party. After a mere hiccup the last answer holds.
      if (asked === this._asked && err?.code === "unknown_command") this._party = null;
    }
  }

  /** A browser fills the screen when it may; the app and the television do so anyway. */
  private _fillScreen(): void {
    if (this._hass?.mixtape_app || !document.fullscreenEnabled || document.fullscreenElement) return;
    this.requestFullscreen?.().then(
      () => (this._fullscreen = true),
      () => undefined,
    );
  }

  private _onFullscreen = (): void => {
    if (this._fullscreen && !document.fullscreenElement) this.close();
  };

  private async _keepScreenOn(): Promise<void> {
    try {
      const lock = await (navigator as any).wakeLock?.request("screen");
      if (this.isConnected) this._wakeLock = lock ?? null;
      else void lock?.release();
    } catch {
      /* the device decides */
    }
  }

  private _onVisible = (): void => {
    if (document.hidden) return;
    void this._ask();
    void this._keepScreenOn();
  };

  // -------------------------------------------------------------- controls

  private _wake = (): void => {
    const asleep = !this._awake;
    this._awake = true;
    window.clearTimeout(this._awakeTimer);
    this._awakeTimer = window.setTimeout(() => {
      this._awake = false;
      this._ending = false;
      // A hidden button must not be pressed by accident
      this.focus({ preventScroll: true });
    }, this._ending || this._closed ? QUESTION_MS : CONTROLS_MS);
    if (asleep) this._error = "";
  };

  private _askEnd = (): void => {
    this._ending = true;
    this._error = "";
    this._wake();
    this._focusOn(".question button.stay");
  };

  private _stay = (): void => {
    this._ending = false;
    this._wake();
    this._focusOn(".keys button");
  };

  private _focusOn(selector: string): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(selector)?.focus());
  }

  private _start = async (): Promise<void> => {
    const player = this._player;
    if (!player) return;
    const preset = player.rotation ? null : this._chosenFiller;
    await this._change({ type: "cloudless_mixtape/party/start", player_id: player.player_id, preset });
  };

  private _end = async (): Promise<void> => {
    await this._change({ type: "cloudless_mixtape/party/end" });
    if (!this._error) this._ending = false;
    this.focus({ preventScroll: true });
  };

  /** Start or end the party, then see how it stands: it may have begun although the music did not. */
  private async _change(message: { type: string; [key: string]: unknown }): Promise<void> {
    if (!this._hass || this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      await this._hass.callWS(message);
    } catch (err: any) {
      const t = translator(this._hass);
      this._error = err?.code === "party_missing" ? t("party_missing") : t("failed", { detail: err?.message ?? String(err) });
    }
    await this._ask();
    this._busy = false;
  }

  private _onKey = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      // Only this view closes, not what lies under it
      event.preventDefault();
      event.stopImmediatePropagation();
      if (this._ending) this._stay();
      else this.close();
      return;
    }
    const asleep = !this._awake;
    this._wake();
    if (!asleep || !WAKE_KEYS.includes(event.keyCode)) return;
    // The first key only brings the controls
    event.preventDefault();
    event.stopImmediatePropagation();
    this._focusOn(this._closed ? ".go" : ".keys button");
  };

  private _media(service: string): void {
    const id = this._entity?.entity_id;
    if (id) void this._hass?.callService("media_player", service, { entity_id: id }).catch(() => undefined);
  }

  // ------------------------------------------------------------------ data

  private get _lite(): boolean {
    return withDisplay(this.config).effects === "lite";
  }

  private get _guard(): boolean {
    return this._party?.burn_in_guard ?? true;
  }

  /** Guests have no access, and who looks may change that. */
  private get _closed(): boolean {
    return !!this._party && !this._party.url && this._party.can_manage && !!this._player;
  }

  private get _chosenFiller(): number | null {
    const presets = this._snapshot?.presets ?? [];
    if (this._filler === null || presets.some((preset) => preset.id === this._filler)) return this._filler ?? null;
    return presets[0]?.id ?? null;
  }

  /** The player guests fill, otherwise the one the view was opened on. */
  private get _player(): PlayerState | undefined {
    const players = this._snapshot?.players ?? [];
    const wanted = this._party?.player_id;
    return (
      (wanted ? players.find((player) => player.player_id === wanted) : undefined) ??
      players.find((player) => player.entity_id === this.entity) ??
      players.find((player) => player.state === "playing")
    );
  }

  private get _entity(): HassEntity | undefined {
    const id = this._player?.entity_id ?? this.entity;
    return id ? this._hass?.states[id] : undefined;
  }

  private _url(path: string | undefined | null): string {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/.test(path)) return path;
    return this._hass?.hassUrl ? this._hass.hassUrl(path) : path;
  }

  private async _loadQueue(): Promise<void> {
    const player = this._player;
    if (!player || !this._hass) return;
    const key = [player.player_id, player.queue_revision, player.current_item_id, player.rotation?.auto_items.length].join("|");
    if (key === this._queueKey) return;
    this._queueKey = key;
    this._queueFailed = false;
    try {
      const queue = await this._hass.callWS<QueueData>({ type: "cloudless_mixtape/queue", player_id: player.player_id });
      if (key === this._queueKey) this._queue = queue;
    } catch {
      if (key === this._queueKey) this._queueFailed = true;
    }
  }

  private async _loadAccent(picture: string): Promise<void> {
    if (picture === this._accentFor || withDisplay(this.config).accent_from_cover === false) return;
    this._accentFor = picture;
    const imageSrc = this._hass?.mixtape_app?.image_src;
    const readable = picture && imageSrc ? await imageSrc(picture).catch(() => picture) : picture;
    const accent = readable ? await accentOf(readable) : null;
    if (picture === this._accentFor) this._accent = accent;
  }

  override willUpdate(changed: PropertyValues): void {
    this.toggleAttribute("asleep", !this._awake);
    if (changed.has("_queue")) this._rows = measure(this.renderRoot?.querySelector(".side"));
  }

  override updated(): void {
    if (this._rows) flip(this.renderRoot.querySelector(".side"), this._rows, this);
    this._rows = null;
    void this._loadQueue();
    void this._loadAccent(this._picture);
    this._ticker.run(this.isConnected && this._entity?.state === "playing");
  }

  // ---------------------------------------------------------------- render

  private get _hasTrack(): boolean {
    const entity = this._entity;
    return !!entity && !["off", "unavailable", "unknown"].includes(entity.state) && !!entity.attributes.media_title;
  }

  private get _picture(): string {
    const attributes = this._entity?.attributes;
    return this._hasTrack ? this._url(attributes?.entity_picture_local ?? attributes?.entity_picture) : "";
  }

  override render() {
    const t = translator(this._hass);
    const entity = this._entity;
    const player = this._player;
    const attributes = entity?.attributes ?? {};
    const playing = entity?.state === "playing";
    const picture = this._picture;
    const queue = this._queue && this._queue.player_id === player?.player_id ? this._queue : null;
    // The queue may still tell of the song before
    const guest = queue && queue.current_item_id === player?.current_item_id ? (queue.current_guest ?? null) : null;
    const song = this._hasTrack ? (player?.song?.uri ?? attributes.media_title ?? "") : "";
    const wanted = this._karaoke ?? this._party?.karaoke ?? false;
    const karaoke = wanted && !this._closed && !!song && !!player && this._wordless !== song;
    const [x, y] = this._guard ? DRIFT[this._drift] : [0, 0];
    const swap = this._swapped && this._guard ? "swap" : "";
    const name = this._party?.name;
    return html`<div style=${this._accent ? `--mx-accent:${this._accent}` : ""}>
      <div class="backdrop ${picture && !this._lite ? "" : "plain"}" style=${picture && !this._lite ? `background-image:url('${picture}')` : ""}></div>
      <div class="page ${karaoke ? "karaoke" : swap}" style="transform:translate(${x}vmin, ${y}vmin)">
        ${name ? html`<div class="name">${name}</div>` : nothing}
        ${karaoke
          ? html`<cloudless-mixtape-lyrics
                big
                .hass=${this._hass}
                .player=${player.player_id}
                .song=${song}
                .position=${Number(attributes.media_position) || 0}
                .reportedAt=${Date.parse(attributes.media_position_updated_at ?? "")}
                .duration=${Number(attributes.media_duration) || 0}
                .playing=${playing}
                .online=${withDisplay(this.config).lyrics_online !== false}
                .offset=${player.lyrics_offset ?? 0}
                .ahead=${this._party?.lyrics_ahead ?? true}
                @mx-wordless=${() => (this._wordless = song)}
              ></cloudless-mixtape-lyrics>
              ${this._renderStrip(t, attributes, guest, queue, swap)}`
          : html`${this._renderNow(t, attributes, picture, guest, playing)}${this._renderSide(t, queue)}`}
      </div>
      ${this._ending
        ? html`<div class="question" role="alertdialog" aria-label=${t("party_end_question")}>
            <b>${t("party_end_question")}</b>${this._error || t("party_end_hint")}
            <div>
              <button class="stay" ?disabled=${this._busy} @click=${this._stay}>${t("cancel")}</button>
              <button ?disabled=${this._busy} @click=${this._end}>${t("party_end")}</button>
            </div>
          </div>`
        : nothing}
      <div class="keys" ?hidden=${this._ending}>
        <button aria-label=${t(playing ? "pause" : "play")} title=${t(playing ? "pause" : "play")} @click=${() => this._media("media_play_pause")}>
          ${icon(playing ? "pause" : "play")}
        </button>
        <button aria-label=${t("next")} title=${t("next")} @click=${() => this._media("media_next_track")}>${icon("next")}</button>
        <button
          class=${wanted ? "on" : ""}
          aria-label=${t("party_karaoke")}
          title=${t("party_karaoke")}
          aria-pressed=${wanted ? "true" : "false"}
          @click=${() => ((this._karaoke = !wanted), (this._wordless = ""))}
        >
          ${icon("quote")}
        </button>
        ${this._party?.url && this._party.can_manage
          ? html`<button aria-label=${t("party_end")} title=${t("party_end")} @click=${this._askEnd}>${icon("stop")}</button>`
          : nothing}
        <button aria-label=${t("close")} title=${t("close")} @click=${this.close}>${icon("close")}</button>
      </div>
    </div>`;
  }

  private _renderNow(t: Translate, attributes: HassEntity["attributes"], picture: string, guest: Guest | null, playing: boolean): TemplateResult {
    if (!this._hasTrack) {
      return html`<div class="now">
        <span class="cover">${icon("music")}</span>
        <div class="title">${t("nothing_playing")}</div>
        ${this._party?.url && this._party.can_add ? html`<div class="hint">${t("party_first")}</div>` : nothing}
      </div>`;
    }
    const duration = Number(attributes.media_duration) || 0;
    const reported = Date.parse(attributes.media_position_updated_at ?? "");
    const position = livePosition(Number(attributes.media_position) || 0, reported, playing, duration, this._now);
    return html`<div class="now">
      ${picture ? html`<img class="cover" src=${picture} alt="" draggable="false" />` : html`<span class="cover">${icon("music")}</span>`}
      <div class="title">${attributes.media_title}</div>
      <div class="artist">${attributes.media_artist ?? ""}</div>
      ${duration ? html`<div class="bar"><div style="transform:scaleX(${(position / duration).toFixed(4)})"></div></div>` : nothing}
      ${this._badge(t, guest)}
    </div>`;
  }

  private _renderSide(t: Translate, queue: QueueData | null): TemplateResult {
    if (this._closed) return this._renderBegin(t);
    const join = this._renderCode(t);
    // As many rows as fit in full beside the code and under the name
    const room = (join === nothing ? 8 : 5) - (this._party?.name ? 1 : 0);
    const items = queue?.items.slice(0, room) ?? [];
    return html`<div class="side">
      ${items.length ? html`<h2>${t("up_next")}</h2>` : nothing}
      ${repeat(
        items,
        (item) => item.item_id,
        (item) => this._renderRow(t, item),
      )}
      ${join === nothing
        ? this._party && !this._party.url
          ? html`<div class="hint">${t(this._party.can_manage ? "party_no_player" : "party_closed")}</div>`
          : nothing
        : html`<div class="join">${join}<div class="invite">${this._party?.text || t(this._party?.can_add ? "party_invite" : "party_join")}</div></div>`}
      ${this._error && !this._ending ? html`<div class="hint">${this._error}</div>` : nothing}
    </div>`;
  }

  private _renderBegin(t: Translate): TemplateResult {
    const player = this._player!;
    const chosen = this._chosenFiller;
    const option = (id: number | null, name: string) =>
      html`<button class=${chosen === id ? "on" : ""} aria-pressed=${chosen === id ? "true" : "false"} @click=${() => (this._filler = id)}>${name}</button>`;
    return html`<div class="side begin">
      <div class="invite-title">${t("party_begin")}</div>
      <div class="hint">${t("party_begin_hint", { player: player.name })}</div>
      ${player.rotation
        ? html`<div class="hint">${t("party_rotation_on")}</div>`
        : html`<h2>${t("party_filler")}</h2>
            <div class="options">
              ${(this._snapshot?.presets ?? []).map((preset) => option(preset.id, preset.name))} ${option(null, t("party_filler_none"))}
            </div>`}
      <div><button class="go" ?disabled=${this._busy} @click=${this._start}>${t(this._busy ? "party_starting" : "party_start")}</button></div>
      ${this._error ? html`<div class="hint">${this._error}</div>` : nothing}
    </div>`;
  }

  private _renderRow(t: Translate, item: QueueItem): TemplateResult {
    return html`<div class="entry ${item.guest ? "guest" : ""}" data-flip=${item.item_id}>
      ${item.image ? html`<img class="thumb" src=${this._url(item.image)} alt="" draggable="false" />` : html`<span class="thumb">${icon("music")}</span>`}
      <div class="words">
        <div class="song">${item.title}</div>
        <div class="by">${item.artists.join(", ")}</div>
      </div>
      ${this._badge(t, item.guest ?? null)}
    </div>`;
  }

  private _renderStrip(t: Translate, attributes: HassEntity["attributes"], guest: Guest | null, queue: QueueData | null, swap: string): TemplateResult {
    const next = queue?.items[0];
    return html`<div class="strip ${swap}">
      <div class="part">
        <h2>${t("party_now")} ${this._badge(t, guest)}</h2>
        <div class="words">
          <div class="song">${attributes.media_title}</div>
          <div class="by">${attributes.media_artist ?? ""}</div>
        </div>
      </div>
      <div class="part">
        ${next
          ? html`<h2>${t("up_next")} ${this._badge(t, next.guest ?? null)}</h2>
              <div class="words">
                <div class="song">${next.title}</div>
                <div class="by">${next.artists.join(", ")}</div>
              </div>`
          : nothing}
      </div>
      ${this._renderCode(t)}
    </div>`;
  }

  private _badge(t: Translate, guest: Guest | null): TemplateResult | typeof nothing {
    if (!guest) return nothing;
    const color = (guest === "boost" ? this._party?.boost_color : this._party?.request_color) || (guest === "boost" ? "#B55522" : "#2D6A4F");
    return html`<span class="badge" style="background:${color};color:${readableOn(color)}">${t(guest === "boost" ? "party_boost" : "party_request")}</span>`;
  }

  private _renderCode(t: Translate): TemplateResult | typeof nothing {
    const url = this._party?.url ?? "";
    if (url !== this._qrFor) {
      this._qrFor = url;
      this._qr = url ? qrPath(url) : null;
    }
    if (!this._qr) return nothing;
    // Four modules of white around it, as readers want it
    const size = this._qr.size + 8;
    return html`<svg class="code" viewBox="-4 -4 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label=${t("party_join")}>
      <path d=${this._qr.path} fill="#000"></path>
    </svg>`;
  }
}

/** Black or white, whichever reads better on a colour. */
function readableOn(color: string): string {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#101014" : "#fff";
}

if (!customElements.get("cloudless-mixtape-party")) customElements.define("cloudless-mixtape-party", MixtapeParty);
