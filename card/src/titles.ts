// Titles and their versions: the small mark in rows, the info view of a title, and choosing a version.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import "./rating";
import type { RateDetail } from "./rating";
import { controls } from "./styles";
import type {
  CorrectField,
  Hass,
  MediaItem,
  RatingSettings,
  TitleInfo,
  TitleSource,
  TitleVersion,
  VersionFields,
  VersionKind,
  VersionMode,
} from "./types";
import { fmtTime } from "./util";

/** What changed for a song after a change to its title, for the rows that show it. */
export interface TitlePatch {
  song_id: number;
  change: Partial<VersionFields> & { rating?: number | null; favorite?: boolean; title?: string; artists?: string[]; album?: string };
}

const KINDS: VersionKind[] = ["original", "remaster", "edit", "extended", "remix", "live", "acoustic", "instrumental", "demo", "language", "other"];

/** The fields of the correction form, in its order; lists are written with ";" between their entries. */
const CORRECT_FIELDS: CorrectField[] = ["title", "artists", "album", "genres", "released", "version_kind"];
const LIST_FIELDS: CorrectField[] = ["artists", "genres"];
const RELEASED = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;

type Draft = Record<CorrectField, string>;

/** A version's values as the form shows them. */
function draftOf(version: TitleVersion): Draft {
  return {
    title: version.title,
    artists: version.artists.join("; "),
    album: version.album,
    genres: (version.genres ?? []).join("; "),
    released: version.released ?? "",
    version_kind: version.version_kind,
  };
}

/** The source's value of a corrected field, in words; null when the source has none to show. */
function sourceText(version: TitleVersion, field: CorrectField): string | null {
  const source = version.source_values;
  if (!source || field === "version_kind") return null;
  const value = source[field];
  if (Array.isArray(value)) return value.join("; ");
  return value ?? "";
}

export interface TitleChangedDetail {
  patches: TitlePatch[];
}

/** A version was chosen: what to do with it, and whether it should always play from now on. */
export interface VersionChosenDetail {
  version: TitleVersion;
  mode: "play" | "next" | "end" | "swap";
  always: boolean;
}

/** The version in words: its own label, else its kind; nothing for an original. */
export function versionName(t: Translate, kind: VersionKind | undefined, label: string | undefined): string {
  if (label) return label;
  return kind && kind !== "original" ? t(`kind_${kind}` as Key) : "";
}

/** Whether a song has other versions in the library, so that playing it may ask which one. */
export function hasVersions(item: { song_id?: number | null; versions?: number; media_type?: string }): boolean {
  return !!item.song_id && (item.versions ?? 1) > 1 && (item.media_type === undefined || item.media_type === "track");
}

/** Whether a version can play: it belongs to the title, lies in the library, may play and has an address. */
export function playable(version: TitleVersion): boolean {
  return version.joined && version.in_library && !version.blocked && !!version.uri;
}

/** A version as an item of the library, to play or queue exactly this one. */
export function versionItem(t: Translate, version: TitleVersion): MediaItem {
  const name = versionName(t, version.version_kind, version.version_label);
  return {
    media_type: "track",
    uri: version.uri ?? "",
    item_id: "",
    provider: "",
    title: name && !version.title.includes(name) ? `${version.title} (${name})` : version.title,
    version: "",
    artists: version.artists,
    album: version.album,
    duration: version.duration,
    year: null,
    owner: "",
    image: version.image,
    favorite: version.favorite,
    in_library: version.in_library,
    song_id: version.song_id,
    rating: version.rating,
  };
}

/**
 * The marks of a row's second line: the version, how many there are, and whether it must not play. With
 * `tap`, the version mark is a button that offers the other versions (the queue swaps them in place).
 */
export function versionMarks(t: Translate, item: VersionFields, tap?: () => void): TemplateResult | typeof nothing {
  const count = item.versions ?? 1;
  const name = versionName(t, item.version_kind, item.version_label);
  const tappable = !!tap && count > 1;
  if (!name && count < 2 && !item.blocked) return nothing;
  const label = name || t("kind_original");
  const chip = tappable
    ? html`<span
        class="ver ver-tap"
        role="button"
        tabindex="0"
        data-noswipe
        title=${t("swap_version")}
        aria-label="${label}, ${t("swap_version")}"
        @click=${(event: Event) => {
          event.stopPropagation();
          tap!();
        }}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          event.stopPropagation();
          tap!();
        }}
        >${label}${icon("swap")}</span
      >`
    : name
      ? html`<span class="ver">${name}</span>`
      : nothing;
  return html`${item.blocked ? html`<span class="ver-block" title=${t("dont_play")} aria-label=${t("dont_play")}>${icon("block")}</span>` : nothing}${chip}${count > 1
    ? html`<span class="ver-n">${t("n_versions", { n: count })}</span>`
    : nothing}`;
}

