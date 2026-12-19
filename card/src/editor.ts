// The visual editor of the card, built from Home Assistant's own form.

import { LitElement, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key } from "./i18n";
import { storeFor } from "./store";
import type { CardConfig, Hass } from "./types";

const SIZES = ["auto", "icon", "mini", "compact", "medium", "large"] as const;
const DEFAULTS: CardConfig = {
  size: "auto",
  show_next: true,
  show_volume: true,
  swipe: true,
  accent_from_cover: true,
  lyrics_online: true,
  pause_view: "overlay",
  effects: "full",
};

export class MixtapeCardEditor extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _config: CardConfig = {};

  setConfig(config: CardConfig): void {
    this._config = { ...config };
  }

  override render() {
    if (!this.hass) return nothing;
    const t = translator(this.hass);
    // The players of the music server Mixtape uses, as its snapshot names them
    const integration = storeFor(this.hass).snapshot?.backend?.player_integration ?? "music_assistant";
    const player = { entity: { filter: { domain: "media_player", integration } } };
    const schema = [
      { name: "entity", selector: player },
      { name: "size", selector: { select: { mode: "dropdown", options: SIZES.map((size) => ({ value: size, label: t(`ed_size_${size}`) })) } } },
      {
        type: "grid",
        name: "",
        schema: [
          { name: "show_next", selector: { boolean: {} } },
          { name: "show_volume", selector: { boolean: {} } },
          { name: "swipe", selector: { boolean: {} } },
          { name: "accent_from_cover", selector: { boolean: {} } },
          { name: "lyrics_online", selector: { boolean: {} } },
        ],
      },
      {
        name: "pause_view",
        selector: { select: { mode: "dropdown", options: ["overlay", "none"].map((value) => ({ value, label: t(`ed_pause_${value}` as Key) })) } },
      },
      {
        name: "effects",
        selector: { select: { mode: "dropdown", options: ["full", "lite"].map((value) => ({ value, label: t(`ed_effects_${value}` as Key) })) } },
      },
      { name: "view_assist_sensor", selector: { entity: { filter: { domain: "sensor" } } } },
      { name: "fallback_entity", selector: player },
    ];
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ ...DEFAULTS, ...this._config }}
      .schema=${schema}
      .computeLabel=${(field: { name: string }) => t(`ed_${field.name}` as Key)}
      .computeHelper=${(field: { name: string }) => (field.name === "entity" ? t("ed_entity_help") : undefined)}
      @value-changed=${this._changed}
    ></ha-form>`;
  }

  private _changed(event: CustomEvent<{ value: CardConfig }>): void {
    event.stopPropagation();
    const config: Record<string, unknown> = { ...this._config, ...event.detail.value };
    // Keep the YAML short: what equals the default is left out
    for (const [key, value] of Object.entries(config)) {
      if (value === "" || value === null || value === undefined || (DEFAULTS as Record<string, unknown>)[key] === value) delete config[key];
    }
    if (this._config.type) config.type = this._config.type;
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-card-editor")) customElements.define("cloudless-mixtape-card-editor", MixtapeCardEditor);
