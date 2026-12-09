// Songs of the library that cannot play: none of the accounts the profile may use has them, or one service
// lacks them. They stay in the library; Rotation passes over the first kind.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { serviceName, translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, Snapshot, UnavailablePage, UnavailableSong } from "./types";

const PAGE = 50;

/** What the list last told: how many songs play nowhere. */
export interface UnavailableDetail {
  nowhere: number;
}

export class MixtapeUnavailable extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  /** The service whose missing songs show; null for the songs that play nowhere. */
  @state() private _provider: string | null = null;
  @state() private _items: UnavailableSong[] | null = null;
  @state() private _total = 0;
  @state() private _more = false;
  @state() private _loading = false;
  @state() private _missing: Record<string, number> = {};

  private _key = "";
  private _stamp: string | null = null;

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 8px;
      }
      .art {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by,
      .where {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .more {
        justify-self: center;
      }
    `,
  ];

  override updated(): void {
    // Another profile, or a change of who leads the library, means other songs
    const snapshot = this.snapshot;
    const stamp = snapshot ? `${snapshot.profile?.id ?? ""}|${snapshot.settings?.library_mode ?? ""}` : "";
    if (this.hass && stamp !== this._stamp) {
      this._stamp = stamp;
      this._reload();
    }
  }

  // ---------------------------------------------------------------- loading

  private _reload(): void {
    this._key = "";
    void this._page(0);
  }

  private async _page(offset: number): Promise<void> {
    if (!this.hass) return;
    const provider = this._provider;
    const key = provider ?? "";
    if (offset === 0) this._key = key;
    else if (key !== this._key) return;
    this._loading = true;
    try {
      const page = await this.hass.callWS<UnavailablePage>({ type: "cloudless_mixtape/unavailable", provider, limit: PAGE, offset });
      if (key !== this._key) return;
      this._items = offset ? [...(this._items ?? []), ...page.items] : page.items;
      this._total = page.total;
      this._more = page.more;
      this._missing = page.missing ?? {};
      this.dispatchEvent(new CustomEvent<UnavailableDetail>("mx-unavailable", { detail: { nowhere: page.nowhere } }));
    } catch (err) {
      if (key === this._key) this._items = this._items ?? [];
      this._fail(err);
    } finally {
      if (key === this._key) this._loading = false;
    }
  }

  // ----------------------------------------------------------------- render

  override render() {
    const t = translator(this.hass);
    const items = this._items;
    const provider = this._provider;
    // A service shows when it lacks songs, or while it is chosen
    const services = Object.entries(this._missing)
      .filter(([name, count]) => count > 0 || name === provider)
      .map(([name]) => name);
    const service = provider ? serviceName(t, provider) : "";
    return html`
      ${services.length
        ? html`<div class="segmented" role="group" aria-label=${t("unav_filter")}>
            ${this._segment(t("unav_nowhere"), null)} ${services.map((name) => this._segment(t("unav_missing", { service: serviceName(t, name) }), name))}
          </div>`
        : nothing}
      ${provider ? nothing : html`<p class="sub">${t("unav_nowhere_note")}</p>`}
      ${!items
        ? html`<div class="songs" aria-busy="true">
            ${Array.from({ length: 3 }, () => html`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
          </div>`
        : !items.length
          ? html`<p class="sub mx-fade-in">${provider ? t("unav_none_missing", { service }) : t("unav_none_nowhere")}</p>`
          : html`<p class="sub">${t("former_count", { n: this._total.toLocaleString(this.hass?.language) })}</p>
              <div class="songs">
                ${repeat(
                  items,
                  (song) => song.song_id,
                  (song, index) => this._renderSong(t, song, index),
                )}
              </div>
              ${this._more
                ? html`<button class="pill more" ?disabled=${this._loading} @click=${() => this._page(items.length)}>
                    <span>${t(this._loading ? "loading" : "load_more")}</span>
                  </button>`
                : nothing}`}
    `;
  }

  private _segment(label: string, provider: string | null): TemplateResult {
    const on = this._provider === provider;
    return html`<button class=${on ? "on" : ""} aria-pressed=${on ? "true" : "false"} @click=${() => this._choose(provider)}>${label}</button>`;
  }

  private _renderSong(t: Translate, song: UnavailableSong, index: number): TemplateResult {
    const services = song.services.map((name) => serviceName(t, name));
    return html`<div class="line mx-row-in" style="--i:${index}">
      ${song.image ? html`<img class="art" src=${song.image} alt="" loading="lazy" draggable="false" />` : html`<span class="art">${icon("music")}</span>`}
      <span class="text">
        <span class="name">${song.title}</span>
        <span class="by">${song.artists.join(", ")}</span>
        <span class="where">${services.length ? t("unav_at", { services: services.join(", ") }) : t("unav_at_none")}</span>
      </span>
    </div>`;
  }

  // ---------------------------------------------------------------- actions

  private _choose(provider: string | null): void {
    if (provider === this._provider) return;
    this._provider = provider;
    this._items = null;
    this._reload();
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-unavailable")) customElements.define("cloudless-mixtape-unavailable", MixtapeUnavailable);
