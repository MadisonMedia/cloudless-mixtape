// Where a Mixtape-led profile's songs play from: the order of services, and which other profiles may play
// from its own accounts.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { serviceName, translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { Hass, OwnAccount, ProfileInfo, Snapshot, SourceSettings } from "./types";

type Share = "none" | "all" | "some";

const SHARES: Share[] = ["none", "all", "some"];

export class MixtapeSources extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;
  /** All profiles, for the names of owners and whom to share with. */
  @property({ attribute: false }) profiles: ProfileInfo[] | null = null;

  @state() private _state: SourceSettings | null = null;
  /** Accounts set to "selected" that have nobody picked yet: the choice stays open. */
  @state() private _picking: ReadonlySet<string> = new Set();
  /** The account whose sharing is on its way. */
  @state() private _saving: string | null = null;
  @state() private _busy = false;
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
      p {
        margin: 0;
      }
      h4 {
        margin: 2px 0 0;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      .order {
        display: grid;
        gap: 4px;
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .svc {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 4px 4px 12px;
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
      }
      .svc .rank {
        flex: none;
        min-width: 16px;
        font-size: 13px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .text {
        flex: 1;
        min-width: 0;
        display: grid;
      }
      .text span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .icon-btn {
        flex: none;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .icon-btn:hover:not(:disabled),
      .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .icon-btn:disabled {
        opacity: 0.3;
      }
      .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .account {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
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
      .account .question {
        font-size: 13.5px;
      }
      .segmented {
        display: flex;
        width: 100%;
      }
      .segmented button {
        flex: 1 1 auto;
        min-width: 0;
        padding: 0 10px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    `,
  ];

  override updated(): void {
    // Read again for another profile and after a change of who leads the library
    const snapshot = this.snapshot;
    const stamp = snapshot ? `${snapshot.profile?.id ?? ""}|${snapshot.settings?.library_mode ?? ""}` : null;
    if (this.hass && stamp !== null && stamp !== this._stamp) {
      this._stamp = stamp;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    if (!this.hass) return;
    try {
      this._state = await this.hass.callWS<SourceSettings>({ type: "cloudless_mixtape/sources" });
    } catch {
      // Without an answer the part stays as it was; empty when it never had one
    }
  }

  // ----------------------------------------------------------------- render

  override render() {
    const state = this._state;
    if (!state) return nothing;
    const t = translator(this.hass);
    return html`${this._renderOrder(t, state)} ${state.own.length ? this._renderSharing(t, state) : nothing}`;
  }

  /** The services in the order they are tried, each with whose accounts it comes from. */
  private _renderOrder(t: Translate, state: SourceSettings): TemplateResult {
    const order = state.order;
    return html`<h4>${t("src_heading")}</h4>
      <div class="row">
        <span>${t("src_order")}</span>
        ${state.custom_order
          ? html`<button class="pill quiet" ?disabled=${this._busy} @click=${() => this._saveOrder(null)}>${icon("undo")}<span>${t("src_reset")}</span></button>`
          : nothing}
      </div>
      ${order.length
        ? html`<ol class="order" aria-label=${t("src_order")}>
            ${repeat(
              order,
              (provider) => provider,
              (provider, index) => {
                const name = serviceName(t, provider);
                return html`<li class="svc">
                  <span class="rank" aria-hidden="true">${index + 1}</span>
                  <span class="text">
                    <span class="name">${name}</span>
                    <span class="by">${this._whose(t, state, provider)}</span>
                  </span>
                  <button
                    class="icon-btn"
                    aria-label="${t("src_up")}: ${name}"
                    title=${t("src_up")}
                    ?disabled=${this._busy || index === 0}
                    @click=${() => this._move(index, -1)}
                  >
                    ${icon("arrowUp")}
                  </button>
                  <button
                    class="icon-btn"
                    aria-label="${t("src_down")}: ${name}"
                    title=${t("src_down")}
                    ?disabled=${this._busy || index === order.length - 1}
                    @click=${() => this._move(index, 1)}
                  >
                    ${icon("arrowDown")}
                  </button>
                </li>`;
              },
            )}
          </ol>`
        : html`<p class="sub">${t("src_none")}</p>`}
      <p class="sub">${t("src_order_hint")}</p>`;
  }

  /** "Your account", or the profiles whose shared accounts bring the service. */
  private _whose(t: Translate, state: SourceSettings, provider: string): string {
    const accounts = state.usable.filter((account) => account.provider === provider);
    if (accounts.some((account) => account.own)) return t("src_own");
    const names = [...new Set(accounts.map((account) => this.profiles?.find((entry) => entry.id === account.owner)?.name ?? "").filter(Boolean))];
    return names.length ? t("src_from", { names: names.join(", ") }) : "";
  }

  /** The own accounts, and for each whether other profiles may play from it. */
  private _renderSharing(t: Translate, state: SourceSettings): TemplateResult {
    const own = this.snapshot?.profile?.id;
    const others = (this.profiles ?? []).filter((entry) => entry.id !== own);
    return html`<h4>${t("share_heading")}</h4>
      <p class="sub">${t("share_hint")}</p>
      ${state.own.map((account) => this._renderAccount(t, account, others))}`;
  }

  private _renderAccount(t: Translate, account: OwnAccount, others: ProfileInfo[]): TemplateResult {
    const share = this._shareOf(account);
    const busy = this._saving === account.id;
    const service = serviceName(t, account.provider);
    const label = account.name || service;
    return html`<div class="account" aria-busy=${busy ? "true" : "false"}>
      <div class="head">
        ${icon("account")}
        <span class="text">
          <span class="name">${label}</span>
          ${account.name ? html`<span class="by">${service}</span>` : nothing}
        </span>
      </div>
      <span class="question">${t("share_question")}</span>
      <div class="segmented" role="radiogroup" aria-label="${t("share_question")}: ${label}">
        ${SHARES.map(
          (value) =>
            html`<button role="radio" aria-checked=${share === value ? "true" : "false"} class=${share === value ? "on" : ""} ?disabled=${busy} @click=${() => this._pickShare(account, value)}>
              ${t(`share_${value}`)}
            </button>`,
        )}
      </div>
      <cloudless-mixtape-fold
        .open=${share === "some"}
        .content=${() =>
          others.length
            ? html`<div class="chips" role="group" aria-label=${t("share_some")}>
                ${others.map((entry) => {
                  const on = account.profiles.includes(entry.id);
                  return html`<button class="pill ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} ?disabled=${busy} @click=${() => this._toggleProfile(account, entry.id)}>
                    ${on ? icon("check") : nothing}<span>${entry.name}</span>
                  </button>`;
                })}
              </div>`
            : html`<p class="sub">${t("share_no_profiles")}</p>`}
      ></cloudless-mixtape-fold>
    </div>`;
  }

  private _shareOf(account: OwnAccount): Share {
    if (account.everyone) return "all";
    return account.profiles.length || this._picking.has(account.id) ? "some" : "none";
  }

  // ---------------------------------------------------------------- actions

  private _move(index: number, step: number): void {
    const order = [...(this._state?.order ?? [])];
    const to = index + step;
    if (to < 0 || to >= order.length) return;
    [order[index], order[to]] = [order[to], order[index]];
    void this._saveOrder(order);
  }

  /** Save the order of services; null goes back to the default, own accounts first. */
  private async _saveOrder(providers: string[] | null): Promise<void> {
    if (!this.hass || !this._state) return;
    const t = translator(this.hass);
    if (providers) this._state = { ...this._state, order: providers, custom_order: true };
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/sources/order", providers });
      this._toast(t("applied"));
    } catch (err) {
      this._fail(err);
    } finally {
      this._busy = false;
      await this._load();
    }
  }

  private _pickShare(account: OwnAccount, value: Share): void {
    const picking = new Set(this._picking);
    if (value === "some") picking.add(account.id);
    else picking.delete(account.id);
    this._picking = picking;
    if (value === this._shareOf(account)) return;
    // Everyone keeps the picked profiles, so going back to "selected" finds them again
    if (value === "all") void this._share(account, true, account.profiles);
    else if (value === "none") void this._share(account, false, []);
    else if (account.everyone) void this._share(account, false, account.profiles);
  }

  private _toggleProfile(account: OwnAccount, profile: number): void {
    const profiles = account.profiles.includes(profile) ? account.profiles.filter((id) => id !== profile) : [...account.profiles, profile];
    void this._share(account, false, profiles);
  }

  private async _share(account: OwnAccount, everyone: boolean, profiles: number[]): Promise<void> {
    if (!this.hass || !this._state) return;
    const t = translator(this.hass);
    const changed: OwnAccount = { ...account, everyone, profiles };
    this._state = { ...this._state, own: this._state.own.map((entry) => (entry.id === account.id ? changed : entry)) };
    this._saving = account.id;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/accounts/share", account: account.id, everyone, profiles });
      this._toast(t("applied"));
    } catch (err) {
      this._fail(err);
    } finally {
      this._saving = null;
      await this._load();
    }
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("cloudless-mixtape-sources")) customElements.define("cloudless-mixtape-sources", MixtapeSources);
