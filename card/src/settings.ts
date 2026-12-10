// Settings that live in the integration: the profile, how songs are rated, and for admins who is who.

import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Translate } from "./i18n";
import { controls } from "./styles";
import { icon, type IconName } from "./icons";
import { motionStyles } from "./motion";
import { getPrefs, onPrefs, setPref, type Prefs } from "./prefs";
import "./follow";
import "./former";
import "./library-io";
import "./library-mode";
import type { OpenQuestionsDetail } from "./library-io";
import "./open-items";
import "./sources";
import "./tags";
import "./unavailable";
import type { UnavailableDetail } from "./unavailable";
import type { AutoExport, Grouping, Hass, LibraryMode, LibraryModeState, ProfileInfo, ProfileUser, RatingSettings, Snapshot, UnavailablePage } from "./types";

/** The parts of the library area that fold open. */
type LibraryPart = "import" | "export" | "auto" | "open" | "unavailable";

const GROUPINGS: Grouping[] = ["none", "edits", "all"];

/** The rating settings alone, as the integration takes them: the grouping of versions has a command of its own. */
function ratingPart(settings: RatingSettings): Pick<RatingSettings, "rating_mode" | "favorite_threshold" | "half_stars"> {
  return { rating_mode: settings.rating_mode, favorite_threshold: settings.favorite_threshold, half_stars: settings.half_stars };
}

