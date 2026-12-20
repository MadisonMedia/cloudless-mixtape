// Who leads a profile's library: Music Assistant or Mixtape. Switching between them, and in Mixtape's case
// how each account of the profile is compared.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { serviceName, translator, type Key, type Translate } from "./i18n";
import "./align";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, LibraryMode, LibraryModeState, OnRemoved, ProfileInfo, Snapshot, SyncAccount, SyncDirection } from "./types";

type How = "take" | "empty" | "resume";
type OnlyMixtape = "add" | "keep" | "discard";
type OnlyBackend = "show" | "remove";

const DIRECTIONS: SyncDirection[] = ["read", "both", "mirror", "catalog"];
const ON_REMOVED: OnRemoved[] = ["report", "remove", "readd"];

/** Reading alone cannot put a song back at the service; mirroring takes nothing out of Mixtape. */
function fits(direction: SyncDirection, onRemoved: OnRemoved): boolean {
  return !(direction === "read" && onRemoved === "readd") && !(direction === "mirror" && onRemoved === "remove");
}

const defaultOnRemoved = (direction: SyncDirection): OnRemoved => (direction === "mirror" ? "readd" : "report");

export class MixtapeLibraryMode extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  @state() private _state: LibraryModeState | null = null;
  @state() private _switching = false;
  @state() private _how: How = "take";
  @state() private _onlyMixtape: OnlyMixtape = "keep";
  @state() private _onlyBackend: OnlyBackend = "show";
  /** Taking over: whether others go on playing from this profile's accounts. */
  @state() private _share: "everyone" | "some" | "none" = "everyone";
  @state() private _shareWith: Set<number> = new Set();
  /** All profiles, to ask whom to share with. */
  @property({ attribute: false }) profiles: ProfileInfo[] | null = null;
  @state() private _busy = false;
  /** The account whose settings are on their way. */
  @state() private _saving: string | null = null;
  private _stamp: string | null = null;

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        color: var(--mx-text);
      }
      :host([hidden]) {
        display: none;
      }
      p {
        margin: 0;
      }
      .panel {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
        padding: 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      h4 {
        margin: 2px 0 0;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .choices {
        display: grid;
        gap: 6px;
      }
      .choice {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        width: 100%;
        padding: 9px 12px;
        text-align: left;
        border-radius: 12px;
        border: 1px solid var(--mx-line);
        background: rgba(255, 255, 255, 0.03);
        transition:
          background-color 0.2s,
          border-color 0.2s;
      }
      .choice.on {
        border-color: var(--mx-accent);
        background: rgba(255, 255, 255, 0.08);
      }
      .choice .dot {
        flex: none;
        width: 18px;
        height: 18px;
        margin-top: 1px;
        border-radius: 50%;
        border: 2px solid var(--mx-sub);
      }
      .choice.on .dot {
        border-color: var(--mx-accent);
        background: radial-gradient(circle, var(--mx-accent) 0 42%, transparent 48%);
      }
      .choice .text {
        flex: 1;
        min-width: 0;
        display: grid;
        gap: 1px;
        font-size: 14px;
        font-weight: 600;
      }
      .choice .text .sub {
        font-size: 12.5px;
        font-weight: 400;
      }
      .choice.next {
        border-color: var(--mx-accent);
        border-style: dashed;
      }
      .choice:disabled {
        opacity: 0.55;
        cursor: default;
      }
      .leads .choice {
        padding: 12px 14px;
      }
      .leads .title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
      }
      .leads .active {
        padding: 1px 8px;
        border-radius: 999px;
        font-size: 11.5px;
        font-weight: 700;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .leads .go {
        margin-top: 4px;
        font-size: 13px;
        font-weight: 600;
        color: var(--mx-accent);
      }
      .account {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 6px;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .account .head {
        display: flex;
        align-items: center;
        gap: 10px;
      }
      .account .head .ic {
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .account .head .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .account .head .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .account .head .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .account .head .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .account .row select {
        max-width: 58%;
      }
      .account .row > span:first-child {
        font-size: 13.5px;
      }
      .account .sub {
        font-size: 12.5px;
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
      @media (max-width: 420px) {
        .account .row {
          flex-direction: column;
          align-items: stretch;
          gap: 4px;
        }
        .account .row select {
          max-width: none;
          width: 100%;
        }
      }
    `,
  ];

  override updated(): void {
    // Read again for another profile, after a switch, and when new questions hint at a sync
    const snapshot = this.snapshot;
    const stamp = snapshot ? `${snapshot.profile?.id ?? ""}|${snapshot.settings?.library_mode ?? ""}|${snapshot.open_items ?? 0}` : null;
    if (this.hass && stamp !== null && stamp !== this._stamp) {
      this._stamp = stamp;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      const found = await this.hass.callWS<LibraryModeState>({ type: "cloudless_mixtape/library_mode" });
      this._state = found;
      this.dispatchEvent(new CustomEvent<LibraryModeState>("mx-library-mode", { detail: found }));
    } catch {
      // Without an answer the part stays as it was; hidden when it never had one
    }
  }

  // ----------------------------------------------------------------- render

  override willUpdate(): void {
    // Only a profile that can switch, or whose library Mixtape leads, has something to see here
    const state = this._state;
    this.hidden = !state || !(state.can_switch || state.mode === "mixtape");
  }

  override render() {
    const state = this._state;
    if (!state || this.hidden) return nothing;
    const t = translator(this.hass);
    const mixtape = state.mode === "mixtape";
    return html`
      <h4>${t("lm_question")}</h4>
      <div class="choices leads" role="radiogroup" aria-label=${t("lm_question")}>
        ${this._renderLead(t, state, "ma")} ${this._renderLead(t, state, "mixtape")}
      </div>
      <cloudless-mixtape-fold
        .open=${this._switching}
        .content=${() => (this._state ? (this._state.mode === "mixtape" ? this._renderToMa(t, this._state) : this._renderToMixtape(t, this._state)) : nothing)}
      ></cloudless-mixtape-fold>
      ${mixtape ? this._renderAccounts(t, state) : nothing}
    `;
  }

  /** One of the two that can lead the library: the active one is marked, the other starts a switch to it. */
  private _renderLead(t: Translate, state: LibraryModeState, mode: LibraryMode): TemplateResult {
    const active = state.mode === mode;
    const next = !active && this._switching;
    const locked = !active && !state.can_switch;
    return html`<button
      class="choice ${active ? "on" : ""} ${next ? "next" : ""}"
      role="radio"
      aria-checked=${active ? "true" : "false"}
      aria-expanded=${active ? nothing : this._switching ? "true" : "false"}
      ?disabled=${this._busy || locked}
      @click=${() => (active ? (this._switching = false) : this._toggleSwitch())}
    >
      <span class="dot"></span>
      <span class="text">
        <span class="title">${t(mode === "mixtape" ? "lm_mixtape" : "lm_ma")} ${active ? html`<span class="active">${t("lm_active")}</span>` : nothing}</span>
        <span class="sub">${t(mode === "mixtape" ? "lm_hint_mixtape" : "lm_hint_ma")}</span>
        ${!active && !locked && !this._switching ? html`<span class="go">${t(mode === "mixtape" ? "lm_switch_to_mixtape" : "lm_switch_to_ma")}</span>` : nothing}
      </span>
    </button>`;
  }

  /** A choice with one line of what it means, as a radio button. */
  private _choice<T extends string>(current: T, value: T, title: string, hint: string, pick: (value: T) => void): TemplateResult {
    const on = current === value;
    return html`<button class="choice ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${() => pick(value)}>
      <span class="dot"></span>
      <span class="text"><span>${title}</span><span class="sub">${hint}</span></span>
    </button>`;
  }

  private _renderToMixtape(t: Translate, state: LibraryModeState): TemplateResult {
    const n = (value: number) => value.toLocaleString(this.hass?.language);
    const pick = (value: How) => (this._how = value);
    const how = this._how === "resume" && !state.saved ? "take" : this._how;
    return html`<div class="panel" role="group" aria-label=${t("lm_to_mixtape")}>
      <h4>${t("lm_to_mixtape")}</h4>
      <div class="choices" role="radiogroup" aria-label=${t("lm_to_mixtape")}>
        ${this._choice(how, "take", t("lm_take"), t("lm_take_hint", { n: n(state.songs) }), pick)}
        ${this._choice(how, "empty", t("lm_empty"), t("lm_empty_hint", { n: n(state.songs) }), pick)}
        ${state.saved > 0 ? this._choice(how, "resume", t("lm_resume"), t("lm_resume_hint", { n: n(state.saved) }), pick) : nothing}
      </div>
      <p class="sub">${t("lm_to_mixtape_note")}</p>
      ${this._renderShare(t)}
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${() => this._switch("mixtape", how)}>${icon("swap")}<span>${t("lm_switch_to_mixtape")}</span></button>
        <button class="pill quiet" @click=${() => (this._switching = false)}>${t("cancel")}</button>
      </div>
    </div>`;
  }

  /** Whether other profiles go on playing from the accounts: asked when it starts to matter. */
  private _renderShare(t: Translate): TemplateResult | typeof nothing {
    const own = this.snapshot?.profile?.id;
    const others = (this.profiles ?? []).filter((entry) => entry.id !== own);
    if (!others.length) return nothing;
    const pick = (value: "everyone" | "some" | "none") => (this._share = value);
    const toggle = (id: number) => {
      const next = new Set(this._shareWith);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      this._shareWith = next;
    };
    return html`<h4>${t("lm_share_title")}</h4>
      <div class="choices" role="radiogroup" aria-label=${t("lm_share_title")}>
        ${this._choice(this._share, "everyone", t("lm_share_everyone"), t("lm_share_everyone_hint"), pick)}
        ${this._choice(this._share, "some", t("lm_share_some"), t("lm_share_some_hint"), pick)}
        ${this._choice(this._share, "none", t("lm_share_none"), t("lm_share_none_hint"), pick)}
      </div>
      ${this._share === "some"
        ? html`<div class="chips">
            ${others.map(
              (entry) =>
                html`<button class="pill ${this._shareWith.has(entry.id) ? "primary" : "quiet"}" role="checkbox" aria-checked=${this._shareWith.has(entry.id) ? "true" : "false"} @click=${() => toggle(entry.id)}>${entry.name}</button>`,
            )}
          </div>`
        : nothing}
      <p class="sub">${t("lm_share_later")}</p>`;
  }

  private _renderToMa(t: Translate, state: LibraryModeState): TemplateResult {
    const n = (value: number) => value.toLocaleString(this.hass?.language);
    const first = state.accounts[0];
    const biggest = first ? first.name || serviceName(t, first.provider) : "";
    const pickMine = (value: OnlyMixtape) => (this._onlyMixtape = value);
    const pickTheirs = (value: OnlyBackend) => (this._onlyBackend = value);
    const same = !state.only_mixtape && !state.only_backend;
    return html`<div class="panel" role="group" aria-label=${t("lm_to_ma")}>
      <h4>${t("lm_to_ma")}</h4>
      <p class="sub">${same ? t("lm_counts_same") : t("lm_counts", { songs: n(state.songs), there: n(state.at_accounts) })}</p>
      ${state.only_mixtape > 0
        ? html`<h4>${t("lm_only_mixtape", { n: n(state.only_mixtape) })}</h4>
            <div class="choices" role="radiogroup" aria-label=${t("lm_only_mixtape", { n: n(state.only_mixtape) })}>
              ${biggest ? this._choice(this._onlyMixtape, "add", t("lm_om_add"), t("lm_om_add_hint", { name: biggest }), pickMine) : nothing}
              ${this._choice(this._onlyMixtape, "keep", t("lm_om_keep"), t("lm_om_keep_hint"), pickMine)}
              ${this._choice(this._onlyMixtape, "discard", t("lm_om_discard"), t("lm_om_discard_hint"), pickMine)}
            </div>`
        : nothing}
      ${state.only_backend > 0
        ? html`<h4>${t("lm_only_backend", { n: n(state.only_backend) })}</h4>
            <div class="choices" role="radiogroup" aria-label=${t("lm_only_backend", { n: n(state.only_backend) })}>
              ${this._choice(this._onlyBackend, "show", t("lm_ob_show"), t("lm_ob_show_hint"), pickTheirs)}
              ${this._choice(this._onlyBackend, "remove", t("lm_ob_remove"), t("lm_ob_remove_hint"), pickTheirs)}
            </div>`
        : nothing}
      <p class="sub">${t("lm_saved_note")}</p>
      <div class="chips">
        <button class="pill primary" ?disabled=${this._busy} @click=${() => this._switch("ma")}>${icon("swap")}<span>${t("lm_switch_to_ma")}</span></button>
        <button class="pill quiet" @click=${() => (this._switching = false)}>${t("cancel")}</button>
      </div>
    </div>`;
  }

  /** The profile's accounts in a library Mixtape leads: the direction of each, and what a song dropped there means. */
  private _renderAccounts(t: Translate, state: LibraryModeState): TemplateResult {
    const failed = state.failed_pushes;
    return html`<h4>${t("lm_accounts")}</h4>
      <cloudless-mixtape-align warnings .hass=${this.hass} .state=${state} @mx-aligned=${() => void this._load()}></cloudless-mixtape-align>
      ${state.accounts.map((account) => this._renderAccount(t, account))}
      ${failed > 0
        ? html`<p class="sub warn">${icon("alert")}<span>${failed === 1 ? t("lm_failed_push_one") : t("lm_failed_pushes", { n: failed.toLocaleString(this.hass?.language) })}</span></p>`
        : nothing}`;
  }

  private _renderAccount(t: Translate, account: SyncAccount): TemplateResult {
    const busy = this._saving === account.id;
    const fallback = account.default_direction;
    const service = serviceName(t, account.provider);
    const label = account.name || service;
    const effective = account.direction ?? fallback;
    const removedDefault = defaultOnRemoved(effective);
    const onRemoved = account.on_removed && fits(effective, account.on_removed) ? account.on_removed : null;
    const songs = t("lm_account_songs", { provider: service, n: account.songs.toLocaleString(this.hass?.language) });
    return html`<div class="account" aria-busy=${busy ? "true" : "false"}>
      <div class="head">
        ${icon("account")}
        <span class="text">
          <span class="name">${label}</span>
          <span class="by">${songs}</span>
        </span>
      </div>
      <div class="row">
        <span>${t("lm_direction")}</span>
        <select
          aria-label="${t("lm_direction")}: ${label}"
          ?disabled=${busy}
          @change=${(event: Event) => {
            const value = (event.target as HTMLSelectElement).value;
            this._sync(account, value ? (value as SyncDirection) : null, onRemoved);
          }}
        >
          <option value="" ?selected=${!account.direction}>${t("lm_default", { value: t(`lm_dir_${fallback}` as Key) })}</option>
          ${DIRECTIONS.map((value) => html`<option value=${value} ?selected=${account.direction === value}>${t(`lm_dir_${value}` as Key)}</option>`)}
        </select>
      </div>
      <p class="sub">${t(`lm_dir_hint_${effective}` as Key)}</p>
      ${account.can_remove === false && effective !== "read" && effective !== "catalog"
        ? html`<p class="sub">${t("lm_cannot_remove", { name: label })}</p>`
        : nothing}
      ${effective === "catalog" ? nothing : this._renderOnRemoved(t, account, label, busy, effective, onRemoved, removedDefault)}
    </div>`;
  }

  /** What a song dropped at the service means; a catalog of own files has no answer to give. */
  private _renderOnRemoved(
    t: Translate,
    account: SyncAccount,
    label: string,
    busy: boolean,
    effective: SyncDirection,
    onRemoved: OnRemoved | null,
    removedDefault: OnRemoved,
  ): TemplateResult {
    return html`<div class="row">
        <span>${t("lm_on_removed")}</span>
        <select
          aria-label="${t("lm_on_removed")}: ${label}"
          ?disabled=${busy}
          @change=${(event: Event) => {
            const value = (event.target as HTMLSelectElement).value;
            this._sync(account, account.direction, value ? (value as OnRemoved) : null);
          }}
        >
          <option value="" ?selected=${!onRemoved}>${t("lm_default", { value: t(`lm_rem_${removedDefault}` as Key) })}</option>
          ${ON_REMOVED.filter((value) => fits(effective, value)).map(
            (value) => html`<option value=${value} ?selected=${onRemoved === value}>${t(`lm_rem_${value}` as Key)}</option>`,
          )}
        </select>
      </div>`;
  }

  // ---------------------------------------------------------------- actions

  private _toggleSwitch = () => {
    if (this._switching) {
      this._switching = false;
      return;
    }
    this._how = "take";
    this._share = "everyone";
    this._shareWith = new Set();
    this._onlyMixtape = "keep";
    this._onlyBackend = "show";
    this._switching = true;
    // The numbers of the moment, not those of when the settings opened
    void this._load();
  };

  private async _switch(mode: LibraryMode, how: How = "take"): Promise<void> {
    if (!this.hass || this._busy) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS(
        mode === "mixtape"
          ? {
              type: "cloudless_mixtape/library_mode/set",
              mode,
              how,
              ...((this.profiles ?? []).some((entry) => entry.id !== this.snapshot?.profile?.id)
                ? { share: this._share, share_profiles: [...this._shareWith] }
                : {}),
            }
          : { type: "cloudless_mixtape/library_mode/set", mode, only_mixtape: this._onlyMixtape, only_backend: this._onlyBackend },
      );
      this._switching = false;
      this._toast(t(mode === "mixtape" ? "lm_switched_mixtape" : "lm_switched_ma"));
      await this._load();
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
    }
  }

  /** Save an account's direction and its answer to dropped songs; one that no longer fits goes back to the default. */
  private async _sync(account: SyncAccount, direction: SyncDirection | null, onRemoved: OnRemoved | null): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    const effective = direction ?? account.default_direction;
    const answer = onRemoved && fits(effective, onRemoved) ? onRemoved : null;
    const state = this._state;
    if (state) {
      const changed: SyncAccount = {
        ...account,
        direction,
        effective_direction: effective,
        on_removed: answer,
        effective_on_removed: answer ?? defaultOnRemoved(effective),
      };
      this._state = { ...state, accounts: state.accounts.map((entry) => (entry.id === account.id ? changed : entry)) };
    }
    this._saving = account.id;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/accounts/sync", account: account.id, direction, on_removed: answer });
      this._toast(t("applied"));
    } catch (err) {
      this._fail(err);
    } finally {
      this._saving = null;
      void this._load();
    }
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-library-mode")) customElements.define("cloudless-mixtape-library-mode", MixtapeLibraryMode);
