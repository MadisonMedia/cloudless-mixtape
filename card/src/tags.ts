// Tags: words of one's own for songs, each with a colour. The picker that gives and takes them, the manager
// in the settings, and the small marks that show them in rows.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { Listening } from "./listen";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, MediaItem, SearchResult, Tag, TagState, TagTarget } from "./types";

/** The colours a tag can have, readable on the dark player. */
export const TAG_COLORS: Record<string, string> = {
  red: "#ff6b6b",
  orange: "#ffa94d",
  yellow: "#ffd43b",
  green: "#69db7c",
  teal: "#38d9a9",
  blue: "#4dabf7",
  purple: "#b197fc",
  pink: "#f783ac",
  brown: "#c8a27a",
  grey: "#adb5bd",
};
export const COLOR_KEYS = Object.keys(TAG_COLORS);
export const TAG_NAME_MAX = 40;

export function tagColor(color: string | undefined): string {
  return TAG_COLORS[color ?? ""] ?? TAG_COLORS.grey;
}

/** The tags behind some ids, by name. Ids of tags that are gone are left out. */
export function tagsOf(ids: number[] | undefined, all: Tag[] | undefined): Tag[] {
  if (!ids?.length || !all?.length) return [];
  const wanted = new Set(ids);
  return all.filter((tag) => wanted.has(tag.id)).sort(byName);
}

export function byName(a: Tag, b: Tag): number {
  return a.name.localeCompare(b.name, undefined, { sensitivity: "base" });
}

/** Small coloured dots beside a rating: which tags a row's song carries. */
export function tagDots(ids: number[] | undefined, all: Tag[] | undefined): TemplateResult | typeof nothing {
  const tags = tagsOf(ids, all);
  if (!tags.length) return nothing;
  const shown = tags.slice(0, 4);
  return html`<span class="tag-dots" title=${tags.map((tag) => tag.name).join(", ")} aria-label=${tags.map((tag) => tag.name).join(", ")}>
    ${shown.map((tag) => html`<i style="--tag:${tagColor(tag.color)}"></i>`)}${tags.length > shown.length ? html`<b>+${tags.length - shown.length}</b>` : nothing}
  </span>`;
}

/** Colour swatches to choose from. */
export function swatches(t: Translate, current: string, pick: (color: string) => void): TemplateResult {
  return html`<span class="swatches" role="radiogroup" aria-label=${t("tag_color")}>
    ${COLOR_KEYS.map(
      (color) =>
        html`<button
          type="button"
          class="swatch ${color === current ? "on" : ""}"
          role="radio"
          aria-checked=${color === current ? "true" : "false"}
          aria-label=${t(`color_${color}` as any)}
          title=${t(`color_${color}` as any)}
          style="--tag:${TAG_COLORS[color]}"
          @click=${() => pick(color)}
        ></button>`,
    )}
  </span>`;
}

/** What a tag was given to or taken from: rows that show these songs follow. */
export interface TagsDetail {
  target: TagTarget;
  add: number[];
  remove: number[];
}

/** Shared by everything that shows tags. */
export const tagStyles = css`
  .tag-dots {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 3px;
  }
  .tag-dots i {
    display: block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tag);
    box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
  }
  .tag-dots b {
    font-size: 11px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .tag-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    min-height: 34px;
    max-width: 100%;
    padding: 0 12px 0 10px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--mx-sub);
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--mx-line);
    white-space: nowrap;
    transition:
      background-color 0.2s,
      border-color 0.2s,
      color 0.2s,
      transform 0.12s;
  }
  .tag-chip span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tag-chip:active:not(:disabled) {
    transform: scale(0.95);
  }
  .tag-chip .dot {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--tag);
    transition: transform 0.2s var(--mx-ease, ease);
  }
  .tag-chip.all {
    color: var(--mx-text);
    background: color-mix(in srgb, var(--tag) 26%, transparent);
    border-color: color-mix(in srgb, var(--tag) 70%, transparent);
  }
  .tag-chip.all .dot {
    transform: scale(1.2);
  }
  .tag-chip.some {
    color: var(--mx-text);
    border-style: dashed;
    border-color: color-mix(in srgb, var(--tag) 65%, transparent);
  }
  .tag-chip.not {
    color: var(--mx-text);
    background: rgba(255, 138, 128, 0.12);
    border-color: rgba(255, 138, 128, 0.55);
  }
  .tag-chip.not span {
    text-decoration: line-through;
    text-decoration-color: rgba(255, 138, 128, 0.9);
  }
  .tag-chip em {
    font-style: normal;
    font-size: 12px;
    font-weight: 600;
    color: var(--mx-sub);
    font-variant-numeric: tabular-nums;
  }
  .tag-chip .ic {
    width: 16px;
    height: 16px;
  }
  .tag-chip.add {
    border-style: dashed;
  }
  .tag-chip .shared-ic {
    width: 14px;
    height: 14px;
    margin: 0 -3px 0 -2px;
    opacity: 0.8;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .swatch {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--tag);
    border: 2px solid transparent;
    box-shadow: inset 0 0 0 2px rgba(0, 0, 0, 0.25);
    transition: transform 0.15s;
  }
  .swatch.on {
    border-color: var(--mx-text);
    transform: scale(1.1);
  }
`;

