// Smaller pages of the settings: how this device shows the card, the profile's notifications, the rows of
// Discover, how long the history keeps its entries, the party, and who may do what.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key, type Translate } from "./i18n";
import { controls } from "./styles";
import { getPrefs, onPrefs, setPref, type DisplayPrefs } from "./prefs";
import { CODE_SIZES, LOOKS } from "./party-panel";
import type { CardConfig, CodeSize, Hass, PartyChange, PartyInfo, PartyLook, ProfileInfo } from "./types";

const STYLES = [
  controls,
  css`
    :host {
      display: block;
      color: var(--mx-text);
    }
    p {
      margin: 0;
    }
    .group:first-child {
      border-top: 0;
      padding-top: 0;
    }
    .row > span:first-child {
      display: grid;
      gap: 2px;
    }
    .row .sub {
      font-size: 12.5px;
    }
    .row select {
      max-width: 55%;
    }
  `,
];

function toast(host: HTMLElement, text: string): void {
  host.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
}

/** A labelled switch, optionally with a line below the label. */
function switchRow(label: string, on: boolean, change: (on: boolean) => void, hint = "", disabled = false): TemplateResult {
  return html`<div class="row">
    <span><span>${label}</span>${hint ? html`<span class="sub">${hint}</span>` : nothing}</span>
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

// ------------------------------------------------------------------ display

/** What this device shows: the card's options, changed here for this device only. */
export class MixtapeDisplayPrefs extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** The card's own options, which hold until this device chooses otherwise. */
  @property({ attribute: false }) config: CardConfig = {};
  @state() private _display: DisplayPrefs = getPrefs().display;
  private _stop?: () => void;

  static override styles = STYLES;

  override connectedCallback(): void {
    super.connectedCallback();
    this._stop = onPrefs(() => (this._display = getPrefs().display));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stop?.();
  }

  override render() {
    const t = translator(this.hass);
    const shown = { ...this.config, ...this._display };
    const own = Object.keys(this._display).length > 0;
    const set = (change: DisplayPrefs) => setPref("display", { ...this._display, ...change });
    return html`<div class="group">
        ${switchRow(t("disp_lite"), shown.effects === "lite", (on) => set({ effects: on ? "lite" : "full" }), t("disp_lite_hint"))}
        ${switchRow(t("disp_accent"), shown.accent_from_cover !== false, (on) => set({ accent_from_cover: on }))}
        ${switchRow(t("disp_lyrics_online"), shown.lyrics_online !== false, (on) => set({ lyrics_online: on }), t("disp_lyrics_online_hint"))}
        ${switchRow(t("disp_pause"), shown.pause_view !== "none", (on) => set({ pause_view: on ? "overlay" : "none" }), t("disp_pause_hint"))}
      </div>
      ${own
        ? html`<div class="group">
            <p class="sub">${t("disp_own")}</p>
            <div class="chips"><button class="pill quiet" @click=${() => setPref("display", {})}>${t("disp_reset")}</button></div>
          </div>`
        : nothing}`;
  }
}

/** One line about the display of this device, for the overview. */
export function displaySummary(t: Translate): string {
  const display = getPrefs().display;
  if (!Object.keys(display).length) return t("disp_card");
  return display.effects === "lite" ? t("disp_lite_on") : t("disp_own_short");
}

// ------------------------------------------------------------------ notifications

interface NotifyState {
  releases: boolean;
  changes: boolean;
  target: string;
  targets: { service: string; name: string }[];
}

/** Which notifications the profile gets, and where: in Home Assistant or on a phone. */
export class MixtapeNotifyPrefs extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _state: NotifyState | null = null;
  @state() private _failed = false;
  @state() private _busy = false;
  private _loaded = false;

  static override styles = STYLES;

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._send({});
    }
  }

  override render() {
    const t = translator(this.hass);
    const state = this._state;
    if (!state) return html`<p class="sub">${t(this._failed ? "not_ready" : "loading")}</p>`;
    const busy = this._busy;
    return html`<div class="group">
        ${switchRow(t("notify_releases"), state.releases, (on) => this._send({ releases: on }), t("notify_releases_hint"), busy)}
        ${switchRow(t("notify_changes"), state.changes, (on) => this._send({ changes: on }), t("notify_changes_hint"), busy)}
      </div>
      <div class="group">
        <div class="row">
          <span>${t("notify_target")}</span>
          <select ?disabled=${busy || (!state.releases && !state.changes)} @change=${(event: Event) => this._send({ target: (event.target as HTMLSelectElement).value })}>
            <option value="ha" ?selected=${state.target === "ha"}>${t("notify_target_ha")}</option>
            ${state.targets.map((target) => html`<option value=${target.service} ?selected=${state.target === target.service}>${target.name || target.service}</option>`)}
          </select>
        </div>
        <p class="sub">${t(state.target === "ha" ? "notify_target_ha_hint" : "notify_target_phone_hint")}</p>
      </div>`;
  }

  private async _send(change: Partial<Omit<NotifyState, "targets">>): Promise<void> {
    if (!this.hass) return;
    const before = this._state;
    if (before) this._state = { ...before, ...change };
    this._busy = true;
    try {
      this._state = await this.hass.callWS<NotifyState>({ type: "cloudless_mixtape/settings/notify", ...change });
    } catch (err: any) {
      this._state = before;
      if (!before) this._failed = true;
      else toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }
}

// ------------------------------------------------------------------ discover

/** Which rows Discover shows the profile. */
export class MixtapeDiscoverPrefs extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _state: { families: string[]; hidden: string[] } | null = null;
  @state() private _failed = false;
  private _loaded = false;

  static override styles = STYLES;

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._send();
    }
  }

  override render() {
    const t = translator(this.hass);
    const state = this._state;
    if (!state) return html`<p class="sub">${t(this._failed ? "not_ready" : "loading")}</p>`;
    const hidden = new Set(state.hidden);
    return html`<div class="group">
      ${state.families.map((family) => {
        const label = t(`disc_fam_${family}` as Key);
        const hint = t(`disc_fam_${family}_hint` as Key);
        return switchRow(
          label.startsWith("disc_fam_") ? family : label,
          !hidden.has(family),
          (on) => this._send(on ? state.hidden.filter((entry) => entry !== family) : [...state.hidden, family]),
          hint.startsWith("disc_fam_") ? "" : hint,
        );
      })}
    </div>`;
  }

  private async _send(hidden?: string[]): Promise<void> {
    if (!this.hass) return;
    const before = this._state;
    if (before && hidden) this._state = { ...before, hidden };
    try {
      this._state = await this.hass.callWS<{ families: string[]; hidden: string[] }>({
        type: "cloudless_mixtape/settings/discover",
        ...(hidden ? { hidden } : {}),
      });
    } catch (err: any) {
      this._state = before;
      if (!before) this._failed = true;
      else toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  }
}

// ------------------------------------------------------------------ history

/** How long the history keeps its entries: for everybody, so only admins choose. */
export class MixtapeHistoryDays extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _state: { days: number; choices: number[] } | null = null;
  private _loaded = false;

  static override styles = [
    ...STYLES,
    css`
      .row {
        padding-bottom: 12px;
        margin-bottom: 14px;
        border-bottom: 1px solid var(--mx-line);
      }
    `,
  ];

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._send(undefined);
    }
  }

  override render() {
    const state = this._state;
    if (!state) return nothing;
    const t = translator(this.hass);
    const admin = !!this.hass?.user?.is_admin;
    const word = (days: number) =>
      days % 365 === 0
        ? t(days === 365 ? "hist_keep_year" : "hist_keep_years", { n: days / 365 })
        : days % 30 === 0
          ? t(days === 30 ? "hist_keep_month" : "hist_keep_months", { n: days / 30 })
          : t("days", { n: days });
    // A number set elsewhere stays choosable
    const choices = state.choices.includes(state.days) ? state.choices : [...state.choices, state.days].sort((a, b) => a - b);
    return html`<div class="row">
      <span>${t("hist_keep")}</span>
      ${admin
        ? html`<select aria-label=${t("hist_keep")} @change=${(event: Event) => void this._send(Number((event.target as HTMLSelectElement).value))}>
            ${choices.map((days) => html`<option value=${String(days)} ?selected=${days === state.days}>${word(days)}</option>`)}
          </select>`
        : html`<span class="sub">${word(state.days)}</span>`}
    </div>`;
  }

  private async _send(days: number | undefined): Promise<void> {
    if (!this.hass) return;
    try {
      this._state = await this.hass.callWS<{ days: number; choices: number[] }>({
        type: "cloudless_mixtape/changes/days",
        ...(days !== undefined ? { days } : {}),
      });
    } catch (err: any) {
      if (days !== undefined) toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  }
}

// ------------------------------------------------------------------ party


/** How the party looks, what guests may do and when it ends by itself: for everybody. */
export class MixtapePartyPrefs extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _state: PartyInfo | null | undefined;
  @state() private _failed = false;
  @state() private _busy = false;
  private _loaded = false;

  static override styles = [
    ...STYLES,
    css`
      input {
        width: 100%;
      }
      label {
        display: grid;
        gap: 6px;
        font-size: 14px;
      }
    `,
  ];

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._load();
    }
  }

  override render() {
    const t = translator(this.hass);
    const state = this._state;
    if (state === undefined) return html`<p class="sub">${t(this._failed ? "not_ready" : "loading")}</p>`;
    if (state === null) return html`<p class="sub">${t("party_none")}</p>`;
    if (!state.can_manage) return html`<p class="sub">${t("party_denied")}</p>`;
    const busy = this._busy;
    const word = (hours: number) => (hours === 0 ? t("party_idle_never") : hours === 1 ? t("hour_one") : t("hours", { n: hours }));
    // A number set elsewhere stays choosable
    const choices = state.idle_choices.includes(state.idle_hours) ? state.idle_choices : [state.idle_hours, ...state.idle_choices];
    const text = (key: "name" | "text", label: string, length: number) => html`<label
      ><span>${label}</span>
      <input
        type="text"
        maxlength=${length}
        .value=${state[key]}
        ?disabled=${busy}
        @change=${(event: Event) => this._send({ [key]: (event.target as HTMLInputElement).value.trim() })}
    /></label>`;
    const choice = (label: string, options: [string, Key][], chosen: string, choose: (value: string) => void) => html`<div class="row">
      <span>${label}</span>
      <select aria-label=${label} ?disabled=${busy} @change=${(event: Event) => choose((event.target as HTMLSelectElement).value)}>
        ${options.map(([value, name]) => html`<option value=${value} ?selected=${value === chosen}>${t(name)}</option>`)}
      </select>
    </div>`;
    return html`<div class="group">
        <div class="row">
          <span>${t("party_idle")}</span>
          <select aria-label=${t("party_idle")} ?disabled=${busy} @change=${(event: Event) => this._send({ idle_hours: Number((event.target as HTMLSelectElement).value) })}>
            ${choices.map((hours) => html`<option value=${String(hours)} ?selected=${hours === state.idle_hours}>${word(hours)}</option>`)}
          </select>
        </div>
        <p class="sub">${t("party_idle_hint")}</p>
      </div>
      <div class="group">
        <h3>${t("party_guests")}</h3>
        ${switchRow(t("party_can_add"), state.can_add, (on) => this._send({ can_add: on }), "", busy)}
        ${switchRow(t("party_can_boost"), state.can_boost, (on) => this._send({ can_boost: on }), "", busy)}
        ${switchRow(t("party_can_skip"), state.can_skip, (on) => this._send({ can_skip: on }), "", busy)}
      </div>
      <div class="group">
        <h3>${t("party_view")}</h3>
        ${text("name", t("party_name"), 60)} ${text("text", t("party_text"), 120)}
        ${choice(t("party_look"), LOOKS, state.view ?? "cover", (view) => this._send({ view: view as PartyLook }))}
        ${choice(t("party_code"), CODE_SIZES, state.code_size ?? "medium", (size) => this._send({ code_size: size as CodeSize }))}
      </div>`;
  }

  private async _load(): Promise<void> {
    try {
      this._state = await this.hass!.callWS<PartyInfo | null>({ type: "cloudless_mixtape/party" });
    } catch {
      this._failed = true;
    }
  }

  private async _send(change: PartyChange): Promise<void> {
    const before = this._state;
    if (!this.hass || !before) return;
    this._state = { ...before, ...change };
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/party/settings", ...change });
    } catch (err: any) {
      this._state = before;
      toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }
}

// ------------------------------------------------------------------ rights

/** Who may do what; only admins see and change it. */
export class MixtapeRights extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) profiles: ProfileInfo[] = [];
  @state() private _denied: number[] | null = null;
  @state() private _failed = false;
  @state() private _busy = false;
  private _loaded = false;

  static override styles = STYLES;

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._send();
    }
  }

  override render() {
    const t = translator(this.hass);
    const denied = this._denied;
    if (!denied) return html`<p class="sub">${t(this._failed ? "not_ready" : "loading")}</p>`;
    return html`<div class="group">
      <h3>${t("rights_party")}</h3>
      ${this.profiles.map((profile) =>
        switchRow(
          profile.name,
          !denied.includes(profile.id),
          (on) => this._send(on ? denied.filter((id) => id !== profile.id) : [...denied, profile.id]),
          (profile.users ?? [])
            .map((user) => user.name)
            .filter((name) => name !== profile.name)
            .join(", "),
          this._busy,
        ),
      )}
    </div>`;
  }

  private async _send(denied?: number[]): Promise<void> {
    if (!this.hass) return;
    const before = this._denied;
    if (denied) this._denied = denied;
    this._busy = true;
    try {
      this._denied = (await this.hass.callWS<{ denied: number[] }>({ type: "cloudless_mixtape/party/rights", ...(denied ? { denied } : {}) })).denied;
    } catch (err: any) {
      this._denied = before;
      if (!before) this._failed = true;
      else toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }
}

if (!customElements.get("cloudless-mixtape-party-prefs")) customElements.define("cloudless-mixtape-party-prefs", MixtapePartyPrefs);
if (!customElements.get("cloudless-mixtape-rights")) customElements.define("cloudless-mixtape-rights", MixtapeRights);
if (!customElements.get("cloudless-mixtape-display-prefs")) customElements.define("cloudless-mixtape-display-prefs", MixtapeDisplayPrefs);
if (!customElements.get("cloudless-mixtape-notify-prefs")) customElements.define("cloudless-mixtape-notify-prefs", MixtapeNotifyPrefs);
if (!customElements.get("cloudless-mixtape-discover-prefs")) customElements.define("cloudless-mixtape-discover-prefs", MixtapeDiscoverPrefs);
if (!customElements.get("cloudless-mixtape-history-days")) customElements.define("cloudless-mixtape-history-days", MixtapeHistoryDays);
