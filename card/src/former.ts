// Former songs: everything a profile knows about songs outside its library. The list is the bin itself;
// it never empties by itself. Songs come back from here, get linked, or go for good.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import { tagDots, tagStyles } from "./tags";
import type { FormerPage, FormerSong, Hass, MediaItem, PurgeCount, Snapshot } from "./types";
import { fmtTime } from "./util";

const PAGE = 50;
const SEARCH_DELAY = 350;
const SORTS = ["removed", "added", "rating", "plays", "title"] as const;
const FILTERS = ["all", "removed", "never", "old_library", "mixtape_library"] as const;
/** "Removed more than …" for emptying the bin, in days; 0 is everything in the list. */
const PURGE_DAYS = [30, 182, 365, 0] as const;

type Sort = (typeof SORTS)[number];
type Filter = (typeof FILTERS)[number];

export class MixtapeFormer extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;
  /** How many songs left with a change of who leads the library: from the old library, and from a kept Mixtape library. */
  @property({ type: Number }) oldLibrary = 0;
  @property({ type: Number }) mixtapeLibrary = 0;

  @state() private _sort: Sort = "removed";
  @state() private _filter: Filter = "all";
  @state() private _query = "";
  @state() private _rated = false;
  @state() private _items: FormerSong[] | null = null;
  @state() private _total = 0;
  @state() private _more = false;
  @state() private _loading = false;
  @state() private _open: number | null = null;
  @state() private _deleting: number | null = null;
  @state() private _linking: number | null = null;
  @state() private _linkQuery = "";
  @state() private _found: MediaItem[] | null = null;
  /** Emptying the bin: the span, the filter it empties (only for "all"), and what it takes away. */
  @state() private _purge: { days: number; filter: Filter; count: PurgeCount | null } | null = null;
  @state() private _busy = false;

  private _key = "";
  private _searchTimer: number | undefined;
  private _linkTimer: number | undefined;
  private _profileStamp: string | null = null;

  static override styles = [
    controls,
    motionStyles,
    tagStyles,
    css`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .tools {
        display: grid;
        gap: 8px;
      }
      .tools input[type="text"] {
        width: 100%;
      }
      .tools .row select {
        max-width: 60%;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .song {
        border-radius: 12px;
        transition: background-color 0.2s;
      }
      .song.open {
        background: rgba(255, 255, 255, 0.06);
      }
      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 6px 8px;
        text-align: left;
        border-radius: 12px;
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
      .when {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .text span.when {
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        white-space: normal;
      }
      .mark {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .actions {
        display: grid;
        gap: 10px;
        padding: 0 8px 10px;
      }
      .actions .chips {
        gap: 8px;
      }
      .finder {
        display: grid;
        gap: 6px;
      }
      .finder input {
        width: 100%;
      }
      .hit {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 6px 4px;
        border-radius: 10px;
        text-align: left;
      }
      .hit:hover {
        background: rgba(255, 255, 255, 0.06);
      }
      .hit .text span + span {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .more {
        justify-self: center;
      }
      .question {
        display: grid;
        gap: 8px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      h4 {
        margin: 6px 0 0;
        font-size: 13.5px;
        font-weight: 650;
      }
    `,
  ];

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._searchTimer);
    window.clearTimeout(this._linkTimer);
  }

  override updated(): void {
    // Another profile, another list; so after a change of who leads the library
    const profile = this.snapshot?.profile;
    const stamp = profile ? `${profile.id}|${this.snapshot?.settings?.library_mode ?? ""}` : "";
    if (this.hass && stamp !== this._profileStamp) {
      this._profileStamp = stamp;
      this._reload();
    }
  }

  private get _main(): boolean {
    return this.snapshot?.profile?.main !== false;
  }

  // ---------------------------------------------------------------- loading

  private _reload(): void {
    this._key = "";
    void this._page(0);
  }

  private async _page(offset: number): Promise<void> {
    if (!this.hass) return;
    const query = { sort: this._sort, filter: this._filter, search: this._query.trim() || undefined, rated: this._rated || undefined };
    const key = JSON.stringify(query);
    if (offset === 0) {
      this._key = key;
      this._open = null;
    } else if (key !== this._key) {
      return;
    }
    this._loading = true;
    try {
      const page = await this.hass.callWS<FormerPage>({ type: "cloudless_mixtape/former", ...query, limit: PAGE, offset });
      if (key !== this._key) return;
      this._items = offset ? [...(this._items ?? []), ...page.items] : page.items;
      this._total = page.total;
      this._more = page.more;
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
    return html`
      <div class="tools">
        <input
          type="text"
          inputmode="search"
          autocomplete="off"
          placeholder=${t("former_search")}
          aria-label=${t("former_search")}
          .value=${this._query}
          @input=${(event: Event) => this._search((event.target as HTMLInputElement).value)}
        />
        <div class="segmented" role="group" aria-label=${t("former_filter")}>
          ${FILTERS.filter((filter) => this._shows(filter)).map(
            (filter) =>
              html`<button class=${this._filter === filter ? "on" : ""} aria-pressed=${this._filter === filter ? "true" : "false"} @click=${() => this._set({ _filter: filter })}>
                ${t(`former_filter_${filter}` as Key)}
              </button>`,
          )}
        </div>
        <div class="row">
          <span>${t("former_sort")}</span>
          <select aria-label=${t("former_sort")} @change=${(event: Event) => this._set({ _sort: (event.target as HTMLSelectElement).value as Sort })}>
            ${SORTS.map((sort) => html`<option value=${sort} ?selected=${this._sort === sort}>${t(`former_sort_${sort}` as Key)}</option>`)}
          </select>
        </div>
        <div class="row">
          <span>${t("former_rated")}</span>
          <button
            class="switch ${this._rated ? "on" : ""}"
            role="switch"
            aria-checked=${this._rated ? "true" : "false"}
            aria-label=${t("former_rated")}
            @click=${() => this._set({ _rated: !this._rated })}
          ></button>
        </div>
      </div>
      ${!items
        ? html`<div class="songs" aria-busy="true">
            ${Array.from({ length: 4 }, () => html`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
          </div>`
        : !items.length
          ? html`<p class="sub mx-fade-in">${t(this._query || this._rated || this._filter !== "all" ? "former_none_found" : "former_none")}</p>`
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
      ${this._renderPurge(t)}
    `;
  }

  /** Songs that left with a change of who leads the library have a filter only while there are such songs. */
  private _shows(filter: Filter): boolean {
    if (filter === this._filter) return true;
    if (filter === "old_library") return this.oldLibrary > 0;
    if (filter === "mixtape_library") return this.mixtapeLibrary > 0;
    return true;
  }

  private _renderSong(t: Translate, song: FormerSong, index: number): TemplateResult {
    const open = this._open === song.song_id;
    const stars = this.snapshot?.settings.rating_mode === "stars";
    const mark =
      stars && song.rating !== null
        ? html`<span class="mark">${icon("star")}${(song.rating / 20).toLocaleString(this.hass?.language)}</span>`
        : song.favorite
          ? html`<span class="mark">${icon("heart")}</span>`
          : nothing;
    return html`<div class="song mx-row-in ${open ? "open" : ""}" style="--i:${index}">
      <button class="line" aria-expanded=${open ? "true" : "false"} @click=${() => this._toggle(song)}>
        ${song.image ? html`<img class="art" src=${song.image} alt="" loading="lazy" draggable="false" />` : html`<span class="art">${icon("music")}</span>`}
        <span class="text">
          <span class="name">${song.title}</span>
          <span class="by">${song.artists.join(", ")}</span>
          <span class="when">${this._when(t, song)}</span>
        </span>
        ${tagDots(song.tags, this.snapshot?.tags)} ${mark}
      </button>
      <cloudless-mixtape-fold .open=${open} .content=${() => this._renderActions(t, song)}></cloudless-mixtape-fold>
    </div>`;
  }

  /** Added, removed, played: the dates and numbers of a former song in one line. */
  private _when(t: Translate, song: FormerSong): string {
    const date = (seconds: number) => new Date(seconds * 1000).toLocaleDateString(this.hass?.language, { day: "numeric", month: "short", year: "numeric" });
    const parts: string[] = [];
    if (song.added_at) parts.push(t("former_added", { date: date(song.added_at) }));
    parts.push(song.removed_at ? t("former_removed", { date: date(song.removed_at) }) : t("former_never"));
    if (song.removed_reason) parts.push(t(`former_reason_${song.removed_reason}` as Key));
    parts.push(t(song.plays === 1 ? "former_play" : "former_plays", { n: song.plays.toLocaleString(this.hass?.language) }));
    return parts.join(" · ");
  }

  private _renderActions(t: Translate, song: FormerSong): TemplateResult {
    const deleting = this._deleting === song.song_id;
    const linking = this._linking === song.song_id;
    return html`<div class="actions">
      <div class="chips">
        ${song.uri
          ? html`<button class="pill" @click=${() => this._listen(song)}>${icon("play")}<span>${t("former_listen")}</span></button>`
          : nothing}
        <button class="pill primary" ?disabled=${this._busy || (this._main && !song.uri)} @click=${() => this._restore(song)}>
          ${icon("libAdd")}<span>${t("former_restore")}</span>
        </button>
        ${this._main
          ? html`<button class="pill ${linking ? "on" : ""}" @click=${() => this._startLink(song)}>${icon("link")}<span>${t("link_to")}</span></button>`
          : nothing}
        <button class="pill danger ${deleting ? "on" : ""}" @click=${() => (this._deleting = deleting ? null : song.song_id)}>
          ${icon("trash")}<span>${t("former_delete")}</span>
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${deleting}
        .content=${() => html`<div class="question" role="alertdialog">
          <span>${t("former_delete_question", { title: song.title })}</span>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${() => this._delete(song)}>${icon("trash")}<span>${t("former_delete")}</span></button>
            <button class="pill quiet" @click=${() => (this._deleting = null)}>${t("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      <cloudless-mixtape-fold
        .open=${linking}
        .content=${() => html`<div class="finder">
          <p class="sub">${t("former_link_hint")}</p>
          <input
            type="text"
            inputmode="search"
            placeholder=${t("link_search")}
            aria-label=${t("link_search")}
            .value=${this._linkQuery}
            @input=${(event: Event) => this._findLink((event.target as HTMLInputElement).value)}
          />
          ${(this._found ?? []).map(
            (item) =>
              html`<button class="hit" @click=${() => this._link(song, item)}>
                <span class="text"><span>${item.title}${item.version ? ` (${item.version})` : ""}</span><span>${item.artists.join(", ")}${item.album ? ` · ${item.album}` : ""}</span></span>
                <span class="sub">${item.duration ? fmtTime(item.duration) : ""}</span>
              </button>`,
          )}
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`;
  }

  /** Emptying the bin: songs removed longer ago than a span, or everything in it. Always asks first. */
  private _renderPurge(t: Translate): TemplateResult {
    const purge = this._purge;
    return html`<h4>${t("former_purge")}</h4>
      <p class="sub">${t("former_purge_hint")}</p>
      <div class="chips">
        ${PURGE_DAYS.map(
          (days) =>
            html`<button class="pill ${purge?.days === days ? "on" : ""}" ?disabled=${this._busy} @click=${() => this._askPurge(days)}>
              <span>${days ? t(`former_purge_${days}` as Key) : t("former_purge_all")}</span>
            </button>`,
        )}
      </div>
      <cloudless-mixtape-fold
        .open=${!!purge}
        .content=${() => {
          const count = this._purge?.count;
          if (!this._purge) return nothing;
          return html`<div class="question" role="alertdialog">
            ${!count
              ? html`<span>${t("loading")}</span>`
              : !count.songs
                ? html`<span>${t("former_purge_nothing")}</span>
                    <div class="chips"><button class="pill quiet" @click=${() => (this._purge = null)}>${t("close")}</button></div>`
                : html`<span>${this._purgeQuestion(t, this._purge.filter, count.songs)}</span>
                    <span class="sub">${t("former_purge_loses", { rated: count.rated.toLocaleString(this.hass?.language), plays: count.plays.toLocaleString(this.hass?.language) })}</span>
                    <div class="chips">
                      <button class="pill danger" ?disabled=${this._busy} @click=${() => this._runPurge()}>${icon("trash")}<span>${t("former_delete")}</span></button>
                      <button class="pill quiet" @click=${() => (this._purge = null)}>${t("cancel")}</button>
                    </div>`}
          </div>`;
        }}
      ></cloudless-mixtape-fold>`;
  }

  /** "Delete 12 songs for good?", naming the category when only one is emptied. */
  private _purgeQuestion(t: Translate, filter: Filter, songs: number): string {
    const n = songs.toLocaleString(this.hass?.language);
    if (filter === "all") return songs === 1 ? t("former_purge_question_one") : t("former_purge_question", { n });
    const category = t(`former_filter_${filter}` as Key);
    return songs === 1 ? t("former_purge_question_one_in", { category }) : t("former_purge_question_in", { n, category });
  }

  // ---------------------------------------------------------------- actions

  private _set(change: { _sort?: Sort; _filter?: Filter; _rated?: boolean }): void {
    Object.assign(this, change);
    // A question about emptying was asked for the list as it was filtered
    if (change._filter !== undefined) this._purge = null;
    this._reload();
  }

  private _search(query: string): void {
    this._query = query;
    window.clearTimeout(this._searchTimer);
    this._searchTimer = window.setTimeout(() => this._reload(), SEARCH_DELAY);
  }

  private _toggle(song: FormerSong): void {
    this._deleting = null;
    this._linking = null;
    this._open = this._open === song.song_id ? null : song.song_id;
  }

  /** Listening before taking it back: the player's menu for the song, with play, next and later. */
  private _listen(song: FormerSong): void {
    if (!song.uri) return;
    const item: MediaItem = {
      media_type: "track",
      uri: song.uri,
      item_id: String(song.song_id),
      provider: "mixtape",
      title: song.title,
      version: "",
      artists: song.artists,
      album: song.album,
      duration: song.duration,
      year: null,
      owner: "",
      image: song.image,
      favorite: song.favorite,
      // Taking it back is a button of its own here; the menu need not offer it twice
      in_library: true,
      song_id: song.song_id,
      rating: song.rating,
      tags: song.tags,
    };
    this.dispatchEvent(new CustomEvent("mx-sheet", { detail: { kind: "item", item }, bubbles: true, composed: true }));
  }

  private async _restore(song: FormerSong): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass.callWS<{ restored: number; failed: number[] }>({ type: "cloudless_mixtape/former/restore", song_ids: [song.song_id] });
      if (result.failed?.includes(song.song_id) || !result.restored) {
        this._toast(t("former_restore_failed", { title: song.title }));
        return;
      }
      this._drop(song.song_id);
      this._toast(t("former_restored", { title: song.title }));
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
    }
  }

  private async _delete(song: FormerSong): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS<PurgeCount>({ type: "cloudless_mixtape/former/delete", song_ids: [song.song_id] });
      this._deleting = null;
      this._drop(song.song_id);
      this._toast(t("former_deleted", { title: song.title }));
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
    }
  }

  private async _askPurge(days: number): Promise<void> {
    if (!this.hass) return;
    if (this._purge?.days === days) {
      this._purge = null;
      return;
    }
    // "All" empties the list as it is filtered; the spans go by the date of removal alone
    const filter: Filter = days === 0 ? this._filter : "all";
    const purge = { days, filter, count: null as PurgeCount | null };
    this._purge = purge;
    try {
      const count = await this.hass.callWS<PurgeCount>({ type: "cloudless_mixtape/former/delete", removed_days: days, filter, preview: true });
      if (this._purge === purge) this._purge = { days, filter, count };
    } catch (err) {
      if (this._purge === purge) this._purge = null;
      this._fail(err);
    }
  }

  private async _runPurge(): Promise<void> {
    const purge = this._purge;
    if (!purge || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const done = await this.hass.callWS<PurgeCount>({ type: "cloudless_mixtape/former/delete", removed_days: purge.days, filter: purge.filter });
      this._purge = null;
      this._toast(t("former_purged", { n: (done?.songs ?? 0).toLocaleString(this.hass.language) }));
      this._reload();
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
    }
  }

  private _drop(songId: number): void {
    this._items = (this._items ?? []).filter((entry) => entry.song_id !== songId);
    this._total = Math.max(0, this._total - 1);
    if (this._open === songId) this._open = null;
  }

  private _startLink(song: FormerSong): void {
    this._deleting = null;
    if (this._linking === song.song_id) {
      this._linking = null;
      return;
    }
    this._linking = song.song_id;
    this._findLink(`${song.artists[0] ?? ""} ${song.title}`.trim());
  }

  private _findLink(query: string): void {
    this._linkQuery = query;
    window.clearTimeout(this._linkTimer);
    if (query.trim().length < 2) {
      this._found = [];
      return;
    }
    this._linkTimer = window.setTimeout(async () => {
      try {
        const page = await this.hass!.callWS<{ items: MediaItem[] }>({
          type: "cloudless_mixtape/library/list",
          media_type: "track",
          search: query,
          limit: 12,
        });
        if (query === this._linkQuery) this._found = page.items;
      } catch {
        if (query === this._linkQuery) this._found = [];
      }
    }, SEARCH_DELAY);
  }

  private async _link(song: FormerSong, item: MediaItem): Promise<void> {
    const t = translator(this.hass);
    try {
      await this.hass!.callWS({ type: "cloudless_mixtape/link", song_id: song.song_id, uri: item.uri });
      this._linking = null;
      this._drop(song.song_id);
      this._toast(t("linked", { title: song.title }));
    } catch (err) {
      this._fail(err);
    }
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-former")) customElements.define("cloudless-mixtape-former", MixtapeFormer);
