// A steady slider: wraps a native range input so it only moves on a clear sideways drag.
// Scrolling over it, or just touching it, changes nothing. The input still gets its usual
// "input" and "change" events, and the keyboard still reaches it.

type Mode = "wait" | "drag" | "scroll";

interface Slide {
  id: number;
  x: number;
  y: number;
  start: number;
  mode: Mode;
}

export class MixtapeSteady extends HTMLElement {
  private _slide: Slide | null = null;

  connectedCallback(): void {
    this.style.touchAction = "pan-y";
    if (!this.style.display) this.style.display = "flex";
    this.style.alignItems = "center";
    this.style.cursor = "pointer";
    this._quiet();
    this.addEventListener("pointerdown", this._down);
    this.addEventListener("pointermove", this._move);
    this.addEventListener("pointerup", this._up);
    this.addEventListener("pointercancel", this._cancel);
  }

  disconnectedCallback(): void {
    this.removeEventListener("pointerdown", this._down);
    this.removeEventListener("pointermove", this._move);
    this.removeEventListener("pointerup", this._up);
    this.removeEventListener("pointercancel", this._cancel);
  }

  private get _input(): HTMLInputElement | null {
    return this.querySelector('input[type="range"]');
  }

  /** The input does not take pointers itself; this element decides when it moves. */
  private _quiet(): void {
    const input = this._input;
    if (input) {
      input.style.pointerEvents = "none";
      input.style.flex = input.style.flex || "1";
      input.style.minWidth = "0";
    }
  }

  private _range(input: HTMLInputElement): [number, number] {
    const min = Number(input.min || 0);
    const max = Number(input.max || 100);
    return [min, max > min ? max : min + 1];
  }

  private _down = (event: PointerEvent): void => {
    const input = this._input;
    if (!input || input.disabled) return;
    this._quiet();
    this._slide = { id: event.pointerId, x: event.clientX, y: event.clientY, start: Number(input.value), mode: "wait" };
    // A mouse may click straight onto a place of the track
    if (event.pointerType === "mouse") {
      const box = input.getBoundingClientRect();
      const [min, max] = this._range(input);
      const share = Math.min(1, Math.max(0, (event.clientX - box.left) / (box.width || 1)));
      this._set(input, min + share * (max - min));
      this._slide.start = Number(input.value);
      this._slide.mode = "drag";
      this.setPointerCapture(event.pointerId);
      input.focus({ preventScroll: true });
    }
  };

  private _move = (event: PointerEvent): void => {
    const slide = this._slide;
    const input = this._input;
    if (!slide || !input || slide.id !== event.pointerId || slide.mode === "scroll") return;
    const dx = event.clientX - slide.x;
    const dy = event.clientY - slide.y;
    if (slide.mode === "wait") {
      if (Math.abs(dy) > 8 && Math.abs(dy) >= Math.abs(dx)) {
        slide.mode = "scroll";
        return;
      }
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      slide.mode = "drag";
      slide.x = event.clientX;
      this.setPointerCapture(event.pointerId);
      navigator.vibrate?.(5);
      return;
    }
    // Relative: the knob follows the finger from where it was and never jumps to the touch point
    const [min, max] = this._range(input);
    const width = input.getBoundingClientRect().width || 1;
    this._set(input, slide.start + ((event.clientX - slide.x) / width) * (max - min));
  };

  private _up = (event: PointerEvent): void => {
    const slide = this._slide;
    const input = this._input;
    if (!slide || slide.id !== event.pointerId) return;
    this._slide = null;
    if (slide.mode !== "drag" || !input) return;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };

  private _cancel = (event: PointerEvent): void => {
    const slide = this._slide;
    const input = this._input;
    if (!slide || slide.id !== event.pointerId) return;
    this._slide = null;
    // A drag that was cut off goes back to where it started
    if (slide.mode === "drag" && input) this._set(input, slide.start);
  };

  private _set(input: HTMLInputElement, value: number): void {
    const before = input.value;
    const [min, max] = this._range(input);
    input.value = String(Math.min(max, Math.max(min, value)));
    if (input.value !== before) input.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

if (!customElements.get("cloudless-mixtape-steady")) customElements.define("cloudless-mixtape-steady", MixtapeSteady);
