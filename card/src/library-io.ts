// The library in and out: exporting it as a file, the regular export at night, and importing what other apps know.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key, type Translate } from "./i18n";
import "./align";
import type { MixtapeAlign } from "./align";
import { icon, type IconName } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type {
  AutoExport,
  ExportContents,
  ExportFormat,
  ExportResult,
  Hass,
  ImportJob,
  ImportPreview,
  ImportRules,
  ImportStats,
  RatingSettings,
} from "./types";

const UPLOAD_URL = "/api/cloudless_mixtape/import";

/** What the song CSV leaves out, as the integration names it; the answer of an export says it again. */
const CSV_OMITTED = ["single_plays", "tag_details", "playlists", "presets", "profiles", "settings", "history"];

const DEFAULT_CONTENTS: ExportContents = {
  library: true,
  known: false,
  ratings: true,
  tags: true,
  plays: "sum",
  presets: true,
  followed: true,
  rules: true,
  settings: false,
};

const DEFAULT_RULES: ImportRules = { conflicts: "newer", plays: true, tags: true, blocked: true };

/** Fields of a table, in the order a person maps them; the first two are needed. */
const MAP_FIELDS = [
  "title",
  "artist",
  "album",
  "version",
  "duration",
  "isrc",
  "spotify",
  "apple_music",
  "url",
  "added",
  "rating",
  "loved",
  "plays",
  "skips",
  "last_played",
  "played_at",
  "ms_played",
  "playlist",
  "tags",
  "musicbrainz",
] as const;

/** Shared look of the panels: a box per step, lines of numbers, a small table. */
const ioStyles = css`
  :host {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    color: var(--mx-text);
  }
  p {
    margin: 0;
  }
  h4 {
    margin: 4px 0 0;
    font-size: 12px;
    font-weight: 650;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .box {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.05);
    border: 1px solid var(--mx-line);
  }
  .box-head {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14.5px;
    font-weight: 650;
  }
  .box-head > span {
    flex: 1;
    min-width: 0;
  }
  .box-head .ic {
    width: 22px;
    height: 22px;
    color: var(--mx-accent);
  }
  .field > .head {
    font-size: 14px;
  }
  .segmented.wide {
    display: flex;
    width: 100%;
  }
  .segmented.wide button {
    flex: 1 1 0;
    min-width: 0;
    padding: 0 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lines {
    display: grid;
    gap: 3px;
    font-size: 13.5px;
  }
  .lines .sub {
    font-size: 12.5px;
  }
  .path {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 11.5px;
    color: var(--mx-sub);
    overflow-wrap: anywhere;
  }
  .warn {
    display: flex;
    align-items: flex-start;
    gap: 8px;
  }
  .warn .ic {
    width: 18px;
    height: 18px;
    color: #ffcc80;
  }
  .error {
    color: var(--mx-danger, #ff8a80);
    font-size: 13px;
  }
  .spin {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13.5px;
  }
  .bar {
    flex: 1;
    height: 6px;
    border-radius: 3px;
    background: rgba(255, 255, 255, 0.12);
    overflow: hidden;
  }
  .bar > span {
    display: block;
    height: 100%;
    background: var(--mx-accent);
    transition: width 0.2s;
  }
  .dots::after {
    content: "";
    display: inline-block;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 2px solid var(--mx-sub);
    border-top-color: transparent;
    animation: mx-turn 0.8s linear infinite;
  }
  @keyframes mx-turn {
    to {
      transform: rotate(360deg);
    }
  }
  .row select {
    max-width: 58%;
  }
  .row input[type="text"] {
    max-width: 62%;
  }
`;