/** The look of the marks; lists and the queue include it. */
export const versionStyles = css`
  .ver-line {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .ver-line .who {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ver {
    flex: 0 1 auto;
    display: inline-flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    max-width: 58%;
    height: 18px;
    padding: 0 7px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 650;
    line-height: 18px;
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid var(--mx-line);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .ver.ver-tap {
    cursor: pointer;
    padding-right: 4px;
    border-color: color-mix(in srgb, var(--mx-accent) 45%, transparent);
  }
  .ver.ver-tap:hover,
  .ver.ver-tap:focus-visible {
    background: color-mix(in srgb, var(--mx-accent) 22%, transparent);
    outline: none;
  }
  .ver .ic {
    width: 12px;
    height: 12px;
    flex: none;
    color: var(--mx-accent);
  }
  .ver-n {
    flex: none;
    font-size: 11.5px;
    color: var(--mx-sub);
    white-space: nowrap;
  }
  .ver-block {
    flex: none;
    display: inline-grid;
    place-items: center;
  }
  .ver-block .ic {
    width: 14px;
    height: 14px;
    color: #ff8a80;
  }
  .blocked .art,
  .blocked .q-art,
  .blocked .name,
  .blocked .q-title,
  .blocked .who {
    opacity: 0.5;
  }
`;

/** Styles of the info view and the chooser. */
const sheetStyles = css`
  :host {
    display: grid;
    gap: 12px;
    color: var(--mx-text);
  }
  p {
    margin: 0;
  }
  .head {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 14px;
    align-items: center;
  }
  .art {
    width: 72px;
    height: 72px;
    border-radius: 12px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .art .ic {
    width: 28px;
    height: 28px;
    opacity: 0.5;
  }
  .text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }
  .text b {
    font-size: 17px;
    font-weight: 650;
  }
  .text .sub,
  .text b {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    padding: 8px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
  }
  .rate cloudless-mixtape-rating {
    --mx-rating-size: 24px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
  }
  .rate .hint {
    flex-basis: 100%;
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .list {
    display: grid;
    gap: 6px;
  }
  .tv {
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid transparent;
    transition:
      background-color 0.2s,
      border-color 0.2s;
  }
  .tv.open {
    background: rgba(255, 255, 255, 0.07);
    border-color: var(--mx-line);
  }
  .tv-head {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    text-align: left;
    border-radius: 12px;
  }
  .tv-text {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .tv-name,
  .tv-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tv-name {
    font-size: 14.5px;
    font-weight: 600;
  }
  .tv-sub {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .tv.blocked .tv-text {
    opacity: 0.55;
  }
  .badges {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: var(--mx-sub);
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
  }
  .badges .ic {
    width: 16px;
    height: 16px;
  }
  .badges .on {
    color: var(--mx-accent);
  }
  .badges .stop {
    color: #ff8a80;
  }
  .badges .dim {
    opacity: 0.6;
  }
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .tv-body {
    display: grid;
    gap: 10px;
    padding: 0 10px 12px;
  }
  .tv-rate {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px 12px;
  }
  .tv-rate cloudless-mixtape-rating {
    --mx-rating-size: 22px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
    margin-left: -6px;
  }
  .tv-rate .sub {
    font-size: 12.5px;
  }
  .tv-body .chips {
    gap: 6px;
  }
  .tv-body .pill {
    min-height: 34px;
    padding: 0 12px;
    font-size: 13px;
  }
  h4 {
    margin: 4px 0 0;
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  details {
    border-top: 1px solid var(--mx-line);
    padding-top: 10px;
  }
  details > summary {
    min-height: 32px;
    font-size: 14px;
    font-weight: 600;
  }
  .src {
    display: grid;
    gap: 4px;
    font-size: 12.5px;
  }
  .src b {
    font-size: 13px;
    font-weight: 600;
  }
  .src code {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11.5px;
    color: var(--mx-sub);
    overflow-wrap: anywhere;
  }
  .src .gone {
    color: #ff8a80;
  }
  /* correcting a version */
  .edit {
    display: grid;
    gap: 10px;
  }
  .ef {
    display: grid;
    gap: 4px;
  }
  .ef label {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .ef input,
  .ef select {
    width: 100%;
  }
  .ef.fixed input,
  .ef.fixed select {
    border-color: color-mix(in srgb, var(--mx-accent) 60%, transparent);
  }
  .mark {
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    padding: 1px 6px;
    border-radius: 999px;
    color: var(--mx-on-accent);
    background: var(--mx-accent);
  }
  .was {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    color: var(--mx-sub);
  }
  .was > span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .was .pill {
    min-height: 28px !important;
    padding: 0 10px !important;
    font-size: 12px !important;
  }
  .ef .bad {
    font-size: 12px;
    color: #ff8a80;
  }
  /* the chooser */
  .cv {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 52px;
    padding: 6px 10px;
    border-radius: 12px;
    text-align: left;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid transparent;
  }
  .cv[aria-checked="true"] {
    background: color-mix(in srgb, var(--mx-accent) 14%, transparent);
    border-color: color-mix(in srgb, var(--mx-accent) 50%, transparent);
  }
  .dot {
    flex: none;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 2px solid var(--mx-sub);
    display: grid;
    place-items: center;
  }
  .cv[aria-checked="true"] .dot {
    border-color: var(--mx-accent);
  }
  .cv[aria-checked="true"] .dot::after {
    content: "";
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--mx-accent);
  }
  .always {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 40px;
    font-size: 14px;
  }
  .always .text span {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .go {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
`;

