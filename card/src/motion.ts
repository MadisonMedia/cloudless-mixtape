// Movement shared by the parts of the card: how much of it is wanted, and the animations themselves.

import { LitElement, css, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";

// A known type lets the accent colour of the player glide from one cover to the next
try {
  CSS.registerProperty?.({ name: "--mx-accent", syntax: "<color>", inherits: true, initialValue: "hsl(252 85% 76%)" });
} catch {
  /* registered already, by a second copy of the card */
}

/** 1 when things may move, 0 in lite mode or when the system asks for less motion. */
export function motion(element: Element): number {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return 0;
  const value = getComputedStyle(element).getPropertyValue("--mx-motion").trim();
  return value === "0" ? 0 : 1;
}

/** Where the marked rows of a list are, before it changes. */
export function measure(root: ParentNode | null | undefined): Map<string, number> {
  const tops = new Map<string, number>();
  root?.querySelectorAll<HTMLElement>("[data-flip]").forEach((element) => {
    tops.set(element.dataset.flip!, element.getBoundingClientRect().top);
  });
  return tops;
}

/** Let rows that moved glide from their old place to the new one instead of jumping there. */
export function flip(root: ParentNode | null | undefined, before: Map<string, number>, host: Element): void {
  if (!root || !before.size || !motion(host)) return;
  root.querySelectorAll<HTMLElement>("[data-flip]").forEach((element) => {
    const old = before.get(element.dataset.flip!);
    if (old === undefined) return;
    const dy = old - element.getBoundingClientRect().top;
    if (Math.abs(dy) < 1 || Math.abs(dy) > 2000) return;
    element.animate([{ transform: `translateY(${dy}px)` }, { transform: "none" }], {
      duration: 280,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  });
}

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EASE_OUT = "cubic-bezier(0.4, 0, 0.2, 1)";

/**
 * A part that opens and closes by growing and shrinking instead of jumping. It draws `content` into the
 * page of its parent, so the parent's styles apply, and keeps drawing it while it closes.
 */
export class MixtapeFold extends LitElement {
  @property({ type: Boolean }) open = false;
  @property({ attribute: false }) content: (() => unknown) | null = null;
  @state() private _shown = false;
  private _animation: Animation | null = null;

  protected override createRenderRoot(): HTMLElement {
    return this;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Closed it takes no room at all, not even a gap in a grid
    this.style.display = this._shown ? "block" : "none";
  }

  override willUpdate(changed: PropertyValues): void {
    if (changed.has("open") && this.open) this._shown = true;
  }

  override render() {
    return this._shown && this.content ? this.content() : nothing;
  }

  override updated(changed: PropertyValues): void {
    this.style.display = this._shown ? "block" : "none";
    if (!changed.has("open")) return;
    const was = changed.get("open") as boolean | undefined;
    if (this.open) this._grow();
    else if (was) this._shrink();
  }

  private _grow(): void {
    this._animation?.cancel();
    if (!motion(this)) return;
    // Hold it closed until the content has drawn itself, then grow to its real height
    this.style.height = "0px";
    this.style.overflow = "hidden";
    requestAnimationFrame(() => {
      if (!this.open) return;
      const height = this.scrollHeight;
      this.style.height = "";
      const animation = this.animate(
        [
          { height: "0px", opacity: 0 },
          { height: `${height}px`, opacity: 1 },
        ],
        { duration: Math.min(360, 230 + height * 0.5), easing: EASE },
      );
      this._animation = animation;
      animation.onfinish = animation.oncancel = () => {
        if (this._animation === animation) this.style.overflow = "";
      };
    });
  }

  private _shrink(): void {
    this._animation?.cancel();
    if (!motion(this)) {
      this._shown = false;
      return;
    }
    const height = this.offsetHeight;
    this.style.overflow = "hidden";
    const animation = this.animate(
      [
        { height: `${height}px`, opacity: 1 },
        { height: "0px", opacity: 0 },
      ],
      { duration: Math.min(300, 190 + height * 0.4), easing: EASE_OUT, fill: "forwards" },
    );
    this._animation = animation;
    animation.onfinish = () => {
      if (this._animation !== animation) return;
      if (!this.open) this._shown = false;
      // Drop the end state once the content is gone, so the next opening starts clean
      void this.updateComplete.then(() => {
        animation.cancel();
        this.style.overflow = "";
      });
    };
  }
}

if (!customElements.get("cloudless-mixtape-fold")) customElements.define("cloudless-mixtape-fold", MixtapeFold);

const smoothed = new WeakSet<HTMLDetailsElement>();

/** Let the `<details>` under a root open and close with a height animation. Safe to call after every render. */
export function smoothDetails(root: ParentNode | null | undefined, host: Element): void {
  root?.querySelectorAll<HTMLDetailsElement>("details").forEach((details) => {
    if (smoothed.has(details)) return;
    smoothed.add(details);
    const summary = details.querySelector<HTMLElement>(":scope > summary");
    summary?.addEventListener("click", (event) => {
      if (!motion(host)) return;
      event.preventDefault();
      const closed = summary.offsetHeight;
      const from = details.offsetHeight;
      details.getAnimations().forEach((animation) => animation.cancel());
      details.style.overflow = "hidden";
      if (!details.open) {
        details.open = true;
        const to = details.scrollHeight;
        const animation = details.animate([{ height: `${from}px` }, { height: `${to}px` }], {
          duration: Math.min(340, 180 + (to - from) * 0.4),
          easing: EASE,
        });
        animation.onfinish = () => (details.style.overflow = "");
      } else {
        const animation = details.animate([{ height: `${from}px` }, { height: `${closed}px` }], {
          duration: Math.min(280, 150 + (from - closed) * 0.35),
          easing: EASE_OUT,
        });
        animation.onfinish = () => {
          details.open = false;
          details.style.overflow = "";
        };
      }
    });
  });
}

/** A short glow on something that just did what was asked. */
export function flash(element: Element | null | undefined): void {
  if (!element || !motion(element)) return;
  element.animate(
    [
      { boxShadow: "inset 0 0 0 999px color-mix(in srgb, var(--mx-accent, #a99bf7) 32%, transparent)" },
      { boxShadow: "inset 0 0 0 999px transparent" },
    ],
    { duration: 900, easing: "ease-out" },
  );
}

/** A little bounce, for a tab or a button that just received something. */
export function bump(element: Element | null | undefined): void {
  if (!element || !motion(element)) return;
  element.animate(
    [
      { transform: "scale(1)" },
      { transform: "scale(1.14)", color: "var(--mx-accent, #a99bf7)" },
      { transform: "scale(1)" },
    ],
    { duration: 520, easing: EASE },
  );
}

/** Let a box glide to its new height after its content changed, instead of jumping there. */
export function glideHeight(element: HTMLElement | null | undefined, from: number): void {
  if (!element || !motion(element) || !from) return;
  const to = element.offsetHeight;
  if (Math.abs(to - from) < 2) return;
  element.animate([{ height: `${from}px`, overflow: "hidden" }, { height: `${to}px`, overflow: "hidden" }], {
    duration: Math.min(320, 160 + Math.abs(to - from) * 0.4),
    easing: EASE,
  });
}

/**
 * Keyframes and helpers for every part with its own shadow root. All durations scale with --mx-motion,
 * which the player sets to 0 in lite mode and for reduced motion.
 */
export const motionStyles = css`
  :host {
    --mx-t: var(--mx-motion, 1);
    --mx-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  @media (prefers-reduced-motion: reduce) {
    :host {
      --mx-motion: 0;
    }
  }
  /* A row that just arrived; --i staggers the first rows of a fresh list */
  .mx-row-in {
    animation: mx-row-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
    animation-delay: calc(var(--mx-t) * min(var(--i, 0), 14) * 22ms);
  }
  /* A page that replaces another; --mx-dir is 1 forwards and -1 back */
  .mx-pane-in {
    animation: mx-pane-in calc(var(--mx-t) * 0.28s) var(--mx-ease) both;
  }
  .mx-drop-in {
    animation: mx-drop-in calc(var(--mx-t) * 0.2s) var(--mx-ease) both;
  }
  .mx-fade-in {
    animation: mx-fade-in calc(var(--mx-t) * 0.3s) ease both;
  }
  .skeleton {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 6px 8px;
  }
  .skeleton i,
  .skeleton b {
    display: block;
    border-radius: 6px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.13) 50%, rgba(255, 255, 255, 0.06) 100%);
    background-size: 200% 100%;
    animation: mx-shimmer calc(var(--mx-t) * 1.3s + (1 - var(--mx-t)) * 1000s) linear infinite;
  }
  .skeleton i {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 8px;
  }
  .skeleton span {
    flex: 1;
    display: grid;
    gap: 7px;
  }
  .skeleton b {
    height: 11px;
    width: 62%;
  }
  .skeleton b + b {
    width: 38%;
    opacity: 0.7;
  }
  @keyframes mx-row-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
  }
  @keyframes mx-pane-in {
    from {
      opacity: 0;
      transform: translateX(calc(var(--mx-dir, 1) * 22px));
    }
  }
  @keyframes mx-drop-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }
  }
  @keyframes mx-fade-in {
    from {
      opacity: 0;
    }
  }
  @keyframes mx-shimmer {
    from {
      background-position: 100% 0;
    }
    to {
      background-position: -100% 0;
    }
  }
`;
