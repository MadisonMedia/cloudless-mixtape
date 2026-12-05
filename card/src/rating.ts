// Stars or a heart, depending on how the listener rates.

import { LitElement, css, html, nothing } from "lit";
import { property } from "lit/decorators.js";

import { icon } from "./icons";
import { motion } from "./motion";
import type { RatingMode } from "./types";

export interface RateDetail {
  rating?: number | null;
  favorite?: boolean;
}

/** What a tap on a star leads to: the full star, then the half one, then no rating. There are no zero stars. */
export function nextRating(current: number | null, star: number, halfStars: boolean): number | null {
  const full = star * 20;
  const half = full - 10;
  if (current === full) return halfStars ? half : null;
  if (halfStars && current === half) return null;
  return full;
}

export class MixtapeRating extends LitElement {
  @property() mode: RatingMode = "heart";
  @property({ type: Number }) rating: number | null = null;
  @property({ type: Boolean }) favorite = false;
  @property({ type: Boolean, attribute: "half-stars" }) halfStars = false;
  @property({ type: Boolean }) readonly = false;
  @property() label = "";

  static override styles = css`
    :host {
      display: inline-flex;
      align-items: center;
      gap: var(--mx-rating-gap, 2px);
      color: inherit;
    }
    button {
      all: unset;
      box-sizing: border-box;
      display: grid;
      place-items: center;
      width: var(--mx-rating-hit, 36px);
      height: var(--mx-rating-hit, 36px);
      cursor: pointer;
      border-radius: 50%;
      -webkit-tap-highlight-color: transparent;
      transition:
        transform 0.12s ease,
        color 0.2s,
        opacity 0.2s;
    }
    button:active {
      transform: scale(0.85);
    }
    button:focus-visible {
      outline: 2px solid var(--mx-accent, #fff);
      outline-offset: -2px;
    }
    :host([readonly]) button {
      pointer-events: none;
      width: var(--mx-rating-size, 16px);
      height: var(--mx-rating-size, 16px);
    }
    .ic {
      width: var(--mx-rating-size, 24px);
      height: var(--mx-rating-size, 24px);
      fill: currentColor;
      display: block;
    }
    .on {
      color: var(--mx-accent, #ffd166);
    }
    .off {
      opacity: 0.55;
    }
  `;

  override render() {
    if (this.mode !== "stars") {
      return html`<button
        class=${this.favorite ? "on" : "off"}
        aria-label=${this.label}
        aria-pressed=${this.favorite ? "true" : "false"}
        @click=${this._heart}
      >
        ${icon(this.favorite ? "heart" : "heartOutline")}
      </button>`;
    }
    if (this.readonly && this.rating === null) return nothing;
    const rating = this.rating ?? -1;
    return [1, 2, 3, 4, 5].map((star) => {
      const full = rating >= star * 20;
      const half = !full && rating >= star * 20 - 10;
      const cls = full || half ? "on" : "off";
      return html`<button class=${cls} aria-label="${this.label} ${star}" @click=${(event: Event) => this._star(event, star)}>
        ${icon(full ? "star" : half ? "starHalf" : "starOutline")}
      </button>`;
    });
  }

  private _heart(event: Event): void {
    event.stopPropagation();
    if (!this.favorite) this._spring([event.currentTarget as Element], 1.4);
    this._fire({ favorite: !this.favorite });
  }

  private _star(event: Event, star: number): void {
    event.stopPropagation();
    const rating = nextRating(this.rating, star, this.halfStars);
    // The stars that light up spring one after the other
    if (rating !== null) this._spring([...this.renderRoot.querySelectorAll("button")].slice(0, star), 1.3);
    this._fire({ rating });
  }

  private _spring(buttons: Element[], scale: number): void {
    if (!motion(this)) return;
    buttons.forEach((button, index) =>
      button.querySelector("svg")?.animate([{ transform: "scale(1)" }, { transform: `scale(${scale})` }, { transform: "scale(1)" }], {
        duration: 340,
        delay: index * 35,
        easing: "cubic-bezier(0.3, 1.5, 0.5, 1)",
      }),
    );
  }

  private _fire(detail: RateDetail): void {
    this.dispatchEvent(new CustomEvent<RateDetail>("rate", { detail, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-rating")) customElements.define("cloudless-mixtape-rating", MixtapeRating);