const STYLES = [
  controls,
  motionStyles,
  tagStyles,
  css`
    :host {
      display: block;
      color: var(--mx-text);
    }
    .chips {
      gap: 8px;
    }
    .new {
      display: grid;
      gap: 10px;
      padding-top: 10px;
    }
    .name-row {
      display: flex;
      gap: 8px;
      align-items: center;
    }
    .name-row input {
      flex: 1;
      min-width: 0;
    }
    p {
      margin: 0;
    }
  `,
];

/**
 * The tags of one song or many, to give and take. With many songs a chip shows whether all, some or none
 * carry the tag; a tap gives it to all of them or takes it from all.
 */
export class MixtapeTagPicker extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) tags: Tag[] = [];
  @property({ attribute: false }) target: TagTarget = {};
  /** The tags of a single song when the list showing it knows them already. */
  @property({ attribute: false }) known?: number[];

  @state() private _state: TagState | null = null;
  @state() private _created: Tag[] = [];
  @state() private _naming = false;
  @state() private _name = "";
  @state() private _color = "blue";
  @state() private _busy = false;
  private _targetKey = "";

  static override styles = STYLES;

  override willUpdate(changed: PropertyValues): void {
    if (!changed.has("target") && !changed.has("hass")) return;
    const key = JSON.stringify(this.target);
    if (key === this._targetKey || !this.hass) return;
    this._targetKey = key;
    this._state = this.known ? { songs: 1, tags: Object.fromEntries(this.known.map((id) => [String(id), 1])) } : null;
    void this._load(key);
  }

  private async _load(key: string): Promise<void> {
    try {
      const found = await this.hass!.callWS<TagState>({ type: "cloudless_mixtape/tags/state", ...this.target });
      if (key === this._targetKey && found) this._state = found;
    } catch (err) {
      if (key === this._targetKey && !this._state) this._state = { songs: 0, tags: {} };
      this._fail(err);
    }
  }

  private get _all(): Tag[] {
    const known = new Map(this.tags.map((tag) => [tag.id, tag]));
    for (const tag of this._created) if (!known.has(tag.id)) known.set(tag.id, tag);
    return [...known.values()].sort(byName);
  }

  override render() {
    const t = translator(this.hass);
    const all = this._all;
    const status = this._state;
    const songs = status?.songs ?? 0;
    return html`
      <div class="chips" part="chips" role="group" aria-label=${t("tags")}>
        ${all.map((tag) => {
          const count = status?.tags[String(tag.id)] ?? 0;
          const cls = !status || !count ? "" : count >= songs ? "all" : "some";
          return html`<button
            class="tag-chip ${cls}"
            style="--tag:${tagColor(tag.color)}"
            aria-pressed=${cls === "all" ? "true" : cls === "some" ? "mixed" : "false"}
            ?disabled=${!status || !songs || this._busy}
            @click=${() => this._toggle(tag)}
          >
            <i class="dot"></i>${tag.shared ? icon("people", "shared-ic") : nothing}<span>${tag.name}</span>${cls === "some"
              ? html`<em>${count}/${songs}</em>`
              : nothing}
          </button>`;
        })}
        <button class="tag-chip add ${this._naming ? "all" : ""}" style="--tag:var(--mx-accent)" @click=${() => (this._naming = !this._naming)}>
          ${icon("plus")}<span>${t("tag_new")}</span>
        </button>
      </div>
      ${!all.length && !this._naming ? html`<p class="sub">${t("tags_none_yet")}</p>` : nothing}
      ${status && !songs ? html`<p class="sub">${t("tags_no_songs")}</p>` : nothing}
      <cloudless-mixtape-fold
        .open=${this._naming}
        .content=${() => html`<form class="new" @submit=${(event: Event) => this._create(event)}>
          <div class="name-row">
            <input
              type="text"
              name="name"
              maxlength=${TAG_NAME_MAX}
              required
              placeholder=${t("tag_name")}
              aria-label=${t("tag_name")}
              .value=${this._name}
              @input=${(event: Event) => (this._name = (event.target as HTMLInputElement).value)}
            />
            <button class="pill primary" ?disabled=${!this._name.trim() || this._busy}>${t("create")}</button>
          </div>
          ${swatches(t, this._color, (color) => (this._color = color))}
        </form>`}
      ></cloudless-mixtape-fold>
    `;
  }

  private async _create(event: Event): Promise<void> {
    event.preventDefault();
    const name = this._name.trim();
    if (!name || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    let tag: Tag;
    try {
      tag = await this.hass.callWS<Tag>({ type: "cloudless_mixtape/tags/save", name, color: this._color });
    } catch (err: any) {
      this._busy = false;
      if (err?.code === "tag_exists") this._toast(t("tag_exists", { name }));
      else this._fail(err);
      return;
    }
    this._busy = false;
    this._created = [...this._created, tag];
    this._name = "";
    this._naming = false;
    if (this._state?.songs) await this._toggle(tag);
  }

  /** Give a tag to every song, or take it from every song that has it. */
  private async _toggle(tag: Tag, quiet = false): Promise<void> {
    const status = this._state;
    if (!status || !this.hass) return;
    const t = translator(this.hass);
    const key = String(tag.id);
    const before = status.tags[key] ?? 0;
    const adding = before < status.songs;
    this._state = { ...status, tags: { ...status.tags, [key]: adding ? status.songs : 0 } };
    const change = adding ? { add: [tag.id], remove: [] } : { add: [], remove: [tag.id] };
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/tags/set", ...this.target, ...change });
    } catch (err) {
      if (this._state) this._state = { ...this._state, tags: { ...this._state.tags, [key]: before } };
      this._fail(err);
      return;
    }
    this.dispatchEvent(
      new CustomEvent<TagsDetail>("mx-tags", { detail: { target: this.target, ...change }, bubbles: true, composed: true }),
    );
    if (quiet || status.songs < 2) return;
    // Many songs at once: say so, with a way back for the songs that had it before
    const undo = adding && before ? undefined : () => void this._toggle(tag, true);
    this._toast(t(adding ? "tag_given" : "tag_taken", { name: tag.name, n: status.songs }), undo);
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string, undo?: () => void): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text, undo }, bubbles: true, composed: true }));
  }
}

