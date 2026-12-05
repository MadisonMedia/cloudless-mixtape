// A row that can be swiped. A short swipe opens buttons behind it, a long one runs the main action at once.
// A row that was removed can stay in its place for a moment, marked as such, with an undo.

import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

import { icon, type IconName } from "./icons";
import { motion } from "./motion";

export interface SwipeAction {
  id: string;
  label: string;
  icon: IconName;
  tone?: "accent" | "danger" | "muted";
  /** The row leaves the list with this action: it stays out until its list marks it removed or brings it back. */
  leaves?: boolean;
}

export interface SwipeDetail {
  id: string;
  row: MixtapeSwipe;
}

/** A long press on a row, for lists that can be reordered. The pointer is still down. */
export interface LongPressDetail {
  pointerId: number;
  x: number;
  y: number;
  row: MixtapeSwipe;
}

const BUTTON_PX = 92;
const DECIDE_PX = 8;
const OPEN_PX = 36;
const CLICK_GUARD_MS = 400;
const RESTORE_MS = 6000;
const LONG_PRESS_MS = 450;
const LEAVE_WAIT_MS = 2500;

/** A spring for things that settle: a little overshoot, then calm. linear() where the browser knows it. */
export const SPRING = (() => {
  const points: string[] = [];
  for (let i = 0; i <= 32; i += 1) {
    const t = i / 32;
    const value = 1 - Math.exp(-6.2 * t) * Math.cos(9.5 * t);
    points.push(value.toFixed(4));
  }
  const curve = `linear(${points.join(", ")})`;
  try {
    if (CSS.supports("transition-timing-function", curve)) return curve;
  } catch {
    /* old browser */
  }
  return "cubic-bezier(0.34, 1.36, 0.64, 1)";
})();

/** Only one row is open at a time, across all lists. */
let openRow: MixtapeSwipe | null = null;
/** While a row is dragged to a new place, rows do not swipe and the page does not scroll. */
let dragActive = false;

export function setDragActive(active: boolean): void {
  dragActive = active;
}

/** Soft resistance past a limit, like a rubber band. */
function rubber(offset: number, limit: number): number {
  const size = Math.abs(offset);
  if (size <= limit) return offset;
  const over = size - limit;
  const give = Math.max(limit * 0.35, 40);
  return Math.sign(offset) * (limit + give * (1 - 1 / (over / give + 1)));
}

export class MixtapeSwipe extends LitElement {
  /** Shown on the left, reached by swiping to the right. The first one is the main action. */
  @property({ attribute: false }) start: SwipeAction[] = [];
  /** Shown on the right, reached by swiping to the left. */
  @property({ attribute: false }) end: SwipeAction[] = [];
  @property({ type: Boolean }) disabled = false;
  /** Removed from its list, but still shown for a moment with an undo. */
  @property({ type: Boolean, reflect: true }) removed = false;
  @property({ attribute: false }) removedText = "";
  @property({ attribute: false }) undoText = "";
  /** Offer an undo in the marked row; without one it only shows that it was removed. */
  @property({ type: Boolean }) undoable = false;
  /** Tell the list about a long press, so it can start dragging the row. */
  @property({ type: Boolean }) longPress = false;

  @state() private _offset = 0;
  @state() private _dragging = false;
  @state() private _armed = false;
  @state() private _flying = false;
  @state() private _gone = false;

  private _gesture: { x: number; y: number; base: number; id: number; decided: boolean; horizontal: boolean; type: string } | null =
    null;
  private _guardUntil = 0;
  private _restoreTimer: number | undefined;
  private _pressTimer: number | undefined;
  private _leaveTimer: number | undefined;
  private _onOutside = (event: Event) => {
    if (!event.composedPath().includes(this)) this.close();
  };
  private _onScroll = (event: Event) => {
    // Scrolling the list closes an open row; scrolling inside the row does not exist
    if (!event.composedPath().includes(this)) this.close();
  };

