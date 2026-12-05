// The large player as a page of its own, for the sidebar entry.

import { LitElement, css, html } from "lit";
import { property } from "lit/decorators.js";

import "./player";
import type { CardConfig, Hass } from "./types";

const CONFIG: CardConfig = { size: "large" };

export class MixtapePanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ type: Boolean }) narrow = false;

  static override styles = css`
    :host {
      display: block;
      height: 100%;
      background: #101014;
      color: #fff;
    }
    .page {
      display: grid;
      grid-template-rows: auto minmax(0, 1fr);
      height: 100%;
    }
    .bar {
      display: flex;
      align-items: center;
      gap: 4px;
      min-height: 56px;
      padding: 0 8px;
      padding-top: env(safe-area-inset-top, 0px);
      font-size: 20px;
      font-weight: 500;
      color: #fff;
      --mdc-icon-button-ink-color: #fff;
      --app-header-text-color: #fff;
    }
    cloudless-mixtape-player {
      min-height: 0;
    }
  `;

  override render() {
    return html`<div class="page">
      ${this.narrow
        ? html`<div class="bar"><ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button><span>Mixtape</span></div>`
        : html`<span></span>`}
      <cloudless-mixtape-player dialog page .hass=${this.hass} .config=${CONFIG}></cloudless-mixtape-player>
    </div>`;
  }
}

if (!customElements.get("cloudless-mixtape-panel")) customElements.define("cloudless-mixtape-panel", MixtapePanel);

