// Lyrics over the cover: the line that is sung lights up and stays in the middle.

import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { Ticker, livePosition } from "./clock";
import { translator } from "./i18n";
import { icon } from "./icons";
import type { Hass, Lyrics } from "./types";

/** Lyrics often run a little behind the music; showing a line slightly early reads better. */
const LEAD = 0.3;
/** One press on the offset buttons moves the lyrics this many seconds. */
const OFFSET_STEP = 0.5;
const OFFSET_LIMIT = 10;

export class MixtapeLyrics extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property() player = "";
  /** The song, so the lyrics are fetched again when it changes. */
  @property() song = "";
  /** The position the player last reported, when, and whether it moves on. */
  @property({ type: Number }) position = 0;
  @property({ type: Number }) reportedAt = Number.NaN;
  @property({ type: Number }) duration = 0;
  @property({ type: Boolean }) playing = false;
  @property({ type: Boolean }) online = true;
  /** Seconds the lyrics run later than the player reports, kept per player in the integration. */
  @property({ type: Number }) offset = 0;
  /** The offset just chosen here, until the integration reports it back. */
  /** Over a whole screen, read from afar: large, in the middle, without buttons. */
  @property({ type: Boolean, reflect: true }) big = false;
  /** Whether a line lights up just before it is sung, or right as it begins. */
  @property({ type: Boolean }) ahead = true;
  @state() private _offset: number | null = null;
  private _offsetTimer: number | undefined;

  @state() private _lyrics: Lyrics | null = null;
  @state() private _loading = false;

  @state() private _now = Date.now();

  private _for = "";
  private _line = -1;
  private _ticker = new Ticker(() => (this._now = Date.now()));

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ticker.stop();
    window.clearTimeout(this._offsetTimer);
  }

  static override styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }
    .scroll {
      position: relative;
      height: 100%;
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      mask-image: linear-gradient(180deg, transparent 0, #000 14%, #000 82%, transparent 100%);
      -webkit-mask-image: linear-gradient(180deg, transparent 0, #000 14%, #000 82%, transparent 100%);
    }
    .scroll::-webkit-scrollbar {
      display: none;
    }
    .lines {
      display: grid;
      gap: 0.5em;
      padding: 30% 4px 40%;
      font-size: clamp(17px, 5.6cqmin, 26px);
      font-weight: 700;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }
    .line {
      color: rgba(255, 255, 255, 0.38);
      transition:
        color 0.3s ease,
        transform 0.3s ease;
      transform-origin: left center;
    }
    .line.past {
      color: rgba(255, 255, 255, 0.55);
    }
    .line.now {
      color: #fff;
      transform: scale(1.03);
    }
    .line.gap {
      min-height: 0.6em;
    }
    .plain {
      white-space: pre-line;
      padding: 18% 4px 30%;
      font-size: clamp(15px, 4.6cqmin, 20px);
      font-weight: 600;
      line-height: 1.45;
      color: rgba(255, 255, 255, 0.9);
    }
    .note {
      display: grid;
      place-items: center;
      height: 100%;
      min-height: 120px;
      color: rgba(255, 255, 255, 0.7);
      font-size: 15px;
      text-align: center;
    }
    .source {
      padding: 0 4px 24px;
      font-size: 11.5px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.55);
    }
    .shift {
      position: absolute;
      bottom: 4px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: max-content;
      max-width: 100%;
      padding: 3px;
      border-radius: 999px;
      background: rgba(0, 0, 0, 0.45);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      font-size: 12.5px;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.85);
      opacity: 0.55;
      transition: opacity 0.2s;
    }
    :host(:hover) .shift,
    .shift:focus-within,
    .shift.moved {
      opacity: 1;
    }
    :host([big]) .lines {
      padding: 22vh 4vw 30vh;
      font-size: 7.4vmin;
      text-align: center;
    }
    :host([big]) .line {
      transform-origin: center;
    }
    :host([big]) .plain {
      padding: 10vh 4vw 20vh;
      font-size: 4.4vmin;
      text-align: center;
    }
    :host([big]) .source {
      text-align: center;
    }
    .shift button {
      all: unset;
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      cursor: pointer;
    }
    .shift button:hover,
    .shift button:focus-visible {
      background: rgba(255, 255, 255, 0.14);
    }
    .shift .ic {
      width: 18px;
      height: 18px;
      fill: currentColor;
    }
    .shift span {
      min-width: 9.5em;
      text-align: center;
      font-variant-numeric: tabular-nums;
    }
    @media (prefers-reduced-motion: reduce) {
      .line {
        transition: none;
      }
    }
  `;

  override willUpdate(changed: PropertyValues): void {
    // The integration has the new offset: it takes over from the one chosen here
    if (changed.has("offset") && this._offset !== null && Math.abs(this.offset - this._offset) < 0.01) this._offset = null;
    const key = `${this.player}|${this.song}|${this.online}`;
    if (key !== this._for && this.hass && this.player && this.song) {
      this._for = key;
      void this._load(key);
    }
  }

  private async _load(key: string): Promise<void> {
    this._loading = true;
    this._lyrics = null;
    this._line = -1;
    try {
      const lyrics = await this.hass!.callWS<Lyrics>({ type: "cloudless_mixtape/lyrics", player_id: this.player, online: this.online });
      if (key !== this._for) return;
      this._lyrics = lyrics;
      // Who shows them may have something better than an empty screen
      if (!lyrics.synced && !lyrics.plain) this.dispatchEvent(new CustomEvent("mx-wordless"));
    } catch {
      if (key !== this._for) return;
      this._lyrics = null;
      this.dispatchEvent(new CustomEvent("mx-wordless"));
    } finally {
      if (key === this._for) this._loading = false;
    }
  }

  override render() {
    const t = translator(this.hass);
    const lyrics = this._lyrics;
    if (this._loading) return html`<div class="note">…</div>`;
    if (!lyrics || (!lyrics.synced && !lyrics.plain)) return html`<div class="note">${t("lyrics_none")}</div>`;
    const source = lyrics.source === "lrclib" ? html`<div class="source">${t("lyrics_from_lrclib")}</div>` : nothing;
    if (!lyrics.synced) return html`<div class="scroll"><div class="plain">${lyrics.plain}</div>${source}</div>`;
    const now = this._current(lyrics.synced);
    return html`<div class="scroll">
        <div class="lines">
          ${lyrics.synced.map(
            ([, words], index) =>
              html`<div class="line ${index === now ? "now" : index < now ? "past" : ""} ${words ? "" : "gap"}" data-line=${index}>${words}</div>`,
          )}
        </div>
        ${source}
      </div>
      ${this.big ? nothing : this._renderShift()}`;
  }

  /** Lyrics that run early or late on a player that delays its sound, as AirPlay does, can be moved. */
  private _renderShift() {
    const t = translator(this.hass);
    const offset = this._offset ?? this.offset;
    const words = (value: number) => value.toLocaleString(this.hass?.language, { maximumFractionDigits: 1 });
    const label =
      Math.abs(offset) < 0.01
        ? t("lyrics_offset_none")
        : offset > 0
          ? t("lyrics_offset_later", { n: words(offset) })
          : t("lyrics_offset_earlier", { n: words(-offset) });
    return html`<div class="shift ${this._offset !== null ? "moved" : ""}" @click=${(event: Event) => event.stopPropagation()}>
      <button aria-label=${t("lyrics_earlier")} title=${t("lyrics_earlier")} @click=${() => this._shift(-OFFSET_STEP)}>${icon("minus")}</button>
      <span aria-live="polite">${label}</span>
      <button aria-label=${t("lyrics_later")} title=${t("lyrics_later")} @click=${() => this._shift(OFFSET_STEP)}>${icon("plus")}</button>
    </div>`;
  }

  private _shift(step: number): void {
    const current = this._offset ?? this.offset;
    const next = Math.max(-OFFSET_LIMIT, Math.min(OFFSET_LIMIT, Math.round((current + step) * 2) / 2));
    this._offset = next;
    // Several presses in a row send one value
    window.clearTimeout(this._offsetTimer);
    this._offsetTimer = window.setTimeout(async () => {
      try {
        await this.hass?.callWS({ type: "cloudless_mixtape/lyrics/offset", player_id: this.player, seconds: next });
      } catch {
        if (this._offset === next) this._offset = null;
      }
    }, 600);
  }

  private _current(lines: [number, string][]): number {
    const offset = this._offset ?? this.offset;
    const position = livePosition(this.position, this.reportedAt, this.playing, this.duration, this._now) + (this.ahead ? LEAD : 0) - offset;
    let found = -1;
    for (let index = 0; index < lines.length && lines[index][0] <= position; index++) found = index;
    return found;
  }

  override updated(): void {
    const synced = this._lyrics?.synced;
    this._ticker.run(this.isConnected && this.playing && !!synced, 250);
    if (!synced) return;
    const now = this._current(synced);
    if (now === this._line) return;
    this._line = now;
    const element = this.renderRoot.querySelector<HTMLElement>(`[data-line="${Math.max(now, 0)}"]`);
    if (!element) return;
    // Keep the sung line a little above the middle, without moving the page around the card
    const scroller = this.renderRoot.querySelector<HTMLElement>(".scroll");
    if (!scroller) return;
    const target = element.offsetTop - scroller.clientHeight * 0.4;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    scroller.scrollTo({ top: Math.max(0, target), behavior: reduce ? "auto" : "smooth" });
  }
}

if (!customElements.get("cloudless-mixtape-lyrics")) customElements.define("cloudless-mixtape-lyrics", MixtapeLyrics);
