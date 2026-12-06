// Settings that live in the integration: the profile, how songs are rated, and for admins who is who.

import { LitElement, css, html, nothing } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Translate } from "./i18n";
import { controls } from "./styles";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { getPrefs, onPrefs, setPref, type Prefs } from "./prefs";
import type { Hass, MediaItem, ProfileInfo, ProfileUser, RatingSettings, Snapshot, UnlinkedSong } from "./types";
import { fmtTime } from "./util";

const SEARCH_DELAY = 350;

export class MixtapeSettings extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  @state() private _draft: RatingSettings | null = null;
  @state() private _changes: number | null = null;
  @state() private _busy = false;
  @state() private _unlinked: UnlinkedSong[] | null = null;
  @state() private _linking: number | null = null;
  @state() private _query = "";
  @state() private _found: MediaItem[] | null = null;
  @state() private _prefs: Prefs = getPrefs();
  @state() private _profiles: ProfileInfo[] | null = null;
  @state() private _users: ProfileUser[] | null = null;
  @state() private _name: string | null = null;
  @state() private _copySource: number | null = null;
  @state() private _deleting: ProfileInfo | null = null;
  private _stopPrefs?: () => void;
  private _profilesFor: string | null = null;

  private _searchTimer: number | undefined;
  private _loadingUnlinked = false;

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
      .songs {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .song {
        border-radius: 12px;
        padding: 6px 8px;
      }
      .song.open {
        background: rgba(255, 255, 255, 0.08);
      }
      .song-head {
        display: flex;
        align-items: center;
        gap: 10px;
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
      .mark {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .finder {
        display: grid;
        gap: 6px;
        padding-top: 8px;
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
    `,
  ];

  override render() {
    const t = translator(this.hass);
    const current = this.snapshot?.settings;
    if (!current) return html`<p class="sub">${t("not_ready")}</p>`;
    const admin = !!this.hass?.user?.is_admin;
    const draft = this._draft ?? current;
    const changed = JSON.stringify(draft) !== JSON.stringify(current);
    const profile = this.snapshot?.profile;
    return html`
      ${this._renderPrefs(t)} ${this._renderProfile(t)}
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
      <div class="group">
        <h3>${t("export")}</h3>
        <p class="sub">${t("export_hint")}</p>
        <div class="chips">
          <button class="pill" ?disabled=${this._busy} @click=${() => this._export("json")}>${icon("download")}<span>JSON</span></button>
          <button class="pill" ?disabled=${this._busy} @click=${() => this._export("csv")}>${icon("download")}<span>CSV</span></button>
        </div>
      </div>
      ${profile?.main === false
        ? nothing
        : html`<div class="group">
            <h3>${t("unlinked")}</h3>
            <p class="sub">${t("unlinked_hint")}</p>
            ${this._renderUnlinked()}
          </div>`}
      ${admin ? this._renderAdmin(t) : nothing}
    `;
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

  private _renderUnlinked() {
    const t = translator(this.hass);
    const songs = this._unlinked;
    if (!songs) return html`<p class="sub">${t("loading")}</p>`;
    if (!songs.length) return html`<p class="sub">${t("unlinked_none")}</p>`;
    const stars = this.snapshot?.settings.rating_mode === "stars";
    return html`<div class="songs">
      ${songs.map((song, index) => {
        const open = this._linking === song.id;
        return html`<div class="song mx-row-in ${open ? "open" : ""}" style="--i:${index}">
          <div class="song-head">
            <span class="song-text"><span>${song.title}</span><span class="by">${song.artists.join(", ")}${song.album ? ` · ${song.album}` : ""}</span></span>
            ${stars && song.rating !== null
              ? html`<span class="mark">${icon("star")}${(song.rating / 20).toLocaleString(this.hass?.language)}</span>`
              : song.favorite
                ? html`<span class="mark">${icon("heart")}</span>`
                : nothing}
            <button class="pill" @click=${() => this._startLink(song)}>${icon("link")}<span>${t("link_to")}</span></button>
          </div>
          <cloudless-mixtape-fold
            .open=${open}
            .content=${() => html`<div class="finder">
                <input
                  type="text"
                  inputmode="search"
                  placeholder=${t("link_search")}
                  aria-label=${t("link_search")}
                  .value=${this._query}
                  @input=${(event: Event) => this._search((event.target as HTMLInputElement).value)}
                />
                ${(this._found ?? []).map(
                  (item) =>
                    html`<button class="hit" @click=${() => this._link(song, item)}>
                      <span class="song-text"><span>${item.title}${item.version ? ` (${item.version})` : ""}</span><span class="by">${item.artists.join(", ")}${item.album ? ` · ${item.album}` : ""}</span></span>
                      <span class="sub">${item.duration ? fmtTime(item.duration) : ""}</span>
                    </button>`,
                )}
              </div>`}
          ></cloudless-mixtape-fold>
        </div>`;
      })}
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
      <div class="row">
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
    void this._loadUnlinked();
    this._stopPrefs = onPrefs(() => (this._prefs = getPrefs()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._searchTimer);
    this._stopPrefs?.();
  }

  private async _loadUnlinked(): Promise<void> {
    if (!this.hass || this._loadingUnlinked) return;
    this._loadingUnlinked = true;
    try {
      this._unlinked = await this.hass.callWS<UnlinkedSong[]>({ type: "cloudless_mixtape/unlinked" });
    } catch {
      this._unlinked = [];
    } finally {
      this._loadingUnlinked = false;
    }
  }

  override updated(): void {
    if (this._unlinked === null && this.hass) void this._loadUnlinked();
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

  private _startLink(song: UnlinkedSong): void {
    if (this._linking === song.id) {
      this._linking = null;
      return;
    }
    this._linking = song.id;
    this._search(`${song.artists[0] ?? ""} ${song.title}`.trim());
  }

  private _search(query: string): void {
    this._query = query;
    window.clearTimeout(this._searchTimer);
    if (query.trim().length < 2) {
      this._found = [];
      return;
    }
    this._searchTimer = window.setTimeout(async () => {
      try {
        const page = await this.hass!.callWS<{ items: MediaItem[] }>({
          type: "cloudless_mixtape/library/list",
          media_type: "track",
          search: query,
          limit: 12,
        });
        if (query === this._query) this._found = page.items;
      } catch {
        if (query === this._query) this._found = [];
      }
    }, SEARCH_DELAY);
  }

  private async _link(song: UnlinkedSong, item: MediaItem): Promise<void> {
    const t = translator(this.hass);
    try {
      await this.hass!.callWS({ type: "cloudless_mixtape/link", song_id: song.id, uri: item.uri });
      this._unlinked = (this._unlinked ?? []).filter((entry) => entry.id !== song.id);
      this._linking = null;
      this._toast(t("linked", { title: song.title }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    }
  }

  private async _export(format: "json" | "csv"): Promise<void> {
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass!.callWS<{ path: string; songs: number }>({ type: "cloudless_mixtape/export", format });
      this._toast(t("exported", { n: result.songs.toLocaleString(this.hass?.language), path: result.path }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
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
      await this.hass.callWS({ type: "cloudless_mixtape/settings/set", ...draft });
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
