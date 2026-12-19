// The history: every lasting change, who made it and where it came from, and taking changes back.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { translator, type Key, type Translate } from "./i18n";
import { icon, type IconName } from "./icons";
import { controls } from "./styles";
import { motionStyles } from "./motion";
import type { Change, Hass, Snapshot, UndoResult } from "./types";

const PAGE = 100;
const DAY_MS = 86400000;

type Range = "today" | "week" | "month" | "all";
const RANGES: Range[] = ["today", "week", "month", "all"];
const KINDS = ["rating", "library", "tag", "preset", "setting", "playlist", "link", "profile", "purge", "undo"] as const;
const ORIGINS = ["card", "voice", "action", "automation", "sync", "system", "undo", "legacy"] as const;

const KIND_ICONS: Record<string, IconName> = {
  rating: "star",
  library: "libAdd",
  preset: "tune",
  setting: "settings",
  playlist: "playlistAdd",
  link: "link",
  profile: "account",
  tag: "tag",
  purge: "trash",
  undo: "undo",
};

/** What a taking back asks about before it runs. */
interface Pending {
  title: string;
  /** Where the question shows: under the entry it is about, or under the filters for everything shown. */
  anchor: number | "shown";
  ids?: number[];
  filter?: Record<string, unknown>;
  /** For one entry: when it happened, to take back everything from then on instead. */
  at?: number;
  preview: UndoResult | null;
}

