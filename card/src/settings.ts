// The settings tab: an overview of areas, each opening a page of its own. Narrow it shows one at a time,
// wide the overview stays beside the page. Holds what lives in the integration, the profile's look back
// (statistics and history) and how the card behaves on this device.

import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";

import { translator, type Translate } from "./i18n";
import { controls } from "./styles";
import { icon, type IconName } from "./icons";
import { motionStyles } from "./motion";
import { getPrefs, onPrefs, setPref, type Prefs } from "./prefs";
import "./follow";
import "./former";
import "./history";
import "./library-io";
import "./library-mode";
import "./lights";
import type { OpenQuestionsDetail } from "./library-io";
import "./open-items";
import { displaySummary } from "./settings-more";
import "./sources";
import "./stats";
import "./tags";
import "./unavailable";
import type { UnavailableDetail } from "./unavailable";
import type { AutoExport, CardConfig, Grouping, Hass, LibraryMode, LibraryModeState, MixtapeApp, ProfileInfo, ProfileUser, RatingSettings, Snapshot, UnavailablePage } from "./types";

/** The pages of the settings, in the order of the overview. */
const PAGES = [
  "profile",
  "stats",
  "history",
  "rating",
  "tags",
  "follow",
  "discover",
  "library",
  "versions",
  "open",
  "former",
  "unavailable",
  "transfer",
  "controls",
  "display",
  "notify",
  "party",
  "lights",
  "app",
  "profiles",
  "rights",
  "ma",
] as const;
type Page = (typeof PAGES)[number];

/** A line of the overview: where it leads and what it says about the page's state. */
interface Entry {
  page: Page;
  symbol: IconName;
  title: string;
  summary: string;
  count?: number;
  warn?: boolean;
}

interface Section {
  heading: string;
  entries: Entry[];
}

/** The parts of a page that fold open. */
type FoldPart = "import" | "export" | "auto";

const GROUPINGS: Grouping[] = ["none", "edits", "all"];

/** From this width on the overview stays beside the page. */
const SPLIT_PX = 640;
/** What a wide view shows before a page was chosen. */
const WIDE_START: Page = "stats";

/** The page open last, so the tab comes back to it after another one. */
let lastPage: Page | null = null;

/** How a favorite threshold reads, e.g. "4 stars". */
function thresholdKey(value: number): "threshold_60" | "threshold_80" | "threshold_100" {
  return value >= 100 ? "threshold_100" : value <= 60 ? "threshold_60" : "threshold_80";
}

/** The rating settings alone, as the integration takes them: the grouping of versions has a command of its own. */
function ratingPart(settings: RatingSettings): Pick<RatingSettings, "rating_mode" | "favorite_threshold" | "half_stars"> {
  return { rating_mode: settings.rating_mode, favorite_threshold: settings.favorite_threshold, half_stars: settings.half_stars };
}

