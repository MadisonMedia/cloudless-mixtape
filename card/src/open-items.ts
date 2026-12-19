// Open questions: songs that are probably the same recording, and what imports could not decide by themselves.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { serviceName, translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, MediaItem, OpenItem, OpenItemData, OpenSong, RatingSettings } from "./types";
import { fmtTime } from "./util";

type Answer = "merge" | "apart" | "later" | "ignore" | "theirs" | "ours" | "add" | "done" | "remove" | "keep" | "readd";

const DONE: Record<Answer, Key> = {
  merge: "open_merged",
  apart: "open_kept_apart",
  later: "open_put_off",
  ignore: "open_ignored",
  theirs: "open_took_theirs",
  ours: "open_kept_ours",
  add: "open_added",
  done: "open_done",
  remove: "open_removed",
  keep: "open_kept",
  readd: "open_readded",
};

/** Songs a service dropped come from the sync too, but get a group of their own. */
const ACCOUNT_GROUP = "account";
/** Songs looked for at another service, for mirroring or to play again. */
const CATALOG_GROUP = "catalog";

/** Questions shown per origin before "Show more". */
const PAGE = 20;

/** A group of questions from one origin: the sync, one import, or what the services dropped. */
interface Group {
  key: string;
  items: OpenItem[];
}