export class MixtapeHistory extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  @state() private _range: Range = "week";
  @state() private _kind = "";
  @state() private _origin = "";
  @state() private _everybody = false;
  /** Only the changes of one person, by Home Assistant user id. */
  @state() private _user = "";
  /** Who appeared in the history so far, to filter by. */
  @state() private _people = new Map<string, string>();
  /** Conflicts chosen one by one to take back all the same, by change id. */
  @state() private _forced = new Set<number>();
  /** A moment chosen freely, as the date input gives it. */
  @state() private _moment = "";
  @state() private _entries: Change[] | null = null;
  @state() private _more = false;
  @state() private _loading = false;
  @state() private _open = new Map<number, Change[] | null>();
  @state() private _pending: Pending | null = null;
  @state() private _busy = false;
  private _key = "";
  /** Where the question showed last, so it can fold away with its words in place. */
  private _lastAnchor: number | "shown" | null = null;
  /** The last question, kept while it folds away. */
  private _shown: Pending | null = null;

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        display: block;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .filters {
        display: grid;
        gap: 10px;
        margin-bottom: 12px;
      }
      .chips {
        flex-wrap: wrap;
      }
      .selects {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .selects select {
        flex: 1;
        min-width: 130px;
      }
      .moment {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .moment input {
        flex: 1;
        min-width: 180px;
        min-height: 36px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid var(--mx-line);
        background: rgba(255, 255, 255, 0.06);
        color: inherit;
        font: inherit;
        color-scheme: dark;
      }
      .conflicts {
        display: grid;
        gap: 4px;
        max-height: 220px;
        overflow-y: auto;
      }
      .conflict {
        display: flex;
        gap: 8px;
        align-items: center;
        font-size: 13.5px;
      }
      .warn {
        color: #ffb74d;
      }
      h4 {
        margin: 0;
        padding: 14px 0 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .entry {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        padding: 6px 0;
      }
      .entry > .ic {
        width: 20px;
        height: 20px;
        color: var(--mx-sub);
      }
      .text {
        display: grid;
        min-width: 0;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .what {
        font-size: 14px;
        font-weight: 550;
      }
      .how,
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .undone .what,
      .undone .how {
        text-decoration: line-through;
        text-decoration-color: rgba(255, 255, 255, 0.45);
      }
      .actions {
        display: flex;
        gap: 2px;
      }
      .icon-btn {
        width: 36px;
        height: 36px;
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
      .fold .ic {
        transform: rotate(-90deg);
        transition: transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
      }
      .fold.open .ic {
        transform: none;
      }
      .parts {
        margin: 0 0 6px 30px;
        padding-left: 10px;
        border-left: 2px solid var(--mx-line);
      }
      .parts .entry {
        grid-template-columns: minmax(0, 1fr);
        padding: 3px 0;
      }
      .confirm {
        display: grid;
        gap: 8px;
        margin: 6px 0 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .more {
        justify-self: center;
        margin-top: 10px;
      }
      .list {
        display: grid;
      }
    `,
  ];

  override updated(): void {
    this._load();
  }

  // ---------------------------------------------------------------- loading

  private _query(): Record<string, unknown> {
    const query: Record<string, unknown> = {};
    const since = this._since();
    if (since !== null) query.since = since;
    if (this._kind) query.kind = this._kind;
    if (this._origin) query.origin = this._origin;
    if (this._user) query.user_id = this._user;
    if (this._everybody) query.all = true;
    return query;
  }

  /** Everything from a moment on, as a way back to the state before it; of one person when filtered so. */
  private _sinceFilter(at: number): Record<string, unknown> {
    return { since: at, ...(this._user ? { user_id: this._user } : {}), ...(this._everybody ? { all: true } : {}) };
  }

  /** The start of the chosen time range, in Unix seconds; none for everything. */
  private _since(): number | null {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (this._range === "today") return Math.floor(today.getTime() / 1000);
    if (this._range === "week") return Math.floor((today.getTime() - 6 * DAY_MS) / 1000);
    if (this._range === "month") return Math.floor((today.getTime() - 29 * DAY_MS) / 1000);
    return null;
  }

  private _load(force = false): void {
    if (!this.hass) return;
    const key = JSON.stringify(this._query());
    if (key === this._key && !force) return;
    this._key = key;
    this._entries = null;
    this._open = new Map();
    void this._page(key, null);
  }

  private async _page(key: string, before: number | null): Promise<void> {
    this._loading = true;
    try {
      const page = await this.hass!.callWS<Change[]>({
        type: "cloudless_mixtape/changes",
        limit: PAGE,
        ...this._query(),
        ...(before ? { before_id: before } : {}),
      });
      if (key !== this._key) return;
      this._entries = before ? [...(this._entries ?? []), ...page] : page;
      const people = new Map(this._people);
      for (const entry of page) if (entry.user_id && entry.user_name) people.set(entry.user_id, entry.user_name);
      if (people.size !== this._people.size) this._people = people;
      this._more = page.length >= PAGE;
    } catch (err) {
      if (key === this._key) this._entries = this._entries ?? [];
      this._fail(err);
    } finally {
      if (key === this._key) this._loading = false;
    }
  }

  private async _toggle(entry: Change): Promise<void> {
    const open = new Map(this._open);
    if (open.has(entry.id)) {
      open.delete(entry.id);
      this._open = open;
      return;
    }
    open.set(entry.id, null);
    this._open = open;
    try {
      const parts = await this.hass!.callWS<Change[]>({
        type: "cloudless_mixtape/changes/parts",
        change_id: entry.id,
        ...(this._everybody ? { all: true } : {}),
      });
      this._open = new Map(this._open).set(entry.id, parts);
    } catch (err) {
      this._fail(err);
    }
  }

  // ----------------------------------------------------------------- render

  override render() {
    const t = translator(this.hass);
    const admin = !!this.hass?.user?.is_admin;
    const entries = this._entries;
    const bulk = this._range !== "all" || !!this._kind || !!this._origin || !!this._user;
    return html`
      <div class="filters">
        <div class="chips">
          ${RANGES.map(
            (range) =>
              html`<button class="pill ${this._range === range ? "on" : ""}" @click=${() => (this._range = range)}>
                <span>${t(`range_${range}` as Key)}</span>
              </button>`,
          )}
        </div>
        <div class="selects">
          <select aria-label=${t("filter_kind")} @change=${(event: Event) => (this._kind = (event.target as HTMLSelectElement).value)}>
            <option value="" ?selected=${!this._kind}>${t("all_kinds")}</option>
            ${KINDS.map((kind) => html`<option value=${kind} ?selected=${this._kind === kind}>${t(`kind_${kind}` as Key)}</option>`)}
          </select>
          <select aria-label=${t("filter_origin")} @change=${(event: Event) => (this._origin = (event.target as HTMLSelectElement).value)}>
            <option value="" ?selected=${!this._origin}>${t("all_origins")}</option>
            ${ORIGINS.map((origin) => html`<option value=${origin} ?selected=${this._origin === origin}>${t(`origin_${origin}` as Key)}</option>`)}
          </select>
          ${this._people.size > 1 || this._user
            ? html`<select aria-label=${t("filter_person")} @change=${(event: Event) => (this._user = (event.target as HTMLSelectElement).value)}>
                <option value="" ?selected=${!this._user}>${t("all_people")}</option>
                ${[...this._people].map(([id, name]) => html`<option value=${id} ?selected=${this._user === id}>${name}</option>`)}
              </select>`
            : nothing}
        </div>
        ${admin
          ? html`<div class="row">
              <span>${t("all_profiles")}</span>
              <button
                class="switch ${this._everybody ? "on" : ""}"
                role="switch"
                aria-checked=${this._everybody ? "true" : "false"}
                aria-label=${t("all_profiles")}
                @click=${() => (this._everybody = !this._everybody)}
              ></button>
            </div>`
          : nothing}
        ${bulk && entries?.length
          ? html`<div class="chips">
              <button class="pill" ?disabled=${this._busy} @click=${() => this._ask({ title: t("undo_shown"), anchor: "shown", filter: this._query() })}>
                ${icon("undo")}<span>${t("undo_shown")}</span>
              </button>
            </div>`
          : nothing}
        <div class="moment">
          <input
            type="datetime-local"
            aria-label=${t("undo_moment_pick")}
            .value=${this._moment}
            @change=${(event: Event) => (this._moment = (event.target as HTMLInputElement).value)}
          />
          <button class="pill quiet" ?disabled=${this._busy || !this._moment} @click=${this._askMoment}>
            ${icon("clock")}<span>${t("undo_moment")}</span>
          </button>
        </div>
        ${this._question(t, "shown")}
      </div>
      ${!entries
        ? html`<p class="sub">${t("loading")}</p>`
        : !entries.length
          ? html`<p class="sub mx-fade-in">${t("history_empty")}</p>`
          : html`<div class="list">
              ${this._days(t, entries)}
              ${this._more
                ? html`<button class="pill more" ?disabled=${this._loading} @click=${() => this._page(this._key, entries[entries.length - 1].id)}>
                    <span>${t(this._loading ? "loading" : "load_more")}</span>
                  </button>`
                : nothing}
            </div>`}
    `;
  }

  /** The question before taking back, at its place: it folds open there and stays in view. */
  private _question(t: Translate, anchor: number | "shown"): TemplateResult {
    const open = this._pending?.anchor === anchor;
    if (open) this._lastAnchor = anchor;
    return html`<cloudless-mixtape-fold
      data-anchor=${String(anchor)}
      .open=${open}
      .content=${() => (this._lastAnchor === anchor ? this._renderPending(t) : nothing)}
    ></cloudless-mixtape-fold>`;
  }

  private _days(t: Translate, entries: Change[]): TemplateResult[] {
    const groups = new Map<string, Change[]>();
    for (const entry of entries) {
      const label = this._dayLabel(t, entry.at);
      groups.set(label, [...(groups.get(label) ?? []), entry]);
    }
    return [...groups].map(
      ([label, items]) =>
        html`<h4>${label}</h4>
          ${repeat(
            items,
            (entry) => entry.id,
            (entry) => this._renderEntry(t, entry),
          )}`,
    );
  }

  private _dayLabel(t: Translate, at: number): string {
    const day = new Date(at * 1000);
    day.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - day.getTime()) / DAY_MS);
    if (diff === 0) return t("today");
    if (diff === 1) return t("yesterday");
    return day.toLocaleDateString(this.hass?.language, { weekday: "short", day: "numeric", month: "long" });
  }

  private _renderEntry(t: Translate, entry: Change): TemplateResult {
    const open = this._open.get(entry.id);
    const undone = !!entry.undone_by;
    const undoable =
      !undone && entry.kind !== "link" && entry.kind !== "purge" && !(entry.kind === "profile" && (entry.old === null || entry.new === null));
    const time = new Date(entry.at * 1000).toLocaleTimeString(this.hass?.language, { hour: "2-digit", minute: "2-digit" });
    const who = entry.user_name || t(`origin_${entry.origin}` as Key);
    const where = this._everybody && entry.profile_name ? ` · ${entry.profile_name}` : "";
    return html`<div class="entry mx-row-in ${undone ? "undone" : ""}">
        ${icon(KIND_ICONS[entry.kind] ?? "music")}
        <span class="text">
          <span class="what">${this._what(t, entry)}</span>
          <span class="how">${this._how(t, entry)}</span>
          <span class="by">${time} · ${who}${entry.user_name && entry.origin !== "card" ? ` (${t(`origin_${entry.origin}` as Key)})` : ""}${where}${undone ? ` · ${t("undone_mark")}` : ""}</span>
        </span>
        <span class="actions">
          ${entry.parts
            ? html`<button
                class="icon-btn fold ${open === undefined ? "" : "open"}"
                aria-expanded=${open === undefined ? "false" : "true"}
                aria-label=${t("show_parts", { n: entry.parts })}
                title=${t("show_parts", { n: entry.parts })}
                @click=${() => this._toggle(entry)}
              >
                ${icon("chevron")}
              </button>`
            : nothing}
          ${undoable
            ? html`<button class="icon-btn" aria-label=${t("undo_change")} title=${t("undo_change")} @click=${() => this._ask({ title: this._what(t, entry), anchor: entry.id, ids: [entry.id], at: entry.at })}>
                ${icon("undo")}
              </button>`
            : nothing}
        </span>
      </div>
      ${this._question(t, entry.id)}
      ${open !== undefined
        ? html`<div class="parts">
            ${open === null
              ? html`<p class="sub">${t("loading")}</p>`
              : open.map(
                  (part) => html`<div class="entry ${part.undone_by ? "undone" : ""}">
                    <span class="text"><span class="what">${this._what(t, part)}</span><span class="how">${this._how(t, part)}</span></span>
                  </div>`,
                )}
          </div>`
        : nothing}`;
  }

  /** The headline of an entry: what it is about. */
  private _what(t: Translate, entry: Change): string {
    if (entry.kind === "undo") return t("undo_entry", { n: entry.label || "0" });
    if (entry.kind === "setting") return t("kind_setting");
    if (entry.kind === "link" && entry.subject === "songs") return t("same_recordings", { n: entry.new?.merged ?? 0 });
    if (entry.kind === "purge") return t("purge_entry", { n: entry.new?.songs ?? entry.new?.deleted ?? entry.parts ?? 0 });
    if (entry.kind === "library" && entry.subject.startsWith("profile:")) {
      return entry.new?.copied_from !== undefined ? t("library_copied", { name: entry.label }) : t("kind_library");
    }
    return entry.label || t(`kind_${entry.kind}` as Key);
  }

  /** The line under it: what changed. */
  private _how(t: Translate, entry: Change): string {
    const old = entry.old ?? {};
    const now = entry.new ?? {};
    switch (entry.kind) {
      case "rating":
        return `${this._rating(t, entry.old)} → ${this._rating(t, entry.new)}`;
      case "library": {
        const songs = now.songs ?? old.songs;
        const into = now.in_library === true;
        return songs ? t(into ? "songs_in" : "songs_out", { n: songs }) : t(into ? "library_in" : "library_out");
      }
      case "preset":
        return t(entry.old === null ? "preset_created" : entry.new === null ? "preset_deleted" : "preset_changed");
      case "setting":
        return Object.keys(now)
          .map((key) => `${this._setting(t, key, old[key])} → ${this._setting(t, key, now[key])}`)
          .join(", ");
      case "playlist":
        return t("playlist_added", { n: (now.uris ?? []).length });
      case "link":
        if (entry.subject === "songs") return t("same_recordings_detail");
        return t("linked_with", { title: old.label ?? "" });
      case "profile":
        if (entry.subject.startsWith("user:")) return t("user_assigned");
        if (entry.old === null) return t("profile_created");
        if (entry.new === null) return t("profile_deleted");
        return `${old.name ?? ""} → ${now.name ?? ""}`;
      case "tag":
        return this._tagChange(t, entry);
      case "purge":
        return t("not_undoable");
      case "undo":
        return "";
      default:
        return "";
    }
  }

  /** A tag made, renamed or deleted; or the tags of a song, or of many songs at once. */
  private _tagChange(t: Translate, entry: Change): string {
    const old = entry.old ?? {};
    const now = entry.new ?? {};
    if (entry.subject.startsWith("tag:")) {
      if (entry.old === null) return t("tag_entry_created");
      if (entry.new === null) return t("tag_entry_deleted");
      const parts: string[] = [];
      if (old.name !== now.name) parts.push(`${old.name ?? ""} → ${now.name ?? ""}`);
      if (old.color !== now.color && now.color) parts.push(t(`color_${now.color}` as Key));
      if (old.shared !== now.shared && now.shared !== undefined) parts.push(now.shared ? t("tag_shared") : `${t("tag_shared")}: ${t("off")}`);
      return parts.join(", ");
    }
    if (Array.isArray(old.tags) || Array.isArray(now.tags)) {
      const before: string[] = (old.tags ?? []).map(String);
      const after: string[] = (now.tags ?? []).map(String);
      const added = after.filter((name) => !before.includes(name)).map((name) => `+${name}`);
      const taken = before.filter((name) => !after.includes(name)).map((name) => `−${name}`);
      return [...added, ...taken].join(" ") || "–";
    }
    const songs = now.songs ?? old.songs ?? entry.parts;
    return songs ? t("tag_entry_songs", { n: songs }) : "";
  }

  private _rating(t: Translate, value: Record<string, any> | null): string {
    if (!value) return t("unrated");
    const parts: string[] = [];
    if (value.rating !== null && value.rating !== undefined) parts.push(`★ ${(value.rating / 20).toLocaleString(this.hass?.language)}`);
    if (value.favorite) parts.push("♥");
    return parts.join(" ") || t("unrated");
  }

  private _setting(t: Translate, key: string, value: unknown): string {
    if (key === "rating_mode") return t(value === "stars" ? "mode_stars" : "mode_heart");
    if (key === "favorite_threshold") return t(value === 100 ? "threshold_100" : value === 60 ? "threshold_60" : "threshold_80");
    if (key === "half_stars") return `${t("half_stars")}: ${t(value ? "on" : "off")}`;
    return String(value);
  }

  // ------------------------------------------------------------ taking back

  private _renderPending(t: Translate): TemplateResult | typeof nothing {
    const pending = this._pending ?? this._shown;
    if (!pending) return nothing;
    const preview = pending.preview;
    if (!preview) return html`<div class="confirm"><span>${t("loading")}</span></div>`;
    const conflicts = preview.conflicts;
    const impossible = preview.impossible.length;
    const chosen = conflicts.filter((conflict) => this._forced.has(conflict.id)).length;
    const everyone = !!pending.filter?.all || (!!pending.ids && this._everybody);
    return html`<div class="confirm" role="alertdialog">
      <strong>${pending.title}</strong>
      <span>${preview.steps ? t("undo_will", { n: preview.steps }) : t("undo_nothing")}</span>
      ${everyone ? html`<span class="sub warn">${t("undo_all_profiles")}</span>` : nothing}
      ${conflicts.length
        ? html`<span class="sub">${t("undo_conflicts_pick", { n: conflicts.length })}</span>
            <div class="conflicts">
              ${conflicts.map(
                (conflict) => html`<label class="conflict">
                  <input
                    type="checkbox"
                    .checked=${this._forced.has(conflict.id)}
                    @change=${(event: Event) => this._force(conflict.id, (event.target as HTMLInputElement).checked)}
                  />
                  <span>${conflict.label || t("undo_conflict_unnamed")}</span>
                </label>`,
              )}
            </div>`
        : nothing}
      ${impossible ? html`<span class="sub">${t("undo_impossible", { n: impossible })}</span>` : nothing}
      ${preview.outside ? html`<span class="sub">${t("undo_outside")}</span>` : nothing}
      <div class="chips">
        ${preview.steps || chosen
          ? html`<button class="pill primary" ?disabled=${this._busy} @click=${() => this._undo(false)}>
              ${icon("undo")}<span>${t(conflicts.length && chosen < conflicts.length ? "undo_without_changed" : "undo_change")}</span>
            </button>`
          : nothing}
        ${conflicts.length && chosen < conflicts.length
          ? html`<button class="pill danger" ?disabled=${this._busy} @click=${() => this._undo(true)}><span>${t("undo_anyway")}</span></button>`
          : nothing}
        ${pending.ids && pending.at
          ? html`<button
              class="pill quiet"
              ?disabled=${this._busy}
              @click=${() => this._ask({ title: t("undo_from_here_title", { time: this._when(pending.at!) }), anchor: pending.anchor, filter: this._sinceFilter(pending.at!) }, true)}
            >
              ${icon("clock")}<span>${t("undo_from_here")}</span>
            </button>`
          : nothing}
        <button class="pill quiet" @click=${() => (this._pending = null)}>${t("cancel")}</button>
      </div>
    </div>`;
  }

  private _force(id: number, on: boolean): void {
    const forced = new Set(this._forced);
    if (on) forced.add(id);
    else forced.delete(id);
    this._forced = forced;
  }

  private _when(at: number): string {
    return new Date(at * 1000).toLocaleString(this.hass?.language, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  private _askMoment = (): void => {
    const at = Math.floor(new Date(this._moment).getTime() / 1000);
    if (!Number.isFinite(at)) return;
    const t = translator(this.hass);
    void this._ask({ title: t("undo_from_here_title", { time: this._when(at) }), anchor: "shown", filter: this._sinceFilter(at) }, true);
  };

  private async _ask(pending: Omit<Pending, "preview">, replace = false): Promise<void> {
    if (this._pending?.anchor === pending.anchor && !replace) {
      this._pending = null; // a second tap closes the question again
      return;
    }
    this._forced = new Set();
    this._pending = { ...pending, preview: null };
    this._shown = this._pending;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector(`[data-anchor="${pending.anchor}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
    );
    try {
      const preview = await this.hass!.callWS<UndoResult>(this._undoMessage(pending, false, true));
      // The question stays for the same changes only
      if (this._pending?.anchor === pending.anchor) {
        this._pending = { ...pending, preview };
        this._shown = this._pending;
        await this.updateComplete;
        this.renderRoot.querySelector(`[data-anchor="${pending.anchor}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    } catch (err) {
      this._pending = null;
      this._fail(err);
    }
  }

  private _undoMessage(pending: Omit<Pending, "preview">, force: boolean, preview: boolean): Record<string, unknown> {
    return {
      type: "cloudless_mixtape/changes/undo",
      ...(pending.ids ? { ids: pending.ids } : (pending.filter ?? {})),
      ...(this._everybody && pending.ids ? { all: true } : {}),
      force,
      ...(!force && !preview && this._forced.size ? { force_ids: [...this._forced] } : {}),
      preview,
    };
  }

  private async _undo(force: boolean): Promise<void> {
    const pending = this._pending;
    if (!pending || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass.callWS<UndoResult>(this._undoMessage(pending, force, false));
      this._pending = null;
      this._toast(result.failed.length ? t("undone_failed", { n: result.steps, failed: result.failed.length }) : t("undone_done", { n: result.steps }));
      this._load(true);
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
    }
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-history")) customElements.define("cloudless-mixtape-history", MixtapeHistory);
