// The Mix tab: presets, the weighting, filters, and what the settings lead to.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import "./steady";

import { intervalWords, translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { controls } from "./styles";
import { glideHeight, motionStyles, smoothDetails } from "./motion";
import type { Hass, MediaPage, MixSettings, PlayerState, Preset, Preview, Snapshot, Tag } from "./types";
import { DAY, ageFactor, ageWords } from "./util";
import { byName, tagColor, tagStyles } from "./tags";
import { waitingToAsk, type Upcoming } from "./waiting";

const PREVIEW_DELAY = 350;
const APPLY_DELAY = 700;

/** What Rotation starts from without a preset: the defaults of the integration. */
const DEFAULT_MIX: MixSettings = {
  rating_strength: 1,
  date: "added",
  peak_days: 0,
  steepness: 1,
  curvature: -1,
  unrated_stars: 3,
  weight_favorite: 3,
  weight_other: 1,
  weight_new: 2,
  added_since: null,
  added_last_months: null,
  released_from: null,
  released_to: null,
  min_rating: null,
  include_unrated: true,
  genres: [],
  repeat_hours: 0,
  repeat_tracks: 0,
  artist_gap: 0,
  only_unrated: false,
  playlist: null,
  skip_learning: false,
  tags: [],
  tags_match: "any",
  tags_without: [],
};

const PEAKS = [0, 30, 182, 365, 730, 1826, 3652];
const ADDED_LAST = [null, 1, 3, 6, 12, 24, 60];
const REPEAT_HOURS = [0, 2, 6, 12, 24, 48, 168];

export class MixtapeMix extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;
  @property({ attribute: false }) player?: PlayerState;

  @state() private _draft: MixSettings | null = null;
  @state() private _presetId: number | null = null;
  @state() private _preview: Preview | null = null;
  @state() private _genres: string[] | null = null;
  @state() private _naming = false;
  @state() private _deleting = false;
  @state() private _busy = false;
  @state() private _playlists: { item_id: string; provider: string; name: string }[] | null = null;
  @state() private _curveAt: number | null = null;
  /** A fresh start that waits for the answer: replace the songs that wait, or start after them. */
  @state() private _waiting: { count: number; message: Record<string, unknown> } | null = null;

  private _adopted = "";
  private _applyTimer: number | undefined;
  private _previewTimer: number | undefined;
  private _previewFor = "";

  static override styles = [
    controls,
    motionStyles,
    tagStyles,
    css`
      .tags-filter {
        display: grid;
        gap: 8px;
        font-size: 14px;
      }
      .tags-body {
        display: grid;
        gap: 8px;
      }
      :host {
        display: block;
        color: var(--mx-text);
      }
      .state {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .state .what {
        min-width: 0;
        display: grid;
      }
      .state .name {
        font-size: 17px;
        font-weight: 650;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .preview {
        display: grid;
        gap: 6px;
      }
      .preview .line {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 12px;
        font-size: 14px;
      }
      .preview .line b {
        font-weight: 650;
      }
      .years {
        display: flex;
        gap: 8px;
        align-items: center;
      }
      .curve {
        display: grid;
        gap: 2px;
      }
      .curve .head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        min-height: 18px;
        font-size: 12.5px;
      }
      .curve svg {
        display: block;
        width: 100%;
        height: 76px;
        touch-action: pan-y;
        cursor: crosshair;
      }
      .curve .area {
        fill: color-mix(in srgb, var(--mx-accent) 22%, transparent);
      }
      .curve .line {
        fill: none;
        stroke: var(--mx-accent);
        stroke-width: 2px;
        stroke-linejoin: round;
      }
      .curve .cross {
        stroke: rgba(255, 255, 255, 0.55);
        stroke-width: 1px;
      }
      .curve .ticks {
        position: relative;
        height: 16px;
        font-size: 11px;
        color: var(--mx-sub);
      }
      .curve .ticks span {
        position: absolute;
        transform: translateX(-50%);
        white-space: nowrap;
      }
      .curve .ticks span:first-child {
        transform: none;
      }
      .curve .ticks span:last-child {
        transform: translateX(-100%);
      }
      .name-row {
        display: flex;
        gap: 8px;
      }
      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .confirm {
        display: grid;
        gap: 10px;
        margin-top: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
    `,
  ];

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._previewTimer);
    if (this._applyTimer !== undefined) {
      window.clearTimeout(this._applyTimer);
      this._applyTimer = undefined;
      void this._apply();
    }
  }

  /** Heights of the parts that change size, to let them glide to the new one. */
  private _heights = new Map<string, number>();

  private _measureParts(): void {
    this.renderRoot?.querySelectorAll<HTMLElement>("[data-glide]").forEach((element) => this._heights.set(element.dataset.glide!, element.offsetHeight));
  }

  override updated(changed: PropertyValues): void {
    smoothDetails(this.renderRoot, this);
    this.renderRoot.querySelectorAll<HTMLElement>("[data-glide]").forEach((element) => {
      const before = this._heights.get(element.dataset.glide!);
      if (before !== undefined && changed.size) glideHeight(element, before);
    });
  }

  override willUpdate(): void {
    this._measureParts();
    const rotation = this.player?.rotation;
    if (rotation) {
      // While the listener drags a slider, their own values stay
      const key = JSON.stringify([rotation.settings, rotation.preset_id]);
      if (key !== this._adopted && this._applyTimer === undefined) {
        this._adopted = key;
        this._draft = { ...rotation.settings };
        this._presetId = rotation.preset_id;
      }
    } else if (!this._draft && this.snapshot) {
      // The first preset, or the defaults when every preset was deleted
      const preset = this.snapshot.presets[0];
      this._draft = { ...DEFAULT_MIX, ...(preset?.settings ?? {}) };
      this._presetId = preset?.id ?? null;
    }
    if (this._draft) this._schedulePreview();
  }

  override render() {
    const t = translator(this.hass);
    const draft = this._draft;
    if (!this.snapshot || !draft) return html`<p class="sub">${t("not_ready")}</p>`;
    const running = !!this.player?.rotation;
    const preset = this.snapshot.presets.find((entry) => entry.id === this._presetId);
    const stars = this.snapshot.settings.rating_mode === "stars";

    return html`
      <div class="group">
        <div class="state">
          <div class="what">
            <span class="sub">${t(running ? "rotation_on" : "rotation_off")}</span>
            <span class="name">${preset?.name ?? t("rotation_custom")}</span>
          </div>
          <button class="pill ${running ? "" : "primary"}" ?disabled=${this._busy || !this.player} @click=${this._toggle}>
            ${icon(running ? "close" : "shuffle")}<span>${t(running ? "rotation_stop" : "rotation_start")}</span>
          </button>
        </div>
        <cloudless-mixtape-fold .open=${!!this._waiting} .content=${() => this._renderWaiting(t)}></cloudless-mixtape-fold>
        <div class="chips">
          ${this.snapshot.presets.map(
            (entry) =>
              html`<button class="pill ${entry.id === this._presetId ? "on" : ""}" @click=${() => this._choose(entry)}>
                <span>${entry.name}</span>
              </button>`,
          )}
          <button
            class="pill ${draft.only_unrated ? "on" : "quiet"}"
            title=${t("rating_round_hint")}
            ?disabled=${!this.player}
            @click=${this._ratingRound}
          >
            ${icon("star")}<span>${t("rating_round")}</span>
          </button>
        </div>
        <div class="row">
          <span>${t("source")}</span>
          ${this._renderSource(t)}
        </div>
      </div>

      <div class="group">
        <h3>${t("preview")}</h3>
        <div data-glide="preview">${this._renderPreview(t)}</div>
      </div>

      <div class="group">
        <h3>${t("weighting")}</h3>
        ${stars
          ? this._slider(t, "rating_strength", 0, 3, 0.25, "rating_strength_low", "rating_strength_high")
          : html`${this._slider(t, "weight_favorite", 0, 10, 0.5)} ${this._slider(t, "weight_other", 0, 10, 0.5)}
            ${this._slider(t, "weight_new", 0, 10, 0.5)}`}
        ${this._slider(t, "steepness", -2, 3, 0.25, "steepness_low", "steepness_high")} ${this._renderCurve(t)}
        <div class="row">
          <span>${t("date")}</span>
          <div class="segmented">
            ${(["added", "released"] as const).map(
              (value) =>
                html`<button class=${draft.date === value ? "on" : ""} @click=${() => this._set({ date: value })}>
                  ${t(`date_${value}`)}
                </button>`,
            )}
          </div>
        </div>
        <details>
          <summary><span>${t("details")}</span>${icon("chevron")}</summary>
          <div class="body">
            <div class="row">
              <span>${t("peak")}</span>
              ${this._select(
                PEAKS.map((days) => [String(days), days ? ago(t, days) : t("peak_now")]),
                String(nearest(PEAKS, draft.peak_days)),
                (value) => this._set({ peak_days: Number(value) }),
              )}
            </div>
            ${this._slider(t, "curvature", -3, 3, 0.5, "curvature_low", "curvature_high")}
            ${stars ? this._slider(t, "unrated_stars", 0.5, 5, 0.5) : nothing}
          </div>
        </details>
      </div>

      <div class="group">
        <h3>${t("filters")}</h3>
        <div class="row">
          <span>${t("added_last")}</span>
          ${this._select(
            ADDED_LAST.map((months) => [String(months ?? ""), months ? span(t, months) : t("all")]),
            String(draft.added_last_months ?? ""),
            (value) => this._set({ added_last_months: value ? Number(value) : null }),
          )}
        </div>
        ${stars
          ? html`<div class="row">
                <span>${t("min_rating")}</span>
                ${this._select(
                  [["", t("any")], ...[1, 2, 3, 4, 5].map((n) => [String(n * 20), "★".repeat(n)] as [string, string])],
                  String(draft.min_rating ?? ""),
                  (value) => this._set({ min_rating: value ? Number(value) : null }),
                )}
              </div>
              ${this._switch(t, "include_unrated")}`
          : nothing}
        ${this._switch(t, "only_unrated")}
        <div class="row">
          <span>${t("date_released")}</span>
          <div class="years">
            ${this._year(t, "released_from")}<span class="sub">–</span>${this._year(t, "released_to")}
          </div>
        </div>
        ${this._renderTags(t, draft)}
        <details @toggle=${this._loadGenres}>
          <summary>
            <span>${t("genres")}${draft.genres.length ? html` <span class="sub">(${draft.genres.length})</span>` : nothing}</span>
            ${icon("chevron")}
          </summary>
          <div class="body">
            <div class="chips">
              ${(this._genres ?? draft.genres).map(
                (genre) =>
                  html`<button class="pill ${draft.genres.includes(genre) ? "on" : ""}" @click=${() => this._genre(genre)}>
                    <span>${genre}</span>
                  </button>`,
              )}
            </div>
          </div>
        </details>
      </div>

      <div class="group">
        <h3>${t("options")}</h3>
        <div class="row">
          <span>${t("repeat_hours")}</span>
          ${this._select(
            REPEAT_HOURS.map((hours) => [String(hours), hours ? duration(t, hours) : t("off")]),
            String(nearest(REPEAT_HOURS, draft.repeat_hours)),
            (value) => this._set({ repeat_hours: Number(value) }),
          )}
        </div>
        <div class="row">
          <span>${t("artist_gap")}</span>
          <input
            type="number"
            min="0"
            max="50"
            .value=${String(draft.artist_gap)}
            @change=${(event: Event) => this._set({ artist_gap: Number((event.target as HTMLInputElement).value) || 0 })}
          />
        </div>
        ${this._switch(t, "skip_learning")}
        <p class="sub">${t("skip_learning_hint")}</p>
      </div>

      <div class="group" data-glide="save">
        ${keyed(this._naming ? "naming" : this._deleting ? "deleting" : "actions", html`<div class="mx-fade-in">${this._renderSave(t, preset)}</div>`)}
      </div>
    `;
  }

  // ------------------------------------------------------------------ pieces

  private _slider(t: Translate, key: keyof MixSettings & Key, min: number, max: number, step: number, low?: Key, high?: Key) {
    const value = Number(this._draft![key]);
    return html`<div class="field">
      <div class="head"><label for=${key}>${t(key)}</label><span class="sub">${value.toLocaleString(this.hass?.language)}</span></div>
      <cloudless-mixtape-steady class="steady">
        <input
          id=${key}
          type="range"
          min=${min}
          max=${max}
          step=${step}
          .value=${String(value)}
          @input=${(event: Event) => this._set({ [key]: Number((event.target as HTMLInputElement).value) })}
        />
      </cloudless-mixtape-steady>
      ${low && high ? html`<div class="ends"><span>${t(low)}</span><span>${t(high)}</span></div>` : nothing}
    </div>`;
  }

  private _select(options: [string, string][] | string[][], value: string, change: (value: string) => void) {
    return html`<select @change=${(event: Event) => change((event.target as HTMLSelectElement).value)}>
      ${options.map(([key, label]) => html`<option value=${key} ?selected=${key === value}>${label}</option>`)}
    </select>`;
  }

  private _switch(t: Translate, key: "include_unrated" | "only_unrated" | "skip_learning") {
    const on = this._draft![key];
    return html`<div class="row">
      <span>${t(key)}</span>
      <button
        class="switch ${on ? "on" : ""}"
        role="switch"
        aria-checked=${on ? "true" : "false"}
        aria-label=${t(key)}
        @click=${() => this._set({ [key]: !on })}
      ></button>
    </div>`;
  }

  private _year(t: Translate, key: "released_from" | "released_to") {
    const value = this._draft![key];
    return html`<input
      type="number"
      min="1900"
      max="2100"
      placeholder=${t("year_hint")}
      aria-label=${t(key)}
      .value=${value ? value.slice(0, 4) : ""}
      @change=${(event: Event) => {
        const year = (event.target as HTMLInputElement).value.trim();
        const valid = /^\d{4}$/.test(year);
        this._set({ [key]: valid ? (key === "released_from" ? `${year}-01-01` : `${year}-12-31`) : null });
      }}
    />`;
  }

  private _renderSource(t: Translate): TemplateResult {
    const chosen = this._draft!.playlist;
    const playlists = this._playlists ?? (chosen ? [chosen] : []);
    const key = (entry: { item_id: string; provider: string }) => `${entry.provider}|${entry.item_id}`;
    return html`<select
      aria-label=${t("source")}
      @focus=${this._loadPlaylists}
      @pointerdown=${this._loadPlaylists}
      @change=${(event: Event) => {
        const value = (event.target as HTMLSelectElement).value;
        this._set({ playlist: playlists.find((entry) => key(entry) === value) ?? null });
      }}
    >
      <option value="" ?selected=${!chosen}>${t("source_library")}</option>
      ${playlists.map(
        (entry) => html`<option value=${key(entry)} ?selected=${!!chosen && key(chosen) === key(entry)}>${entry.name}</option>`,
      )}
    </select>`;
  }

  private async _loadPlaylists(): Promise<void> {
    if (this._playlists || !this.hass) return;
    this._playlists = this._draft?.playlist ? [this._draft.playlist] : [];
    try {
      const page = await this.hass.callWS<MediaPage>({ type: "cloudless_mixtape/library/list", media_type: "playlist", limit: 200 });
      this._playlists = page.items.map((item) => ({ item_id: item.item_id, provider: item.provider, name: item.title }));
    } catch {
      /* the chosen playlist stays the only one */
    }
  }

  /** The weight against age as a line: how the steepness, the peak and the curve play together. */
  private _renderCurve(t: Translate): TemplateResult {
    const draft = this._draft!;
    const width = 300;
    const height = 76;
    const pad = 4;
    const minDays = 3;
    const maxDays = 20 * 365.25;
    const x = (days: number) => pad + ((Math.log(days) - Math.log(minDays)) / (Math.log(maxDays) - Math.log(minDays))) * (width - 2 * pad);
    const steps = 64;
    const points: [number, number, number][] = [];
    for (let i = 0; i <= steps; i++) {
      const days = Math.exp(Math.log(minDays) + (i / steps) * (Math.log(maxDays) - Math.log(minDays)));
      points.push([days, x(days), ageFactor(days * DAY, draft)]);
    }
    const top = Math.max(...points.map(([, , value]) => value)) || 1;
    const y = (value: number) => height - pad - (value / top) * (height - 2 * pad);
    const line = points.map(([, px, value], i) => `${i ? "L" : "M"}${px.toFixed(1)},${y(value).toFixed(1)}`).join("");
    const area = `${line}L${(width - pad).toFixed(1)},${height - pad}L${pad},${height - pad}Z`;
    const ticks: [number, string][] = [
      [7, t("age_now")],
      [365.25, ageWords(365.25, this.hass?.language ?? "en")],
      [5 * 365.25, ageWords(5 * 365.25, this.hass?.language ?? "en")],
      [maxDays, ageWords(maxDays, this.hass?.language ?? "en")],
    ];
    const hover = this._curveAt === null ? null : points[this._curveAt];
    const move = (event: PointerEvent) => {
      const box = (event.currentTarget as SVGElement).getBoundingClientRect();
      const fraction = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
      this._curveAt = Math.round(fraction * steps);
    };
    return html`<div class="curve">
      <div class="head"><span class="sub">${t("curve")}</span>
        <span class="sub">${hover
          ? t("curve_hover", {
              age: ageWords(hover[0], this.hass?.language ?? "en"),
              n: (hover[2] / top).toLocaleString(this.hass?.language, { maximumFractionDigits: 2 }),
            })
          : ""}</span>
      </div>
      <svg
        viewBox="0 0 ${width} ${height}"
        preserveAspectRatio="none"
        role="img"
        aria-label=${t("curve")}
        @pointermove=${move}
        @pointerdown=${move}
        @pointerleave=${() => (this._curveAt = null)}
      >
        <path class="area" d=${area}></path>
        <path class="line" d=${line} vector-effect="non-scaling-stroke"></path>
        ${hover
          ? html`<line class="cross" x1=${hover[1]} x2=${hover[1]} y1=${pad} y2=${height - pad} vector-effect="non-scaling-stroke"></line>`
          : nothing}
      </svg>
      <div class="ticks">
        ${ticks.map(([days, label]) => html`<span style="left:${(x(days) / width) * 100}%">${label}</span>`)}
      </div>
    </div>`;
  }

  private _renderPreview(t: Translate): TemplateResult {
    const preview = this._preview;
    if (!preview) return html`<p class="sub">…</p>`;
    if (!preview.songs) return html`<p class="sub">${t("preview_empty")}</p>`;
    const number = (value: number) => Math.round(value).toLocaleString(this.hass?.language);
    return html`<div class="preview">
      ${preview.groups.map(
        (group) =>
          html`<div class="line">
            <span>${t(`group_${group.group}`)} <span class="sub">· ${t("group_count", { n: number(group.songs) })}</span></span>
            <b>${intervalWords(t, group.interval_days) ?? ""}</b>
          </div>`,
      )}
      <span class="sub">${t("preview_songs", { n: number(preview.songs), p: number(preview.plays_per_day) })}</span>
    </div>`;
  }

  private _renderSave(t: Translate, preset: Preset | undefined) {
    if (this._naming) {
      return html`<form class="name-row" @submit=${this._saveNew}>
        <input type="text" name="name" maxlength="80" required placeholder=${t("preset_name")} aria-label=${t("preset_name")} />
        <button class="pill primary" ?disabled=${this._busy}>${t("save")}</button>
        <button class="pill quiet" type="button" @click=${() => (this._naming = false)}>${t("cancel")}</button>
      </form>`;
    }
    if (this._deleting && preset) {
      return html`<div class="row">
        <span>${t("delete_confirm", { name: preset.name })}</span>
        <div class="actions">
          <button class="pill danger" ?disabled=${this._busy} @click=${() => this._delete(preset)}>${t("delete")}</button>
          <button class="pill quiet" @click=${() => (this._deleting = false)}>${t("cancel")}</button>
        </div>
      </div>`;
    }
    const changed = !!preset && JSON.stringify(preset.settings) !== JSON.stringify(this._draft);
    return html`<div class="actions">
      <button class="pill" @click=${this._startNaming}>${t("save_preset")}</button>
      ${changed
        ? html`<button class="pill" ?disabled=${this._busy} @click=${() => this._update(preset!)}>
            <span>${t("update_preset", { name: preset!.name })}</span>
          </button>`
        : nothing}
      ${preset
        ? html`<button class="pill quiet danger" @click=${() => (this._deleting = true)}>${icon("trash")}<span>${t("delete_preset")}</span></button>`
        : nothing}
    </div>`;
  }

  // ----------------------------------------------------------------- actions

  private get _playerId(): string | undefined {
    return this.player?.player_id;
  }

  /** Change values. A preset that was changed by hand stays chosen, so it can be updated (see `_start`). */
  private _set(change: Partial<MixSettings>): void {
    this._draft = { ...this._draft!, ...change };
    if (this.player?.rotation) {
      window.clearTimeout(this._applyTimer);
      this._applyTimer = window.setTimeout(() => {
        this._applyTimer = undefined;
        void this._apply();
      }, APPLY_DELAY);
    }
  }

  private async _apply(): Promise<void> {
    if (!this._playerId || !this._draft || !this.hass) return;
    await this._call({ type: "cloudless_mixtape/rotation/start", player_id: this._playerId, ...this._start(this._draft) });
  }

  /** Only songs without a rating: start it, or switch it on in the running Rotation. */
  private async _ratingRound(): Promise<void> {
    if (!this._playerId || !this._draft) return;
    const settings = { ...this._draft, only_unrated: !this._draft.only_unrated };
    this._draft = settings;
    window.clearTimeout(this._applyTimer);
    this._applyTimer = undefined;
    const message = { type: "cloudless_mixtape/rotation/start", player_id: this._playerId, ...this._start(settings) };
    if (this.player?.rotation) await this._call(message);
    else if (settings.only_unrated) await this._startFresh(message);
  }

  /** Tags as a selection: with one of them or all of them, and without others. No weight, only in or out. */
  private _renderTags(t: Translate, draft: MixSettings): TemplateResult {
    const tags: Tag[] = [...(this.snapshot?.tags ?? [])].sort(byName);
    const withTags = draft.tags ?? [];
    const without = draft.tags_without ?? [];
    const chosen = withTags.length + without.length;
    // Tags that are gone stay counted until changed, so a preset does not quietly widen
    const shared = tags.some((tag) => tag.shared && (withTags.includes(tag.id) || without.includes(tag.id)));
    return html`<div class="tags-filter">
      <span>${t("mix_tags")}${chosen ? html` <span class="sub">(${chosen})</span>` : nothing}</span>
      <div class="tags-body">
        ${tags.length
          ? html`<div class="chips">
                ${tags.map((tag) => {
                  const state = withTags.includes(tag.id) ? "all" : without.includes(tag.id) ? "not" : "";
                  const label = state === "all" ? t("mix_tag_with", { name: tag.name }) : state === "not" ? t("mix_tag_without", { name: tag.name }) : tag.name;
                  return html`<button
                    class="tag-chip ${state}"
                    style="--tag:${tagColor(tag.color)}"
                    aria-label=${label}
                    title=${label}
                    @click=${() => this._tag(tag.id)}
                  >
                    <i class="dot"></i>${tag.shared ? icon("people", "shared-ic") : nothing}<span>${tag.name}</span>
                  </button>`;
                })}
              </div>
              <p class="sub">${t("mix_tags_hint")}</p>
              ${withTags.length >= 2
                ? html`<div class="row mx-fade-in">
                    <span>${t("mix_tags_match")}</span>
                    <div class="segmented">
                      ${(["any", "all"] as const).map(
                        (match) =>
                          html`<button class=${(draft.tags_match ?? "any") === match ? "on" : ""} @click=${() => this._set({ tags_match: match })}>
                            ${t(match === "any" ? "mix_tags_any" : "mix_tags_all")}
                          </button>`,
                      )}
                    </div>
                  </div>`
                : nothing}
              ${shared ? html`<p class="sub">${t("mix_tags_shared")}</p>` : nothing}`
          : html`<p class="sub">${t("mix_tags_none")}</p>`}
      </div>
    </div>`;
  }

  /** A tag goes from either to "with", to "without", and back to either. */
  private _tag(id: number): void {
    const withTags = this._draft!.tags ?? [];
    const without = this._draft!.tags_without ?? [];
    if (withTags.includes(id)) this._set({ tags: withTags.filter((entry) => entry !== id), tags_without: [...without, id] });
    else if (without.includes(id)) this._set({ tags_without: without.filter((entry) => entry !== id) });
    else this._set({ tags: [...withTags, id] });
  }

  private _genre(genre: string): void {
    const genres = this._draft!.genres;
    this._set({ genres: genres.includes(genre) ? genres.filter((entry) => entry !== genre) : [...genres, genre] });
  }

  private async _choose(preset: Preset): Promise<void> {
    window.clearTimeout(this._applyTimer);
    this._applyTimer = undefined;
    this._draft = { ...preset.settings };
    this._presetId = preset.id;
    this._deleting = this._naming = false;
    if (this.player?.rotation && this._playerId) {
      await this._call({ type: "cloudless_mixtape/rotation/start", player_id: this._playerId, preset: preset.id });
    }
  }

  private async _toggle(): Promise<void> {
    if (!this._playerId) return;
    if (this.player?.rotation) {
      window.clearTimeout(this._applyTimer);
      this._applyTimer = undefined;
      await this._call({ type: "cloudless_mixtape/rotation/stop", player_id: this._playerId });
      return;
    }
    await this._startFresh({ type: "cloudless_mixtape/rotation/start", player_id: this._playerId, ...this._start(this._draft!) });
  }

  /** Start Rotation anew. With a long list waiting after the current song, ask first what becomes of it. */
  private async _startFresh(message: Record<string, unknown>): Promise<void> {
    if (!this.hass || !this.player) return;
    this._busy = true;
    const count = await waitingToAsk(this.hass, this.player);
    this._busy = false;
    if (count) this._waiting = { count, message };
    else await this._call(message);
  }

  private async _answerWaiting(upcoming: Upcoming): Promise<void> {
    const waiting = this._waiting;
    this._waiting = null;
    if (waiting) await this._call({ ...waiting.message, upcoming });
  }

  /** The words of the question stay while it folds away after an answer. */
  private _lastWaiting: { count: number; message: Record<string, unknown> } | null = null;

  private _renderWaiting(t: Translate): TemplateResult | typeof nothing {
    if (this._waiting) this._lastWaiting = this._waiting;
    const waiting = this._waiting ?? this._lastWaiting;
    if (!waiting) return nothing;
    return html`<div class="confirm" role="alertdialog">
      <span>${t("waiting_question", { n: waiting.count })}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${() => this._answerWaiting("replace")}>${t("replace")}</button>
        <button class="pill" ?disabled=${this._busy} @click=${() => this._answerWaiting("keep")}>${t("start_after")}</button>
        <button class="pill quiet" @click=${() => (this._waiting = null)}>${t("cancel")}</button>
      </div>
    </div>`;
  }

  /**
   * What to send to start or change Rotation. A chosen preset goes along, so it stays chosen
   * after a change by hand and can be updated with it.
   */
  private _start(settings: MixSettings): { preset?: number; settings?: MixSettings } {
    const preset = this.snapshot?.presets.find((entry) => entry.id === this._presetId);
    if (!preset) return { settings };
    return JSON.stringify(preset.settings) === JSON.stringify(settings) ? { preset: preset.id } : { preset: preset.id, settings };
  }

  private async _startNaming(): Promise<void> {
    this._naming = true;
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLInputElement>('input[name="name"]')?.focus();
  }

  private async _saveNew(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const name = String(new FormData(event.target as HTMLFormElement).get("name") ?? "").trim();
    if (!name) return;
    const result = await this._call<{ preset_id: number }>({
      type: "cloudless_mixtape/presets/save",
      name,
      settings: this._draft,
    });
    if (result && result !== true) {
      this._naming = false;
      this._presetId = result.preset_id;
      this._toast(translator(this.hass)("saved"));
    }
  }

  private async _update(preset: Preset): Promise<void> {
    const result = await this._call({
      type: "cloudless_mixtape/presets/save",
      name: preset.name,
      settings: this._draft,
      preset_id: preset.id,
    });
    if (result) this._toast(translator(this.hass)("saved"));
  }

  private async _delete(preset: Preset): Promise<void> {
    await this._call({ type: "cloudless_mixtape/presets/delete", preset_id: preset.id });
    this._deleting = false;
    this._presetId = null;
  }

  private async _loadGenres(event: Event): Promise<void> {
    if (!(event.target as HTMLDetailsElement).open || this._genres || !this.hass) return;
    try {
      this._genres = await this.hass.callWS<string[]>({ type: "cloudless_mixtape/genres" });
    } catch {
      this._genres = [];
    }
  }

  private async _call<T = unknown>(message: Record<string, unknown>): Promise<T | true | undefined> {
    if (!this.hass) return undefined;
    this._busy = true;
    try {
      return ((await this.hass.callWS<T>(message)) ?? true) as T | true;
    } catch (err: any) {
      this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
      return undefined;
    } finally {
      this._busy = false;
    }
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }

  private _schedulePreview(): void {
    const key = JSON.stringify(this._draft);
    if (key === this._previewFor) return;
    this._previewFor = key;
    window.clearTimeout(this._previewTimer);
    this._previewTimer = window.setTimeout(async () => {
      if (!this.hass) return;
      try {
        const preview = await this.hass.callWS<Preview>({ type: "cloudless_mixtape/rotation/preview", settings: JSON.parse(key) });
        if (key === this._previewFor) this._preview = preview;
      } catch {
        /* the next change asks again */
      }
    }, PREVIEW_DELAY);
  }
}

// ------------------------------------------------------------------- wording

function nearest(values: number[], value: number): number {
  return values.reduce((best, entry) => (Math.abs(entry - value) < Math.abs(best - value) ? entry : best));
}

function span(t: Translate, months: number): string {
  if (months % 12 === 0) return months === 12 ? t("year") : t("years", { n: months / 12 });
  return months === 1 ? t("month") : t("months", { n: months });
}

function ago(t: Translate, days: number): string {
  return span(t, Math.max(1, Math.round(days / 30.44)));
}

function duration(t: Translate, hours: number): string {
  if (hours === 168) return t("week");
  return hours >= 48 ? t("days", { n: hours / 24 }) : t("hours", { n: hours });
}

if (!customElements.get("cloudless-mixtape-mix")) customElements.define("cloudless-mixtape-mix", MixtapeMix);
