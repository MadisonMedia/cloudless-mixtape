// The statistics page of the settings: what the library holds and what was heard.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { controls } from "./styles";
import { motionStyles } from "./motion";
import type { Hass, Statistics, StatSong } from "./types";

export class MixtapeStats extends LitElement {
  @property({ attribute: false }) hass?: Hass;

  @state() private _stats: Statistics | null = null;
  @state() private _failed = false;
  @state() private _hover: { chart: string; index: number } | null = null;

  private _loading = false;

  static override styles = [
    controls,
    motionStyles,
    css`
      /* Bars grow out of the axis, the numbers fade in */
      .bar i {
        transform-origin: bottom;
        animation: mx-grow-y calc(var(--mx-t) * 0.5s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 18ms);
        transition: height calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .rating-row .track i {
        transform-origin: left;
        animation: mx-grow-x calc(var(--mx-t) * 0.55s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 40ms);
        transition: width calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .tile {
        animation: mx-row-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
        animation-delay: calc(var(--mx-t) * var(--i, 0) * 35ms);
      }
      .stats-skeleton {
        display: grid;
        gap: 12px;
      }
      .stats-skeleton .tiles-sk {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
        gap: 10px;
      }
      .stats-skeleton b {
        display: block;
        height: 64px;
        border-radius: 12px;
        background: linear-gradient(90deg, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0.12) 50%, rgba(255, 255, 255, 0.06) 100%);
        background-size: 200% 100%;
        animation: mx-shimmer calc(var(--mx-t) * 1.3s + (1 - var(--mx-t)) * 1000s) linear infinite;
      }
      .stats-skeleton b.wide {
        height: 120px;
      }
      @keyframes mx-grow-y {
        from {
          transform: scaleY(0);
        }
      }
      @keyframes mx-grow-x {
        from {
          transform: scaleX(0);
        }
      }
    `,
    css`
      :host {
        display: block;
        color: var(--mx-text);
      }
      .tiles {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
        gap: 8px;
      }
      .tile {
        display: grid;
        gap: 2px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.06);
      }
      .tile b {
        font-size: 22px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        letter-spacing: -0.01em;
      }
      .tile span {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .bars {
        position: relative;
        display: grid;
        align-items: end;
        gap: 2px;
        height: 120px;
        padding-top: 18px;
        border-bottom: 1px solid var(--mx-line);
      }
      .bar {
        position: relative;
        height: 100%;
        display: flex;
        align-items: flex-end;
        cursor: default;
      }
      .bar i {
        display: block;
        width: 100%;
        min-height: 2px;
        border-radius: 4px 4px 0 0;
        background: var(--mx-accent);
        opacity: 0.85;
        transition:
          opacity 0.15s,
          height calc(var(--mx-t) * 0.4s) var(--mx-ease);
      }
      .bar.empty i {
        background: rgba(255, 255, 255, 0.18);
      }
      .bars.hovering .bar:not(.on) i {
        opacity: 0.4;
      }
      .tip {
        position: absolute;
        top: -2px;
        transform: translateX(-50%);
        padding: 3px 8px;
        border-radius: 8px;
        font-size: 12px;
        white-space: nowrap;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        pointer-events: none;
        z-index: 1;
      }
      .axis {
        display: flex;
        justify-content: space-between;
        margin-top: 4px;
        font-size: 11.5px;
        color: var(--mx-sub);
      }
      .ratings {
        display: grid;
        gap: 6px;
      }
      .rating-row {
        display: grid;
        grid-template-columns: 3.2em minmax(0, 1fr) 3.4em;
        align-items: center;
        gap: 10px;
        font-size: 13px;
      }
      .rating-row .label {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
      }
      .rating-row .label .ic {
        width: 13px;
        height: 13px;
        color: var(--mx-accent);
      }
      .rating-row .track {
        height: 10px;
      }
      .rating-row .track i {
        display: block;
        height: 100%;
        min-width: 2px;
        border-radius: 0 4px 4px 0;
        background: var(--mx-accent);
        opacity: 0.85;
      }
      .rating-row .count {
        text-align: right;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      ol {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 2px;
      }
      li {
        display: grid;
        grid-template-columns: 1.6em minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        padding: 6px 0;
        font-size: 14px;
      }
      li .pos {
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
        text-align: right;
      }
      li .text {
        min-width: 0;
        display: grid;
      }
      li .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      li .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      li .value {
        font-size: 12.5px;
        color: var(--mx-sub);
        font-variant-numeric: tabular-nums;
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      p {
        margin: 0;
      }
    `,
  ];

  override connectedCallback(): void {
    super.connectedCallback();
    if (!this._stats) void this._load();
  }

  private async _load(): Promise<void> {
    if (!this.hass || this._loading) return;
    this._loading = true;
    try {
      this._stats = await this.hass.callWS<Statistics>({ type: "cloudless_mixtape/statistics" });
      this._failed = false;
    } catch {
      this._failed = true;
    } finally {
      this._loading = false;
    }
  }

  override updated(): void {
    if (!this._stats && !this._failed && this.hass) void this._load();
  }

