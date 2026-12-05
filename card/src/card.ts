// The dashboard card around the player.

import { LitElement, css, html } from "lit";
import { property, state } from "lit/decorators.js";

import "./dialog";
import "./player";
import type { CardConfig, Hass } from "./types";

const SIZES = ["auto", "icon", "mini", "compact", "medium", "large"];

export class MixtapeCard extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _config: CardConfig = {};

  static override styles = css`
    :host {
      display: block;
    }
    ha-card {
      display: block;
      overflow: hidden;
      border: none;
      background: #101014;
    }
    ha-card.icon {
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
    }
  `;

  setConfig(config: CardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.size && !SIZES.includes(config.size)) throw new Error(`Unknown size: ${config.size}`);
    this._config = { ...config };
  }

  getCardSize(): number {
    const size = this._config.size ?? "auto";
    return size === "icon" ? 1 : size === "mini" ? 2 : size === "large" ? 9 : 7;
  }

  getGridOptions() {
    const size = this._config.size ?? "auto";
    if (size === "icon" || size === "mini") return { columns: 3, min_columns: 2, rows: "auto" };
    if (size === "large") return { columns: "full", min_columns: 9, rows: "auto" };
    return { columns: 6, min_columns: 3, rows: "auto" };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("cloudless-mixtape-card-editor");
  }

  static getStubConfig(): CardConfig {
    return { size: "auto" };
  }

  override render() {
    return html`<ha-card class=${this._config.size === "icon" ? "icon" : ""}>
      <cloudless-mixtape-player .hass=${this.hass} .config=${this._config}></cloudless-mixtape-player>
    </ha-card>`;
  }
}

if (!customElements.get("cloudless-mixtape-card")) customElements.define("cloudless-mixtape-card", MixtapeCard);
