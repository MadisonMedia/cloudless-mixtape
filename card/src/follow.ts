// Following artists: whose releases a profile hears about. Artists come in by hand, from the artist's
// view, or by themselves once they have enough hearts; a check looks for news every day.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { motionStyles } from "./motion";
import { controls } from "./styles";
import type { FollowedArtist, FollowList, Hass, Snapshot } from "./types";

/** "Follow by themselves from … hearts on"; 0 is off. */
const AUTO_MIN = [0, 2, 3, 5] as const;
/** With stars: how well rated the songs that count must be. */
const AUTO_RATING = [60, 80, 100] as const;

export class MixtapeFollow extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;

  @state() private _list: FollowList | null = null;
  @state() private _busy = false;
  @state() private _removing: number | null = null;
  private _profileStamp: string | null = null;

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        display: grid;
        gap: 10px;
        color: var(--mx-text);
      }
      p {
        margin: 0;
      }
      .auto {
        display: grid;
        gap: 8px;
        justify-items: start;
      }
      .segmented {
        flex-wrap: wrap;
      }
      .artists {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .artist {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 52px;
        padding: 4px 8px;
        border-radius: 12px;
      }
      .art {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art .ic {
        width: 20px;
        height: 20px;
        opacity: 0.5;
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
      .news {
        flex: none;
        min-width: 22px;
        height: 22px;
        padding: 0 7px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-size: 12px;
        font-weight: 700;
        color: var(--mx-on-accent, #111);
        background: var(--mx-accent);
      }
      .icon-btn {
        flex: none;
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
      .ask {
        display: grid;
        gap: 8px;
        padding: 4px 8px 10px;
      }
    `,
  ];

  override updated(): void {
    // Read anew when the profile changes, e.g. an admin looks at another one
    const stamp = this.snapshot?.profile ? String(this.snapshot.profile.id) : "";
    if (this.hass && stamp !== this._profileStamp) {
      this._profileStamp = stamp;
      void this._load();
    }
  }

  private async _load(): Promise<void> {
    try {
      const list = await this.hass!.callWS<FollowList>({ type: "cloudless_mixtape/follow/list" });
      this._list = { artists: list?.artists ?? [], auto_min: list?.auto_min ?? 0, auto_rating: list?.auto_rating ?? 0, checked_at: list?.checked_at ?? null };
    } catch {
      this._list = this._list ?? { artists: [], auto_min: 0, auto_rating: 0, checked_at: null };
    }
  }

  override render() {
    const t = translator(this.hass);
    const list = this._list;
    if (!list) return html`<p class="sub">${t("loading")}</p>`;
    const checked = list.checked_at
      ? new Date(list.checked_at * 1000).toLocaleString(this.hass?.language, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })
      : null;
    // With stars the songs that count are those rated at least this well; unset it is the favorite threshold
    const settings = this.snapshot?.settings;
    const stars = settings?.rating_mode === "stars";
    const rating = list.auto_rating || settings?.favorite_threshold || 80;
    const starsText = t(rating >= 100 ? "threshold_100" : rating <= 60 ? "threshold_60" : "threshold_80");
    return html`
      <div class="auto">
        <span>${t("follow_auto")}</span>
        <div class="segmented">
          ${AUTO_MIN.map(
            (value) =>
              html`<button class=${list.auto_min === value ? "on" : ""} ?disabled=${this._busy} @click=${() => this._setAuto({ auto_min: value })}>
                ${value ? (stars ? t("follow_songs", { n: value }) : t("follow_auto_from", { n: value })) : t("follow_off")}
              </button>`,
          )}
        </div>
        ${stars && list.auto_min
          ? html`<span>${t("follow_min_rating")}</span>
              <div class="segmented">
                ${AUTO_RATING.map(
                  (value) =>
                    html`<button class=${rating === value ? "on" : ""} ?disabled=${this._busy} @click=${() => this._setAuto({ auto_rating: value })}>
                      ${t("stars_short", { n: value / 20 })}
                    </button>`,
                )}
              </div>`
          : nothing}
      </div>
      <p class="sub">${stars ? t("follow_auto_hint_stars", { stars: starsText }) : t("follow_auto_hint")}</p>
      <div class="artists">
        ${repeat(
          list.artists,
          (artist) => artist.id,
          (artist, index) => this._renderArtist(t, artist, index),
        )}
      </div>
      ${list.artists.length ? nothing : html`<p class="sub">${t("follow_none")}</p>`}
      <div class="row">
        <span class="sub">${checked ? t("follow_checked", { when: checked }) : t("follow_never_checked")}</span>
        <button class="pill" ?disabled=${this._busy || !list.artists.length} @click=${this._check}>
          ${icon("refresh")}<span>${t(this._busy ? "loading" : "follow_check")}</span>
        </button>
      </div>
    `;
  }

  private _renderArtist(t: Translate, artist: FollowedArtist, index: number): TemplateResult {
    const asking = this._removing === artist.id;
    return html`<div class="mx-row-in" style="--i:${index}">
      <div class="artist">
        ${artist.image ? html`<img class="art" src=${artist.image} alt="" loading="lazy" draggable="false" />` : html`<span class="art">${icon("person")}</span>`}
        <span class="text">
          <span class="name">${artist.name}</span>
          <span class="by">${[artist.auto ? t("follow_automatic") : "", artist.new_releases ? t("follow_new", { n: artist.new_releases }) : ""]
            .filter(Boolean)
            .join(" · ")}</span>
        </span>
        ${artist.new_releases ? html`<span class="news" title=${t("follow_new", { n: artist.new_releases })}>${artist.new_releases}</span>` : nothing}
        <button class="icon-btn" aria-label=${t("unfollow")} title=${t("unfollow")} @click=${() => (this._removing = asking ? null : artist.id)}>
          ${icon("close")}
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${asking}
        .content=${() => html`<div class="ask">
          <p>${t(artist.auto ? "unfollow_question_auto" : "unfollow_question", { name: artist.name })}</p>
          <div class="chips">
            <button class="pill danger" ?disabled=${this._busy} @click=${() => this._remove(artist)}>${t("unfollow")}</button>
            <button class="pill quiet" @click=${() => (this._removing = null)}>${t("cancel")}</button>
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`;
  }

  private async _setAuto(change: { auto_min?: number; auto_rating?: number }): Promise<void> {
    const list = this._list;
    if (!this.hass || !list) return;
    if (Object.entries(change).every(([key, value]) => list[key as keyof typeof change] === value)) return;
    this._list = { ...list, ...change };
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/follow/settings", ...change });
      void this._load();
    } catch (err: any) {
      this._list = list;
      this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  }

  private async _remove(artist: FollowedArtist): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/follow/remove", follow_id: artist.id });
      this._removing = null;
      if (this._list) this._list = { ...this._list, artists: this._list.artists.filter((entry) => entry.id !== artist.id) };
      this._toast(t("unfollowed", { name: artist.name }));
    } catch (err: any) {
      this._toast(t("failed", { detail: err?.message ?? String(err) }));
    } finally {
      this._busy = false;
    }
  }

  private async _check(): Promise<void> {
    if (!this.hass) return;
    const t = translator(this.hass);
    this._busy = true;
    try {
      const result = await this.hass.callWS<{ artists: number; new: number }>({ type: "cloudless_mixtape/follow/check" });
      this._toast(result?.new ? t("follow_found", { n: result.new }) : t("follow_nothing_new"));
      await this._load();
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

if (!customElements.get("cloudless-mixtape-follow")) customElements.define("cloudless-mixtape-follow", MixtapeFollow);