/** A rating in short: "★ 4" in stars, a heart when it is a favorite. */
function ratingBadge(settings: RatingSettings | undefined, version: TitleVersion, language: string | undefined): TemplateResult | typeof nothing {
  if (settings?.rating_mode === "stars") {
    const value = version.effective_rating;
    if (value === null || value === undefined) return nothing;
    return html`<span class="badge ${version.rating === null ? "dim" : ""}">${icon(version.rating === null ? "starOutline" : "star", "on")}${(value / 20).toLocaleString(language)}</span>`;
  }
  return version.favorite ? html`<span class="badge">${icon("heart", "on")}</span>` : nothing;
}

/** The line under a version: album, length, plays. */
function versionLine(t: Translate, version: TitleVersion, language: string | undefined): string {
  const plays = version.completed_plays ?? 0;
  return [
    version.album,
    version.duration ? fmtTime(version.duration) : "",
    plays ? t(plays === 1 ? "former_play" : "former_plays", { n: plays.toLocaleString(language) }) : "",
  ]
    .filter(Boolean)
    .join(" · ");
}

/**
 * The info view of a title: its rating, its versions with their own ratings and what can be done with each,
 * and where they lie. It loads by itself and tells the player what to play and which rows changed.
 */
export class MixtapeTitleInfo extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) settings?: RatingSettings;
  @property({ type: Number }) songId = 0;
  @property({ type: Boolean }) canPlay = false;

  @state() private _info: TitleInfo | null = null;
  @state() private _failed = false;
  @state() private _open: number | null = null;
  @state() private _busy = false;
  /** The version being corrected, its form's values, and the fields that go back to the source. */
  @state() private _editing: number | null = null;
  @state() private _draft: Draft | null = null;
  @state() private _resets: CorrectField[] = [];
  private _loadedFor = 0;

  static override styles = [controls, motionStyles, sheetStyles];

  override willUpdate(changed: PropertyValues): void {
    if (changed.has("songId") && this.songId && this.songId !== this._loadedFor && this.hass) {
      this._loadedFor = this.songId;
      this._open = this.songId;
      this._info = null;
      this._editing = null;
      void this._load();
    }
  }

  override render() {
    const t = translator(this.hass);
    const info = this._info;
    if (this._failed) return html`<p class="sub">${t("failed", { detail: "" })}</p>`;
    if (!info) return html`<p class="sub">${t("loading")}</p>`;
    const language = this.hass?.language;
    const settings = this.settings;
    const stars = settings?.rating_mode === "stars";
    const shown = info.versions.find((version) => version.song_id === this.songId) ?? info.versions[0];
    const image = shown?.image ?? info.versions.find((version) => version.image)?.image ?? null;
    const joined = info.versions.filter((version) => version.joined);
    const separate = info.versions.filter((version) => !version.joined);
    const threshold = settings?.favorite_threshold ?? 80;
    return html`
      <div class="head">
        ${image ? html`<img class="art" src=${image} alt="" draggable="false" />` : html`<span class="art">${icon("music")}</span>`}
        <div class="text">
          <b>${info.name}</b>
          <span class="sub">${info.artists.join(", ")}</span>
          ${info.own_title ? html`<span class="sub">${t("title_own")}</span>` : nothing}
        </div>
      </div>
      ${settings
        ? html`<div class="rate">
            <span>${t("title_rating")}</span>
            <cloudless-mixtape-rating
              .mode=${settings.rating_mode}
              .rating=${info.rating}
              .favorite=${info.rating !== null && info.rating >= threshold}
              .halfStars=${settings.half_stars}
              .label=${t("title_rating")}
              @rate=${(event: CustomEvent<RateDetail>) => {
                event.stopPropagation();
                const rating = event.detail.rating !== undefined ? event.detail.rating : event.detail.favorite ? threshold : null;
                void this._rateTitle(rating, stars);
              }}
            ></cloudless-mixtape-rating>
            <span class="hint">${t("title_rating_hint")}</span>
          </div>`
        : nothing}
      <h3>${t("versions_heading")}</h3>
      <div class="list">${joined.map((version) => this._renderVersion(t, info, version, joined.length, language))}</div>
      ${separate.length
        ? html`<h4>${t("versions_separate")}</h4>
            <div class="list">${separate.map((version) => this._renderVersion(t, info, version, joined.length, language))}</div>`
        : nothing}
      <details>
        <summary><span>${t("title_details")}</span>${icon("chevron")}</summary>
        <div class="body">${info.versions.map((version) => this._renderSources(t, version))}</div>
      </details>
    `;
  }

  private _renderVersion(t: Translate, info: TitleInfo, version: TitleVersion, joinedCount: number, language: string | undefined): TemplateResult {
    const settings = this.settings;
    const open = this._open === version.song_id;
    const name = versionName(t, version.version_kind, version.version_label) || t("kind_original");
    const preferred = info.preferred_song === version.song_id;
    return html`<div class="tv ${open ? "open" : ""} ${version.blocked ? "blocked" : ""}">
      <button class="tv-head" aria-expanded=${open ? "true" : "false"} @click=${() => (this._open = open ? null : version.song_id)}>
        <span class="tv-text">
          <span class="tv-name">${name}</span>
          <span class="tv-sub">${versionLine(t, version, language)}</span>
        </span>
        <span class="badges">
          ${version.blocked ? html`<span class="badge stop" title=${t("dont_play")}>${icon("block")}</span>` : nothing}
          ${preferred ? html`<span class="badge on" title=${info.always_preferred ? t("always_this") : t("preferred")}>${icon("pin")}</span>` : nothing}
          ${version.in_library ? html`<span class="badge" title=${t("in_library")} aria-label=${t("in_library")}>${icon("check")}</span>` : nothing}
          ${ratingBadge(settings, version, language)}
        </span>
      </button>
      <cloudless-mixtape-fold .open=${open} .content=${() => this._renderVersionBody(t, info, version, joinedCount, preferred)}></cloudless-mixtape-fold>
    </div>`;
  }

  private _renderVersionBody(t: Translate, info: TitleInfo, version: TitleVersion, joinedCount: number, preferred: boolean): TemplateResult {
    const settings = this.settings;
    const stars = settings?.rating_mode === "stars";
    const busy = this._busy;
    const inherited = version.rating_inherited && info.rating !== null;
    const inheritText = !inherited
      ? ""
      : stars
        ? info.rating === 20
          ? t("inherits_star")
          : t("inherits_stars", { n: (info.rating! / 20).toLocaleString(this.hass?.language) })
        : info.rating! >= (settings?.favorite_threshold ?? 80)
          ? t("inherits_heart")
          : "";
    const label = versionItem(t, version).title;
    if (this._editing === version.song_id && this._draft) return html`<div class="tv-body">${this._renderEdit(t, version, this._draft)}</div>`;
    return html`<div class="tv-body">
      ${settings
        ? html`<div class="tv-rate">
            <cloudless-mixtape-rating
              .mode=${settings.rating_mode}
              .rating=${version.rating}
              .favorite=${version.favorite}
              .halfStars=${settings.half_stars}
              .label=${t(stars ? "rate" : "favorite")}
              @rate=${(event: CustomEvent<RateDetail>) => {
                event.stopPropagation();
                void this._rateVersion(version, event.detail);
              }}
            ></cloudless-mixtape-rating>
            ${inheritText && !(stars ? version.rating !== null : version.favorite) ? html`<span class="sub">${inheritText}</span>` : nothing}
          </div>`
        : nothing}
      <div class="chips">
        ${this.canPlay && version.uri
          ? html`<button class="pill primary" ?disabled=${busy} @click=${() => this._play(version)}>${icon("play")}<span>${t("play_now")}</span></button>`
          : nothing}
        ${version.joined
          ? preferred
            ? html`<button
                  class="pill ${info.always_preferred ? "on" : ""}"
                  aria-pressed=${info.always_preferred ? "true" : "false"}
                  ?disabled=${busy}
                  @click=${() =>
                    this._change("prefer", version, { always: !info.always_preferred }, t(info.always_preferred ? "prefer_done" : "prefer_always_done", { title: label }))}
                >
                  ${icon("pin")}<span>${t("always_this")}</span>
                </button>
                <button class="pill" ?disabled=${busy} @click=${() => this._change("prefer_reset", version, {}, t("prefer_reset_done"))}>
                  <span>${t("prefer_reset")}</span>
                </button>`
            : html`<button class="pill" ?disabled=${busy} @click=${() => this._change("prefer", version, { always: false }, t("prefer_done", { title: label }))}>
                  ${icon("pin")}<span>${t("prefer")}</span>
                </button>
                <button class="pill" ?disabled=${busy} @click=${() => this._change("prefer", version, { always: true }, t("prefer_always_done", { title: label }))}>
                  <span>${t("always_this")}</span>
                </button>`
          : nothing}
        <button
          class="pill ${version.blocked ? "on" : ""}"
          aria-pressed=${version.blocked ? "true" : "false"}
          ?disabled=${busy}
          @click=${() => this._change("block", version, { blocked: !version.blocked }, t(version.blocked ? "unblocked_done" : "blocked_done", { title: label }))}
        >
          ${icon("block")}<span>${t("dont_play")}</span>
        </button>
        ${version.joined && joinedCount > 1
          ? html`<button class="pill" ?disabled=${busy} @click=${() => this._change("split", version, {}, t("split_done", { title: label }))}>
              ${icon("split")}<span>${t("split")}</span>
            </button>`
          : nothing}
        ${info.own_title
          ? html`<button class="pill" ?disabled=${busy} @click=${() => this._change("reset", version, {}, t("reset_done", { title: label }))}>
              ${icon("undo")}<span>${t("reset_rule")}</span>
            </button>`
          : nothing}
        <button class="pill" ?disabled=${busy} @click=${() => this._startEdit(version)}>${icon("pencil")}<span>${t("corr_edit")}</span></button>
      </div>
    </div>`;
  }

  /** The correction form: every field, the corrected ones marked with the source's value and a way back. */
  private _renderEdit(t: Translate, version: TitleVersion, draft: Draft): TemplateResult {
    const changes = this._corrections(version, draft);
    const bad = draft.released.trim() !== "" && !RELEASED.test(draft.released.trim());
    const empty = !draft.title.trim() || !draft.artists.split(";").some((part) => part.trim());
    const set = (field: CorrectField, value: string) => {
      this._draft = { ...draft, [field]: value };
      this._resets = this._resets.filter((entry) => entry !== field);
    };
    const field = (name: CorrectField, label: Key, control: TemplateResult, extra: TemplateResult | typeof nothing = nothing) => {
      const fixed = name in (version.corrections ?? {}) && !this._resets.includes(name);
      const was = fixed ? sourceText(version, name) : null;
      return html`<div class="ef ${fixed ? "fixed" : ""}">
        <label for="ef-${name}">${t(label)}${fixed ? html`<span class="mark">${t("corr_marked")}</span>` : nothing}</label>
        ${control} ${extra}
        ${fixed
          ? html`<div class="was">
              <span>${was !== null ? t("corr_source", { value: was || t("corr_source_empty") }) : t("corr_source_kind")}</span>
              <button class="pill quiet" ?disabled=${this._busy} @click=${() => this._resetField(version, name)}>${icon("undo")}<span>${t("corr_reset")}</span></button>
            </div>`
          : nothing}
      </div>`;
    };
    const text = (name: CorrectField, placeholder = "") =>
      html`<input
        id="ef-${name}"
        type="text"
        autocomplete="off"
        placeholder=${placeholder}
        .value=${draft[name]}
        @input=${(event: Event) => set(name, (event.target as HTMLInputElement).value)}
      />`;
    return html`<div class="edit">
      <p class="sub">${t("corr_hint")}</p>
      ${field("title", "corr_title", text("title"))} ${field("artists", "corr_artists", text("artists"), html`<span class="sub">${t("corr_list_hint")}</span>`)}
      ${field("album", "corr_album", text("album"))} ${field("genres", "corr_genres", text("genres"), html`<span class="sub">${t("corr_list_hint")}</span>`)}
      ${field("released", "corr_released", text("released", t("corr_released_placeholder")), bad ? html`<span class="bad">${t("corr_released_bad")}</span>` : nothing)}
      ${field(
        "version_kind",
        "corr_kind",
        html`<select id="ef-version_kind" @change=${(event: Event) => set("version_kind", (event.target as HTMLSelectElement).value)}>
          ${KINDS.map((kind) => html`<option value=${kind} ?selected=${draft.version_kind === kind}>${t(`kind_${kind}` as Key)}</option>`)}
        </select>`,
      )}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy || bad || empty || !changes.length} @click=${() => void this._saveEdit(version)}>
          ${icon("check")}<span>${t("save")}</span>
        </button>
        <button class="pill quiet" ?disabled=${this._busy} @click=${this._stopEdit}>${t("cancel")}</button>
      </div>
    </div>`;
  }

  private _renderSources(t: Translate, version: TitleVersion): TemplateResult {
    const name = versionName(t, version.version_kind, version.version_label) || t("kind_original");
    const entries = (version.sources ?? []).filter((source): source is Extract<TitleSource, { uri: string }> => "uri" in source);
    const ids = (version.sources ?? []).filter((source): source is Extract<TitleSource, { kind: string }> => "kind" in source);
    return html`<div class="src">
      <b>${name}${version.album ? ` · ${version.album}` : ""}</b>
      ${entries.map(
        (source) => html`<span>
          <code>${source.uri}</code>${source.accounts.length ? html` <span class="sub">${source.accounts.join(", ")}</span>` : nothing}
          ${source.present ? nothing : html` <span class="gone">${t("source_gone")}</span>`}
        </span>`,
      )}
      ${ids.map((source) => html`<span><span class="sub">${source.kind.toUpperCase()}</span> <code>${source.value}</code></span>`)}
    </div>`;
  }

  // ----------------------------------------------------------------- actions

  private async _load(): Promise<TitleInfo | null> {
    if (!this.hass || !this.songId) return null;
    const songId = this.songId;
    try {
      const info = await this.hass.callWS<TitleInfo>({ type: "cloudless_mixtape/title", song_id: songId });
      if (songId !== this.songId) return null;
      this._info = info;
      this._failed = false;
      return info;
    } catch (err) {
      if (songId === this.songId && !this._info) this._failed = true;
      this._fail(err);
      return null;
    }
  }

  private _startEdit(version: TitleVersion): void {
    this._editing = version.song_id;
    this._draft = draftOf(version);
    this._resets = [];
  }

  private _stopEdit = () => {
    this._editing = null;
    this._draft = null;
    this._resets = [];
  };

  /** A field back to the source: the form shows the source's value until it is saved. */
  private _resetField(version: TitleVersion, field: CorrectField): void {
    if (!this._draft) return;
    const source = version.source_values;
    const value = field === "version_kind" || !source ? this._draft[field] : (sourceText(version, field) ?? "");
    this._draft = { ...this._draft, [field]: value };
    if (!this._resets.includes(field)) this._resets = [...this._resets, field];
  }

  /** What saving sends: one value per changed field, null for a field back to the source. */
  private _corrections(version: TitleVersion, draft: Draft): { field: CorrectField; value: string | string[] | null }[] {
    const before = draftOf(version);
    const out: { field: CorrectField; value: string | string[] | null }[] = [];
    for (const field of CORRECT_FIELDS) {
      if (this._resets.includes(field)) {
        out.push({ field, value: null });
        continue;
      }
      const now = draft[field].trim();
      if (LIST_FIELDS.includes(field)) {
        const list = now
          .split(";")
          .map((part) => part.trim())
          .filter(Boolean);
        if (list.join("; ") !== before[field]) out.push({ field, value: list });
      } else if (now !== before[field].trim()) {
        // An emptied year can only go back to the source
        if (field === "released" && !now) {
          if (field in (version.corrections ?? {})) out.push({ field, value: null });
        } else out.push({ field, value: now });
      }
    }
    return out;
  }

  private async _saveEdit(version: TitleVersion): Promise<void> {
    if (!this.hass || !this._draft || this._busy) return;
    const t = translator(this.hass);
    const changes = this._corrections(version, this._draft);
    if (!changes.length) return this._stopEdit();
    const before = this._info;
    this._busy = true;
    let done = 0;
    try {
      for (const change of changes) {
        await this.hass.callWS({ type: "cloudless_mixtape/correct", song_ids: [version.song_id], field: change.field, value: change.value });
        done += 1;
      }
    } catch (err) {
      this._fail(err);
    }
    if (done) {
      await this._refresh(before, (after) => {
        const fresh = after.versions.find((entry) => entry.song_id === version.song_id);
        return fresh
          ? { song_id: fresh.song_id, change: { title: fresh.title, artists: fresh.artists, album: fresh.album, version_kind: fresh.version_kind } }
          : undefined;
      });
      if (done === changes.length) {
        this._stopEdit();
        this._toast(t("corr_saved"));
      } else {
        // What went through stays; the form shows what is left
        const fresh = this._info?.versions.find((entry) => entry.song_id === version.song_id);
        if (fresh) {
          this._draft = draftOf(fresh);
          this._resets = [];
        }
      }
    }
    this._busy = false;
  }

  private _play(version: TitleVersion): void {
    this.dispatchEvent(new CustomEvent("mx-title-play", { detail: { item: versionItem(translator(this.hass), version) }, bubbles: true, composed: true }));
  }

  /** A change of the title or one of its versions: then the view loads anew and the rows follow. */
  private async _change(action: string, version: TitleVersion, extra: Record<string, unknown>, text: string, silent = false): Promise<boolean> {
    if (!this.hass || this._busy) return false;
    const before = this._info;
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/title/change", action, song_id: version.song_id, ...extra });
    } catch (err) {
      this._busy = false;
      this._fail(err);
      return false;
    }
    await this._refresh(before);
    this._busy = false;
    if (!silent) this._toast(text);
    return true;
  }

  private async _rateTitle(rating: number | null, stars: boolean): Promise<void> {
    const info = this._info;
    const version = info?.versions.find((entry) => entry.song_id === this.songId) ?? info?.versions[0];
    if (!info || !version) return;
    const t = translator(this.hass);
    const previous = info.rating;
    const text = !stars
      ? t(rating !== null ? "title_favorite_on" : "title_favorite_off")
      : rating === null
        ? t("title_rating_cleared")
        : rating === 20
          ? t("title_rated_star")
          : t("title_rated", { n: (rating / 20).toLocaleString(this.hass?.language) });
    this._info = { ...info, rating };
    if (!(await this._change("rate", version, { rating }, "", true))) {
      this._info = info;
      return;
    }
    this._toast(text, () => void this._change("rate", version, { rating: previous }, "", true));
  }

  /** A version's own rating, with the commands every rating uses. */
  private async _rateVersion(version: TitleVersion, detail: RateDetail): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    const stars = detail.rating !== undefined;
    const before = this._info;
    const message = stars
      ? { type: "cloudless_mixtape/rate", song_id: version.song_id, rating: detail.rating }
      : { type: "cloudless_mixtape/favorite", song_id: version.song_id, favorite: detail.favorite };
    // Shown at once; the answer corrects it
    if (before) {
      this._info = {
        ...before,
        versions: before.versions.map((entry) =>
          entry.song_id === version.song_id ? (stars ? { ...entry, rating: detail.rating! } : { ...entry, favorite: !!detail.favorite }) : entry,
        ),
      };
    }
    try {
      await this.hass.callWS(message);
    } catch (err) {
      this._info = before;
      return this._fail(err);
    }
    await this._refresh(before);
    let text: string;
    if (!stars) text = t(detail.favorite ? "favorite_on" : "favorite_off");
    else if (detail.rating === null) text = t("rated_none");
    else if (detail.rating === 20) text = t("rated_star");
    else text = t("rated_stars", { n: (detail.rating! / 20).toLocaleString(this.hass.language) });
    const undo = async () => {
      try {
        await this.hass!.callWS(
          stars
            ? { type: "cloudless_mixtape/rate", song_id: version.song_id, rating: version.rating }
            : { type: "cloudless_mixtape/favorite", song_id: version.song_id, favorite: version.favorite },
        );
        await this._refresh(this._info);
      } catch (err) {
        this._fail(err);
      }
    };
    this._toast(text, () => void undo());
  }

  /**
   * Load anew and tell the rows what changed. Versions that left the title (taken out) are asked for
   * through one of them, so their rows count right as well.
   */
  private async _refresh(before: TitleInfo | null, corrected?: (after: TitleInfo) => TitlePatch | undefined): Promise<void> {
    const after = await this._load();
    if (!after || !this.hass) return;
    const patches = titlePatches(after);
    // A correction changes what rows show of the song itself
    const extra = corrected?.(after);
    if (extra) for (const patch of patches) if (patch.song_id === extra.song_id) patch.change = { ...patch.change, ...extra.change };
    const left = (before?.versions ?? []).filter((old) => !after.versions.some((entry) => entry.song_id === old.song_id));
    if (left.length) {
      try {
        const other = await this.hass.callWS<TitleInfo>({ type: "cloudless_mixtape/title", song_id: left[0].song_id });
        patches.push(...titlePatches(other));
      } catch {
        // The rows of the others keep their count until they load anew
      }
    }
    this.dispatchEvent(new CustomEvent<TitleChangedDetail>("mx-title-changed", { detail: { patches }, bubbles: true, composed: true }));
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string, undo?: () => void): void {
    if (!text) return;
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text, undo }, bubbles: true, composed: true }));
  }
}

