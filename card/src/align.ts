// When Mixtape leads a library, its accounts at Music Assistant should hold no more than the library. This part
// says how many songs they hold beyond it and takes them out at Music Assistant on request. It also warns when
// Music Assistant takes whole albums or playlists into an account, the usual reason for such songs.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { serviceName, translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { controls } from "./styles";
import type { Hass, LeftSong, LibraryModeState, SyncAccount } from "./types";

/** Accounts Mixtape may change: read-only ones are left alone. */
const changeable = (account: SyncAccount) => account.effective_direction !== "read";

export class MixtapeAlign extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** The library's state; without one the part reads it itself. */
  @property({ attribute: false }) state: LibraryModeState | null = null;
  /** Also show the warnings about Music Assistant's settings. */
  @property({ type: Boolean }) warnings = false;

  @state() private _own: LibraryModeState | null = null;
  @state() private _asking = false;
  @state() private _busy = false;
  /** The songs still at a service, once asked for. */
  @state() private _left: LeftSong[] | null = null;
  @state() private _showLeft = false;
  private _loading = false;

  static override styles = [
    controls,
    css`
      :host {
        display: grid;
        gap: 8px;
        color: var(--mx-text);
      }
      :host([hidden]) {
        display: none;
      }
      p {
        margin: 0;
        font-size: 12.5px;
      }
      .sub {
        color: var(--mx-text-2, var(--secondary-text-color));
      }
      .warn {
        display: flex;
        align-items: flex-start;
        gap: 8px;
      }
      .warn .ic {
        flex: none;
        width: 18px;
        height: 18px;
        color: #ffcc80;
      }
      ul {
        margin: 0;
        padding-left: 18px;
        font-size: 12.5px;
        max-height: 320px;
        overflow: auto;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
    `,
  ];

  /** Read the state again, e.g. after an import. */
  async reload(): Promise<void> {
    if (!this.hass || this._loading) return;
    this._loading = true;
    try {
      this._own = await this.hass.callWS<LibraryModeState>({ type: "cloudless_mixtape/library_mode" });
    } catch {
      // Nothing to offer without an answer
    } finally {
      this._loading = false;
    }
  }

  override updated(): void {
    if (this.hass && !this.state && !this._own) void this.reload();
  }

  private get _state(): LibraryModeState | null {
    return this.state ?? this._own;
  }

  override willUpdate(): void {
    const state = this._state;
    this.hidden = !state || state.mode !== "mixtape" || (!this._extra(state) && !this._removing(state) && !this._leftCount(state) && !(this.warnings && state.accounts.some(changeable)));
  }

  private _extra(state: LibraryModeState): number {
    return state.accounts.filter(changeable).reduce((sum, account) => sum + (account.extra ?? 0), 0);
  }

  private _removing(state: LibraryModeState): number {
    return state.accounts.reduce((sum, account) => sum + (account.removing ?? 0), 0);
  }

  private _leftCount(state: LibraryModeState): number {
    return state.accounts.reduce((sum, account) => sum + (account.left ?? 0), 0);
  }

  private _warned(state: LibraryModeState): SyncAccount[] {
    return state.accounts.filter((account) => account.imports && (account.imports.album_tracks || account.imports.playlist_tracks.length));
  }

  override render() {
    const state = this._state;
    if (!state || this.hidden) return nothing;
    const t = translator(this.hass);
    const n = (value: number) => value.toLocaleString(this.hass?.language);
    const extra = this._extra(state);
    const removing = this._removing(state);
    const accounts = state.accounts.filter((account) => changeable(account) && (account.extra ?? 0) > 0);
    const where = accounts.map((account) => account.name || serviceName(t, account.provider)).join(", ");
    return html`
      ${this.warnings ? this._warned(state).map((account) => this._renderWarning(t, account)) : nothing}
      ${extra > 0 || (this.warnings && state.accounts.some(changeable))
        ? html`<p>${extra === 0 ? t("al_none") : extra === 1 ? t("al_extra_one", { where }) : t("al_extra", { n: n(extra), where })}</p>
            <p class="sub">${t("al_hint")}</p>
            ${this._asking
              ? html`<p class="warn">${icon("alert")}<span>${extra ? t("al_confirm", { n: n(extra) }) : t("al_confirm_catalog")}</span></p>
                  <div class="chips">
                    <button class="pill danger" ?disabled=${this._busy} @click=${this._align}>${icon("trash")}<span>${t("al_remove")}</span></button>
                    <button class="pill quiet" @click=${() => (this._asking = false)}>${t("cancel")}</button>
                  </div>`
              : html`<div class="chips">
                  <button class="pill" @click=${() => (this._asking = true)}>${icon("trash")}<span>${t("al_remove")}</span></button>
                </div>`}`
        : nothing}
      ${removing > 0 ? html`<p class="sub">${t("al_removing", { n: n(removing) })}</p>` : nothing}
      ${this._renderLeft(t, state)}
    `;
  }

  /** What the library removed but a service keeps: Music Assistant cannot delete there, so it is listed. */
  private _renderLeft(t: Translate, state: LibraryModeState): TemplateResult | typeof nothing {
    const left = this._leftCount(state);
    if (!left) return nothing;
    const n = (value: number) => value.toLocaleString(this.hass?.language);
    const names = state.accounts
      .filter((account) => (account.left ?? 0) > 0)
      .map((account) => account.name || serviceName(t, account.provider))
      .join(", ");
    return html`<p>${left === 1 ? t("al_left_one", { where: names }) : t("al_left", { n: n(left), where: names })}</p>
      <p class="sub">${t("al_left_hint", { where: names })}</p>
      <div class="chips">
        <button class="pill quiet" @click=${this._toggleLeft}>${t(this._showLeft ? "al_left_hide" : "al_left_show")}</button>
      </div>
      ${this._showLeft && this._left
        ? html`<ul>
            ${this._left.map((song) => html`<li>${song.title} – ${song.artists.join(", ")}${song.album ? html` <span class="sub">(${song.album})</span>` : nothing}</li>`)}
          </ul>`
        : nothing}`;
  }

  private _toggleLeft = async () => {
    if (this._showLeft) {
      this._showLeft = false;
      return;
    }
    if (!this.hass) return;
    try {
      this._left = await this.hass.callWS<LeftSong[]>({ type: "cloudless_mixtape/library_mode/left" });
      this._showLeft = true;
    } catch (err: any) {
      this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  };

  private _renderWarning(t: Translate, account: SyncAccount): TemplateResult {
    const name = account.name || serviceName(t, account.provider);
    const imports = account.imports!;
    return html`${imports.album_tracks ? html`<p class="warn">${icon("alert")}<span>${t("al_warn_albums", { name })}</span></p>` : nothing}
    ${imports.playlist_tracks.length
      ? html`<p class="warn">${icon("alert")}<span>${t("al_warn_playlists", { name, playlists: imports.playlist_tracks.join(", ") })}</span></p>`
      : nothing}`;
  }

  private _align = async () => {
    if (!this.hass || this._busy) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass.callWS<{ queued: number }>({ type: "cloudless_mixtape/library_mode/align" });
      this._asking = false;
      this._toast(result.queued ? t("al_started", { n: result.queued.toLocaleString(this.hass.language) }) : t("al_started_catalog"));
      this.dispatchEvent(new CustomEvent("mx-aligned", { bubbles: true, composed: true }));
      if (!this.state) await this.reload();
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  };

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-align")) customElements.define("cloudless-mixtape-align", MixtapeAlign);