/** The settings part for tags: make, rename, recolour and delete them. */
export class MixtapeTagManager extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** The tags as the snapshot has them; a change there reads the list with its numbers again. */
  @property({ attribute: false }) tags: Tag[] | undefined;

  @state() private _list: Tag[] | null = null;
  @state() private _open: number | "new" | null = null;
  @state() private _name = "";
  @state() private _color = "blue";
  @state() private _shared = false;
  @state() private _editable = true;
  @state() private _deleting: Tag | null = null;
  @state() private _busy = false;
  /** The tag whose songs are shown instead of the list, with them and a search to add more. */
  @state() private _songsOf: Tag | null = null;
  @state() private _songs: MediaItem[] | null = null;
  @state() private _query = "";
  @state() private _found: MediaItem[] | null = null;
  private _stamp: string | null = null;
  private _searchTimer?: number;
  private _listening = new Listening(this, () => this._toast(translator(this.hass)("listen_failed")));

  static override styles = [
    ...STYLES,
    css`
      .list {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .tag {
        border-radius: 12px;
        transition: background-color 0.2s;
      }
      .tag.open {
        background: rgba(255, 255, 255, 0.06);
      }
      .tag-line {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 44px;
        padding: 0 8px;
        text-align: left;
        border-radius: 12px;
      }
      .tag-line .dot {
        flex: none;
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--tag);
      }
      .tag-line .name {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14.5px;
        font-weight: 550;
      }
      .tag-line .ic {
        width: 18px;
        height: 18px;
        color: var(--mx-sub);
      }
      .edit {
        display: grid;
        gap: 10px;
        padding: 4px 8px 12px;
      }
      .edit .chips {
        gap: 8px;
      }
      .tag-row {
        display: flex;
        align-items: center;
      }
      .tag-row .tag-line {
        flex: 1;
        min-width: 0;
      }
      .songs-link {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 44px;
        padding: 0 4px 0 10px;
        border-radius: 12px;
        font-size: 13px;
        color: var(--mx-sub);
      }
      .songs-link:hover,
      .songs-link:focus-visible {
        color: var(--mx-text);
      }
      .songs-link .ic,
      .song .go {
        width: 18px;
        height: 18px;
        transform: rotate(-90deg);
      }
      .back {
        justify-self: start;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 36px;
        margin-left: -8px;
        padding-right: 10px;
        font-size: 14px;
        font-weight: 600;
        color: var(--mx-sub);
      }
      .songs-view {
        display: grid;
        gap: 10px;
      }
      .songs-head {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 16px;
        font-weight: 600;
      }
      .songs-head .dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        background: var(--tag);
      }
      .songs-head .sub {
        font-weight: 400;
      }
      .songs-view input[type="search"] {
        width: 100%;
        box-sizing: border-box;
      }
      .song-list {
        display: grid;
        gap: 2px;
      }
      .song {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 48px;
      }
      .song .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .song .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song .text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover:not(:disabled),
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn:disabled {
        opacity: 0.4;
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .listen.on {
        color: var(--mx-accent);
      }
      .listen.loading .ic {
        animation: listen-wait 0.9s ease-in-out infinite alternate;
      }
      @keyframes listen-wait {
        to {
          opacity: 0.25;
        }
      }
      h4 {
        margin: 6px 0 0;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
    `,
  ];

  override updated(): void {
    const stamp = JSON.stringify(this.tags ?? null);
    if (this.hass && stamp !== this._stamp) {
      this._stamp = stamp;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    try {
      const list = await this.hass!.callWS<Tag[]>({ type: "cloudless_mixtape/tags" });
      // The own ones first, then those others share
      this._list = [...(list ?? [])].sort((a, b) => Number(a.own === false) - Number(b.own === false) || byName(a, b));
    } catch {
      this._list = this._list ?? [];
    }
  }

  override render() {
    const t = translator(this.hass);
    const list = this._list;
    if (!list) return html`<p class="sub">${t("loading")}</p>`;
    if (this._songsOf) return this._renderSongs(t, this._songsOf);
    return html`
      <div class="list">
        ${list.map((tag, index) => this._renderTag(t, tag, index))}
        <div class="tag ${this._open === "new" ? "open" : ""}">
          <button class="tag-line" aria-expanded=${this._open === "new" ? "true" : "false"} @click=${() => this._edit("new")}>
            ${icon("plus")}<span class="name">${t("tag_new")}</span>
          </button>
          <cloudless-mixtape-fold .open=${this._open === "new"} .content=${() => this._renderEdit(t, null)}></cloudless-mixtape-fold>
        </div>
      </div>
      ${list.length ? nothing : html`<p class="sub">${t("tags_none_yet")}</p>`}
    `;
  }

  private _renderTag(t: Translate, tag: Tag, index: number): TemplateResult {
    const open = this._open === tag.id;
    const songs = t("n_songs", { n: (tag.songs ?? 0).toLocaleString(this.hass?.language) });
    if (tag.own === false && tag.can_edit) {
      // Shared by somebody else and open to everybody: name and colour can change here
      return html`<div class="tag mx-row-in ${open ? "open" : ""}" style="--i:${index}">
        <div class="tag-row">
          <button class="tag-line" aria-expanded=${open ? "true" : "false"} @click=${() => this._edit(tag)}>
            <i class="dot" style="--tag:${tagColor(tag.color)}"></i>
            <span class="name">${tag.name}</span>
            ${tag.owner_name ? html`<span class="sub">${t("tag_of", { name: tag.owner_name })}</span>` : nothing} ${icon("people")}
          </button>
          ${this._songsLink(songs, tag)}
        </div>
        <cloudless-mixtape-fold .open=${open} .content=${() => this._renderEdit(t, tag)}></cloudless-mixtape-fold>
      </div>`;
    }
    if (tag.own === false) {
      // Shared by somebody else who keeps it closed: it can be given to songs, but only its owner changes it
      return html`<div class="tag mx-row-in" style="--i:${index}">
        <div class="tag-row">
          <div class="tag-line" title=${t("tag_shared_hint")}>
            <i class="dot" style="--tag:${tagColor(tag.color)}"></i>
            <span class="name">${tag.name}</span>
            ${tag.owner_name ? html`<span class="sub">${t("tag_of", { name: tag.owner_name })}</span>` : nothing} ${icon("people")}
          </div>
          ${this._songsLink(songs, tag)}
        </div>
      </div>`;
    }
    return html`<div class="tag mx-row-in ${open ? "open" : ""}" style="--i:${index}">
      <div class="tag-row">
        <button class="tag-line" aria-expanded=${open ? "true" : "false"} @click=${() => this._edit(tag)}>
          <i class="dot" style="--tag:${tagColor(tag.color)}"></i>
          <span class="name">${tag.name}</span>
          ${tag.shared ? html`<span class="sub">${t("tag_shared")}</span>` : nothing} ${icon(tag.shared ? "people" : "pencil")}
        </button>
        ${this._songsLink(songs, tag)}
      </div>
      <cloudless-mixtape-fold .open=${open} .content=${() => this._renderEdit(t, tag)}></cloudless-mixtape-fold>
    </div>`;
  }

  /** How many songs carry a tag, leading to them. */
  private _songsLink(label: string, tag: Tag): TemplateResult {
    return html`<button class="songs-link" @click=${() => this._showSongs(tag)}>${label}${icon("chevron")}</button>`;
  }

  /** The songs of a tag: each can lose it, and a search finds more to give it to. */
  private _renderSongs(t: Translate, tag: Tag): TemplateResult {
    const songs = this._songs;
    const tagged = new Set((songs ?? []).map((song) => song.uri));
    const found = (this._found ?? []).filter((item) => item.media_type === "track");
    return html`<div class="songs-view mx-pane-in">
      <button class="back" @click=${() => this._showSongs(null)}>${icon("back")}${t("tags")}</button>
      <div class="songs-head">
        <i class="dot" style="--tag:${tagColor(tag.color)}"></i><span>${tag.name}</span>
        ${songs ? html`<span class="sub">${t("n_songs", { n: songs.length.toLocaleString(this.hass?.language) })}</span>` : nothing}
      </div>
      <input
        type="search"
        placeholder=${t("tag_songs_add")}
        aria-label=${t("tag_songs_add")}
        .value=${this._query}
        @input=${(event: Event) => this._search((event.target as HTMLInputElement).value)}
      />
      ${this._query.trim()
        ? html`<div class="song-list">
            ${this._found === null
              ? html`<p class="sub">${t("loading")}</p>`
              : found.length
                ? found.map((item) => {
                    const has = tagged.has(item.uri);
                    return html`<div class="song">
                      ${this._listenButton(t, item)}
                      <span class="text"><span>${item.title}</span><span class="by">${item.artists.join(", ")}</span></span>
                      <button
                        class="icon-btn"
                        ?disabled=${has || this._busy}
                        aria-label=${t(has ? "tag_song_has" : "tag_song_add")}
                        title=${t(has ? "tag_song_has" : "tag_song_add")}
                        @click=${() => this._tagSong(tag, item, true)}
                      >
                        ${icon(has ? "check" : "plus")}
                      </button>
                    </div>`;
                  })
                : html`<p class="sub">${t("tag_songs_nothing")}</p>`}
          </div>`
        : nothing}
      ${this._query.trim() && songs?.length ? html`<h4>${t("tag_songs_with")}</h4>` : nothing}
      <div class="song-list">
        ${songs === null
          ? html`<p class="sub">${t("loading")}</p>`
          : songs.length
            ? songs.map(
                (song) => html`<div class="song">
                  ${this._listenButton(t, song)}
                  <span class="text"><span>${song.title}</span><span class="by">${song.artists.join(", ")}</span></span>
                  <button class="icon-btn" ?disabled=${this._busy} aria-label=${t("tag_song_remove")} title=${t("tag_song_remove")} @click=${() => this._tagSong(tag, song, false)}>
                    ${icon("close")}
                  </button>
                </div>`,
              )
            : html`<p class="sub">${t("tag_songs_none")}</p>`}
      </div>
    </div>`;
  }

  /** Listen in on a song, on this device; again to stop. */
  private _listenButton(t: Translate, song: MediaItem): TemplateResult {
    const on = this._listening.uri === song.uri;
    const label = t(on ? "listen_stop" : "listen_in");
    return html`<button
      class="icon-btn listen ${on ? "on" : ""} ${on && this._listening.loading ? "loading" : ""}"
      ?disabled=${!song.uri || song.available === false}
      aria-label=${`${label}: ${song.title}`}
      title=${label}
      @click=${() => this.hass && this._listening.toggle(this.hass, song.uri)}
    >
      ${icon(on ? "stop" : "play")}
    </button>`;
  }

  private async _showSongs(tag: Tag | null): Promise<void> {
    this._listening.stop();
    // The page around steps back while the songs show, so there is one way back
    this.dispatchEvent(new CustomEvent("mx-subpage", { detail: { open: !!tag }, bubbles: true, composed: true }));
    this._songsOf = tag;
    this._songs = null;
    this._query = "";
    this._found = null;
    this._open = null;
    if (!tag || !this.hass) return;
    try {
      const found = await this.hass.callWS<{ tracks?: MediaItem[] }>({
        type: "cloudless_mixtape/library/open",
        media_type: "tag",
        item_id: String(tag.id),
        provider: "mixtape",
      });
      if (this._songsOf === tag) this._songs = found.tracks ?? [];
    } catch (err: any) {
      if (this._songsOf === tag) this._songs = [];
      this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  }

  /** Look for songs to tag, a moment after typing stops. */
  private _search(query: string): void {
    this._query = query;
    this._found = null;
    window.clearTimeout(this._searchTimer);
    if (!query.trim()) return;
    this._searchTimer = window.setTimeout(async () => {
      try {
        const found = await this.hass!.callWS<SearchResult>({ type: "cloudless_mixtape/library/search", query: query.trim(), limit: 8 });
        if (this._query === query) this._found = found.track ?? [];
      } catch {
        if (this._query === query) this._found = [];
      }
    }, 300);
  }

  /** Give a song the tag or take it away. */
  private async _tagSong(tag: Tag, song: MediaItem, add: boolean): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({
        type: "cloudless_mixtape/tags/set",
        ...(song.song_id ? { song_ids: [song.song_id] } : { uris: [song.uri] }),
        ...(add ? { add: [tag.id] } : { remove: [tag.id] }),
      });
      if (this._songsOf !== tag) return;
      const songs = this._songs ?? [];
      this._songs = add ? [song, ...songs.filter((entry) => entry.uri !== song.uri)] : songs.filter((entry) => entry.uri !== song.uri);
      this._toast(t(add ? "tag_song_added" : "tag_song_removed", { name: song.title }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private _renderEdit(t: Translate, tag: Tag | null): TemplateResult {
    const deleting = !!tag && this._deleting?.id === tag.id;
    const own = !tag || tag.own !== false;
    const changed =
      !tag ||
      this._name.trim() !== tag.name ||
      this._color !== tag.color ||
      this._shared !== !!tag.shared ||
      this._editable !== (tag.editable ?? true);
    return html`<form class="edit" @submit=${(event: Event) => this._save(event, tag)}>
      <div class="name-row">
        <input
          type="text"
          maxlength=${TAG_NAME_MAX}
          required
          placeholder=${t("tag_name")}
          aria-label=${t("tag_name")}
          .value=${this._name}
          @input=${(event: Event) => (this._name = (event.target as HTMLInputElement).value)}
        />
      </div>
      ${swatches(t, this._color, (color) => (this._color = color))}
      ${own ? this._renderSharing(t) : html`<p class="sub">${t("tag_open_hint_other")}</p>`}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy || !this._name.trim() || !changed}>${t(tag ? "save" : "create")}</button>
        ${tag && own
          ? html`<button type="button" class="pill danger" ?disabled=${this._busy} @click=${() => (this._deleting = deleting ? null : tag)}>
              ${icon("trash")}<span>${t("delete")}</span>
            </button>`
          : nothing}
        <button type="button" class="pill quiet" @click=${() => (this._open = null)}>${t("cancel")}</button>
      </div>
      <cloudless-mixtape-fold
        .open=${deleting}
        .content=${() => html`<div class="edit">
          <p>${t(tag?.songs ? "tag_delete_question" : "tag_delete_question_empty", { name: tag?.name ?? "", n: tag?.songs ?? 0 })}</p>
          <div class="chips">
            <button type="button" class="pill danger" ?disabled=${this._busy} @click=${() => tag && this._delete(tag)}>
              ${icon("trash")}<span>${t("delete")}</span>
            </button>
            <button type="button" class="pill quiet" @click=${() => (this._deleting = null)}>${t("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </form>`;
  }

  /** Sharing with everybody, and whether everybody may rename and recolour: the owner's to decide. */
  private _renderSharing(t: Translate): TemplateResult {
    return html`<div class="row">
        <span>${t("tag_share")}</span>
        <button
          type="button"
          class="switch ${this._shared ? "on" : ""}"
          role="switch"
          aria-checked=${this._shared ? "true" : "false"}
          aria-label=${t("tag_share")}
          @click=${() => (this._shared = !this._shared)}
        ></button>
      </div>
      <p class="sub">${t("tag_share_hint")}</p>
      <cloudless-mixtape-fold
        .open=${this._shared}
        .content=${() => html`<div class="row">
            <span>${t("tag_open")}</span>
            <button
              type="button"
              class="switch ${this._editable ? "on" : ""}"
              role="switch"
              aria-checked=${this._editable ? "true" : "false"}
              aria-label=${t("tag_open")}
              @click=${() => (this._editable = !this._editable)}
            ></button>
          </div>
          <p class="sub">${t("tag_open_hint")}</p>`}
      ></cloudless-mixtape-fold>`;
  }

  private _edit(tag: Tag | "new"): void {
    const key = tag === "new" ? "new" : tag.id;
    this._deleting = null;
    if (this._open === key) {
      this._open = null;
      return;
    }
    this._open = key;
    this._name = tag === "new" ? "" : tag.name;
    this._color = tag === "new" ? COLOR_KEYS[(this._list?.length ?? 0) % COLOR_KEYS.length] : tag.color || "grey";
    this._shared = tag === "new" ? false : !!tag.shared;
    this._editable = tag === "new" ? true : (tag.editable ?? true);
  }

  private async _save(event: Event, tag: Tag | null): Promise<void> {
    event.preventDefault();
    const name = this._name.trim();
    if (!name || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({
        type: "cloudless_mixtape/tags/save",
        ...(tag ? { tag_id: tag.id } : {}),
        name,
        color: this._color,
        // Sharing is the owner's; somebody else only renames and recolours
        ...(!tag || tag.own !== false ? { shared: this._shared, editable: this._editable } : {}),
      });
      this._open = null;
      this._toast(t(tag ? "tag_saved" : "tag_created", { name }));
      await this._load();
    } catch (err: any) {
      this._toast(
        err?.code === "tag_exists"
          ? t("tag_exists", { name })
          : err?.code === "not_owner"
            ? t("tag_not_owner")
            : t("failed", { detail: err?.message ?? String(err) }),
      );
    } finally {
      this._busy = false;
    }
  }

  private async _delete(tag: Tag): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/tags/delete", tag_id: tag.id });
      this._deleting = null;
      this._open = null;
      this._list = (this._list ?? []).filter((entry) => entry.id !== tag.id);
      this._toast(t("tag_deleted", { name: tag.name }));
    } catch (err: any) {
      this._toast(err?.code === "not_owner" ? t("tag_not_owner") : t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-tag-picker")) customElements.define("cloudless-mixtape-tag-picker", MixtapeTagPicker);
if (!customElements.get("cloudless-mixtape-tag-manager")) customElements.define("cloudless-mixtape-tag-manager", MixtapeTagManager);