  static override styles = css`
    :host {
      position: relative;
      display: block;
      overflow: hidden;
      overflow: clip;
      touch-action: pan-y;
      border-radius: 12px;
      -webkit-touch-callout: none;
      --mx-swipe-time: calc(var(--mx-motion, 1) * 0.5s);
      --mx-swipe-fast: calc(var(--mx-motion, 1) * 0.22s);
    }
    .fg {
      position: relative;
      z-index: 1;
      border-radius: inherit;
      background: var(--mx-swipe-bg, transparent);
      transition:
        transform var(--mx-swipe-time) var(--mx-spring),
        background-color 0.2s;
      will-change: transform;
    }
    /* The row lifts while it is held: a shadow that only fades, so nothing has to be painted again */
    .fg::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow:
        0 6px 18px rgba(0, 0, 0, 0.42),
        0 0 0 1px rgba(255, 255, 255, 0.05);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.18s;
    }
    .dragging .fg::before,
    .flying .fg::before {
      opacity: 1;
    }
    .dragging .fg,
    .dragging .bg {
      transition: none;
    }
    .flying .fg {
      transition: transform var(--mx-swipe-fast) cubic-bezier(0.5, 0, 0.75, 0);
    }
    .bg {
      position: absolute;
      top: 0;
      bottom: 0;
      display: flex;
      overflow: hidden;
      transition: width var(--mx-swipe-time) var(--mx-spring);
    }
    .flying .bg {
      transition: width var(--mx-swipe-fast) cubic-bezier(0.5, 0, 0.75, 0);
    }
    .bg.start {
      left: 0;
      flex-direction: row;
    }
    .bg.end {
      right: 0;
      flex-direction: row-reverse;
    }
    .bg button {
      all: unset;
      box-sizing: border-box;
      flex: 1 1 0;
      min-width: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      padding: 0 6px;
      font-size: 11.5px;
      font-weight: 700;
      letter-spacing: 0.01em;
      overflow: hidden;
      cursor: pointer;
      color: #fff;
      background: var(--tone);
      animation: mx-button-in calc(var(--mx-motion, 1) * 0.28s) cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    .bg button:nth-child(2) {
      animation-delay: calc(var(--mx-motion, 1) * 0.04s);
    }
    .bg button:nth-child(3) {
      animation-delay: calc(var(--mx-motion, 1) * 0.08s);
    }
    @keyframes mx-button-in {
      from {
        opacity: 0;
        transform: scale(0.85);
      }
    }
    .bg button:focus-visible {
      outline: 2px solid #fff;
      outline-offset: -4px;
    }
    .bg button .ic {
      width: 22px;
      height: 22px;
      fill: currentColor;
      flex: none;
    }
    .bg button span {
      max-width: 100%;
      overflow: hidden;
      text-align: center;
      line-height: 1.15;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .accent {
      --tone: var(--mx-accent, #a99bf7);
      --ink: var(--mx-on-accent, #14141a);
    }
    .danger {
      --tone: #e5484d;
      --ink: #fff;
    }
    .muted {
      --tone: #6b6b7b;
      --ink: #fff;
    }
    .bg.accent button.accent {
      color: var(--ink);
    }

    /* While the finger moves: the main action only. Its colour fills in from the edge, its symbol follows. */
    .peek {
      background: color-mix(in srgb, var(--tone) 22%, #1d1d24);
      color: #fff;
    }
    .peek .fill {
      position: absolute;
      inset: 0;
      background: var(--tone);
      transform: scaleX(var(--p, 0));
      transition: transform calc(var(--mx-motion, 1) * 0.16s) ease-out;
    }
    .peek.start .fill {
      transform-origin: left center;
    }
    .peek.end .fill {
      transform-origin: right center;
    }
    .dragging .peek .fill {
      transition: transform 0.06s linear;
    }
    .peek.armed .fill {
      transform: scaleX(1);
      transition: transform calc(var(--mx-motion, 1) * 0.18s) ease-out;
    }
    .peek .mark {
      position: relative;
      z-index: 1;
      flex: none;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 18px;
      font-size: 12.5px;
      font-weight: 700;
      white-space: nowrap;
      color: #fff;
    }
    .peek.armed.accent .mark {
      color: var(--ink);
    }
    .peek.start {
      justify-content: flex-end;
    }
    .peek.end {
      justify-content: flex-end;
    }
    .peek .mark .ic {
      width: 24px;
      height: 24px;
      fill: currentColor;
      flex: none;
      transform: scale(var(--s, 0.6));
      transition: transform 0.08s linear;
    }
    .peek .mark .label {
      opacity: 0;
      transform: translateX(var(--shift, 6px));
      transition:
        opacity 0.16s,
        transform 0.16s;
    }
    .peek.end .mark .label {
      --shift: -6px;
    }
    .peek.armed .mark .label {
      opacity: 1;
      transform: none;
    }

    /* Removed, still in place for a moment */
    :host([removed]) ::slotted(*) {
      opacity: 0.4;
      filter: saturate(0.3);
      transition:
        opacity 0.25s,
        filter 0.25s;
    }
    ::slotted(*) {
      transition:
        opacity 0.25s,
        filter 0.25s;
    }
    .gone-bar {
      position: absolute;
      z-index: 2;
      top: 0;
      bottom: 0;
      right: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 8px 0 36px;
      background: linear-gradient(to right, transparent, var(--mx-gone-bg, rgba(22, 22, 28, 0.92)) 30px);
      font-size: 12.5px;
      color: var(--mx-muted, rgba(255, 255, 255, 0.7));
      animation: mx-bar-in calc(var(--mx-motion, 1) * 0.3s) cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    @keyframes mx-bar-in {
      from {
        opacity: 0;
        transform: translateX(24px);
      }
    }
    .gone-bar .ic {
      width: 16px;
      height: 16px;
      fill: currentColor;
    }
    .gone-bar button {
      all: unset;
      cursor: pointer;
      padding: 7px 12px;
      border-radius: 999px;
      font-weight: 700;
      color: var(--mx-on-accent, #14141a);
      background: var(--mx-accent, #a99bf7);
    }
    .gone-bar button:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
    :host([gone]) {
      pointer-events: none;
    }
  `;

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._unlisten();
    window.clearTimeout(this._restoreTimer);
    window.clearTimeout(this._pressTimer);
    window.clearTimeout(this._leaveTimer);
    if (openRow === this) openRow = null;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.style.setProperty("--mx-spring", SPRING);
    this.addEventListener("pointerdown", this._down);
    this.addEventListener("pointermove", this._move);
    this.addEventListener("pointerup", this._up);
    this.addEventListener("pointercancel", this._cancel);
    this.addEventListener("lostpointercapture", this._cancel);
    // A cover under the finger must not start the browser's own dragging of pictures
    this.addEventListener("dragstart", (event) => event.preventDefault());
    // While a row is dragged to a new place, the finger must not scroll the page
    this.addEventListener(
      "touchmove",
      (event) => {
        if (dragActive && event.cancelable) event.preventDefault();
      },
      { passive: false },
    );
    // A swipe or the tap that closes the row is no click on what lies under the finger
    this.addEventListener(
      "click",
      (event) => {
        if (Date.now() < this._guardUntil && !(event.composedPath()[0] as Element)?.closest?.(".bg, .gone-bar")) {
          event.stopPropagation();
          event.preventDefault();
        }
      },
      true,
    );
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has("removed") && this.removed) {
      // It flew out to the side; the marked row comes back in place, without sliding back first
      window.clearTimeout(this._leaveTimer);
      this._gesture = null;
      this._dragging = false;
      this._armed = false;
      this._flying = false;
      this._offset = 0;
      if (openRow === this) openRow = null;
      this._unlisten();
    }
  }

  override updated(changed: PropertyValues): void {
    if (changed.has("_gone")) this.toggleAttribute("gone", this._gone);
    if (changed.has("removed") && this.removed && motion(this)) {
      const fg = this.renderRoot.querySelector<HTMLElement>(".fg");
      fg?.animate([{ opacity: 0, transform: "translateX(-12px)" }, { opacity: 1, transform: "none" }], {
        duration: 260,
        easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
      });
    }
    if (changed.has("_armed") && this._armed && this._dragging && motion(this)) {
      // The symbol springs into place when the action is ready
      this.renderRoot.querySelector(".peek .mark .ic")?.animate(
        [{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1.12)" }],
        { duration: 320, easing: SPRING },
      );
    }
  }

  override render() {
    const offset = this._offset;
    const width = this.clientWidth || 1;
    const side = offset > 0 ? this.start : offset < 0 ? this.end : [];
    const peeking = this._dragging || this._armed || this._flying;
    const open = !peeking && offset !== 0 && Math.abs(offset) <= this._openWidth(side) + 1;
    const classes = [this._dragging ? "dragging" : "", open ? "open" : "", this._flying ? "flying" : ""].join(" ");
    return html`<div class="wrap ${classes}">
      ${this._renderSide("start", this.start, offset > 0 ? Math.min(offset, width) : 0, peeking)}
      ${this._renderSide("end", this.end, offset < 0 ? Math.min(-offset, width) : 0, peeking)}
      <div class="fg" style="transform: translateX(${offset}px)"><slot></slot></div>
      ${this.removed
        ? html`<div class="gone-bar" role="status">
            <span>${this.removedText}</span>
            ${this.undoable
              ? html`<button
                  @click=${(event: Event) => {
                    event.stopPropagation();
                    this.dispatchEvent(new CustomEvent("mx-undo", { bubbles: true, composed: true }));
                  }}
                >
                  ${this.undoText}
                </button>`
              : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  private _renderSide(where: "start" | "end", actions: SwipeAction[], width: number, peeking: boolean) {
    if (!actions.length) return nothing;
    const shown = width > 0;
    const main = actions[0];
    const tone = main.tone ?? "accent";
    if (peeking) {
      // The finger is on the row: show where it leads, growing with the way it went
      const progress = shown ? Math.min(1, width / this._commitAt()) : 0;
      const scale = 0.6 + 0.4 * progress;
      return html`<div
        class="bg peek ${where} ${tone} ${shown && this._armed ? "armed" : ""}"
        style="width:${width}px; --p:${(progress * 0.92).toFixed(3)}; --s:${this._armed ? 1.12 : scale.toFixed(3)}"
        aria-hidden="true"
      >
        <i class="fill"></i>
        <span class="mark">
          ${where === "start" ? html`<span class="label">${main.label}</span>` : nothing}${icon(main.icon)}${where === "end"
            ? html`<span class="label">${main.label}</span>`
            : nothing}
        </span>
      </div>`;
    }
    return html`<div class="bg ${where} ${tone}" style="width:${width}px" aria-hidden=${shown ? "false" : "true"}>
      ${shown
        ? actions.map(
            (action) => html`<button
              class=${action.tone ?? "accent"}
              tabindex="0"
              aria-label=${action.label}
              @click=${(event: Event) => {
                event.stopPropagation();
                this._run(action);
              }}
            >
              ${icon(action.icon)}<span>${action.label}</span>
            </button>`,
          )
        : nothing}
    </div>`;
  }

  // ---------------------------------------------------------------- public

  /** Slide back into place. */
  close(): void {
    window.clearTimeout(this._leaveTimer);
    if (this._offset === 0 && !this._armed && !this._flying) return;
    this._offset = 0;
    this._armed = false;
    this._flying = false;
    if (openRow === this) openRow = null;
    this._unlisten();
  }

  /**
   * Fly out to the side, as if swiped away, for an action that was not a swipe: a button or a menu.
   * Resolves when the row is out. The list then marks it removed, or calls close() to bring it back.
   */
  flyOut(direction: 1 | -1 = -1): Promise<void> {
    const side = direction > 0 ? this.start : this.end;
    if (!motion(this) || !side.length) return Promise.resolve();
    if (openRow && openRow !== this) openRow.close();
    this._dragging = false;
    this._armed = true;
    this._flying = true;
    this._offset = direction * (this.clientWidth || 300);
    this._waitForList();
    return new Promise((resolve) => window.setTimeout(resolve, 230));
  }

  /** Fold the row away, as when it leaves the list. It comes back by itself if it stays in the list. */
  collapse(): void {
    if (this._gone) return;
    this._fold();
    window.clearTimeout(this._restoreTimer);
    this._restoreTimer = window.setTimeout(() => this.restore(), RESTORE_MS + 240);
  }

  /** Fold the row away for good. Resolves when it is closed; the list drops it then. */
  vanish(): Promise<void> {
    if (this._gone || !this.isConnected) return Promise.resolve();
    const duration = this._fold();
    return new Promise((resolve) => window.setTimeout(resolve, duration + 20));
  }

  /** Undo a fold, for an action that did not go through. */
  restore(): void {
    window.clearTimeout(this._restoreTimer);
    if (!this._gone) return;
    this._gone = false;
    this.getAnimations().forEach((animation) => animation.cancel());
    this._offset = 0;
    this._armed = false;
    this._flying = false;
    this.animate([{ opacity: 0, transform: "scale(0.98)" }, { opacity: 1, transform: "none" }], {
      duration: 220 * motion(this),
      easing: "ease-out",
    });
  }

  private _fold(): number {
    this._gone = true;
    const height = this.offsetHeight;
    const duration = Math.round(Math.min(320, 200 + height * 0.8) * motion(this));
    if (duration) {
      this.animate(
        [
          { height: `${height}px`, opacity: 1 },
          { height: "0px", opacity: 0, marginTop: "-2px" },
        ],
        { duration, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
      );
    }
    return duration;
  }

  /** A row that flew out waits for its list; if nothing comes, it slides back. */
  private _waitForList(): void {
    window.clearTimeout(this._leaveTimer);
    this._leaveTimer = window.setTimeout(() => {
      if (!this.removed && !this._gone) this.close();
    }, LEAVE_WAIT_MS);
  }

  // --------------------------------------------------------------- gesture

  private _down = (event: PointerEvent): void => {
    if (this.disabled || this.removed || this._gone || dragActive || (event.pointerType === "mouse" && event.button !== 0)) return;
    const path = event.composedPath();
    if (path.some((node) => node instanceof Element && (node.hasAttribute("data-noswipe") || node.classList.contains("bg")))) return;
    if (openRow && openRow !== this) openRow.close();
    this._gesture = {
      x: event.clientX,
      y: event.clientY,
      base: this._offset,
      id: event.pointerId,
      decided: false,
      horizontal: false,
      type: event.pointerType,
    };
    window.clearTimeout(this._pressTimer);
    if (this.longPress && event.pointerType !== "mouse" && this._offset === 0) {
      this._pressTimer = window.setTimeout(() => {
        const gesture = this._gesture;
        if (!gesture || gesture.decided || gesture.id !== event.pointerId) return;
        this._gesture = null;
        this._guardUntil = Date.now() + CLICK_GUARD_MS * 2;
        navigator.vibrate?.(12);
        this.dispatchEvent(
          new CustomEvent<LongPressDetail>("mx-longpress", {
            detail: { pointerId: gesture.id, x: gesture.x, y: gesture.y, row: this },
            bubbles: true,
            composed: true,
          }),
        );
      }, LONG_PRESS_MS);
    }
  };

  private _move = (event: PointerEvent): void => {
    const gesture = this._gesture;
    if (!gesture || event.pointerId !== gesture.id) return;
    if (dragActive) {
      this._gesture = null;
      return;
    }
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.decided) {
      if (Math.abs(dx) < DECIDE_PX && Math.abs(dy) < DECIDE_PX) return;
      gesture.decided = true;
      window.clearTimeout(this._pressTimer);
      gesture.horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (!gesture.horizontal) {
        this._gesture = null;
        return;
      }
      try {
        this.setPointerCapture(event.pointerId);
      } catch {
        /* the pointer is gone already */
      }
      this._dragging = true;
    }
    const width = this.clientWidth || 1;
    let offset = gesture.base + dx;
    // A side without actions gives a little, then holds; past the far edge it gets heavy
    if ((offset > 0 && !this.start.length) || (offset < 0 && !this.end.length)) offset = rubber(offset, 0) * 0.35;
    else offset = rubber(offset, width * 0.9);
    const armed = Math.abs(offset) >= this._commitAt() && (offset > 0 ? this.start.length : this.end.length) > 0;
    if (armed && !this._armed) navigator.vibrate?.(10);
    this._armed = armed;
    this._offset = offset;
  };

  private _up = (event: PointerEvent): void => {
    const gesture = this._gesture;
    window.clearTimeout(this._pressTimer);
    if (!gesture || event.pointerId !== gesture.id) return;
    this._gesture = null;
    if (!gesture.horizontal) {
      // A tap on an open row closes it and is not a click
      if (this._offset !== 0) {
        this._guardUntil = Date.now() + CLICK_GUARD_MS;
        this.close();
      }
      return;
    }
    this._guardUntil = Date.now() + CLICK_GUARD_MS;
    this._dragging = false;
    const offset = this._offset;
    const side = offset > 0 ? this.start : this.end;
    if (this._armed && side.length) {
      this._run(side[0]);
      return;
    }
    this._armed = false;
    if (Math.abs(offset) >= OPEN_PX && side.length) {
      this._offset = Math.sign(offset) * this._openWidth(side);
      if (openRow && openRow !== this) openRow.close();
      openRow = this;
      this._listen();
    } else {
      this.close();
    }
  };

  private _cancel = (event: PointerEvent): void => {
    const gesture = this._gesture;
    if (!gesture || event.pointerId !== gesture.id) return;
    // With touch the browser first captures the pointer for the element under the finger; handing it
    // over to the row makes that element lose it, which is no reason to stop
    if (event.type === "lostpointercapture" && (!this._dragging || event.target !== this)) return;
    window.clearTimeout(this._pressTimer);
    this._gesture = null;
    this._dragging = false;
    this._armed = false;
    this.close();
  };

  /** Run an action: the row flies out, then waits for its list or slides back. */
  private _run(action: SwipeAction): void {
    const sign = this.start.includes(action) ? 1 : -1;
    const width = this.clientWidth || 1;
    this._unlisten();
    if (openRow === this) openRow = null;
    this._dragging = false;
    this._armed = true;
    this._flying = true;
    this._offset = sign * width;
    this.dispatchEvent(new CustomEvent<SwipeDetail>("mx-swipe", { detail: { id: action.id, row: this } }));
    if (action.leaves) {
      this._waitForList();
      return;
    }
    const settle = 230 * motion(this);
    window.setTimeout(() => {
      this._flying = false;
      this._armed = false;
      this._offset = 0;
    }, settle);
  }

  private _openWidth(side: SwipeAction[]): number {
    return Math.min(side.length * BUTTON_PX, (this.clientWidth || 300) * 0.7);
  }

  private _commitAt(): number {
    const width = this.clientWidth || 300;
    return Math.max(120, Math.min(width * 0.55, 340));
  }

  private _listen(): void {
    document.addEventListener("pointerdown", this._onOutside, true);
    document.addEventListener("scroll", this._onScroll, true);
  }

  private _unlisten(): void {
    document.removeEventListener("pointerdown", this._onOutside, true);
    document.removeEventListener("scroll", this._onScroll, true);
  }
}

if (!customElements.get("cloudless-mixtape-swipe")) customElements.define("cloudless-mixtape-swipe", MixtapeSwipe);
