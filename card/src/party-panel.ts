// The settings on the party view itself: beside the lyrics they move, and made for the arrows of a remote.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key } from "./i18n";
import { icon } from "./icons";
import { offsetLabel } from "./lyrics";
import { controls } from "./styles";
import type { CodeSize, Hass, PartyChange, PartyInfo, PartyLook } from "./types";

export const LOOKS: [PartyLook, Key][] = [
  ["cover", "party_look_cover"],
  ["karaoke", "party_karaoke"],
  ["stage", "party_look_stage"],
  ["poster", "party_look_poster"],
];
export const CODE_SIZES: [CodeSize, Key][] = [
  ["small", "size_small"],
  ["medium", "size_medium"],
  ["large", "size_large"],
];

export class MixtapePartyPanel extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) party: PartyInfo | null = null;
  @property() view: PartyLook = "cover";
  /** Seconds the lyrics run later; null while there is no player to move them for. */
  @property({ attribute: false }) offset: number | null = null;
  @property() error = "";
  @state() private _naming = false;
  @state() private _ending = false;

  static override styles = [
    controls,
    css`
      :host {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 470px;
        max-width: 100%;
        padding: calc(30px + var(--safe-top, 0px)) calc(36px + var(--safe-right, 0px)) calc(30px + var(--safe-bottom, 0px)) 36px;
        overflow-y: auto;
        background: #17131f;
        box-shadow: 0 0 80px rgba(0, 0, 0, 0.55);
        font-size: 19px;
        line-height: 1.25;
        animation: slide calc(var(--mx-motion, 1) * 0.25s) ease;
      }
      :host([left]) {
        left: 0;
        right: auto;
        padding-left: calc(36px + var(--safe-left, 0px));
        padding-right: 36px;
        animation-name: slide-left;
      }
      @keyframes slide-left {
        from {
          opacity: 0;
          transform: translateX(-40px);
        }
      }
      @keyframes slide {
        from {
          opacity: 0;
          transform: translateX(40px);
        }
      }
      button:focus-visible,
      input:focus-visible {
        outline: 3px solid #fff;
        outline-offset: 2px;
      }
      .top {
        display: flex;
        align-items: center;
        margin-bottom: 14px;
      }
      h2 {
        flex: 1;
        margin: 0;
        font-size: 28px;
        font-weight: 800;
        letter-spacing: -0.02em;
      }
      h3 {
        margin: 14px 0 2px;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: 0;
        text-transform: none;
        color: rgba(255, 255, 255, 0.65);
      }
      .round {
        display: grid;
        place-items: center;
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background: #322c3f;
      }
      .setting {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: 50px;
        font-weight: 500;
        text-align: left;
      }
      .value {
        min-width: 0;
        margin-left: 20px;
        color: rgba(255, 255, 255, 0.7);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* The buttons stand at the edges, where the arrows of a remote come by */
      .steps {
        display: flex;
        align-items: center;
        min-height: 56px;
        padding: 0 4px;
      }
      .steps span {
        flex: 1;
        min-width: 0;
        font-weight: 600;
        text-align: center;
      }
      .steps small {
        display: block;
        font-size: 15px;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.65);
      }
      .choice + .steps {
        margin-top: 8px;
      }
      .choice {
        display: flex;
        padding: 4px;
        border-radius: 14px;
        background: #2a2535;
      }
      .choice button {
        flex: 1 1 0;
        min-width: 0;
        min-height: 44px;
        border-radius: 11px;
        font-size: 17px;
        font-weight: 650;
      }
      .choice .on {
        background: #fff;
        color: #17131f;
      }
      .toggle {
        flex: none;
        width: 54px;
        height: 30px;
        margin-left: 16px;
        padding: 3px;
        border-radius: 15px;
        background: #4a4556;
        transition: background-color 0.2s;
      }
      .toggle i {
        display: block;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #fff;
        transition: transform 0.2s;
      }
      .on > .toggle {
        background: var(--mx-accent);
      }
      .on > .toggle i {
        transform: translateX(24px);
      }
      input {
        width: 100%;
        height: 50px;
        padding: 0 14px;
        border: 0;
        border-radius: 12px;
        background: #2a2535;
        color: #fff;
        font: inherit;
      }
      .wide {
        width: 100%;
        min-height: 52px;
        margin-top: 14px;
        border-radius: 26px;
        background: #3a3147;
        font-weight: 700;
      }
      .answers {
        display: flex;
      }
      .answers .stay {
        margin-right: 12px;
      }
      .ask {
        margin-top: 16px;
        font-size: 17px;
        color: rgba(255, 255, 255, 0.8);
      }
      .error {
        margin-top: 12px;
        font-size: 17px;
        color: #ffb4ab;
      }
    `,
  ];

  /** One step back inside the panel; false when it should close. */
  back(): boolean {
    if (!this._naming && !this._ending) return false;
    const from = this._naming ? ".name" : ".end";
    this._naming = this._ending = false;
    this._focusOn(from);
    return true;
  }

  override firstUpdated(): void {
    this._focusOn(".choice .on");
  }

  private _focusOn(selector: string): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true }));
  }

  private _askEnd = (): void => {
    this._ending = true;
    this._focusOn(".stay");
    void this.updateComplete.then(() => (this.scrollTop = this.scrollHeight));
  };

  private _tell(name: string, detail?: unknown): void {
    this.dispatchEvent(new CustomEvent(name, { detail }));
  }

  private _change(change: PartyChange): void {
    this._tell("mx-change", change);
  }

  private _rename(event: Event): void {
    if (!this._naming) return;
    this._naming = false;
    const name = (event.target as HTMLInputElement).value.trim();
    if (name !== this.party?.name) this._change({ name });
  }

  override render() {
    const t = translator(this.hass);
    const party = this.party;
    const manage = !!party?.can_manage;
    return html`<div class="top">
        <h2>${t("party_panel")}</h2>
        <button class="round" aria-label=${t("close")} title=${t("close")} @click=${() => this._tell("mx-done")}>${icon("close")}</button>
      </div>
      ${this._choice(t("party_look"), LOOKS, this.view, (view) => this._tell("mx-look", view))}
      ${this.offset === null
        ? nothing
        : this._steps(t("party_lyrics"), offsetLabel(this.hass, this.offset), t("lyrics_earlier"), t("lyrics_later"), (by) => this._tell("mx-shift", by))}
      ${party && manage ? this._renderParty(party) : nothing} ${this.error ? html`<div class="error" role="alert">${this.error}</div>` : nothing}`;
  }

  private _renderParty(party: PartyInfo): TemplateResult {
    const t = translator(this.hass);
    const hours = party.idle_hours;
    const word = hours === 0 ? t("party_idle_never") : hours === 1 ? t("hour_one") : t("hours", { n: hours });
    return html`${party.code_size
        ? html`<h3>${t("party_code")}</h3>
            ${this._choice(t("party_code"), CODE_SIZES, party.code_size, (code_size) => this._change({ code_size }))}`
        : nothing}
      <h3>${t("party_guests")}</h3>
      ${this._switch(t("party_can_add"), party.can_add, (can_add) => this._change({ can_add }))}
      ${this._switch(t("party_can_boost"), party.can_boost, (can_boost) => this._change({ can_boost }))}
      ${this._switch(t("party_can_skip"), party.can_skip, (can_skip) => this._change({ can_skip }))}
      <h3>${t("party_settings")}</h3>
      ${this._naming
        ? html`<input
            type="text"
            maxlength="60"
            aria-label=${t("party_name")}
            .value=${party.name}
            @blur=${this._rename}
            @keydown=${(event: KeyboardEvent) => {
              if (event.key !== "Enter") return;
              this._rename(event);
              this._focusOn(".name");
            }}
          />`
        : html`<button class="setting name" @click=${() => ((this._naming = true), this._focusOn("input"))}>
            <span>${t("party_name")}</span><span class="value">${party.name || t("party_nameless")}</span>
          </button>`}
      ${this._steps(t("party_ends_after"), word, t("party_idle_less"), t("party_idle_more"), (by) => this._idle(party, by))}
      ${!party.url
        ? nothing
        : this._ending
          ? html`<div class="ask" role="alertdialog" aria-label=${t("party_end_question")}>${t("party_end_hint")}</div>
              <div class="answers">
                <button class="wide stay" @click=${() => this.back()}>${t("cancel")}</button>
                <button class="wide" @click=${() => this._tell("mx-end")}>${t("party_end")}</button>
              </div>`
          : html`<button class="wide end" @click=${this._askEnd}>${t("party_end")}</button>`}`;
  }

  /** The next longer or shorter time; never comes after the longest. */
  private _idle(party: PartyInfo, by: number): void {
    const order = (hours: number) => hours || Infinity;
    const now = order(party.idle_hours);
    const choices = party.idle_choices.map(order).sort((a, b) => a - b);
    const next = by > 0 ? choices.find((hours) => hours > now) : choices.reverse().find((hours) => hours < now);
    if (next !== undefined) this._change({ idle_hours: next === Infinity ? 0 : next });
  }

  private _steps(label: string, value: string, less: string, more: string, step: (by: number) => void): TemplateResult {
    return html`<div class="steps">
      <button class="round" aria-label=${less} title=${less} @click=${() => step(-1)}>${icon("minus")}</button>
      <span aria-live="polite"><small>${label}</small>${value}</span>
      <button class="round" aria-label=${more} title=${more} @click=${() => step(1)}>${icon("plus")}</button>
    </div>`;
  }

  private _choice<T extends string>(label: string, options: [T, Key][], chosen: T, choose: (value: T) => void): TemplateResult {
    const t = translator(this.hass);
    return html`<div class="choice" role="group" aria-label=${label}>
      ${options.map(
        ([value, name]) =>
          html`<button class=${value === chosen ? "on" : ""} aria-pressed=${value === chosen ? "true" : "false"} @click=${() => choose(value)}>${t(name)}</button>`,
      )}
    </div>`;
  }

  private _switch(label: string, on: boolean, change: (on: boolean) => void): TemplateResult {
    return html`<button class="setting ${on ? "on" : ""}" role="switch" aria-checked=${on ? "true" : "false"} @click=${() => change(!on)}>
      <span>${label}</span><span class="toggle"><i></i></span>
    </button>`;
  }
}

if (!customElements.get("cloudless-mixtape-party-panel")) customElements.define("cloudless-mixtape-party-panel", MixtapePartyPanel);
