// Open questions: pairs of songs that are probably the same recording, waiting for a person to say so.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, MediaItem, OpenItem, OpenSong } from "./types";
import { fmtTime } from "./util";

type Answer = "merge" | "apart" | "later" | "ignore";

const DONE: Record<Answer, Key> = {
  merge: "open_merged",
  apart: "open_kept_apart",
  later: "open_put_off",
  ignore: "open_ignored",
};

export class MixtapeOpenItems extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** How many questions the snapshot reports: the list loads anew when it changes. */
  @property({ type: Number }) count = 0;

  @state() private _items: OpenItem[] | null = null;
  @state() private _busy: number | null = null;
  private _loadedAt: number | null = null;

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
      .item {
        display: grid;
        gap: 8px;
        padding: 10px 12px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .item-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
        font-size: 13.5px;
        font-weight: 650;
      }
      .item-head .sub {
        font-size: 12.5px;
        font-weight: 400;
        font-variant-numeric: tabular-nums;
      }
      .song {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .art {
        flex: none;
        width: 40px;
        height: 40px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 18px;
        height: 18px;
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
        font-size: 14px;
        font-weight: 550;
      }
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 38px;
        height: 38px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover,
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .item .chips {
        gap: 6px;
      }
      .item .pill {
        min-height: 34px;
        padding: 0 12px;
        font-size: 13px;
      }
      .later {
        font-size: 11.5px;
        font-weight: 600;
        color: var(--mx-sub);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
    `,
  ];

  override updated(): void {
    if (this.hass && this._loadedAt !== this.count) {
      this._loadedAt = this.count;
      void this._load();
    }
  }

  override render() {
    const t = translator(this.hass);
    const items = this._items;
    if (!items) return html`<p class="sub">${t("loading")}</p>`;
    if (!items.length) return html`<p class="sub mx-fade-in">${t("open_items_none")}</p>`;
    return html`${repeat(
      items,
      (item) => item.id,
      (item, index) => this._renderItem(t, item, index),
    )}`;
  }

  private _renderItem(t: Translate, item: OpenItem, index: number): TemplateResult {
    const gap = Math.round(Math.abs(item.data?.gap ?? 0));
    const busy = this._busy === item.id;
    // Merging or keeping apart needs both songs; a question about a song that is gone can only go
    const both = !!item.song && !!item.other;
    return html`<div class="item mx-row-in" style="--i:${index}">
      <div class="item-head">
        <span>${t("open_same_recording")} ${item.state === "later" ? html`<span class="later">${t("open_later_mark")}</span>` : nothing}</span>
        <span class="sub">${gap ? t("open_gap", { n: gap }) : t("open_gap_none")}</span>
      </div>
      ${this._renderSong(t, item.song)} ${this._renderSong(t, item.other)}
      <div class="chips">
        <button class="pill primary" ?disabled=${busy || !both} @click=${() => this._answer(item, "merge")}>${icon("merge")}<span>${t("open_merge")}</span></button>
        <button class="pill" ?disabled=${busy || !both} @click=${() => this._answer(item, "apart")}>${icon("linkOff")}<span>${t("open_apart")}</span></button>
        ${item.state === "later" ? nothing : html`<button class="pill quiet" ?disabled=${busy} @click=${() => this._answer(item, "later")}>${t("open_later")}</button>`}
        <button class="pill quiet" ?disabled=${busy} @click=${() => this._answer(item, "ignore")}>${t("open_ignore")}</button>
      </div>
    </div>`;
  }

  private _renderSong(t: Translate, song: OpenSong | null): TemplateResult {
    if (!song) return html`<div class="song"><span class="art">${icon("music")}</span><span class="text"><span class="by">${t("open_song_gone")}</span></span></div>`;
    const name = song.version ? `${song.title} (${song.version})` : song.title;
    const line = [song.artists.join(", "), song.album, song.duration ? fmtTime(song.duration) : ""].filter(Boolean).join(" · ");
    return html`<div class="song">
      ${song.image ? html`<img class="art" src=${song.image} alt="" loading="lazy" draggable="false" />` : html`<span class="art">${icon("music")}</span>`}
      <span class="text">
        <span class="name">${name}</span>
        <span class="by">${line}</span>
      </span>
      ${song.uri
        ? html`<button class="icon-btn" aria-label="${t("former_listen")}: ${name}" title=${t("former_listen")} @click=${() => this._listen(song, name)}>
            ${icon("play")}
          </button>`
        : nothing}
    </div>`;
  }

  /** Listening first: the player's menu for the song, with play, next and later. */
  private _listen(song: OpenSong, name: string): void {
    const item: MediaItem = {
      media_type: "track",
      uri: song.uri ?? "",
      item_id: "",
      provider: "",
      title: name,
      version: "",
      artists: song.artists,
      album: song.album,
      duration: song.duration,
      year: null,
      owner: "",
      image: song.image,
      favorite: false,
      in_library: true,
      song_id: song.song_id,
    };
    this.dispatchEvent(new CustomEvent("mx-sheet", { detail: { kind: "item", item }, bubbles: true, composed: true }));
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      const items = await this.hass.callWS<OpenItem[]>({ type: "cloudless_mixtape/open_items" });
      this._items = Array.isArray(items) ? items : [];
    } catch (err) {
      this._items = this._items ?? [];
      this._fail(err);
    }
  }

  private async _answer(item: OpenItem, action: Answer): Promise<void> {
    if (!this.hass || this._busy !== null) return;
    const t = translator(this.hass);
    this._busy = item.id;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/open_items/resolve", item_id: item.id, action });
    } catch (err) {
      this._busy = null;
      return this._fail(err);
    }
    this._busy = null;
    // A question put off stays, marked; the others leave the list
    this._items =
      action === "later"
        ? (this._items ?? []).map((entry) => (entry.id === item.id ? { ...entry, state: "later" } : entry))
        : (this._items ?? []).filter((entry) => entry.id !== item.id);
    this._toast(t(DONE[action]));
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-open-items")) customElements.define("cloudless-mixtape-open-items", MixtapeOpenItems);
