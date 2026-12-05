// The parts of the player that tick: the progress bar and countdowns.
// They redraw themselves every second, so the rest of the player does not have to.

import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";

import { clamp, fmtTime } from "./util";

/** Where a song is now, from what the player last reported. */
export function livePosition(base: number, updated: number, playing: boolean, duration: number, now = Date.now()): number {
  let position = base;
  if (playing && Number.isFinite(updated)) position += (now - updated) / 1000;
  return duration ? clamp(position, 0, duration) : Math.max(0, position);
}

/** Calls back on an interval while it runs; stops by itself when its element leaves the page. */
export class Ticker {
  private _timer: number | undefined;
  private _pace = 0;

  constructor(private readonly _tick: () => void) {}

  run(on: boolean, pace = 1000): void {
    if (on && (this._timer === undefined || this._pace !== pace)) {
      window.clearInterval(this._timer);
      this._pace = pace;
      this._timer = window.setInterval(this._tick, pace);
    } else if (!on) this.stop();
  }

  stop(): void {
    window.clearInterval(this._timer);
    this._timer = undefined;
  }
}

export class MixtapeProgress extends LitElement {
  @property({ type: Number }) position = 0;
  /** When the player reported the position, in milliseconds. */
  @property({ type: Number }) reportedAt = Number.NaN;
  @property({ type: Number }) duration = 0;
  @property({ type: Boolean }) playing = false;
  @property() label = "";

  @state() private _seek: number | null = null;
  @state() private _now = Date.now();

  private _ticker = new Ticker(() => (this._now = Date.now()));
  private _release: number | undefined;

  static override styles = css`
    :host {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .time {
      flex: none;
      min-width: 34px;
      font-size: 11.5px;
      font-variant-numeric: tabular-nums;
      color: var(--mx-sub, rgba(255, 255, 255, 0.72));
    }
    .time:last-child {
      text-align: right;
    }
    .bar {
      flex: 1;
      height: 28px;
      display: flex;
      align-items: center;
      cursor: pointer;
      touch-action: none;
    }
    .track {
      width: 100%;
      height: 4px;
      border-radius: 2px;
      background: rgba(255, 255, 255, 0.26);
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--mx-accent, #fff);
      border-radius: 2px;
    }
  `;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ticker.stop();
    window.clearTimeout(this._release);
  }

  override updated(): void {
    this._ticker.run(this.isConnected && this.playing);
  }

  override render() {
    const duration = this.duration;
    const position = this._seek ?? livePosition(this.position, this.reportedAt, this.playing, duration, this._now);
    return html`<span class="time">${fmtTime(position)}</span>
      <div
        class="bar"
        role="slider"
        aria-label=${this.label}
        aria-valuemin="0"
        aria-valuemax=${duration}
        aria-valuenow=${Math.round(position)}
        @pointerdown=${this._start}
        @pointermove=${this._move}
        @pointerup=${this._end}
        @pointercancel=${() => (this._seek = null)}
      >
        <div class="track"><div class="fill" style="width:${duration ? (position / duration) * 100 : 0}%"></div></div>
      </div>
      <span class="time">${duration ? fmtTime(duration) : ""}</span>`;
  }

  private _fraction(event: PointerEvent): number {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    return clamp((event.clientX - rect.left) / rect.width, 0, 1);
  }

  private _start(event: PointerEvent): void {
    if (!this.duration) return;
    // A new drag wins over the hold of the last one
    window.clearTimeout(this._release);
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this._seek = this._fraction(event) * this.duration;
  }

  private _move(event: PointerEvent): void {
    if (this._seek !== null) this._seek = this._fraction(event) * this.duration;
  }

  private _end(): void {
    if (this._seek === null) return;
    this.dispatchEvent(new CustomEvent("mx-seek", { detail: { position: Math.round(this._seek) }, bubbles: true, composed: true }));
    // Hold the place until the player reports its own
    window.clearTimeout(this._release);
    this._release = window.setTimeout(() => (this._seek = null), 1200);
  }
}

/** The time left until a moment, as m:ss. */
export class MixtapeCountdown extends LitElement {
  /** Unix seconds. */
  @property({ type: Number }) until = 0;
  @state() private _now = Date.now();

  private _ticker = new Ticker(() => (this._now = Date.now()));

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._ticker.stop();
  }

  override updated(): void {
    this._ticker.run(this.isConnected && this.until * 1000 > this._now);
  }

  override render() {
    return fmtTime(Math.max(0, this.until - this._now / 1000));
  }
}

if (!customElements.get("cloudless-mixtape-progress")) customElements.define("cloudless-mixtape-progress", MixtapeProgress);
if (!customElements.get("cloudless-mixtape-countdown")) customElements.define("cloudless-mixtape-countdown", MixtapeCountdown);
