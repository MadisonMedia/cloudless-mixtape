// The large player over the whole screen.

import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

import "./player";
import type { CardConfig, Hass, MediaItem, Tab } from "./types";
import { withDisplay } from "./prefs";

export class MixtapeDialog extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) config: CardConfig = {};
  @property() tab: Tab = "queue";
  /** An album, artist or playlist the library shows at once. */
  @property({ attribute: false }) item?: MediaItem;

  private _previousFocus: Element | null = null;
  private _onKey = (event: KeyboardEvent) => {
    if (event.key === "Escape") this.close();
  };

  static override styles = css`
    :host {
      position: fixed;
      inset: 0;
      z-index: 1000;
      display: grid;
      place-items: center;
      background: rgba(0, 0, 0, 0.6);
      animation: fade 0.22s ease both;
    }
    :host([closing]) {
      animation: fade-out 0.2s ease both;
      pointer-events: none;
    }
    .frame {
      width: min(1180px, 100vw - 48px);
      height: min(760px, 100vh - 48px);
      border-radius: 20px;
      overflow: hidden;
      box-shadow: 0 24px 80px rgba(0, 0, 0, 0.6);
      background: #101014;
      animation: zoom 0.32s cubic-bezier(0.2, 0.8, 0.2, 1) both;
    }
    :host([closing]) .frame {
      animation: zoom-out 0.2s cubic-bezier(0.4, 0, 1, 1) both;
    }
    @media (max-width: 760px), (max-height: 520px) {
      .frame {
        width: 100vw;
        height: 100vh;
        height: 100dvh;
        border-radius: 0;
      }
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes fade-out {
      to {
        opacity: 0;
      }
    }
    @keyframes zoom {
      from {
        transform: translateY(18px) scale(0.97);
        opacity: 0;
      }
    }
    @keyframes zoom-out {
      to {
        transform: translateY(12px) scale(0.98);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host([closing]),
      .frame,
      :host([closing]) .frame {
        animation: none;
      }
    }
    :host([lite]),
    :host([lite]) .frame {
      animation: none !important;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    this._previousFocus = document.activeElement;
    window.addEventListener("keydown", this._onKey);
    this.setAttribute("role", "dialog");
    this.toggleAttribute("lite", withDisplay(this.config).effects === "lite");
    this.setAttribute("aria-modal", "true");
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey);
    this.dispatchEvent(new CustomEvent("mx-closed"));
    if (this._previousFocus instanceof HTMLElement) this._previousFocus.focus?.();
  }

  /** Fade out, then leave the page. */
  close(): void {
    if (this.hasAttribute("closing")) return;
    const still = withDisplay(this.config).effects === "lite" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      this.remove();
      return;
    }
    this.setAttribute("closing", "");
    window.setTimeout(() => this.remove(), 200);
  }

  override render() {
    return html`<div class="frame" @click=${(event: Event) => event.stopPropagation()} @mx-close=${this.close}>
      <cloudless-mixtape-player dialog .hass=${this.hass} .config=${this.config} .tab=${this.tab} .openItem=${this.item}></cloudless-mixtape-player>
    </div>`;
  }

  override firstUpdated(): void {
    this.addEventListener("click", () => this.close());
  }
}

if (!customElements.get("cloudless-mixtape-dialog")) customElements.define("cloudless-mixtape-dialog", MixtapeDialog);