/** What rows of a title's songs show, after it changed. */
export function titlePatches(info: TitleInfo): TitlePatch[] {
  const count = Math.max(1, info.versions.filter((version) => version.joined && version.in_library).length);
  return info.versions.map((version) => ({
    song_id: version.song_id,
    change: version.joined
      ? {
          blocked: version.blocked,
          rating: version.rating,
          favorite: version.favorite,
          title_rating: info.rating,
          title_id: info.title_id,
          versions: count,
        }
      : { blocked: version.blocked, rating: version.rating, favorite: version.favorite },
  }));
}

/**
 * Which version to play, queue or swap in: the versions that can play, one picked, "Always this one",
 * and the buttons for what happens with it.
 */
export class MixtapeVersionChooser extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) settings?: RatingSettings;
  @property({ attribute: false }) info: TitleInfo | null = null;
  @property() mode: VersionMode = "play";
  /** The song the row stands for: picked first, and in the queue the one that waits there now. */
  @property({ type: Number }) current = 0;

  @state() private _picked: number | null = null;
  @state() private _always = false;

  static override styles = [controls, sheetStyles];

  override willUpdate(changed: PropertyValues): void {
    if (changed.has("info") && this.info) {
      const choices = this._choices();
      const preferred = choices.find((version) => version.song_id === this.info!.preferred_song);
      const own = choices.find((version) => version.song_id === this.current);
      // The queue offers the others first; elsewhere the preferred one leads
      const other = this.mode === "swap" ? choices.find((version) => version.song_id !== this.current) : undefined;
      this._picked = (this.mode === "swap" ? (other ?? own) : (preferred ?? own ?? choices[0]))?.song_id ?? null;
      this._always = false;
    }
  }

  private _choices(): TitleVersion[] {
    return (this.info?.versions ?? []).filter((version) => playable(version) || (version.song_id === this.current && version.joined && !!version.uri));
  }

  override render() {
    const t = translator(this.hass);
    const info = this.info;
    if (!info) return html`<p class="sub">${t("loading")}</p>`;
    const choices = this._choices();
    if (!choices.length) return html`<p class="sub">${t("versions_none_playable")}</p>`;
    const language = this.hass?.language;
    const picked = choices.find((version) => version.song_id === this._picked) ?? null;
    return html`
      <div class="list" role="radiogroup" aria-label=${t("choose_version")}>
        ${choices.map((version) => {
          const on = version.song_id === this._picked;
          const name = versionName(t, version.version_kind, version.version_label) || t("kind_original");
          return html`<button class="cv" role="radio" aria-checked=${on ? "true" : "false"} @click=${() => (this._picked = version.song_id)}>
            <span class="dot" aria-hidden="true"></span>
            <span class="tv-text">
              <span class="tv-name">${name}</span>
              <span class="tv-sub">${versionLine(t, version, language)}</span>
            </span>
            <span class="badges">
              ${info.preferred_song === version.song_id ? html`<span class="badge on" title=${t("preferred")}>${icon("pin")}</span>` : nothing}
              ${ratingBadge(this.settings, version, language)}
            </span>
          </button>`;
        })}
      </div>
      <div class="always">
        <span class="text"><b>${t("always_this")}</b><span>${t("always_this_hint")}</span></span>
        <button
          class="switch ${this._always ? "on" : ""}"
          role="switch"
          aria-checked=${this._always ? "true" : "false"}
          aria-label=${t("always_this")}
          @click=${() => (this._always = !this._always)}
        ></button>
      </div>
      <div class="go">
        ${this.mode === "play"
          ? html`<button class="pill primary" ?disabled=${!picked} @click=${() => this._go(picked!, "play")}>${icon("play")}<span>${t("version_play")}</span></button>`
          : this.mode === "queue"
            ? html`<button class="pill primary" ?disabled=${!picked} @click=${() => this._go(picked!, "next")}>${icon("playNext")}<span>${t("play_next")}</span></button>
                <button class="pill" ?disabled=${!picked} @click=${() => this._go(picked!, "end")}>${icon("addEnd")}<span>${t("add_end")}</span></button>`
            : html`<button class="pill primary" ?disabled=${!picked || (picked.song_id === this.current && !this._always)} @click=${() => this._go(picked!, "swap")}>
                ${icon("swap")}<span>${t("version_swap")}</span>
              </button>`}
      </div>
    `;
  }

  private _go(version: TitleVersion, mode: VersionChosenDetail["mode"]): void {
    this.dispatchEvent(
      new CustomEvent<VersionChosenDetail>("mx-version-chosen", { detail: { version, mode, always: this._always }, bubbles: true, composed: true }),
    );
  }
}

if (!customElements.get("cloudless-mixtape-title-info")) customElements.define("cloudless-mixtape-title-info", MixtapeTitleInfo);
if (!customElements.get("cloudless-mixtape-version-chooser")) customElements.define("cloudless-mixtape-version-chooser", MixtapeVersionChooser);