export class MixtapeSettings extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;
  /** The card's options, which this device's display choices start from. */
  @property({ attribute: false }) config: CardConfig = {};

  /** The page shown; none is the overview (narrow) or the first page (wide). */
  @state() private _page: Page | null = lastPage;
  @state() private _wide = false;
  /** The height of the scrolling panel, so the overview beside a page can scroll on its own. */
  @state() private _navHeight = 0;
  /** 1 when the new page lies further down the overview, -1 when it lies above or is the overview. */
  private _dir = 1;
  /** A view inside the page, such as the songs of a tag, brings its own way back: the page's head steps aside. */
  @state() private _inner = false;
  /** Pages slide in only once someone moves between them: the tab itself slides in already. */
  private _moved = false;
  private _overviewTop = 0;
  private _resize?: ResizeObserver;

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
  /** The Puffer as typed, until it is saved. */
  @state() private _buffer?: string;
  /** The grouping just chosen, shown until the snapshot reports it. */
  @state() private _grouping: Grouping | null = null;
  /** Which folding parts of a page are open. */
  @state() private _shown: Partial<Record<FoldPart, boolean>> = {};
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

      /* ---------- overview ---------- */
      .split {
        display: grid;
        grid-template-columns: minmax(230px, 34%) minmax(0, 1fr);
        gap: 0 24px;
        align-items: start;
      }
      .split > nav {
        position: sticky;
        top: 0;
        max-height: var(--mx-nav-h, none);
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        /* Room for the marked entry, which reaches a little past the text on both sides */
        margin-left: -8px;
        padding: 0 14px 0 8px;
        border-right: 1px solid var(--mx-line);
      }
      .section {
        display: grid;
        gap: 2px;
        padding: 12px 0 4px;
      }
      .section h3 {
        padding-bottom: 4px;
      }
      .me,
      .nav-entry {
        display: flex;
        align-items: center;
        gap: 12px;
        width: calc(100% + 16px);
        margin: 0 -8px;
        padding: 6px 8px;
        border-radius: 12px;
        text-align: left;
        transition: background-color 0.15s;
      }
      .nav-entry {
        min-height: 52px;
      }
      .me {
        padding: 10px 8px;
        background: rgba(255, 255, 255, 0.05);
      }
      .me:hover,
      .me:focus-visible,
      .nav-entry:hover,
      .nav-entry:focus-visible {
        background: rgba(255, 255, 255, 0.08);
      }
      .me.on,
      .nav-entry.on {
        background: rgba(255, 255, 255, 0.12);
      }
      .nav-entry > .ic:first-child {
        flex: none;
        width: 22px;
        height: 22px;
        color: var(--mx-sub);
      }
      .nav-entry.on > .ic:first-child {
        color: var(--mx-accent);
      }
      .avatar {
        flex: none;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        display: grid;
        place-items: center;
        font-size: 18px;
        font-weight: 700;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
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
      .text .by {
        font-size: 12.5px;
        color: var(--mx-sub);
      }
      .text .by.warn {
        color: var(--mx-danger, #ff6b6b);
      }
      .me .name {
        font-size: 16px;
        font-weight: 600;
      }
      .count {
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
      .device {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 8px 0 0;
        padding: 8px 0;
      }
      .device > .ic {
        flex: none;
        width: 22px;
        height: 22px;
        color: var(--mx-accent);
      }
      .device select {
        flex: 0 1 auto;
        max-width: 50%;
      }
      .ic.go {
        flex: none;
        width: 20px;
        height: 20px;
        color: var(--mx-sub);
        transform: rotate(-90deg);
      }
      .split .ic.go {
        display: none;
      }

      /* ---------- page ---------- */
      .page-head {
        display: grid;
        gap: 6px;
        padding-bottom: 14px;
      }
      .back {
        justify-self: start;
        display: inline-flex;
        align-items: center;
        gap: 2px;
        min-height: 36px;
        margin-left: -8px;
        padding-right: 10px;
        font-size: 14px;
        font-weight: 600;
        color: var(--mx-sub);
      }
      .back:hover,
      .back:focus-visible {
        color: var(--mx-text);
      }
      h2 {
        margin: 0;
        font-size: 21px;
        font-weight: 700;
        line-height: 1.2;
      }
      .page-body {
        display: grid;
      }

      /* ---------- inside the pages ---------- */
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
      .entry {
        display: flex;
        align-items: center;
        gap: 10px;
        min-height: 40px;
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
      .fold-entry {
        width: 100%;
        padding: 6px 0;
        text-align: left;
        border-radius: 10px;
      }
      .fold-entry .text .by {
        white-space: normal;
      }
      .fold-entry > .ic:last-child {
        width: 20px;
        height: 20px;
        transition: transform 0.2s;
      }
      .fold-entry > .ic.turned {
        transform: rotate(180deg);
      }
      .part {
        padding: 2px 0 12px;
      }
    `,
  ];

  override render() {
    const t = translator(this.hass);
    if (!this.snapshot?.settings) return html`<p class="sub">${t("not_ready")}</p>`;
    const sections = this._sections(t);
    const available = new Set<Page>(sections.flatMap((section) => section.entries.map((entry) => entry.page)));
    if (this.snapshot.profile) available.add("profile");
    const chosen = this._page && available.has(this._page) ? this._page : null;
    const style = `--mx-dir:${this._dir}`;
    const slide = this._moved ? "mx-pane-in" : "";
    if (!this._wide)
      return keyed(
        chosen ?? "overview",
        html`<div class=${slide} style=${style}>${chosen ? this._renderPage(t, chosen, true) : this._renderOverview(t, sections, null)}</div>`,
      );
    const page = chosen ?? WIDE_START;
    return html`<div class="split" style=${this._navHeight ? `--mx-nav-h:${this._navHeight}px` : ""}>
      <nav aria-label=${t("settings")}>${this._renderOverview(t, sections, page)}</nav>
      ${keyed(page, html`<section class=${slide} style=${style}>${this._renderPage(t, page, false)}</section>`)}
    </div>`;
  }

  // ---------------------------------------------------------------- overview

  /** The areas of the overview with a line each about their state; some only for admins or in the app. */
  private _sections(t: Translate): Section[] {
    const snapshot = this.snapshot!;
    const settings = snapshot.settings;
    const admin = !!this.hass?.user?.is_admin;
    const app = this.hass?.mixtape_app;
    const open = snapshot.open_items ?? 0;
    const tags = snapshot.tags?.length ?? 0;
    const mode = settings.library_mode ?? this._mode;
    const rating =
      settings.rating_mode === "stars"
        ? [
            t("mode_stars"),
            t("set_rating_from", { value: t(thresholdKey(settings.favorite_threshold)) }),
            settings.half_stars ? t("half_stars") : "",
          ]
            .filter(Boolean)
            .join(" · ")
        : t("mode_heart");
    const grouping = this._grouping ?? settings.grouping ?? "all";
    const sections: Section[] = [
      {
        heading: t("set_group_insights"),
        entries: [
          { page: "stats", symbol: "chart", title: t("stats"), summary: t("set_stats_hint") },
          { page: "history", symbol: "undo", title: t("view_history"), summary: t("set_history_hint") },
        ],
      },
      {
        heading: t("set_group_music"),
        entries: [
          { page: "rating", symbol: settings.rating_mode === "stars" ? "star" : "heart", title: t("set_rating"), summary: rating },
          {
            page: "tags",
            symbol: "tag",
            title: t("tags"),
            summary: tags === 0 ? t("set_tags_none") : tags === 1 ? t("set_tags_one") : t("set_tags_count", { n: tags }),
          },
          { page: "follow", symbol: "bell", title: t("follow_title"), summary: t("set_follow_hint") },
          { page: "discover", symbol: "search", title: t("set_discover"), summary: t("set_discover_hint") },
          { page: "library", symbol: "music", title: t("lib_heading"), summary: t(mode === "mixtape" ? "set_lib_mixtape" : "set_lib_ma") },
          { page: "versions", symbol: "split", title: t("versions_heading"), summary: t(`grouping_${grouping}`) },
        ],
      },
      {
        // What changes the library itself, as against settings
        heading: t("set_group_care"),
        entries: [
          { page: "open", symbol: "merge", title: t("open_items"), summary: t(open ? "set_open_waiting" : "set_open_none"), count: open },
          { page: "former", symbol: "libRemove", title: t("former"), summary: t("set_former_hint") },
          ...(mode === "mixtape" || this._nowhere > 0
            ? [{ page: "unavailable" as const, symbol: "block" as const, title: t("unav_title"), summary: t("set_unav_hint"), count: this._nowhere }]
            : []),
          {
            page: "transfer",
            symbol: "swap",
            title: t("set_transfer"),
            summary: admin && this._auto?.enabled ? t("set_transfer_auto") : t("set_transfer_hint"),
          },
        ],
      },
      {
        heading: t("set_group_general"),
        entries: [
          { page: "controls", symbol: "select", title: t("prefs"), summary: t("set_controls_hint") },
          { page: "display", symbol: "devTablet", title: t("set_display"), summary: displaySummary(t) },
          { page: "notify", symbol: "bell", title: t("set_notify"), summary: t("set_notify_hint") },
          { page: "party", symbol: "party", title: t("party_settings"), summary: t("party_settings_hint") },
          // The card may be newer than the Mixtape that answers it
          ...(this.snapshot?.players.some((player) => player.light_show !== undefined)
            ? [{ page: "lights" as const, symbol: "bulb" as const, title: t("lights"), summary: t("lights_settings_hint") }]
            : []),
          ...(app
            ? [{ page: "app" as const, symbol: "phone" as const, title: t("app_title"), summary: [app.user, app.ha_url.replace(/^https?:\/\//, "")].filter(Boolean).join(" · ") }]
            : []),
        ],
      },
    ];
    if (admin) {
      const entries: Entry[] = [{ page: "profiles", symbol: "people", title: t("profiles_admin"), summary: t("set_profiles_hint") }, { page: "rights", symbol: "check", title: t("rights"), summary: t("rights_hint") }];
      const expires = snapshot.token_expires;
      if (expires) {
        const days = Math.floor((expires - Date.now() / 1000) / 86400);
        entries.push({ page: "ma", symbol: "link", title: t("token_title"), summary: `${t("token_valid_until")} ${this._date(expires)}`, warn: days < 30 });
      }
      sections.push({ heading: t("set_group_admin"), entries });
    }
    return sections;
  }

  /** The overview: the own profile on top, then the areas. In a wide view the page shown is marked. */
  private _renderOverview(t: Translate, sections: Section[], current: Page | null) {
    const profile = this.snapshot?.profile;
    return html`
      ${profile
        ? html`<button class="me ${current === "profile" ? "on" : ""}" aria-current=${current === "profile" ? "page" : "false"} @click=${() => this._go("profile")}>
            <span class="avatar" aria-hidden="true">${(profile.name.trim()[0] ?? "?").toUpperCase()}</span>
            <span class="text">
              <span class="name">${profile.name}</span>
              <span class="by">${t(profile.main ? "main_badge" : "set_profile_own")}</span>
            </span>
            ${icon("chevron", "go")}
          </button>`
        : nothing}
      ${this._renderDevice(t)}
      ${sections.map(
        (section) => html`<div class="section">
          <h3>${section.heading}</h3>
          ${section.entries.map((entry) => this._renderEntry(entry, current))}
        </div>`,
      )}
    `;
  }

  /** Which player is this device: what the card starts with, so right on the overview. Not in the app, where it is the phone. */
  private _renderDevice(t: Translate) {
    if (this.hass?.mixtape_app) return nothing;
    const chosen = this._prefs.device_player;
    return html`<label class="device">
      ${icon("devTablet")}
      <span class="text">
        <span>${t("this_device")}</span>
        <span class="by">${t("set_device_hint")}</span>
      </span>
      <select aria-label=${t("this_device")} @change=${(event: Event) => setPref("device_player", (event.target as HTMLSelectElement).value || null)}>
        <option value="" ?selected=${!chosen}>${t("set_device_auto")}</option>
        ${(this.snapshot?.players ?? [])
          .filter((player) => player.entity_id)
          .map((player) => html`<option value=${player.entity_id!} ?selected=${chosen === player.entity_id}>${player.name}</option>`)}
      </select>
    </label>`;
  }

  private _renderEntry(entry: Entry, current: Page | null) {
    const on = entry.page === current;
    return html`<button class="nav-entry ${on ? "on" : ""}" data-page=${entry.page} aria-current=${on ? "page" : "false"} @click=${() => this._go(entry.page)}>
      ${icon(entry.symbol)}
      <span class="text">
        <span>${entry.title}</span>
        ${entry.summary ? html`<span class="by ${entry.warn ? "warn" : ""}">${entry.summary}</span>` : nothing}
      </span>
      ${entry.count ? html`<span class="count" aria-label=${String(entry.count)}>${entry.count.toLocaleString(this.hass?.language)}</span>` : nothing}
      ${icon("chevron", "go")}
    </button>`;
  }

  /** Open a page, or the overview again. Narrow the overview keeps its place; a page starts at its top. */
  private _go(page: Page | null): void {
    const from = this._page ?? (this._wide ? WIDE_START : null);
    if (page === from) return;
    const order = (value: Page | null) => (value === null ? -1 : PAGES.indexOf(value));
    this._dir = order(page) >= order(from) ? 1 : -1;
    const scroller = this._scroller();
    if (scroller && !this._wide && from === null) this._overviewTop = scroller.scrollTop;
    this._moved = true;
    this._inner = false;
    this._page = page;
    lastPage = page;
    void this.updateComplete.then(() => {
      if (!scroller) return;
      scroller.scrollTop = !this._wide && page === null ? this._overviewTop : 0;
    });
  }

  /** A view inside the page opens or closes: it starts at the top. */
  private _onInner = (event: CustomEvent<{ open: boolean }>) => {
    event.stopPropagation();
    this._inner = event.detail.open;
    const scroller = this._scroller();
    if (scroller) scroller.scrollTop = 0;
  };

  /** The panel that scrolls the settings. */
  private _scroller(): HTMLElement | null {
    return this.closest<HTMLElement>(".panel-body");
  }

  private _measure = (): void => {
    const width = this.getBoundingClientRect().width;
    if (width > 0) this._wide = width >= SPLIT_PX;
    // The overview beside a page fits into what the panel shows inside its padding
    const scroller = this._scroller();
    if (!scroller) return;
    const style = getComputedStyle(scroller);
    this._navHeight = Math.max(0, scroller.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
  };

  // ---------------------------------------------------------------- pages

  private _renderPage(t: Translate, page: Page, back: boolean): TemplateResult {
    const [title, hint, body] = this._pageParts(t, page);
    // The same parts either way, so the content keeps its state while the head steps aside
    return html`<div class="page-head" ?hidden=${this._inner}>
        ${back ? html`<button class="back" @click=${() => this._go(null)}>${icon("back")}${t("settings")}</button>` : nothing}
        <h2>${title}</h2>
        ${hint ? html`<p class="sub">${hint}</p>` : nothing}
      </div>
      <div class="page-body">${body}</div>`;
  }

  /** Title, hint and content of a page. */
  private _pageParts(t: Translate, page: Page): [string, string, unknown] {
    const admin = !!this.hass?.user?.is_admin;
    switch (page) {
      case "profile":
        return [t("profile"), "", this._renderProfile(t)];
      case "stats":
        return [t("stats"), "", html`<cloudless-mixtape-stats .hass=${this.hass}></cloudless-mixtape-stats>`];
      case "history":
        return [
          t("view_history"),
          "",
          html`<cloudless-mixtape-history-days .hass=${this.hass}></cloudless-mixtape-history-days>
            <cloudless-mixtape-history .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-history>`,
        ];
      case "discover":
        return [t("set_discover"), t("disc_page_hint"), html`<cloudless-mixtape-discover-prefs .hass=${this.hass}></cloudless-mixtape-discover-prefs>`];
      case "display":
        return [t("set_display"), t("disp_page_hint"), html`<cloudless-mixtape-display-prefs .hass=${this.hass} .config=${this.config}></cloudless-mixtape-display-prefs>`];
      case "notify":
        return [t("set_notify"), t("notify_page_hint"), html`<cloudless-mixtape-notify-prefs .hass=${this.hass}></cloudless-mixtape-notify-prefs>`];
      case "rating":
        return [t("set_rating"), "", this._renderRating(t)];
      case "library":
        return [t("lib_heading"), "", this._renderLibrary()];
      case "versions":
        return [t("versions_heading"), "", this._renderVersions(t)];
      case "unavailable":
        return [
          t("unav_title"),
          t("unav_hint"),
          html`<cloudless-mixtape-unavailable
            .hass=${this.hass}
            .snapshot=${this.snapshot}
            @mx-unavailable=${(event: CustomEvent<UnavailableDetail>) => (this._nowhere = event.detail.nowhere)}
          ></cloudless-mixtape-unavailable>`,
        ];
      case "transfer":
        return [t("set_transfer"), "", this._renderTransfer(t, admin)];
      case "open":
        return [
          t("open_items"),
          t("open_items_hint"),
          html`<cloudless-mixtape-open-items
            .hass=${this.hass}
            .count=${this.snapshot?.open_items ?? 0}
            .settings=${this.snapshot?.settings}
            .origin=${this._openOrigin}
            @mx-open-filter=${(event: CustomEvent<OpenQuestionsDetail>) => (this._openOrigin = event.detail.origin)}
          ></cloudless-mixtape-open-items>`,
        ];
      case "tags":
        return [
          t("tags"),
          t("tags_hint"),
          html`<cloudless-mixtape-tag-manager .hass=${this.hass} .tags=${this.snapshot?.tags} @mx-subpage=${this._onInner}></cloudless-mixtape-tag-manager>`,
        ];
      case "follow":
        return [t("follow_title"), t("follow_hint"), html`<cloudless-mixtape-follow .hass=${this.hass} .snapshot=${this.snapshot}></cloudless-mixtape-follow>`];
      case "former":
        return [
          t("former"),
          t("former_hint"),
          html`<cloudless-mixtape-former
            .hass=${this.hass}
            .snapshot=${this.snapshot}
            .oldLibrary=${this._oldLibrary}
            .mixtapeLibrary=${this._mixtapeLibrary}
          ></cloudless-mixtape-former>`,
        ];
      case "controls":
        return [t("prefs"), t("set_controls_profile"), this._renderPrefs(t)];
      case "app":
        return [t("app_title"), "", this._renderApp(t)];
      case "profiles":
        return [t("profiles_admin"), "", this._renderAdmin(t)];
      case "party":
        return [t("party_settings"), t("party_page_hint"), html`<cloudless-mixtape-party-prefs .hass=${this.hass}></cloudless-mixtape-party-prefs>`];
      case "lights":
        return [t("lights"), t("lights_page_hint"), html`<cloudless-mixtape-lights-prefs .hass=${this.hass}></cloudless-mixtape-lights-prefs>`];
      case "rights":
        return [
          t("rights"),
          t("rights_page_hint"),
          html`<cloudless-mixtape-rights .hass=${this.hass} .profiles=${this._profiles ?? []}></cloudless-mixtape-rights>`,
        ];
      case "ma":
        return [t("token_title"), "", this._renderToken(t)];
    }
  }

  /** How songs are rated, with the number of songs a change would touch before it applies. */
  private _renderRating(t: Translate) {
    const current = this.snapshot!.settings;
    const draft = this._draft ?? current;
    const changed = JSON.stringify(ratingPart(draft)) !== JSON.stringify(ratingPart(current));
    const profile = this.snapshot?.profile;
    return html`<div class="group">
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
                ${([60, 80, 100] as const).map(
                  (value) =>
                    html`<button
                      class=${draft.favorite_threshold === value ? "on" : ""}
                      aria-label=${t(`threshold_${value}`)}
                      @click=${() => this._set({ favorite_threshold: value })}
                    >
                      ${t("stars_short", { n: value / 20 })}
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
    </div>`;
  }

  /** The library: who leads it and, when Mixtape does, its sources. */
  private _renderLibrary() {
    const mixtape = (this.snapshot?.settings.library_mode ?? this._mode) === "mixtape";
    return html`<div class="group">
      <cloudless-mixtape-library-mode
        .hass=${this.hass}
        .snapshot=${this.snapshot}
        .profiles=${this._profiles}
        @mx-library-mode=${this._onLibraryMode}
      ></cloudless-mixtape-library-mode>
      ${mixtape
        ? html`<cloudless-mixtape-sources .hass=${this.hass} .snapshot=${this.snapshot} .profiles=${this._profiles}></cloudless-mixtape-sources>`
        : nothing}
    </div>`;
  }

  /** How far the versions of a song form one title. */
  private _renderVersions(t: Translate) {
    const grouping = this._grouping ?? this.snapshot?.settings.grouping ?? "all";
    return html`<div class="group">
      <div class="field">
        <div class="head"><span>${t("grouping")}</span></div>
        <div class="segmented grouping" role="radiogroup" aria-label=${t("grouping")}>
          ${GROUPINGS.map(
            (level) =>
              html`<button
                role="radio"
                aria-checked=${grouping === level ? "true" : "false"}
                class=${grouping === level ? "on" : ""}
                ?disabled=${this._busy}
                @click=${() => this._setGrouping(level)}
              >
                ${t(`grouping_${level}`)}
              </button>`,
          )}
        </div>
      </div>
      <p class="sub">${t(`grouping_hint_${grouping}`)}</p>
      <p class="sub">${t("set_versions_open")}</p>
    </div>`;
  }

  /** The library in and out: importing, exporting and, for admins, the regular export. */
  private _renderTransfer(t: Translate, admin: boolean) {
    const auto = this._auto;
    return html`<div class="group">
      ${this._foldEntry("import", "upload", t("lib_import"), t("lib_import_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.import}
        .content=${() => html`<div class="part">
          <cloudless-mixtape-import .hass=${this.hass} .settings=${this.snapshot?.settings} @mx-open-questions=${this._onOpenQuestions}></cloudless-mixtape-import>
        </div>`}
      ></cloudless-mixtape-fold>
      ${this._foldEntry("export", "download", t("export"), t("lib_export_hint"))}
      <cloudless-mixtape-fold
        .open=${!!this._shown.export}
        .content=${() => html`<div class="part"><cloudless-mixtape-export .hass=${this.hass}></cloudless-mixtape-export></div>`}
      ></cloudless-mixtape-fold>
      ${admin
        ? html`${this._foldEntry("auto", "clock", t("lib_auto"), auto ? t(auto.enabled ? "lib_auto_on" : "lib_auto_off") : "")}
            <cloudless-mixtape-fold
              .open=${!!this._shown.auto}
              .content=${() => html`<div class="part">
                <cloudless-mixtape-auto-export .hass=${this.hass} @mx-auto-export=${(event: CustomEvent<AutoExport>) => (this._auto = event.detail)}></cloudless-mixtape-auto-export>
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

  private _foldEntry(part: FoldPart, symbol: IconName, title: string, hint: string, count = 0) {
    const shown = !!this._shown[part];
    return html`<button class="entry fold-entry" data-part=${part} aria-expanded=${shown ? "true" : "false"} @click=${() => (this._shown = { ...this._shown, [part]: !shown })}>
      ${icon(symbol)}
      <span class="text">
        <span>${title}</span>
        ${hint ? html`<span class="by">${hint}</span>` : nothing}
      </span>
      ${count ? html`<span class="count" aria-label=${String(count)}>${count.toLocaleString(this.hass?.language)}</span>` : nothing}
      ${icon("chevron", shown ? "turned" : "")}
    </button>`;
  }

  /** An import's questions: their page, showing only those. */
  private _onOpenQuestions = (event: CustomEvent<OpenQuestionsDetail>) => {
    event.stopPropagation();
    this._openOrigin = event.detail.origin;
    this._go("open");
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
      <div class="row"><span>${t("app_signed_in")}</span><span>${app.user ?? "?"}</span></div>
      <div class="row"><span>${t("app_server")}</span><span>${app.ha_url.replace(/^https?:\/\//, "")}</span></div>
      <div class="row"><span>${t("app_device")}</span><span>${app.device_name}</span></div>
      ${app.set_buffer_minutes ? this._renderBuffer(t, app) : nothing}
      ${app.set_pause_minutes ? this._renderPauseConnection(t, app) : nothing}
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

  /** The Puffer: how many minutes of music the phone keeps ahead when it plays alone. */
  private _renderBuffer(t: Translate, app: MixtapeApp) {
    const save = () => {
      const minutes = Math.round(Number(this._buffer));
      this._buffer = undefined;
      if (Number.isFinite(minutes) && minutes >= 1 && minutes !== app.buffer_minutes) {
        void app.set_buffer_minutes?.(minutes);
      }
    };
    const stored = app.stored_minutes;
    return html`<div class="row">
        <span>${t("app_buffer")}</span>
        <input
          type="number"
          min="1"
          inputmode="numeric"
          aria-label=${t("app_buffer")}
          .value=${String(this._buffer ?? app.buffer_minutes ?? 30)}
          @input=${(event: Event) => (this._buffer = (event.target as HTMLInputElement).value)}
          @change=${save}
          @keydown=${(event: KeyboardEvent) => event.key === "Enter" && save()}
        />
      </div>
      <p class="sub">
        ${t("app_buffer_hint")}${stored ? html` ${t("app_buffer_stored", { n: Math.round(stored) })}` : nothing}
      </p>`;
  }

  /** How long the app keeps its connection while the music is paused: shorter saves battery. */
  private _renderPauseConnection(t: Translate, app: MixtapeApp) {
    const current = app.pause_minutes ?? 30;
    return html`<div class="row">
        <span>${t("app_pause_connection")}</span>
        <select
          aria-label=${t("app_pause_connection")}
          @change=${(event: Event) => void app.set_pause_minutes?.(Number((event.target as HTMLSelectElement).value))}
        >
          ${[5, 15, 30, 60, 0].map(
            (minutes) =>
              html`<option value=${minutes} ?selected=${current === minutes}>
                ${minutes ? t("app_pause_minutes", { n: minutes }) : t("app_pause_always")}
              </option>`,
          )}
        </select>
      </div>
      <p class="sub">${t("app_pause_connection_hint")}</p>`;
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
    const soon = days < 30;
    return html`<div class="group">
      <div class="row">
        <span>${t("token_valid_until")}</span>
        <span class="token ${soon ? "soon" : ""}">${this._date(expires)}</span>
      </div>
      ${soon ? html`<p class="sub">${t(days < 0 ? "token_expired" : "token_soon", { n: Math.max(days, 0) })}</p>` : nothing}
    </div>`;
  }

  private _date(seconds: number): string {
    return new Date(seconds * 1000).toLocaleDateString(this.hass?.language, { day: "numeric", month: "long", year: "numeric" });
  }

  /** The own profile: its name, what its library is, and taking over another profile's songs. */
  private _renderProfile(t: Translate) {
    const profile = this.snapshot?.profile;
    if (!profile) return nothing;
    const name = this._name ?? profile.name;
    const others = (this._profiles ?? []).filter((entry) => entry.id !== profile.id);
    const source = this._copySource ?? others.find((entry) => entry.main)?.id ?? others[0]?.id ?? null;
    return html`<div class="group">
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
      </div>
      ${!profile.main && others.length
        ? html`<div class="group">
            <h3>${t("copy_library")}</h3>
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
            </div>
          </div>`
        : nothing}`;
  }

  /** For admins: who acts as which profile, the profiles themselves, and whom players play for. */
  private _renderAdmin(t: Translate) {
    const profiles = this._profiles;
    const users = this._users;
    if (!profiles || !users) return html`<p class="sub">…</p>`;
    const players = (this.snapshot?.players ?? []).filter((player) => player.available || player.entity_id);
    const defaultOf = (playerId: string) => profiles.find((entry) => entry.default_players?.includes(playerId))?.id ?? null;
    const main = profiles.find((entry) => entry.main);
    return html`<div class="group">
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
      </div>
      <div class="group">
        <h3>${t("profiles_list")}</h3>
        ${profiles.map(
          (entry) => html`<div class="entry">
            ${icon("account")}
            <span class="text">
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
      </div>
      ${players.length
        ? html`<div class="group">
            <h3>${t("player_defaults")}</h3>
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
            )}
          </div>`
        : nothing}`;
  }

  /** How the card behaves on this device: asking before removing, what a full swipe does, which player is this one. */
  private _renderPrefs(t: Translate) {
    const prefs = this._prefs;
    return html`<div class="group">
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
        <select aria-label=${t("pref_swipe_right")} @change=${(event: Event) => setPref("library_swipe_right", (event.target as HTMLSelectElement).value as Prefs["library_swipe_right"])}>
          ${(["end", "next"] as const).map(
            (value) => html`<option value=${value} ?selected=${prefs.library_swipe_right === value}>${t(value === "end" ? "add_end" : "play_next")}</option>`,
          )}
        </select>
      </div>
      <div class="row">
        <span>${t("pref_library_tap")}</span>
        <select aria-label=${t("pref_library_tap")} @change=${(event: Event) => setPref("library_tap", (event.target as HTMLSelectElement).value as Prefs["library_tap"])}>
          ${(["actions", "play", "from", "next", "end"] as const).map(
            (value) => html`<option value=${value} ?selected=${prefs.library_tap === value}>${t(`pref_tap_${value}`)}</option>`,
          )}
        </select>
      </div>
      <div class="row">
        <span>${t("pref_confirm_replace")}</span>
        <button
          class="switch ${prefs.confirm_replace ? "on" : ""}"
          role="switch"
          aria-checked=${prefs.confirm_replace ? "true" : "false"}
          aria-label=${t("pref_confirm_replace")}
          @click=${() => setPref("confirm_replace", !prefs.confirm_replace)}
        ></button>
      </div>
      <div class="row">
        <span>${t("pref_start_tab")}</span>
        <select aria-label=${t("pref_start_tab")} @change=${(event: Event) => setPref("start_tab", (event.target as HTMLSelectElement).value as Prefs["start_tab"])}>
          ${(["queue", "library", "mix", "last"] as const).map(
            (value) => html`<option value=${value} ?selected=${prefs.start_tab === value}>${t(value === "last" ? "pref_start_last" : value)}</option>`,
          )}
        </select>
      </div>
      <div class="row">
        <span>${t("pref_script")}</span>
        <select aria-label=${t("pref_script")} @change=${(event: Event) => setPref("script", (event.target as HTMLSelectElement).value as Prefs["script"])}>
          ${(["original", "latin", "both"] as const).map(
            (value) => html`<option value=${value} ?selected=${prefs.script === value}>${t(`pref_script_${value}`)}</option>`,
          )}
        </select>
      </div>
      <p class="sub">${t("pref_script_hint")}</p>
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
    </div>`;
  }

  // ---------------------------------------------------------------- lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    this._stopPrefs = onPrefs(() => (this._prefs = getPrefs()));
    // Know the width before the first drawing, so a wide view does not start narrow
    const width = this.parentElement?.getBoundingClientRect().width ?? 0;
    if (width > 0) this._wide = width >= SPLIT_PX;
    this._resize = new ResizeObserver(this._measure);
    this._resize.observe(this);
    const scroller = this._scroller();
    if (scroller) this._resize.observe(scroller);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopPrefs?.();
    this._resize?.disconnect();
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

  // ---------------------------------------------------------------- actions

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