export class MixtapeOpenItems extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** How many questions the snapshot reports: the list loads anew when it changes. */
  @property({ type: Number }) count = 0;
  /** Only the questions of this origin ("import:12"); empty for all. */
  @property() origin = "";
  /** How ratings show: stars or a heart. */
  @property({ attribute: false }) settings?: RatingSettings;

  @state() private _items: OpenItem[] | null = null;
  @state() private _busy: number | null = null;
  /** How many questions show per origin. */
  @state() private _limit: Record<string, number> = {};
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
      .origin {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .origin .pill {
        min-height: 30px;
        padding: 0 12px;
        font-size: 12.5px;
        letter-spacing: 0;
        text-transform: none;
      }
      .file {
        display: grid;
        gap: 1px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
        border: 1px dashed var(--mx-line);
      }
      .file .label,
      .compare .label {
        font-size: 11px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .file .name,
      .file .by {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .compare {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .compare > div {
        display: grid;
        gap: 4px;
        padding: 8px 10px;
        border-radius: 10px;
        background: rgba(255, 255, 255, 0.04);
      }
      .stars {
        display: inline-flex;
        align-items: center;
        gap: 1px;
        min-height: 20px;
        color: var(--mx-accent);
        font-size: 13px;
      }
      .stars .ic {
        width: 17px;
        height: 17px;
      }
      .stars.none {
        color: var(--mx-sub);
      }
      .item a.pill {
        text-decoration: none;
        color: inherit;
      }
      .more {
        justify-self: start;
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
    const shown = this.origin ? items.filter((item) => item.origin === this.origin) : items;
    const filter = this.origin
      ? html`<div class="origin">
          <span>${this._originName(t, this.origin, shown)}</span>
          <button class="pill quiet" @click=${this._clearFilter}>${t("open_filter_clear")}</button>
        </div>`
      : nothing;
    if (!shown.length) return html`${filter}<p class="sub mx-fade-in">${t("open_items_none")}</p>`;
    const groups: Group[] = [];
    for (const item of shown) {
      const key = item.kind === "account_removed" ? ACCOUNT_GROUP : item.kind === "catalog_match" ? CATALOG_GROUP : item.origin;
      const group = groups.find((entry) => entry.key === key);
      if (group) group.items.push(item);
      else groups.push({ key, items: [item] });
    }
    // Labels only help when there is more than one origin; a filter names its own
    const labelled = !this.origin && (groups.length > 1 || groups[0].key !== "sync");
    return html`${filter}
    ${groups.map((group) => {
      const limit = this._limit[group.key] ?? PAGE;
      const rest = group.items.length - limit;
      return html`${labelled ? html`<div class="origin"><span>${this._originName(t, group.key, group.items)}</span></div>` : nothing}
      ${repeat(
        group.items.slice(0, limit),
        (item) => item.id,
        (item, index) => this._renderItem(t, item, index),
      )}
      ${rest > 0
        ? html`<button class="pill quiet more" @click=${() => (this._limit = { ...this._limit, [group.key]: limit + PAGE * 2 })}>
            ${t("open_more", { n: rest.toLocaleString(this.hass?.language) })}
          </button>`
        : nothing}`;
    })}`;
  }

  /** "Import of 3 December", "From your services" or "Sync". */
  private _originName(t: Translate, origin: string, items: OpenItem[]): string {
    if (origin === ACCOUNT_GROUP) return t("open_from_accounts");
    if (origin === CATALOG_GROUP) return t("open_from_catalog");
    if (!origin.startsWith("import:")) return t("open_from_sync");
    const at = Math.min(...items.map((item) => item.created_at).filter(Boolean));
    const date = Number.isFinite(at)
      ? new Date(at * 1000).toLocaleDateString(this.hass?.language, { day: "numeric", month: "long", year: "numeric" })
      : origin.slice(7);
    return t("open_from_import", { date });
  }

  private _clearFilter = () => {
    this.origin = "";
    this.dispatchEvent(new CustomEvent("mx-open-filter", { detail: { origin: "" }, bubbles: true, composed: true }));
  };

  private _renderItem(t: Translate, item: OpenItem, index: number): TemplateResult {
    const busy = this._busy === item.id;
    const later = item.state === "later" ? html`<span class="later">${t("open_later_mark")}</span>` : nothing;
    const button = (action: Answer, label: Key, cls = "", symbol?: Parameters<typeof icon>[0], disabled = false) =>
      html`<button class="pill ${cls}" ?disabled=${busy || disabled} @click=${() => this._answer(item, action)}>
        ${symbol ? icon(symbol) : nothing}<span>${t(label)}</span>
      </button>`;
    const putOff = item.state === "later" ? nothing : button("later", "open_later", "quiet");
    const head = (title: Key, side: string | TemplateResult | typeof nothing = nothing) =>
      html`<div class="item-head">
        <span>${t(title)} ${later}</span>
        ${side ? html`<span class="sub">${side}</span>` : nothing}
      </div>`;
    let body: TemplateResult;
    switch (item.kind) {
      case "import_conflict":
        body = html`${head("open_conflict")} ${this._renderSong(t, item.song)}
          <div class="compare">
            <div><span class="label">${t("open_in_mixtape")}</span>${this._rating(t, item.data.ours ?? null)}</div>
            <div><span class="label">${t("open_in_file")}</span>${this._rating(t, item.data.theirs ?? null)}</div>
          </div>
          <div class="chips">
            ${button("theirs", "open_theirs", "primary", undefined, !item.song)} ${button("ours", "open_ours")} ${putOff}
          </div>`;
        break;
      case "import_match":
        body = html`${head("open_match")} ${this._renderFile(t, item.data, true)} ${this._renderSong(t, item.song)}
          <div class="chips">
            ${button("merge", "open_match_yes", "primary", "merge", !item.song)} ${button("apart", "open_match_no", "", "linkOff")} ${putOff}
          </div>`;
        break;
      case "import_missing": {
        const query = [(item.data.artists ?? []).join(" "), item.data.title ?? ""].join(" ").trim();
        body = html`${head("open_missing")} ${this._renderFile(t, item.data, false)}
          <p class="sub">${t("open_missing_hint")}${item.data.searched_at ? html` ${t("open_missing_searched")}` : nothing}</p>
          <div class="chips">
            ${query
              ? html`<a class="pill" href="https://www.youtube.com/results?search_query=${encodeURIComponent(query)}" target="_blank" rel="noopener noreferrer">
                  ${icon("search")}<span>${t("open_youtube")}</span>
                </a>`
              : nothing}
            ${button("done", "open_done")} ${putOff}
          </div>`;
        break;
      }
      case "import_add":
        body = html`${head("open_add")} ${this._renderSong(t, item.song)}
          <div class="chips">
            ${button("add", "open_add_go", "primary", "libAdd", !item.song?.uri)} ${button("done", "open_not_wanted")} ${putOff}
          </div>`;
        break;
      case "account_removed": {
        // The service dropped the song; Mixtape still has it in the library
        const service = typeof item.data.name === "string" && item.data.name ? item.data.name : t("open_account_service");
        body = html`${head("open_account_removed")} ${this._renderSong(t, item.song)}
          <p class="sub">${t("open_account_removed_text", { name: service })}</p>
          <div class="chips">
            ${button("remove", "open_remove", "", "libRemove", !item.song)} ${button("keep", "open_keep", "primary")}
            ${button("readd", "open_readd", "", "libAdd", !item.song || !item.data.account)} ${putOff}
          </div>`;
        break;
      }
      case "catalog_match": {
        // A search at another service found what may be the song; only a person can tell for sure
        const service = serviceName(t, String(item.data.account || item.data.provider || ""));
        body = html`${head("open_catalog_match")} ${this._renderSong(t, item.song)} ${this._renderFound(t, item.data, service)}
          <p class="sub">${item.data.reason === "unavailable" ? t("open_catalog_unavailable") : t("open_catalog_mirror", { service })}</p>
          <div class="chips">
            ${button("merge", "open_catalog_yes", "primary", "merge", !item.song)} ${button("apart", "open_catalog_no", "", "linkOff")} ${putOff}
          </div>`;
        break;
      }
      default: {
        // Merging or keeping apart needs both songs; a question about a song that is gone can only go
        const gap = Math.round(Math.abs(item.data?.gap ?? 0));
        const both = !!item.song && !!item.other;
        body = html`${head("open_same_recording", gap ? t("open_gap", { n: gap }) : t("open_gap_none"))} ${this._renderSong(t, item.song)}
          ${this._renderSong(t, item.other)}
          <div class="chips">
            ${both
              ? html`${button("merge", "open_merge", "primary", "merge")} ${button("apart", "open_apart", "", "linkOff")} ${putOff}`
              : button("ignore", "open_done", "primary")}
          </div>`;
      }
    }
    return html`<div class="item mx-row-in" style="--i:${Math.min(index, 12)}">${body}</div>`;
  }

  /** What the file says about a song: its name, and for an unsure match the values it brings. */
  private _renderFile(t: Translate, data: OpenItemData, values: boolean): TemplateResult {
    const language = this.hass?.language;
    const name = data.version ? `${data.title ?? ""} (${data.version})` : (data.title ?? "");
    const line = [(data.artists ?? []).join(", "), data.album ?? "", data.duration ? fmtTime(data.duration) : ""].filter(Boolean).join(" · ");
    const brings = values ? data.values : undefined;
    const rated = brings?.rating !== undefined && brings?.rating !== null ? brings.rating : brings?.loved ? (this.settings?.favorite_threshold ?? 80) : null;
    return html`<div class="file">
      <span class="label">${t("open_in_file")}</span>
      <span class="name">${name}</span>
      ${line ? html`<span class="by">${line}</span>` : nothing}
      ${brings && (rated !== null || brings.plays)
        ? html`<span class="by" style="display:flex;gap:8px;align-items:center">
            ${rated !== null ? this._rating(t, rated) : nothing}
            ${brings.plays ? html`<span>${t("open_file_plays", { n: brings.plays.toLocaleString(language) })}</span>` : nothing}
          </span>`
        : nothing}
    </div>`;
  }

  /** What the search at a service found: "Found at Spotify", its name, artists, album and length. */
  private _renderFound(t: Translate, data: OpenItemData, service: string): TemplateResult {
    const name = data.version ? `${data.title ?? ""} (${data.version})` : (data.title ?? "");
    const line = [(data.artists ?? []).join(", "), data.album ?? "", data.duration ? fmtTime(data.duration) : ""].filter(Boolean).join(" · ");
    return html`<div class="file">
      <span class="label">${t("open_catalog_found", { service })}</span>
      <span class="name">${name}</span>
      ${line ? html`<span class="by">${line}</span>` : nothing}
    </div>`;
  }

  /** A rating as the profile shows it: stars, or a heart from the threshold on. */
  private _rating(t: Translate, value: number | null): TemplateResult {
    const settings = this.settings;
    if (value === null || value === undefined) return html`<span class="stars none">${t("open_no_rating")}</span>`;
    if (settings?.rating_mode === "heart") {
      const loved = value >= (settings.favorite_threshold ?? 80);
      return html`<span class="stars ${loved ? "" : "none"}" aria-label=${String(value / 20)}>${icon(loved ? "heart" : "heartOutline")}</span>`;
    }
    const stars = value / 20;
    return html`<span class="stars" aria-label=${String(stars)} title=${String(stars)}>
      ${[1, 2, 3, 4, 5].map((n) => icon(stars >= n ? "star" : stars >= n - 0.5 ? "starHalf" : "starOutline"))}
    </span>`;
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
    this._toast(t(action === "merge" && (item.kind === "import_match" || item.kind === "catalog_match") ? "open_matched" : DONE[action]));
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-open-items")) customElements.define("cloudless-mixtape-open-items", MixtapeOpenItems);