export class MixtapeSettings extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  @state() private _draft: RatingSettings | null = null;
  @state() private _changes: number | null = null;
  @state() private _busy = false;
  @state() private _prefs: Prefs = getPrefs();
  @state() private _profiles: ProfileInfo[] | null = null;
  @state() private _users: ProfileUser[] | null = null;
  @state() private _name: string | null = null;
  @state() private _copySource: number | null = null;
  @state() private _deleting: ProfileInfo | null = null;
  @state() private _signingOut = false;
  /** The grouping just chosen, shown until the snapshot reports it. */
  @state() private _grouping: Grouping | null = null;
  /** Which parts of the library area are open. */
  @state() private _shown: Partial<Record<LibraryPart, boolean>> = {};
  /** The open questions shown only for one import, e.g. "import:12"; empty for all. */
  @state() private _openOrigin = "";
  @state() private _auto: AutoExport | null = null;
  /** Former songs from an old library and from a kept Mixtape library, as the library mode last told. */
  @state() private _oldLibrary = 0;
  @state() private _mixtapeLibrary = 0;
  /** Who leads the library, as the library mode last told; the snapshot's word comes first. */
  @state() private _mode: LibraryMode | null = null;
  /** Songs of the library that cannot play anywhere. */
  @state() private _nowhere = 0;
  private _autoLoaded = false;
  private _nowhereFor: string | null = null;
  private _stopPrefs?: () => void;
  private _profilesFor: string | null = null;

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
      .song-text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .song-text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song-text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .group-inner {
        display: grid;
        gap: 10px;
        padding-top: 4px;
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
      .row select {
        max-width: 55%;
      }
      .token {
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .token.soon {
        color: var(--mx-danger, #ff6b6b);
      }
      .badge {
        font-size: 12px;
        color: var(--mx-sub);
      }
      .entry {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
      }
      .entry .song-text {
        flex: 1;
      }
      .entry > .ic {
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .icon-btn {
        width: 40px;
        height: 40px;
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
      .segmented.grouping {
        display: flex;
        width: 100%;
      }
      .segmented.grouping button {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .open-entry {
        width: 100%;
        padding: 6px 0;
        text-align: left;
        border-radius: 10px;
      }
      .open-entry .song-text .by {
        white-space: normal;
      }
      .open-entry .count {
        flex: none;
        min-width: 22px;
        height: 22px;
        padding: 0 7px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .open-entry > .ic:last-child {
        width: 20px;
        height: 20px;
        transition: transform 0.2s;
      }
      .open-entry > .ic.turned {
        transform: rotate(180deg);
      }
      .library .part {
        padding: 2px 0 12px;
      }
    `,
  ];

  override render() {
    const t = translator(this.hass);
    const current = this.snapshot?.settings;
    if (!current) return html`<p class="sub">${t("not_ready")}</p>`;
    const admin = !!this.hass?.user?.is_admin;
    const draft = this._draft ?? current;
    const changed = JSON.stringify(ratingPart(draft)) !== JSON.stringify(ratingPart(current));
    const profile = this.snapshot?.profile;
    return html`
      ${this._renderApp(t)} ${this._renderPrefs(t)} ${this._renderProfile(t)}
      <div class="group">
        <h3>${t("rating_mode")}</h3>
        <div class="row">
          <span>${t("rating_mode")}</span>
          <div class="segmented">
            ${(["heart", "stars"] as const).map(
              (mode) =>
                html`<button class=${draft.rating_mode === mode ? "on" : ""} @click=${() => this._set({ rating_mode: mode })}>
                  ${t(`mode_${mode}`)}
                </button>`,
            )}
          </div>
        </div>
        ${draft.rating_mode === "stars"
          ? html`<div class="row">
                <span>${t("threshold")}</span>
                <div class="segmented">
                  ${([80, 100] as const).map(
                    (value) =>
                      html`<button
                        class=${draft.favorite_threshold === value ? "on" : ""}
                        @click=${() => this._set({ favorite_threshold: value })}
                      >
                        ${t(`threshold_${value}`)}
                      </button>`,
                  )}
                </div>
              </div>
              <div class="row">
                <span>${t("half_stars")}</span>
                <button
                  class="switch ${draft.half_stars ? "on" : ""}"
                  role="switch"
                  aria-checked=${draft.half_stars ? "true" : "false"}
                  aria-label=${t("half_stars")}
                  @click=${() => this._set({ half_stars: !draft.half_stars })}
                ></button>
              </div>`
          : nothing}
        ${profile ? html`<p class="sub">${t("rating_profile_hint", { name: profile.name })}</p>` : nothing}
        <cloudless-mixtape-fold
          .open=${changed}
          .content=${() => html`<div class="group-inner">
            <p class="sub">${this._changes === null ? "…" : this._changes ? t("changes", { n: this._changes }) : t("changes_none")}</p>
            <div class="chips">
              <button class="pill primary" ?disabled=${this._busy || this._changes === null} @click=${this._apply}>${t("apply")}</button>
              <button class="pill quiet" @click=${() => (this._draft = null)}>${t("cancel")}</button>
            </div>
          </div>`}
        ></cloudless-mixtape-fold>
      </div>
      ${this._renderVersions(t)} ${this._renderLibrary(t, admin)}
      <div class="group">
        <h3>${t("tags")}</h3>
        <p class="sub">${t("tags_hint")}</p>
        <cloudless-mixtape-tag-manager .hass=${this.hass} .tags=${this.snapshot?.tags}></cloudless-mixtape-tag-manager>
      </div>
      <div class="group">
        <h3>${t("follow_title")}</h3>
        <p class="sub">${t("follow_hint")}</p>
        <cloudless-mixtape-follow .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-follow>
      </div>
      <div class="group">
        <h3>${t("former")}</h3>
        <p class="sub">${t("former_hint")}</p>
        <cloudless-mixtape-former
          .hass=${this.hass}
          .snapshot=${this.snapshot}
          .oldLibrary=${this._oldLibrary}
          .mixtapeLibrary=${this._mixtapeLibrary}
        ></cloudless-mixtape-former>
      </div>
      ${admin ? this._renderToken(t) : nothing} ${admin ? this._renderAdmin(t) : nothing}
    `;
  }

  /** Versions of a song: how far they form one title, and the questions about probable duplicates. */
  private _renderVersions(t: Translate) {
    const reported = this.snapshot?.settings.grouping ?? "all";
    const grouping = this._grouping ?? reported;
    return html`<div class="group">
      <h3>${t("versions_heading")}</h3>
      <div class="field">
        <div class="head"><span>${t("grouping")}</span></div>
        <div class="segmented grouping" role="radiogroup" aria-label=${t("grouping")}>
          ${GROUPINGS.map(
            (level) =>
              html`<button role="radio" aria-checked=${grouping === level ? "true" : "false"} class=${grouping === level ? "on" : ""} ?disabled=${this._busy} @click=${() => this._setGrouping(level)}>
                ${t(`grouping_${level}`)}
              </button>`,
          )}
        </div>
      </div>
      <p class="sub">${t(`grouping_hint_${grouping}`)}</p>
    </div>`;
  }

  /** The library in and out: importing, exporting, the regular export (admins) and the open questions. */
  private _renderLibrary(t: Translate, admin: boolean) {
    const open = this.snapshot?.open_items ?? 0;
    const auto = this._auto;
    const mixtape = (this.snapshot?.settings.library_mode ?? this._mode) === "mixtape";
    const nowhere = this._nowhere;
    return html`<div class="group library">
      <h3>${t("lib_heading")}</h3>
      <cloudless-mixtape-library-mode
        .hass=${this.hass}
        .snapshot=${this.snapshot}
        .profiles=${this._profiles}
        @mx-library-mode=${this._onLibraryMode}
      ></cloudless-mixtape-library-mode>
      ${mixtape
        ? html`<cloudless-mixtape-sources .hass=${this.hass} .snapshot=${this.snapshot} .profiles=${this._profiles}></cloudless-mixtape-sources>`
        : nothing}
      ${this._libraryEntry("import", "upload", t("lib_import"), t("lib_import_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.import}
        .content=${() => html`<div class="part">
          <cloudless-mixtape-import .hass=${this.hass} .settings=${this.snapshot?.settings} @mx-open-questions=${this._onOpenQuestions}></cloudless-mixtape-import>
        </div>`}
      ></cloudless-mixtape-fold>
      ${this._libraryEntry("export", "download", t("export"), t("lib_export_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.export}
        .content=${() => html`<div class="part"><cloudless-mixtape-export .hass=${this.hass}></cloudless-mixtape-export></div>`}
      ></cloudless-mixtape-fold>
      ${admin
        ? html`${this._libraryEntry("auto", "clock", t("lib_auto"), auto ? t(auto.enabled ? "lib_auto_on" : "lib_auto_off") : "")}
            <cloudless-mixtape-fold
              .open=${!!this._shown.auto}
              .content=${() => html`<div class="part">
                <cloudless-mixtape-auto-export .hass=${this.hass} @mx-auto-export=${(event: CustomEvent<AutoExport>) => (this._auto = event.detail)}></cloudless-mixtape-auto-export>
              </div>`}
            ></cloudless-mixtape-fold>`
        : nothing}
      ${this._libraryEntry("open", "merge", t("open_items"), t("open_items_hint"), open)}
      <cloudless-mixtape-fold
        .open=${!!this._shown.open}
        .content=${() => html`<div class="part">
          <cloudless-mixtape-open-items
            .hass=${this.hass}
            .count=${open}
            .settings=${this.snapshot?.settings}
            .origin=${this._openOrigin}
            @mx-open-filter=${(event: CustomEvent<OpenQuestionsDetail>) => (this._openOrigin = event.detail.origin)}
          ></cloudless-mixtape-open-items>
        </div>`}
      ></cloudless-mixtape-fold>
      ${mixtape || nowhere > 0 || this._shown.unavailable
        ? html`${this._libraryEntry("unavailable", "block", t("unav_title"), t("unav_hint"), nowhere)}
            <cloudless-mixtape-fold
              .open=${!!this._shown.unavailable}
              .content=${() => html`<div class="part">
                <cloudless-mixtape-unavailable
                  .hass=${this.hass}
                  .snapshot=${this.snapshot}
                  @mx-unavailable=${(event: CustomEvent<UnavailableDetail>) => (this._nowhere = event.detail.nowhere)}
                ></cloudless-mixtape-unavailable>
              </div>`}
            ></cloudless-mixtape-fold>`
        : nothing}
    </div>`;
  }

  private _onLibraryMode = (event: CustomEvent<LibraryModeState>) => {
    const state = event.detail;
    this._oldLibrary = state.old_library ?? 0;
    this._mixtapeLibrary = state.mixtape_library ?? 0;
    this._mode = state.mode;
  };

  private _libraryEntry(part: LibraryPart, symbol: IconName, title: string, hint: string, count = 0) {
    const shown = !!this._shown[part];
    return html`<button class="entry open-entry" data-part=${part} aria-expanded=${shown ? "true" : "false"} @click=${() => (this._shown = { ...this._shown, [part]: !shown })}>
      ${icon(symbol)}
      <span class="song-text">
        <span>${title}</span>
        ${hint ? html`<span class="by">${hint}</span>` : nothing}
      </span>
      ${count ? html`<span class="count" aria-label=${String(count)}>${count.toLocaleString(this.hass?.language)}</span>` : nothing}
      ${icon("chevron", shown ? "turned" : "")}
    </button>`;
  }

  /** An import's questions: open them, only those, and bring them into view. */
  private _onOpenQuestions = (event: CustomEvent<OpenQuestionsDetail>) => {
    event.stopPropagation();
    this._openOrigin = event.detail.origin;
    this._shown = { ...this._shown, open: true };
    void this.updateComplete.then(() =>
      window.setTimeout(() => this.renderRoot.querySelector(".open-entry[data-part='open']")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80),
    );
  };

  private async _setGrouping(level: Grouping): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    const before = this._grouping;
    this._grouping = level;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/settings/grouping", level });
      this._toast(t("applied"));
    } catch (err: any) {
      this._grouping = before;
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    }
  }

  /** Inside the Mixtape app: who is signed in on this phone, and signing out. */
  private _renderApp(t: Translate) {
    const app = this.hass?.mixtape_app;
    if (!app) return nothing;
    return html`<div class="group">
      <h3>${t("app_title")}</h3>
      <div class="row"><span>${t("app_signed_in")}</span><span>${app.user ?? "?"}</span></div>
      <div class="row"><span>${t("app_server")}</span><span>${app.ha_url.replace(/^https?:\/\//, "")}</span></div>
      <div class="row"><span>${t("app_device")}</span><span>${app.device_name}</span></div>
      <cloudless-mixtape-fold
        .open=${this._signingOut}
        .content=${() => html`<div class="group-inner">
          <p>${t("app_sign_out_question")}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${this._signOut}>${t("app_sign_out")}</button>
            <button class="pill quiet" @click=${() => (this._signingOut = false)}>${t("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      ${this._signingOut ? nothing : html`<div class="chips"><button class="pill quiet" @click=${() => (this._signingOut = true)}>${t("app_sign_out")}</button></div>`}
    </div>`;
  }

  private _signOut = async () => {
    this._busy = true;
    try {
      await this.hass?.mixtape_app?.sign_out();
    } finally {
      this._busy = false;
      this._signingOut = false;
    }
  };

  /** For admins: until when Mixtape's token for Music Assistant works. */
  private _renderToken(t: Translate) {
    const expires = this.snapshot?.token_expires;
    if (!expires) return nothing;
    const days = Math.floor((expires - Date.now() / 1000) / 86400);
    const date = new Date(expires * 1000).toLocaleDateString(this.hass?.language, { day: "numeric", month: "long", year: "numeric" });
    const soon = days < 30;
    return html`<div class="group">
      <h3>${t("token_title")}</h3>
      <div class="row">
        <span>${t("token_valid_until")}</span>
        <span class="token ${soon ? "soon" : ""}">${date}</span>
      </div>
      ${soon ? html`<p class="sub">${t(days < 0 ? "token_expired" : "token_soon", { n: Math.max(days, 0) })}</p>` : nothing}
    </div>`;
  }

  /** The own profile: its name, what its library is, and taking over another profile's songs. */
  private _renderProfile(t: Translate) {
    const profile = this.snapshot?.profile;
    if (!profile) return nothing;
    const name = this._name ?? profile.name;
    const others = (this._profiles ?? []).filter((entry) => entry.id !== profile.id);
    const source = this._copySource ?? others.find((entry) => entry.main)?.id ?? others[0]?.id ?? null;
    return html`<div class="group">
      <h3>${t("profile")}</h3>
      <div class="name-row">
        <input
          type="text"
          maxlength="60"
          aria-label=${t("profile_name")}
          .value=${name}
          @input=${(event: Event) => (this._name = (event.target as HTMLInputElement).value)}
          @keydown=${(event: KeyboardEvent) => event.key === "Enter" && this._rename(profile.id, name)}
        />
        <button class="pill" ?disabled=${!name.trim() || name.trim() === profile.name} @click=${() => this._rename(profile.id, name)}>
          ${t("save")}
        </button>
      </div>
      <p class="sub">${t(profile.main ? "profile_hint_main" : "profile_hint_own")}</p>
      ${!profile.main && others.length
        ? html`<h3>${t("copy_library")}</h3>
            <p class="sub">${t("copy_library_hint")}</p>
            <div class="row">
              <span>${t("copy_from")}</span>
              <select @change=${(event: Event) => (this._copySource = Number((event.target as HTMLSelectElement).value))}>
                ${others.map((entry) => html`<option value=${entry.id} ?selected=${entry.id === source}>${entry.name}</option>`)}
              </select>
            </div>
            <div class="chips">
              <button class="pill" ?disabled=${this._busy || source === null} @click=${() => this._copy(source!, false)}>${t("copy_all")}</button>
              <button class="pill" ?disabled=${this._busy || source === null} @click=${() => this._copy(source!, true)}>
                ${icon("heart")}<span>${t("copy_favorites")}</span>
              </button>
            </div>`
        : nothing}
    </div>`;
  }

  /** For admins: who acts as which profile, the profiles themselves, and whom players play for. */
  private _renderAdmin(t: Translate) {
    const profiles = this._profiles;
    const users = this._users;
    if (!profiles || !users) return nothing;
    const players = (this.snapshot?.players ?? []).filter((player) => player.available || player.entity_id);
    const defaultOf = (playerId: string) => profiles.find((entry) => entry.default_players?.includes(playerId))?.id ?? null;
    const main = profiles.find((entry) => entry.main);
    return html`<div class="group">
      <h3>${t("profiles_admin")}</h3>
      <h3>${t("people")}</h3>
      <p class="sub">${t("people_hint")}</p>
      ${users.map(
        (user) => html`<div class="row">
          <span>${user.name}</span>
          <select @change=${(event: Event) => this._assign(user, (event.target as HTMLSelectElement).value)}>
            ${user.profile === null ? html`<option value="" selected>${t("not_used_yet")}</option>` : nothing}
            ${profiles.map((entry) => html`<option value=${entry.id} ?selected=${entry.id === user.profile}>${entry.name}</option>`)}
            <option value="new">${t("own_new_profile")}</option>
          </select>
        </div>`,
      )}
      <h3>${t("profiles_list")}</h3>
      ${profiles.map(
        (entry) => html`<div class="entry">
          ${icon("account")}
          <span class="song-text">
            <span>${entry.name}</span>
            <span class="by"
              >${[entry.main ? t("main_badge") : "", (entry.users ?? []).map((user) => user.name).join(", ") || (entry.main ? "" : t("not_used_yet"))]
                .filter(Boolean)
                .join(" · ")}</span
            >
          </span>
          ${entry.main
            ? nothing
            : html`<button class="icon-btn" aria-label=${t("delete")} title=${t("delete")} @click=${() => (this._deleting = entry)}>${icon("trash")}</button>`}
        </div>`,
      )}
      <cloudless-mixtape-fold
        .open=${!!this._deleting}
        .content=${() => html`<div class="group-inner">
          <p>${t("delete_profile_question", { name: this._deleting?.name ?? "" })}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${this._delete}>${icon("trash")}<span>${t("delete")}</span></button>
            <button class="pill quiet" @click=${() => (this._deleting = null)}>${t("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
      ${players.length
        ? html`<h3>${t("player_defaults")}</h3>
            <p class="sub">${t("player_defaults_hint")}</p>
            ${players.map(
              (player) => html`<div class="row">
                <span>${player.name}</span>
                <select @change=${(event: Event) => this._playerDefault(player.player_id, (event.target as HTMLSelectElement).value)}>
                  ${profiles.map(
                    (entry) =>
                      html`<option value=${entry.id} ?selected=${(defaultOf(player.player_id) ?? main?.id) === entry.id}>${entry.name}</option>`,
                  )}
                </select>
              </div>`,
            )}`
        : nothing}
    </div>`;
  }

  /** How the card behaves on this device: asking before removing, and what a full swipe does. */
  private _renderPrefs(t: Translate) {
    const prefs = this._prefs;
    return html`<div class="group">
      <h3>${t("prefs")}</h3>
      <div class="row">
        <span>${t("pref_confirm_remove")}</span>
        <button
          class="switch ${prefs.confirm_library_remove ? "on" : ""}"
          role="switch"
          aria-checked=${prefs.confirm_library_remove ? "true" : "false"}
          aria-label=${t("pref_confirm_remove")}
          @click=${() => setPref("confirm_library_remove", !prefs.confirm_library_remove)}
        ></button>
      </div>
      <div class="row">
        <span>${t("pref_swipe_right")}</span>
        <div class="segmented">
          ${(["end", "next"] as const).map(
            (value) =>
              html`<button class=${prefs.library_swipe_right === value ? "on" : ""} @click=${() => setPref("library_swipe_right", value)}>
                ${t(value === "end" ? "add_end" : "play_next")}
              </button>`,
          )}
        </div>
      </div>
      <div class="row" ?hidden=${!!this.hass?.mixtape_app}>
        <span>${t("this_device_is")}</span>
        <select @change=${(event: Event) => setPref("device_player", (event.target as HTMLSelectElement).value || null)}>
          <option value="" ?selected=${!prefs.device_player}>${t("this_device_auto")}</option>
          ${(this.snapshot?.players ?? [])
            .filter((player) => player.entity_id)
            .map(
              (player) =>
                html`<option value=${player.entity_id!} ?selected=${prefs.device_player === player.entity_id}>${player.name}</option>`,
            )}
        </select>
      </div>
      <div class="row">
        <span>${t("pref_room_headings")}</span>
        <button
          class="switch ${prefs.room_headings ? "on" : ""}"
          role="switch"
          aria-checked=${prefs.room_headings ? "true" : "false"}
          aria-label=${t("pref_room_headings")}
          @click=${() => setPref("room_headings", !prefs.room_headings)}
        ></button>
      </div>
      <p class="sub">${t("prefs_hint")}</p>
    </div>`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._stopPrefs = onPrefs(() => (this._prefs = getPrefs()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopPrefs?.();
  }

  override willUpdate(): void {
    // The chosen grouping shows ahead until the snapshot reports it
    if (this._grouping && this._grouping === this.snapshot?.settings.grouping) this._grouping = null;
  }

  override updated(): void {
    // The regular export's state, for the line under its entry
    if (this.hass?.user?.is_admin && !this._autoLoaded) {
      this._autoLoaded = true;
      this.hass
        .callWS<AutoExport>({ type: "cloudless_mixtape/export/auto" })
        .then((value) => (this._auto = this._auto ?? value))
        .catch(() => undefined);
    }
    // How many songs play nowhere, for the count beside their entry: again for another profile or mode
    const snapshot = this.snapshot;
    const modeStamp = snapshot?.profile ? `${snapshot.profile.id}|${snapshot.settings?.library_mode ?? ""}` : null;
    if (this.hass && modeStamp !== null && modeStamp !== this._nowhereFor) {
      this._nowhereFor = modeStamp;
      this.hass
        .callWS<UnavailablePage>({ type: "cloudless_mixtape/unavailable", limit: 1 })
        .then((page) => (this._nowhere = page.nowhere ?? 0))
        .catch(() => undefined);
    }
    // Profiles are read again when the own one changed, e.g. after a rename
    const profile = this.snapshot?.profile;
    const stamp = profile ? `${profile.id}|${profile.name}` : null;
    if (this.hass && stamp !== null && stamp !== this._profilesFor) {
      this._profilesFor = stamp;
      void this._loadProfiles();
    }
  }

  private async _loadProfiles(): Promise<void> {
    if (!this.hass) return;
    try {
      this._profiles = await this.hass.callWS<ProfileInfo[]>({ type: "cloudless_mixtape/profiles" });
      this._users = this.hass.user?.is_admin ? await this.hass.callWS<ProfileUser[]>({ type: "cloudless_mixtape/profiles/users" }) : null;
    } catch {
      this._profiles = this._profiles ?? [];
    }
  }

  private async _rename(profile: number, name: string): Promise<void> {
    const t = translator(this.hass);
    const clean = name.trim();
    if (!clean) return;
    try {
      await this.hass!.callWS({ type: "cloudless_mixtape/profiles/rename", target: profile, name: clean });
      this._name = null;
      this._toast(t("profile_saved"));
      void this._loadProfiles();
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    }
  }

  private async _copy(source: number, favoritesOnly: boolean): Promise<void> {
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass!.callWS<{ songs: number }>({
        type: "cloudless_mixtape/profiles/copy_library",
        source,
        favorites_only: favoritesOnly,
      });
      this._toast(t("copied", { n: result.songs.toLocaleString(this.hass?.language) }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private async _assign(user: ProfileUser, value: string): Promise<void> {
    if (!value) return;
    const t = translator(this.hass);
    try {
      this._profiles = await this.hass!.callWS<ProfileInfo[]>({
        type: "cloudless_mixtape/profiles/assign",
        user_id: user.user_id,
        target: value === "new" ? null : Number(value),
      });
      this._users = await this.hass!.callWS<ProfileUser[]>({ type: "cloudless_mixtape/profiles/users" });
      this._toast(t("profile_saved"));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
      void this._loadProfiles();
    }
  }

  private async _delete(): Promise<void> {
    const entry = this._deleting;
    if (!entry || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      this._profiles = await this.hass.callWS<ProfileInfo[]>({ type: "cloudless_mixtape/profiles/delete", target: entry.id });
      this._users = await this.hass.callWS<ProfileUser[]>({ type: "cloudless_mixtape/profiles/users" });
      this._deleting = null;
      this._toast(t("deleted_profile", { name: entry.name }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private async _playerDefault(playerId: string, value: string): Promise<void> {
    const t = translator(this.hass);
    const profiles = this._profiles ?? [];
    const target = Number(value);
    try {
      await this.hass!.callWS({
        type: "cloudless_mixtape/profiles/player_default",
        player_id: playerId,
        target: profiles.find((entry) => entry.id === target)?.main ? null : target,
      });
      this._toast(t("profile_saved"));
      void this._loadProfiles();
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    }
  }

  private async _set(change: Partial<RatingSettings>): Promise<void> {
    const draft = { ...(this._draft ?? this.snapshot!.settings), ...change };
    this._draft = draft;
    this._changes = null;
    try {
      const result = await this.hass!.callWS<{ changes: number }>({
        type: "cloudless_mixtape/settings/preview",
        rating_mode: draft.rating_mode,
        favorite_threshold: draft.favorite_threshold,
      });
      if (this._draft === draft) this._changes = result.changes;
    } catch {
      if (this._draft === draft) this._changes = 0;
    }
  }

  private async _apply(): Promise<void> {
    const draft = this._draft;
    if (!draft || !this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/settings/set", ...ratingPart(draft) });
      this._draft = null;
      this._toast(t("applied"));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-settings")) customElements.define("cloudless-mixtape-settings", MixtapeSettings);