/** Bytes in words: "840 KB", "12,4 MB". */
function fmtSize(bytes: number, language: string | undefined): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024)).toLocaleString(language)} KB`;
  return `${(bytes / 1024 / 1024).toLocaleString(language, { maximumFractionDigits: 1 })} MB`;
}

function fmtDate(seconds: number, language: string | undefined, time = true): string {
  return new Date(seconds * 1000).toLocaleString(
    language,
    time ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "long", year: "numeric" },
  );
}

function errText(t: Translate, err: any): string {
  return t("failed", { detail: err?.message ?? String(err) });
}

function toast(element: HTMLElement, detail: { text: string; undo?: () => void; actions?: { label: string; run: () => void; primary?: boolean }[] }): void {
  element.dispatchEvent(new CustomEvent("mx-toast", { detail, bubbles: true, composed: true }));
}

/** A switch row, as the settings show them. */
function switchRow(label: string, on: boolean, change: (on: boolean) => void, disabled = false): TemplateResult {
  return html`<div class="row">
    <span>${label}</span>
    <button
      class="switch ${on ? "on" : ""}"
      role="switch"
      aria-checked=${on ? "true" : "false"}
      aria-label=${label}
      ?disabled=${disabled}
      @click=${() => change(!on)}
    ></button>
  </div>`;
}

// ---------------------------------------------------------------------------------------------- export

type FormatChoice = "oml" | "csv" | "csv_plays" | "playlists";
type PlaylistFormat = "jspf" | "m3u8" | "xspf";

/** Exporting by hand: the format, for OML what goes in, then the file to download. */
export class MixtapeExport extends LitElement {
  @property({ attribute: false }) hass?: Hass;

  @state() private _format: FormatChoice = "oml";
  @state() private _playlists: PlaylistFormat = "jspf";
  @state() private _contents: ExportContents = { ...DEFAULT_CONTENTS };
  @state() private _everyone = false;
  @state() private _packed = false;
  @state() private _busy = false;
  @state() private _result: ExportResult | null = null;

  static override styles = [controls, motionStyles, ioStyles];

  override render() {
    const t = translator(this.hass);
    const admin = !!this.hass?.user?.is_admin;
    const format = this._format;
    const contents = this._contents;
    const set = (change: Partial<ExportContents>) => this._change(() => (this._contents = { ...this._contents, ...change }));
    const choices: [FormatChoice, Key][] = [
      ["oml", "exp_f_oml"],
      ["csv", "exp_f_csv"],
      ["csv_plays", "exp_f_csv_plays"],
      ["playlists", "exp_f_playlists"],
    ];
    const lacks = (this._result?.omitted.length ? this._result.omitted : CSV_OMITTED).map((key) => t(`exp_omit_${key}` as Key)).join(", ");
    return html`
      <div class="field">
        <div class="head"><span>${t("exp_format")}</span></div>
        <div class="chips" role="radiogroup" aria-label=${t("exp_format")}>
          ${choices.map(
            ([value, key]) =>
              html`<button class="pill ${format === value ? "on" : ""}" role="radio" aria-checked=${format === value ? "true" : "false"} @click=${() => this._change(() => (this._format = value))}>
                ${t(key)}
              </button>`,
          )}
        </div>
      </div>
      <p class="sub">${t(`exp_hint_${format}` as Key)}</p>
      ${format === "csv" ? html`<p class="sub">${t("exp_lacks", { list: lacks })}</p>` : nothing}
      ${format === "playlists"
        ? html`<div class="row">
            <span>${t("exp_playlist_format")}</span>
            <div class="segmented">
              ${(["jspf", "m3u8", "xspf"] as const).map(
                (value) =>
                  html`<button class=${this._playlists === value ? "on" : ""} @click=${() => this._change(() => (this._playlists = value))}>${value.toUpperCase()}</button>`,
              )}
            </div>
          </div>`
        : nothing}
      ${format !== "csv_plays"
        ? html`<div class="field">
            <div class="head"><span>${t("exp_scope")}</span></div>
            <div class="segmented wide" role="radiogroup" aria-label=${t("exp_scope")}>
              ${([false, true] as const).map(
                (known) =>
                  html`<button role="radio" aria-checked=${contents.known === known ? "true" : "false"} class=${contents.known === known ? "on" : ""} @click=${() => set({ known })}>
                    ${t(known ? "exp_scope_known" : "exp_scope_library")}
                  </button>`,
              )}
            </div>
          </div>`
        : nothing}
      ${format === "oml"
        ? html`${switchRow(t("exp_ratings"), contents.ratings, (on) => set({ ratings: on }))} ${switchRow(t("exp_tags"), contents.tags, (on) => set({ tags: on }))}
            <div class="row">
              <span>${t("exp_plays")}</span>
              <div class="segmented">
                ${(["none", "sum", "all"] as const).map(
                  (value) => html`<button class=${contents.plays === value ? "on" : ""} @click=${() => set({ plays: value })}>${t(`exp_plays_${value}`)}</button>`,
                )}
              </div>
            </div>
            ${switchRow(t("exp_presets"), contents.presets, (on) => set({ presets: on }))}
            ${switchRow(t("exp_followed"), contents.followed, (on) => set({ followed: on }))} ${switchRow(t("exp_rules"), contents.rules, (on) => set({ rules: on }))}
            ${switchRow(t("exp_settings"), contents.settings, (on) => set({ settings: on }))}
            ${switchRow(t("exp_packed"), this._packed, (on) => this._change(() => (this._packed = on)))}`
        : nothing}
      ${admin ? switchRow(t("exp_everyone"), this._everyone, (on) => this._change(() => (this._everyone = on))) : nothing}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${this._export}>
          ${icon("save")}<span>${this._busy ? t("exp_working") : t("exp_go")}</span>
        </button>
      </div>
      ${this._result ? this._renderResult(t, this._result) : nothing}
    `;
  }

  private _renderResult(t: Translate, result: ExportResult): TemplateResult {
    const language = this.hass?.language;
    const counts = [
      result.songs ? t("exp_songs", { n: result.songs.toLocaleString(language) }) : "",
      result.plays ? t("exp_plays_n", { n: result.plays.toLocaleString(language) }) : "",
    ]
      .filter(Boolean)
      .join(" · ");
    return html`<div class="box mx-fade-in">
      <div class="box-head">${icon("check")}<span>${t("exp_done", { size: fmtSize(result.size, language) })}</span></div>
      <div class="lines">
        ${counts ? html`<span>${counts}</span>` : nothing}
        <span class="path">${t("exp_on_ha", { path: result.path })}</span>
      </div>
      <div class="chips">
        <button class="pill primary" @click=${() => void downloadExport(this, this.hass!, result.url, result.name)}>
          ${icon("download")}<span>${t("exp_download")}</span>
        </button>
      </div>
    </div>`;
  }

  /** Another choice: the file written before no longer matches it. */
  private _change(apply: () => void): void {
    apply();
    this._result = null;
  }

  private _export = async () => {
    if (!this.hass || this._busy) return;
    const t = translator(this.hass);
    const format: ExportFormat = this._format === "playlists" ? this._playlists : this._format;
    const message: Record<string, unknown> = { type: "cloudless_mixtape/export", format, contents: this._contents };
    if (this.hass.user?.is_admin && this._everyone) message.everyone = true;
    if (format === "oml" && this._packed) message.packed = true;
    this._busy = true;
    this._result = null;
    try {
      this._result = await this.hass.callWS<ExportResult>(message);
    } catch (err) {
      toast(this, { text: errText(t, err) });
    } finally {
      this._busy = false;
    }
  };
}

/** Download an export: through a signed address, else with the token and a blob. */
export async function downloadExport(from: HTMLElement, hass: Hass, url: string, name: string): Promise<void> {
  const save = (href: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = name;
    link.rel = "noopener";
    link.style.display = "none";
    document.body.append(link);
    link.click();
    link.remove();
  };
  try {
    const signed = await hass.callWS<{ path: string }>({ type: "auth/sign_path", path: url, expires: 300 });
    save(hass.hassUrl(signed.path));
    return;
  } catch {
    // Without signing, the file comes with the token
  }
  try {
    if (!hass.fetchWithAuth) throw new Error("no fetch");
    const response = await hass.fetchWithAuth(url);
    if (!response.ok) throw new Error(String(response.status));
    const blob = URL.createObjectURL(await response.blob());
    save(blob);
    window.setTimeout(() => URL.revokeObjectURL(blob), 60000);
  } catch (err) {
    toast(from, { text: errText(translator(hass), err) });
  }
}

// ---------------------------------------------------------------------------------------- regular export

/** The regular export at night (admins): on or off, how many files stay, where they go, and a run now. */
export class MixtapeAutoExport extends LitElement {
  @property({ attribute: false }) hass?: Hass;

  @state() private _state: AutoExport | null = null;
  @state() private _folder: string | null = null;
  @state() private _keep: string | null = null;
  @state() private _folderError = false;
  @state() private _busy = false;
  private _loaded = false;

  static override styles = [controls, motionStyles, ioStyles];

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._load();
    }
  }

  override render() {
    const t = translator(this.hass);
    const current = this._state;
    if (!current) return html`<p class="sub">${t("loading")}</p>`;
    const language = this.hass?.language;
    const folder = this._folder ?? current.folder;
    const keep = this._keep ?? String(current.keep);
    const files = current.files.length;
    return html`
      <p class="sub">${t("auto_hint")}</p>
      ${switchRow(t("auto_enabled"), current.enabled, (on) => void this._set({ enabled: on }), this._busy)}
      <div class="row">
        <span>${t("auto_keep")}</span>
        <input
          type="number"
          min="1"
          max="365"
          inputmode="numeric"
          aria-label=${t("auto_keep")}
          .value=${keep}
          @input=${(event: Event) => (this._keep = (event.target as HTMLInputElement).value)}
          @change=${this._saveKeep}
          @keydown=${(event: KeyboardEvent) => event.key === "Enter" && this._saveKeep()}
        />
      </div>
      ${switchRow(t("auto_monthly"), current.monthly, (on) => void this._set({ monthly: on }), this._busy)}
      <p class="sub">${t("auto_monthly_hint")}</p>
      ${switchRow(t("exp_everyone"), current.everyone, (on) => void this._set({ everyone: on }), this._busy)}
      <p class="sub">${t("auto_everyone_hint")}</p>
      <div class="field">
        <div class="head"><span>${t("auto_folder")}</span></div>
        <div class="row">
          <input
            type="text"
            style="max-width:none"
            spellcheck="false"
            autocomplete="off"
            aria-label=${t("auto_folder")}
            placeholder=${current.default_folder}
            .value=${folder}
            @input=${(event: Event) => {
              this._folder = (event.target as HTMLInputElement).value;
              this._folderError = false;
            }}
            @keydown=${(event: KeyboardEvent) => event.key === "Enter" && this._saveFolder()}
          />
          <button class="pill" ?disabled=${this._busy || folder.trim() === current.folder} @click=${this._saveFolder}>${t("save")}</button>
        </div>
        ${this._folderError ? html`<p class="error" role="alert">${t("auto_folder_not_allowed")}</p>` : html`<p class="sub">${t("auto_folder_hint")}</p>`}
      </div>
      <div class="row">
        <span>${t("auto_last")}</span>
        <span class="sub">${current.last ? fmtDate(current.last.at, language) : t("auto_never")}</span>
      </div>
      ${current.last || files
        ? html`<div class="lines">
            ${current.last ? html`<span class="path">${current.last.folder.replace(/\/$/, "")}/${current.last.name}</span>` : nothing}
            ${files ? html`<span class="sub">${files === 1 ? t("auto_file_one") : t("auto_files", { n: files.toLocaleString(language) })}</span>` : nothing}
          </div>`
        : nothing}
      <div class="chips">
        <button class="pill" ?disabled=${this._busy} @click=${this._run}>${icon("save")}<span>${t("auto_run")}</span></button>
      </div>
    `;
  }

  private async _load(): Promise<void> {
    try {
      this._show(await this.hass!.callWS<AutoExport>({ type: "cloudless_mixtape/export/auto" }));
    } catch (err) {
      toast(this, { text: errText(translator(this.hass), err) });
    }
  }

  private _show(value: AutoExport): void {
    this._state = value;
    this.dispatchEvent(new CustomEvent<AutoExport>("mx-auto-export", { detail: value, bubbles: true, composed: true }));
  }

  private async _set(change: Partial<Pick<AutoExport, "enabled" | "keep" | "monthly" | "folder" | "everyone">>): Promise<boolean> {
    if (!this.hass) return false;
    const t = translator(this.hass);
    this._busy = true;
    try {
      this._show(await this.hass.callWS<AutoExport>({ type: "cloudless_mixtape/export/auto/set", ...change }));
      toast(this, { text: t("auto_saved") });
      return true;
    } catch (err: any) {
      if (err?.code === "folder_not_allowed" || err?.message === "folder_not_allowed") this._folderError = true;
      else toast(this, { text: errText(t, err) });
      return false;
    } finally {
      this._busy = false;
    }
  }

  private _saveKeep = async () => {
    const current = this._state;
    if (this._keep === null || !current) return;
    const value = Math.round(Number(this._keep));
    if (!Number.isFinite(value) || value < 1 || value > 365 || value === current.keep) {
      this._keep = null;
      return;
    }
    if (await this._set({ keep: value })) this._keep = null;
  };

  private _saveFolder = async () => {
    const current = this._state;
    if (this._folder === null || !current) return;
    if (await this._set({ folder: this._folder.trim() })) this._folder = null;
  };

  private _run = async () => {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass.callWS<{ name: string }>({ type: "cloudless_mixtape/export/auto/run" });
      toast(this, { text: t("auto_ran", { name: result.name }) });
      this._show(await this.hass.callWS<AutoExport>({ type: "cloudless_mixtape/export/auto" }));
    } catch (err: any) {
      if (err?.code === "folder_not_allowed") this._folderError = true;
      toast(this, { text: errText(t, err) });
    } finally {
      this._busy = false;
    }
  };
}

// ---------------------------------------------------------------------------------------------- import

type SourceKey = "apple_file" | "csv" | "spotify" | "listens" | "oml";

interface Source {
  key: SourceKey;
  icon: IconName;
  accept: string;
  many: boolean;
  /** Only plays: ratings, conflicts and tags do not come up. */
  history: boolean;
}

const SOURCES: Source[] = [
  { key: "apple_file", icon: "music", accept: ".xml", many: false, history: false },
  { key: "csv", icon: "queue", accept: ".csv,.tsv,.txt,text/csv,text/plain", many: true, history: false },
  { key: "spotify", icon: "headphones", accept: ".zip,.json,application/zip,application/json", many: true, history: true },
  { key: "listens", icon: "chart", accept: "", many: true, history: true },
  { key: "oml", icon: "save", accept: "", many: false, history: false },
];

/** Sources that are not possible here, with why. */
const LATER: { title: Key; desc: Key }[] = [
  { title: "imp_src_apple_app", desc: "imp_src_apple_app_desc" },
  { title: "imp_src_apple_online", desc: "imp_src_later_desc" },
  { title: "imp_src_spotify_online", desc: "imp_src_later_desc" },
  { title: "imp_src_sync", desc: "imp_src_sync_desc" },
];

type Step = "rules" | "uploading" | "reading" | "mapping" | "preview" | "applying";

export interface OpenQuestionsDetail {
  /** "import:<job>", or "" for every question. */
  origin: string;
}

/** Importing: the sources, how values are taken over, the file, what it would change, and earlier imports. */
export class MixtapeImport extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) settings?: RatingSettings;

  @state() private _source: Source | null = null;
  @state() private _step: Step = "rules";
  @state() private _rules: ImportRules = { ...DEFAULT_RULES };
  @state() private _progress: number | null = null;
  @state() private _preview: ImportPreview | null = null;
  @state() private _mapping: Record<string, string> = {};
  @state() private _profile: string | null = null;
  @state() private _error: string | null = null;
  @state() private _jobs: ImportJob[] | null = null;
  @state() private _undoing: number | null = null;
  @state() private _busy = false;
  /** The files chosen, kept to send them again for another profile of an OML file. */
  private _files: File[] = [];
  private _upload: string | null = null;
  private _loaded = false;

  static override styles = [
    controls,
    motionStyles,
    ioStyles,
    css`
      .src {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        width: 100%;
        padding: 10px 12px;
        border-radius: 12px;
        text-align: left;
        background: rgba(255, 255, 255, 0.04);
        border: 1px solid transparent;
      }
      .src:not(:disabled):hover,
      .src:not(:disabled):focus-visible {
        background: rgba(255, 255, 255, 0.08);
        border-color: var(--mx-line);
      }
      .src > .ic {
        width: 22px;
        height: 22px;
        margin-top: 1px;
        color: var(--mx-accent);
      }
      .src:disabled > .ic,
      .src > .ic.turn {
        color: var(--mx-sub);
      }
      .src > .ic.turn {
        align-self: center;
        width: 18px;
        height: 18px;
        transform: rotate(-90deg);
        transition: transform 0.2s;
      }
      .src.on {
        background: rgba(255, 255, 255, 0.08);
        border-color: var(--mx-accent);
      }
      .src.on > .ic.turn {
        transform: none;
      }
      .src .text {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 2px;
      }
      .src .name {
        font-size: 14.5px;
        font-weight: 600;
      }
      .src .desc {
        font-size: 12.5px;
        color: var(--mx-sub);
        line-height: 1.35;
      }
      .src:disabled {
        opacity: 0.55;
      }
      .list {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
      }
      .table {
        overflow-x: auto;
        border-radius: 10px;
        border: 1px solid var(--mx-line);
      }
      table {
        border-collapse: collapse;
        font-size: 12px;
        min-width: 100%;
      }
      th,
      td {
        padding: 5px 8px;
        text-align: left;
        white-space: nowrap;
        max-width: 180px;
        overflow: hidden;
        text-overflow: ellipsis;
        border-bottom: 1px solid var(--mx-line);
      }
      th {
        color: var(--mx-sub);
        font-weight: 650;
      }
      tr:last-child td {
        border-bottom: 0;
      }
      .map {
        display: grid;
        gap: 2px;
      }
      .map .row > span b {
        color: var(--mx-accent);
      }
      .job {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        padding: 10px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.04);
      }
      .job-head {
        display: flex;
        align-items: baseline;
        justify-content: space-between;
        gap: 10px;
      }
      .job-head b {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 14px;
        font-weight: 600;
      }
      .state {
        flex: none;
        font-size: 11.5px;
        font-weight: 650;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .state.applied {
        color: var(--mx-accent);
      }
      .job .pill,
      .pill.small {
        min-height: 32px;
        padding: 0 12px;
        font-size: 13px;
      }
      input[type="file"] {
        display: none;
      }
    `,
  ];

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._loadJobs();
    }
  }

  override render() {
    const t = translator(this.hass);
    // Until something is uploaded the sources stay, so another one is a tap away
    const source = this._source;
    const choosing = !source || this._step === "rules";
    // After an import into a library Mixtape leads: what the accounts hold beyond it
    return html`<cloudless-mixtape-align .hass=${this.hass}></cloudless-mixtape-align>
      ${choosing ? this._renderSources(t, source) : this._renderFlow(t, source)} ${this._renderJobs(t)}`;
  }

  // ---- sources

  private _renderSources(t: Translate, chosen: Source | null): TemplateResult {
    return html`<div class="list">
      ${SOURCES.map((source) => {
        const on = source === chosen;
        return html`<button class="src ${on ? "on" : ""}" aria-expanded=${on ? "true" : "false"} @click=${() => (on ? void this._cancel() : this._pick(source))}>
            ${icon(source.icon)}
            <span class="text">
              <span class="name">${t(`imp_src_${source.key}` as Key)}</span>
              <span class="desc">${t(`imp_src_${source.key}_desc` as Key)}</span>
            </span>
            ${icon("chevron", "turn")}
          </button>
          ${on ? this._renderFlow(t, source, true) : nothing}`;
      })}
      ${LATER.map(
        (source) => html`<button class="src" disabled aria-disabled="true">
          ${icon("clock")}
          <span class="text">
            <span class="name">${t(source.title)}</span>
            <span class="desc">${t(source.desc)}</span>
          </span>
        </button>`,
      )}
    </div>`;
  }

  private _pick(source: Source): void {
    this._source = source;
    this._step = "rules";
    this._rules = { ...DEFAULT_RULES };
    this._error = null;
    this._preview = null;
    this._profile = null;
    this._files = [];
    this._upload = null;
  }

  // ---- the steps of one import

  /** The steps of an import; beside its source in the list it needs no head of its own. */
  private _renderFlow(t: Translate, source: Source, inList = false): TemplateResult {
    const step = this._step;
    const working = step === "uploading" || step === "reading" || step === "applying";
    return html`<div class="box mx-fade-in">
      ${inList
        ? nothing
        : html`<div class="box-head">
            ${icon(source.icon)}
            <span>${t(`imp_src_${source.key}` as Key)}</span>
            ${working ? nothing : html`<button class="pill quiet small" @click=${this._cancel}>${t("cancel")}</button>`}
          </div>`}
      ${step === "rules" ? this._renderRules(t, source) : nothing}
      ${step === "uploading"
        ? html`<div class="spin" role="status">
            ${this._progress === null
              ? html`<span class="dots"></span><span>${t("imp_uploading_plain")}</span>`
              : html`<span>${t("imp_uploading", { p: this._progress })}</span><span class="bar"><span style="width:${this._progress}%"></span></span>`}
          </div>`
        : nothing}
      ${step === "reading" ? html`<div class="spin" role="status"><span class="dots"></span><span>${t("imp_reading")}</span></div>` : nothing}
      ${step === "applying" ? html`<div class="spin" role="status"><span class="dots"></span><span>${t("imp_applying")}</span></div>` : nothing}
      ${step === "mapping" && this._preview ? this._renderMapping(t, this._preview) : nothing}
      ${step === "preview" && this._preview ? this._renderPreview(t, this._preview) : nothing}
      ${this._error ? html`<p class="error" role="alert">${this._error}</p>` : nothing}
    </div>`;
  }

  private _renderRules(t: Translate, source: Source): TemplateResult {
    const rules = this._rules;
    const set = (change: Partial<ImportRules>) => (this._rules = { ...this._rules, ...change });
    return html`
      ${source.history
        ? html`${switchRow(t("imp_rule_plays"), rules.plays, (on) => set({ plays: on }))}
            <p class="sub">${t("imp_history_only")}</p>`
        : html`<div class="field">
              <div class="head"><span>${t("imp_conflicts")}</span></div>
              <div class="segmented wide" role="radiogroup" aria-label=${t("imp_conflicts")}>
                ${(["newer", "ask"] as const).map(
                  (value) =>
                    html`<button role="radio" aria-checked=${rules.conflicts === value ? "true" : "false"} class=${rules.conflicts === value ? "on" : ""} @click=${() => set({ conflicts: value })}>
                      ${t(`imp_conflicts_${value}`)}
                    </button>`,
                )}
              </div>
            </div>
            <p class="sub">${t("imp_conflicts_hint")}</p>
            ${switchRow(t("imp_rule_plays"), rules.plays, (on) => set({ plays: on }))} ${switchRow(t("imp_rule_tags"), rules.tags, (on) => set({ tags: on }))}
            ${switchRow(t("imp_rule_blocked"), rules.blocked, (on) => set({ blocked: on }))}
            ${source.key === "oml" ? html`<p class="sub">${t("imp_oml_profiles")}</p>` : nothing}`}
      <input type="file" accept=${source.accept} ?multiple=${source.many} @change=${this._chosen} />
      <div class="chips">
        <button class="pill primary" @click=${() => this.renderRoot.querySelector<HTMLInputElement>("input[type=file]")?.click()}>
          ${icon("upload")}<span>${t(source.many ? "imp_pick_many" : "imp_pick")}</span>
        </button>
      </div>
    `;
  }

  private _renderMapping(t: Translate, preview: ImportPreview): TemplateResult {
    const info = preview.info;
    const columns = info.columns ?? [];
    const sample = (info.sample ?? []).slice(0, 5);
    const ready = !!this._mapping.title && !!this._mapping.artist;
    return html`
      <h4>${t("imp_map_title")}</h4>
      <p class="sub">${t("imp_map_hint")}</p>
      ${info.rows ? html`<p class="sub">${info.files.join(", ")} · ${t("imp_map_rows", { n: info.rows.toLocaleString(this.hass?.language) })}</p>` : nothing}
      ${sample.length
        ? html`<div class="table">
            <table>
              <thead>
                <tr>
                  ${columns.map((column) => html`<th>${column}</th>`)}
                </tr>
              </thead>
              <tbody>
                ${sample.map((row) => html`<tr>${columns.map((_, index) => html`<td title=${row[index] ?? ""}>${row[index] ?? ""}</td>`)}</tr>`)}
              </tbody>
            </table>
          </div>`
        : nothing}
      <div class="map">
        ${MAP_FIELDS.map((field) => {
          const needed = field === "title" || field === "artist";
          const label = t(`imp_field_${field}` as Key);
          return html`<div class="row">
            <span>${label}${needed ? html` <b aria-hidden="true">*</b>` : nothing}</span>
            <select
              aria-label=${label}
              @change=${(event: Event) => {
                const value = (event.target as HTMLSelectElement).value;
                const next = { ...this._mapping };
                if (value) next[field] = value;
                else delete next[field];
                this._mapping = next;
              }}
            >
              <option value="" ?selected=${!this._mapping[field]}>${t("imp_map_none")}</option>
              ${columns.map((column) => html`<option value=${column} ?selected=${this._mapping[field] === column}>${column}</option>`)}
            </select>
          </div>`;
        })}
      </div>
      <div class="chips">
        <button class="pill primary" ?disabled=${!ready || this._busy} @click=${() => void this._read()}>${t("imp_map_go")}</button>
      </div>
    `;
  }

  private _renderPreview(t: Translate, preview: ImportPreview): TemplateResult {
    const stats = preview.stats!;
    const info = preview.info;
    const profiles = info.profiles ?? [];
    const chosen = this._profile ?? profiles[0]?.id ?? "";
    const format = preview.format ?? info.format;
    const lines = statLines(t, stats, this.settings, this.hass?.language);
    const questions = stats.unsure + stats.missing + stats.outside + stats.conflicts;
    return html`
      <div class="lines">
        <span>${t(`imp_format_${format}` as Key)}</span>
        <span class="sub">${info.files.join(", ")}</span>
      </div>
      ${profiles.length > 1
        ? html`<div class="row">
            <span>${t("imp_source_profile")}</span>
            <select ?disabled=${this._busy} @change=${(event: Event) => void this._switchProfile((event.target as HTMLSelectElement).value)}>
              ${profiles.map((profile) => html`<option value=${profile.id} ?selected=${profile.id === chosen}>${profile.name || profile.id}</option>`)}
            </select>
          </div>`
        : nothing}
      <div class="lines">${lines.length ? lines.map((line) => html`<span>${line}</span>`) : html`<span>${t("imp_st_nothing")}</span>`}</div>
      ${questions
        ? html`<p class="sub">${questions === 1 ? t("imp_st_question_one") : t("imp_st_questions", { n: questions.toLocaleString(this.hass?.language) })}</p>`
        : nothing}
      ${stats.missing ? html`<p class="sub">${t("imp_st_search")}</p>` : nothing}
      ${(preview.warnings ?? []).map((warning) => html`<p class="sub warn">${icon("alert")}<span>${warning === "local_time" ? t("imp_warn_local_time") : warning}</span></p>`)}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy || !lines.length} @click=${this._apply}>${icon("check")}<span>${t("imp_apply")}</span></button>
        <button class="pill" ?disabled=${this._busy} @click=${this._discard}>${t("imp_discard")}</button>
      </div>
    `;
  }

  // ---- history

  private _renderJobs(t: Translate): TemplateResult | typeof nothing {
    const jobs = (this._jobs ?? []).filter((job) => job.job_id !== this._preview?.job_id);
    if (!jobs.length) return nothing;
    const language = this.hass?.language;
    return html`<h4>${t("imp_history")}</h4>
      <div class="list">
        ${jobs.map((job) => {
          const stats = job.stats;
          const numbers = [
            stats.sure ? t("imp_st_found", { n: stats.sure.toLocaleString(language) }) : "",
            stats.found_later ? t("imp_st_found_later", { n: stats.found_later.toLocaleString(language) }) : "",
            stats.ratings ? t("imp_st_ratings", { n: stats.ratings.toLocaleString(language) }) : "",
            stats.plays ? t("imp_st_plays", { n: stats.plays.toLocaleString(language) }) : "",
          ]
            .filter(Boolean)
            .join(" · ");
          return html`<div class="job">
            <div class="job-head">
              <b title=${job.name}>${job.name || t(`imp_format_${job.format}` as Key)}</b>
              <span class="state ${job.state}">${t(`imp_state_${job.state}`)}</span>
            </div>
            <span class="sub">${fmtDate(job.applied_at ?? job.created_at, language)} · ${t(`imp_format_${job.format}` as Key)}</span>
            ${numbers ? html`<span class="sub">${numbers}</span>` : nothing}
            ${job.questions ? html`<span class="sub">${job.questions === 1 ? t("imp_job_question_one") : t("imp_job_questions", { n: job.questions.toLocaleString(language) })}</span>` : nothing}
            ${job.questions || job.state !== "undone"
              ? html`<div class="chips">
                  ${job.questions ? html`<button class="pill" @click=${() => this._showQuestions(job.job_id)}>${t("imp_show_questions")}</button>` : nothing}
                  ${job.state === "applied" && this._undoing !== job.job_id
                    ? html`<button class="pill quiet" @click=${() => (this._undoing = job.job_id)}>${icon("undo")}<span>${t("imp_undo")}</span></button>`
                    : nothing}
                  ${job.state === "preview" ? html`<button class="pill quiet" ?disabled=${this._busy} @click=${() => void this._discardJob(job.job_id)}>${t("imp_discard")}</button>` : nothing}
                </div>`
              : nothing}
            <cloudless-mixtape-fold
              .open=${this._undoing === job.job_id}
              .content=${() => html`<div class="lines" style="gap:8px;padding-top:4px">
                <p>${t("imp_undo_question")}</p>
                <div class="chips">
                  <button class="pill danger" ?disabled=${this._busy} @click=${() => void this._undo(job.job_id)}>${icon("undo")}<span>${t("imp_undo")}</span></button>
                  <button class="pill quiet" @click=${() => (this._undoing = null)}>${t("cancel")}</button>
                </div>
              </div>`}
            ></cloudless-mixtape-fold>
          </div>`;
        })}
      </div>`;
  }

  // ---- actions

  private _cancel = async () => {
    const job = this._preview?.job_id;
    this._source = null;
    this._preview = null;
    this._files = [];
    this._upload = null;
    this._error = null;
    if (job) {
      try {
        await this.hass?.callWS({ type: "cloudless_mixtape/import/discard", job_id: job });
      } catch {
        // A preview left behind shows in the list and can go from there
      }
      void this._loadJobs();
    }
  };

  private _chosen = (event: Event) => {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;
    this._files = files;
    this._mapping = {};
    this._profile = null;
    void this._send();
  };

  /** Send the chosen files, then read them. */
  private async _send(sourceProfile?: string): Promise<void> {
    const t = translator(this.hass);
    this._error = null;
    this._step = "uploading";
    this._progress = null;
    try {
      this._upload = await this._post(this._files);
    } catch (err: any) {
      this._step = "rules";
      this._error = err?.status === 413 ? t("imp_too_large") : err?.status === 400 ? t("imp_no_file") : errText(t, err);
      return;
    }
    await this._read(sourceProfile);
  }

  /** The upload: with progress when the token is at hand, else through the frontend's own request. */
  private async _post(files: File[]): Promise<string> {
    const hass = this.hass!;
    const form = new FormData();
    for (const file of files) form.append("file", file, file.name);
    const fail = (status: number, text: string) => Object.assign(new Error(text || String(status)), { status });
    const auth = hass.auth;
    if (auth?.data?.access_token) {
      if (auth.expired && auth.refreshAccessToken) await auth.refreshAccessToken();
      return new Promise<string>((resolve, reject) => {
        const request = new XMLHttpRequest();
        request.open("POST", hass.hassUrl(UPLOAD_URL));
        request.setRequestHeader("Authorization", `Bearer ${auth.data.access_token}`);
        request.upload.onprogress = (event) => {
          if (event.lengthComputable) this._progress = Math.min(100, Math.round((event.loaded / event.total) * 100));
        };
        request.onload = () => {
          if (request.status >= 200 && request.status < 300) {
            try {
              resolve(JSON.parse(request.responseText).upload);
            } catch (err) {
              reject(err);
            }
          } else reject(fail(request.status, request.statusText));
        };
        request.onerror = () => reject(fail(0, "network"));
        request.send(form);
      });
    }
    if (!hass.fetchWithAuth) throw new Error("no upload");
    const response = await hass.fetchWithAuth(UPLOAD_URL, { method: "POST", body: form });
    if (!response.ok) throw fail(response.status, response.statusText);
    return ((await response.json()) as { upload: string }).upload;
  }

  /** Read the upload: a table may first ask for its columns, else the preview of a job. */
  private async _read(sourceProfile?: string): Promise<void> {
    if (!this.hass || !this._upload) return;
    const t = translator(this.hass);
    const message: Record<string, unknown> = { type: "cloudless_mixtape/import/preview", upload: this._upload, rules: this._rules };
    if (Object.keys(this._mapping).length) message.mapping = this._mapping;
    if (sourceProfile) message.source_profile = sourceProfile;
    this._step = "reading";
    this._error = null;
    this._busy = true;
    try {
      const preview = await this.hass.callWS<ImportPreview>(message);
      this._preview = preview;
      if (preview.job_id === null && preview.info.needs_mapping) {
        if (!Object.keys(this._mapping).length) this._mapping = { ...(preview.info.mapping ?? {}) };
        this._step = "mapping";
      } else {
        this._upload = null;
        this._step = "preview";
        void this._loadJobs();
      }
    } catch (err) {
      this._step = this._preview?.info.needs_mapping ? "mapping" : "rules";
      this._error = errText(t, err);
    } finally {
      this._busy = false;
    }
  }

  /** Another profile of an OML file: the preview was taken, so the file goes once more. */
  private async _switchProfile(profile: string): Promise<void> {
    const job = this._preview?.job_id;
    this._profile = profile;
    if (job) {
      try {
        await this.hass!.callWS({ type: "cloudless_mixtape/import/discard", job_id: job });
      } catch {
        // It stays as a preview in the list
      }
    }
    this._preview = null;
    await this._send(profile);
  }

  private _apply = async () => {
    const job = this._preview?.job_id;
    if (!this.hass || !job) return;
    const t = translator(this.hass);
    this._step = "applying";
    this._busy = true;
    try {
      const result = await this.hass.callWS<{ job_id: number; questions: number }>({ type: "cloudless_mixtape/import/apply", job_id: job });
      const questions = result.questions ?? 0;
      this._source = null;
      this._preview = null;
      this._files = [];
      toast(this, {
        text: questions === 0 ? t("imp_done") : questions === 1 ? t("imp_done_question_one") : t("imp_done_questions", { n: questions.toLocaleString(this.hass.language) }),
        undo: () => void this._undo(job),
        actions: questions ? [{ label: t("imp_show_questions"), run: () => this._showQuestions(job), primary: true }] : undefined,
      });
      void this._loadJobs();
      void this.renderRoot.querySelector<MixtapeAlign>("cloudless-mixtape-align")?.reload();
    } catch (err) {
      this._step = "preview";
      this._error = errText(t, err);
    } finally {
      this._busy = false;
    }
  };

  private _discard = async () => {
    const job = this._preview?.job_id;
    await this._cancel();
    if (job) toast(this, { text: translator(this.hass)("imp_discarded") });
  };

  private async _discardJob(job: number): Promise<void> {
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass!.callWS({ type: "cloudless_mixtape/import/discard", job_id: job });
      toast(this, { text: t("imp_discarded") });
    } catch (err) {
      toast(this, { text: errText(t, err) });
    } finally {
      this._busy = false;
    }
    void this._loadJobs();
  }

  private async _undo(job: number): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/import/undo", job_id: job });
      this._undoing = null;
      toast(this, { text: t("imp_undone") });
    } catch (err) {
      toast(this, { text: errText(t, err) });
    } finally {
      this._busy = false;
    }
    void this._loadJobs();
  }

  private _showQuestions(job: number): void {
    this.dispatchEvent(new CustomEvent<OpenQuestionsDetail>("mx-open-questions", { detail: { origin: `import:${job}` }, bubbles: true, composed: true }));
  }

  private async _loadJobs(): Promise<void> {
    if (!this.hass) return;
    try {
      const jobs = await this.hass.callWS<ImportJob[]>({ type: "cloudless_mixtape/import/jobs" });
      this._jobs = Array.isArray(jobs) ? jobs : [];
    } catch {
      this._jobs = this._jobs ?? [];
    }
  }
}

/** What an import does, in plain lines; nothing when it changes nothing. */
function statLines(t: Translate, stats: ImportStats, settings: RatingSettings | undefined, language: string | undefined): string[] {
  const n = (value: number) => value.toLocaleString(language);
  const lines: string[] = [];
  const found = [
    t("imp_st_found", { n: n(stats.sure) }),
    stats.unsure ? t("imp_st_unsure", { n: n(stats.unsure) }) : "",
    stats.missing ? t("imp_st_missing", { n: n(stats.missing) }) : "",
  ]
    .filter(Boolean)
    .join(" · ");
  const changes: string[] = [];
  if (stats.into_library) changes.push(t("imp_st_into_library", { n: n(stats.into_library) }));
  if (stats.outside) changes.push(t("imp_st_outside", { n: n(stats.outside) }));
  if (stats.ratings)
    changes.push(
      settings?.rating_mode === "heart" && stats.hearts
        ? `${t("imp_st_ratings", { n: n(stats.ratings) })}, ${t("imp_st_hearts", { n: n(stats.hearts) })}`
        : t("imp_st_ratings", { n: n(stats.ratings) }),
    );
  if (stats.conflicts) changes.push(t("imp_st_conflicts", { n: n(stats.conflicts) }));
  if (stats.plays || stats.plays_known)
    changes.push([t("imp_st_plays", { n: n(stats.plays) }), stats.plays_known ? t("imp_st_plays_known", { n: n(stats.plays_known) }) : ""].filter(Boolean).join(" · "));
  if (stats.counts) changes.push(t("imp_st_counts", { n: n(stats.counts) }));
  if (stats.added) changes.push(t("imp_st_added", { n: n(stats.added) }));
  if (stats.blocked) changes.push(t("imp_st_blocked", { n: n(stats.blocked) }));
  if (stats.tags) changes.push(t("imp_st_tags", { n: n(stats.tags) }));
  if (stats.playlists) changes.push(t("imp_st_playlists", { n: n(stats.playlists) }));
  if (!changes.length && !stats.unsure && !stats.missing) return [];
  lines.push(t("imp_st_entries", { n: n(stats.entries) }), found, ...changes);
  return lines;
}

if (!customElements.get("cloudless-mixtape-export")) customElements.define("cloudless-mixtape-export", MixtapeExport);
if (!customElements.get("cloudless-mixtape-auto-export")) customElements.define("cloudless-mixtape-auto-export", MixtapeAutoExport);
if (!customElements.get("cloudless-mixtape-import")) customElements.define("cloudless-mixtape-import", MixtapeImport);