  override render() {
    const t = translator(this.hass);
    const stats = this._stats;
    if (!stats) {
      if (this._failed) return html`<p class="sub">${t("not_ready")}</p>`;
      return html`<div class="stats-skeleton" aria-busy="true">
        <div class="tiles-sk">${Array.from({ length: 5 }, () => html`<b></b>`)}</div>
        <b class="wide"></b>
        <b class="wide"></b>
      </div>`;
    }
    const number = (value: number) => value.toLocaleString(this.hass?.language);
    const hours = Math.round(stats.seconds / 3600);
    return html`
      <div class="group">
        <div class="head">
          <h3>${t("stats_overview")}</h3>
          <button class="pill quiet" @click=${() => this._load()}><span>${t("refresh")}</span></button>
        </div>
        <div class="tiles">
          ${this._tile(number(stats.songs), t("stats_songs"), 0)} ${this._tile(number(stats.rated), t("stats_rated"), 1)}
          ${this._tile(number(stats.favorites), t("stats_favorites"), 2)} ${this._tile(number(stats.plays), t("stats_plays"), 3)}
          ${this._tile(number(hours), t("stats_hours"), 4)}
        </div>
      </div>
      <div class="group">
        <h3>${t("stats_days")}</h3>
        ${this._renderDays(t, stats.days)}
      </div>
      <div class="group">
        <h3>${t("stats_ratings")}</h3>
        ${this._renderRatings(t, stats.ratings)}
      </div>
      ${this._renderList(t("stats_top_month"), stats.top_month, (song) => t("stats_times", { n: song.plays }))}
      ${this._renderList(t("stats_top_ever"), stats.top_ever, (song) => t("stats_times", { n: song.plays }))}
      ${this._renderList(t("stats_forgotten"), stats.forgotten, (song) => this._date(song.last_played), t("stats_forgotten_hint"))}
    `;
  }

  private _tile(value: string, label: string, index: number): TemplateResult {
    return html`<div class="tile" style="--i:${index}"><b>${value}</b><span>${label}</span></div>`;
  }

  private _renderDays(t: Translate, days: number[]): TemplateResult {
    const top = Math.max(1, ...days);
    const hover = this._hover?.chart === "days" ? this._hover.index : null;
    const when = (index: number) => {
      const ago = days.length - 1 - index;
      return ago === 0 ? t("stats_today") : ago === 1 ? t("stats_yesterday") : t("stats_days_ago", { n: ago });
    };
    if (!days.some(Boolean)) return html`<p class="sub">${t("stats_empty")}</p>`;
    return html`<div>
      <div
        class="bars ${hover !== null ? "hovering" : ""}"
        style="grid-template-columns: repeat(${days.length}, minmax(0, 1fr))"
        @pointerleave=${() => (this._hover = null)}
      >
        ${days.map(
          (plays, index) =>
            html`<div
              class="bar ${plays ? "" : "empty"} ${hover === index ? "on" : ""}"
              aria-label="${when(index)}: ${t("stats_day_plays", { n: plays })}"
              @pointerenter=${() => (this._hover = { chart: "days", index })}
            >
              <i style="height:${(plays / top) * 100}%;--i:${index}"></i>
            </div>`,
        )}
        ${hover !== null
          ? html`<span class="tip" style="left:${((hover + 0.5) / days.length) * 100}%">
              ${when(hover)}: ${t("stats_day_plays", { n: days[hover] })}
            </span>`
          : nothing}
      </div>
      <div class="axis"><span>${when(0)}</span><span>${t("stats_today")}</span></div>
    </div>`;
  }

  private _renderRatings(t: Translate, ratings: number[]): TemplateResult {
    const top = Math.max(1, ...ratings);
    if (!ratings.some(Boolean)) return html`<p class="sub">${t("stats_empty")}</p>`;
    return html`<div class="ratings">
      ${[5, 4, 3, 2, 1].map(
        (stars, index) =>
          html`<div class="rating-row">
            <span class="label">${stars}${icon("star")}</span>
            <span class="track"><i style="width:${(ratings[stars] / top) * 100}%;--i:${index}"></i></span>
            <span class="count">${ratings[stars].toLocaleString(this.hass?.language)}</span>
          </div>`,
      )}
    </div>`;
  }

  private _renderList(title: string, songs: StatSong[], value: (song: StatSong) => string, hint?: string) {
    if (!songs.length) return nothing;
    return html`<div class="group">
      <h3>${title}</h3>
      ${hint ? html`<p class="sub">${hint}</p>` : nothing}
      <ol>
        ${songs.map(
          (song, index) =>
            html`<li class="mx-row-in" style="--i:${index}">
              <span class="pos">${index + 1}</span>
              <span class="text"><span>${song.title}</span><span class="by">${song.artists.join(", ")}</span></span>
              <span class="value">${value(song)}</span>
            </li>`,
        )}
      </ol>
    </div>`;
  }

  private _date(seconds: number | null): string {
    if (!seconds) return "";
    return new Date(seconds * 1000).toLocaleDateString(this.hass?.language, { day: "numeric", month: "short", year: "numeric" });
  }
}

if (!customElements.get("cloudless-mixtape-stats")) customElements.define("cloudless-mixtape-stats", MixtapeStats);
