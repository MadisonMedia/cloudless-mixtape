// The player: one component that draws itself by the room it has.

import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";

import { intervalWords, translator, type Translate } from "./i18n";
import { icon, type IconName } from "./icons";
import "./clock";
import "./steady";
import "./library";
import "./lyrics";
import "./mix";
import "./lights";
import "./party";
import "./rating";
import type { RateDetail } from "./rating";
import "./settings";
import { tagColor, tagDots, tagStyles, tagsOf, type TagsDetail } from "./tags";
import { hasVersions, playable, versionItem, versionMarks, versionStyles, type TitleChangedDetail, type TitlePatch, type VersionChosenDetail } from "./titles";
import "./swipe";
import type { LongPressDetail, MixtapeSwipe, SwipeAction, SwipeDetail } from "./swipe";
import { startDrag } from "./reorder";
import { bump, flash, flip, measure, motion, motionStyles } from "./motion";
import { storeFor } from "./store";
import { playerStyles } from "./player-styles";
import { controls } from "./styles";
import { recentItems } from "./recent";
import type {
  CardConfig,
  Explain,
  Hass,
  HassEntity,
  MediaItem,
  PassedOver,
  PlayerState,
  QueueData,
  QueueItem,
  RatingItem,
  SavedGroup,
  Sheet,
  Snapshot,
  Song,
  Tab,
  Tier,
  TitleInfo,
} from "./types";
import { accentOf, ageWords, fmtTime, lsGet, lsSet } from "./util";
import { getPrefs, onPrefs, setPref, useProfilePrefs, withDisplay } from "./prefs";
import { scriptData, scriptedHass } from "./script";
import { waitingToAsk, type Upcoming } from "./waiting";

const TOAST_MS = 5000;
/** How long a removed row stays in place, marked, with its undo. */
const GHOST_MS = 5000;
const QUESTION_MS = 15000;
const LONG_PRESS_MS = 550;
const SWIPE_PX = 60;
const VOLUME_SEND_MS = 200;
const GONE = ["off", "unavailable", "unknown"];
const SLEEP_MINUTES = [15, 30, 45, 60, 90];
const FEATURE_GROUPING = 524288;
const FEATURE_SHUFFLE = 32768;
const FEATURE_REPEAT = 262144;
const STORE_LYRICS = "cloudless_mixtape_lyrics";
const STORE_LAST_TAB = "cloudless_mixtape_last_tab";
const TABS: Tab[] = ["queue", "library", "mix", "settings"];
const TAB_ICONS: Record<Tab, IconName> = {
  queue: "queue",
  library: "music",
  mix: "tune",
  settings: "settings",
};
/** From this width on, queue rows show their actions at once instead of opening on a tap. */
const WIDE_PX = 520;
/** Scrolled this far, the stage of a narrow page folds to a bar. */
const FOLD_AT_PX = 56;
/** A pull this long at the top of the content unfolds it again. */
const PULL_PX = 64;

/** The version in the address this copy of the card was loaded from, to notice when the integration has a newer one. */
const OWN_VERSION = (() => {
  try {
    return new URL(import.meta.url).searchParams.get("v");
  } catch {
    return null;
  }
})();
/** One hint per page, however many cards it has. */
let updateHinted = false;

interface Toast {
  text: string;
  undo?: () => void;
  /** A question: its answers as buttons. It stays longer and ends with an answer. */
  actions?: { label: string; run: () => void; primary?: boolean }[];
}

interface RateTarget {
  song_id?: number | null;
  uri?: string;
  player_id?: string;
}

/** A removed queue row that still shows in its place for a moment. */
interface QueueGhost {
  item: QueueItem;
  /** The row it came after, to keep its place when the queue no longer lists it. */
  prev: string | null;
  index: number;
  /** Undo was asked for; the row shows normal again until the queue brings the item back. */
  restoring: boolean;
  undo?: () => Promise<boolean>;
}

interface QueueEntry {
  item: QueueItem;
  ghost?: QueueGhost;
}

export class MixtapePlayer extends LitElement {
  @property({ attribute: false }) config: CardConfig = {};
  @property({ type: Boolean, reflect: true }) dialog = false;
  @property() tab: Tab = "queue";
  /** An album, artist or playlist to show in the library once it is there, e.g. from the playback menu. */
  @property({ attribute: false }) openItem?: MediaItem;

  @state() private _snapshot: Snapshot | null = null;
  @state() private _error: string | null = null;
  @state() private _tier: Tier = "compact";
  @state() private _stacked = false;
  @state() private _queue: QueueData | null = null;
  /** Rows that were removed and still show for a moment, by queue item id. */
  @state() private _ghosts: Map<string, QueueGhost> = new Map();
  private _ghostTimers = new Map<string, number>();
  /** A row that came back by undo keeps the element of the one it replaces: new item id to old one. */
  private _aliases = new Map<string, string>();
  @state() private _selected: string | null = null;
  @state() private _toast: Toast | null = null;
  @state() private _volumeOpen = false;
  @state() private _accent: string | null = null;
  @state() private _playOverride: boolean | null = null;
  @state() private _songOverride: { uri: string; rating: number | null; favorite: boolean } | null = null;
  /** The tags of the current song just given or taken, until the integration reports them. */
  @state() private _songTags: { uri: string; tags: number[] } | null = null;
  /** Picking queue rows to tag them or put them into a playlist, by queue item id. */
  @state() private _qSelecting = false;
  @state() private _qPicked: Set<string> = new Set();
  @state() private _volumeOverride: number | null = null;
  /** Narrow page: the stage folded to a bar because the content was scrolled. */
  @state() private _autoFolded = false;
  /** Narrow page: the stage folded by hand; kept on this device. */
  @state() private _handFolded = getPrefs().stage_folded;
  /** The devices that cannot be reached, folded away at the end of the list. */
  @state() private _goneOpen = false;
  /** The group whose name is being entered to keep it, as its members joined by commas. */
  @state() private _savingGroup: string | null = null;
  @state() private _groupName = "";
  /** The kept group whose menu is open, and the name typed to rename it. */
  @state() private _groupMenu: string | null = null;
  @state() private _renameText = "";
  /** The players picked while the members of a kept group are edited. */
  @state() private _editMembers: Set<string> | null = null;
  private _scrollBody: HTMLElement | null = null;
  private _ignoreScrollUntil = 0;
  private _scrollFrame = 0;
  private _pull: { x: number; y: number; top: number } | null = null;

  private _hass?: Hass;
  /** Home Assistant as it came, before names were written as the profile chose. */
  private _rawHass?: Hass;
  /** Read the snapshot of the shared subscription again, e.g. after the way of writing names changed. */
  private _takeSnapshot?: () => void;
  private _unsubscribe: (() => void) | null = null;
  private _observer?: ResizeObserver;
  private _volumeTimer: number | undefined;
  private _partsObserver?: ResizeObserver;
  private _observedTop: Element | null = null;
  private _observedBottom: Element | null = null;
  private _recentAt = 0;
  private _recentLoading = false;
  private _toastTimer: number | undefined;
  private _playTimer: number | undefined;
  private _queueKey = "";
  private _accentFor = "";
  private _latched: string | null = null;
  private _press: { timer: number; long: boolean } | null = null;
  private _swipe: { x: number; y: number } | null = null;
  private _volumeSentAt = 0;
  private _dialogElement: (HTMLElement & { hass?: Hass }) | null = null;
  private _partyElement: (HTMLElement & { hass?: Hass; entity?: string | null }) | null = null;
  /** Whether the address of the page was looked at for a view to open with. */
  private _viewTaken = false;
  private _queueLoading = false;
  private _flipBefore: Map<string, number> | null = null;
  private _artNow = "";
  private _artPrev = "";
  private _tabDir = 1;
  private _scrollByTab: Partial<Record<Tab, number>> = {};
  private _toastId = 0;
  private _sheetTimer: number | undefined;
  private _swipeCache: { language: string; start: SwipeAction[]; end: SwipeAction[] } | null = null;
  @state() private _toastOut = false;
  @state() private _sheetOut = false;
  /** Queue rows have room for their actions. */
  @state() private _wideList = false;
  /** The name field for a new playlist in the playlist picker. */
  @state() private _naming = false;
  private _listObserver?: ResizeObserver;
  private _observedList: Element | null = null;

  /** Inside the Mixtape app: the phone's own media player, once Mixtape found it. */
  @state() private _appEntity: string | null = null;
  private _appKey = "";
  private _appControlSeq = 0;

  /** Another player this card controls for now, chosen in the devices tab. */
  @state() private _remote: string | null = null;
  @state() private _sheet: Sheet | null = null;
  @state() private _sheetData: unknown = null;
  @state() private _lyricsOn = lsGet(STORE_LYRICS) === "1";
  @state() private _recent: MediaItem[] | null = null;
  @state() private _suggestHidden = false;

  /** A page of its own, such as the sidebar entry: no closing, no opening of a dialog. */
  @property({ type: Boolean }) page = false;

  private _pausedAt: number | null = null;
  private _pauseTimer: number | undefined;
  private _pauseKey = "";

  static override styles = [controls, motionStyles, tagStyles, versionStyles, playerStyles];

  // ------------------------------------------------------------- lifecycle

  set hass(hass: Hass) {
    const old = this._hass;
    this._rawHass = hass;
    // Every part of the card sees names written as the profile chose
    this._hass = scriptedHass(hass, getPrefs().script);
    if (this._dialogElement) this._dialogElement.hass = this._hass;
    if (this._partyElement) this._partyElement.hass = this._hass;
    if (this.isConnected) this._connectStore();
    // Home Assistant hands over a new object on every change anywhere in the house
    if (!old || this._relevant(old, hass)) this.requestUpdate();
  }

  get hass(): Hass | undefined {
    return this._hass;
  }

  private _relevant(old: Hass, hass: Hass): boolean {
    if (old.language !== hass.language || old.connection !== hass.connection) return true;
    const sensor = this.config.view_assist_sensor || lsGet("view_assist_sensor");
    if (sensor && old.states[sensor] !== hass.states[sensor]) return true;
    const id = this._entityId;
    if (id && old.states[id] !== hass.states[id]) return true;
    if (this._sheet?.kind === "devices") {
      return (this._snapshot?.players ?? []).some((player) => player.entity_id && old.states[player.entity_id] !== hass.states[player.entity_id]);
    }
    return false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this._connectStore();
    // The large player on a page of its own opens with the tab the profile chose
    if (!this.dialog && !this.openItem && !this._started) this.tab = this._startTab();
    this._started = true;
    this._stopPrefs = onPrefs(() => {
      // Another way of writing names: every part gets Home Assistant and the snapshot anew
      if (this._rawHass) this.hass = this._rawHass;
      this._takeSnapshot?.();
      this.requestUpdate();
    });
    this._observer = new ResizeObserver((entries) => this._measure(entries[0].contentRect.width));
    this._observer.observe(this);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._stopPrefs?.();
    this._unsubscribe?.();
    this._unsubscribe = null;
    this._observer?.disconnect();
    this._partsObserver?.disconnect();
    this._listObserver?.disconnect();
    this._observedList = null;
    this._unwatchScroll();
    this._observedTop = this._observedBottom = null;
    window.clearTimeout(this._volumeTimer);
    window.clearTimeout(this._toastTimer);
    window.clearTimeout(this._pauseTimer);
    window.clearTimeout(this._sheetTimer);
    this._closeDialog();
    this._partyElement?.remove();
  }

  private _connectStore(): void {
    if (this._unsubscribe || !this._hass) return;
    const store = storeFor(this._hass);
    const take = () => {
      this._snapshot = scriptData(store.snapshot, getPrefs().script);
      this._error = store.error;
      // How the card behaves belongs to the profile: its values come with the snapshot
      const snapshot = store.snapshot;
      if (snapshot)
        useProfilePrefs(snapshot.profile?.id, snapshot.settings.card, (change) =>
          this._hass!.callWS({ type: "cloudless_mixtape/settings/card", ...change }),
        );
      // Tags shown ahead of the integration step back once it reports them, or the song is gone
      const shown = this._songTags;
      if (shown) {
        const reported = store.snapshot?.players.find((player) => player.song?.uri === shown.uri)?.song?.tags;
        if (!reported || (reported.length === shown.tags.length && reported.every((id) => shown.tags.includes(id)))) this._songTags = null;
      }
    };
    this._takeSnapshot = take;
    this._unsubscribe = store.subscribe(take);
    take();
  }

  private _measure(width: number): void {
    const size = this.dialog ? "large" : (this.config.size ?? "auto");
    let tier: Tier;
    if (size !== "auto") tier = size;
    else if (width < 150) tier = "mini";
    else if (width < 400) tier = "compact";
    else if (width < 700) tier = "medium";
    else tier = "large";
    this._tier = tier;
    this._stacked = tier === "large" && width < 700;
  }

  /** The library keeps its place while other tabs show, once it was opened. */
  private _libraryUsed = false;
  /** Songs taken into the library from the player, so its button goes before the next snapshot says so. */
  @state() private _addedUris: Set<string> = new Set();
  /** Interruptions of Rotation already announced, as "player|at". */
  private _announced = new Set<string>();
  /** Whether the profile follows the artist an item menu is open for; null while unknown. */
  @state() private _sheetFollow: { uri: string; id: number | null } | null = null;
  private _stopPrefs?: () => void;
  private _started = false;

  /** The tab the large player opens with: the profile's choice, or the one open last on this device. */
  private _startTab(): Tab {
    const chosen = getPrefs().start_tab;
    if (chosen !== "last") return chosen;
    const last = lsGet(STORE_LAST_TAB) as Tab | null;
    return last && TABS.includes(last) ? last : "queue";
  }

  /** The album and artists of the song the playback menu is about, to go to them. */
  private _related: { uri: string; load: Promise<{ album: MediaItem | null; artists: MediaItem[] }> } | null = null;
  /** The playback menu asks once more before it takes the song out of the library. */
  @state() private _removeAsked = false;

  override willUpdate(changed: PropertyValues): void {
    if (this.tab === "library") this._libraryUsed = true;
    if (changed.has("config") || changed.has("dialog")) this._measure(this.getBoundingClientRect().width);
    if (changed.has("tab")) {
      if (this.tab !== "queue") this._endQueueSelect();
      if (this._started) lsSet(STORE_LAST_TAB, this.tab);
      const old = changed.get("tab") as Tab | undefined;
      if (old) {
        // The new tab slides in from the side it lies on; each tab keeps its own scroll position
        this._tabDir = TABS.indexOf(this.tab) >= TABS.indexOf(old) ? 1 : -1;
        // Restoring the scroll position of the other tab must not fold or unfold the stage
        this._ignoreScrollUntil = performance.now() + 500;
        const body = this.renderRoot?.querySelector<HTMLElement>(".panel-body");
        if (body) this._scrollByTab[old] = body.scrollTop;
      }
    }
    // Rows that move in the queue glide to their new place
    if ((changed.has("_queue") || changed.has("_ghosts")) && !this._flipBefore)
      this._flipBefore = measure(this.renderRoot?.querySelector(".queue, .below"));
  }

  override updated(changed: PropertyValues): void {
    // A screen that only shows the party opens it by the address of the page: ?view=party
    if (this.page && !this._viewTaken && this._hass && this._snapshot) {
      this._viewTaken = true;
      if (new URLSearchParams(window.location.search).get("view") === "party") this._openParty();
    }
    // Something to show in the library, handed over when this large player opened for it
    if (changed.has("openItem") && this.openItem) {
      const item = this.openItem;
      this.openItem = undefined;
      this._showInLibrary(item);
    }
    if (changed.has("tab") && changed.get("tab")) {
      const body = this.renderRoot.querySelector<HTMLElement>(".panel-body");
      if (body) body.scrollTop = this._scrollByTab[this.tab] ?? 0;
    }
    if (this._flipBefore) {
      flip(this.renderRoot.querySelector(".queue, .below"), this._flipBefore, this);
      this._flipBefore = null;
    }
    const entity = this._entity;
    this._trackPause(entity);
    this._loadQueue();
    this._loadAccent(entity);
    this._watchParts();
    this._watchList();
    this._watchScroll();
    this._hintUpdate();
    this._announceInterruption();
    this._findAppPlayer();
    this._applyAppControl();
  }

  /** Inside the Mixtape app without a connection: a quiet note, and how many changes wait. */
  private _renderOffline(t: Translate) {
    const app = this._hass?.mixtape_app;
    if (!app?.offline) return nothing;
    const waiting = app.pending ?? 0;
    return html`<div class="offline-note" role="status">
      ${icon("linkOff")}<span>${waiting ? t("app_offline_pending", { n: waiting }) : t("app_offline")}</span>
    </div>`;
  }

  /** Inside the Mixtape app: a speaker tapped in the phone's media controls becomes the one shown. */
  private _applyAppControl(): void {
    const control = this._hass?.mixtape_app?.control;
    if (!control || control.seq === this._appControlSeq) return;
    const player = this._snapshot?.players.find((entry) => entry.entity_id === control.entity_id);
    if (!player) return; // once the snapshot knows it
    this._appControlSeq = control.seq;
    this._control(player);
  }

  /**
   * Inside the Mixtape app the phone itself is the own device. Mixtape knows which media player
   * belongs to the phone's Sendspin player; asked again when the players change, as the phone's
   * player only shows up in Music Assistant once it connected.
   */
  private _findAppPlayer(): void {
    const app = this._hass?.mixtape_app;
    if (!app?.sendspin_id || !this._snapshot) return;
    const key = [app.sendspin_id, ...this._snapshot.players.map((player) => `${player.player_id}=${player.entity_id}`)].join("|");
    if (key === this._appKey) return;
    this._appKey = key;
    this._hass!.callWS<{ player_id: string; entity_id: string | null } | null>({
      type: "cloudless_mixtape/app/player",
      sendspin_id: app.sendspin_id,
    }).then(
      (found) => (this._appEntity = found?.entity_id ?? null),
      (err) => {
        // e.g. without a connection: ask again with the next look
        this._appKey = "";
        console.warn("Mixtape: the phone's player is not known", err);
      },
    );
  }

  /** The device the card runs on: the phone inside the app, otherwise what the person chose. */
  private get _deviceEntity(): string | null {
    return this._hass?.mixtape_app ? this._appEntity : getPrefs().device_player;
  }

  /** A player's name; the phone is "This phone" inside the app. */
  private _nameOf(entityId: string | null | undefined, fallback = ""): string {
    if (entityId && this._hass?.mixtape_app && entityId === this._appEntity) return translator(this._hass)("this_phone");
    return (entityId ? this._hass?.states[entityId]?.attributes.friendly_name : undefined) ?? fallback;
  }

  /** Right after something replaced the queue under a running Rotation: one message with an undo. */
  private _announceInterruption(): void {
    const player = this._player;
    const gap = player?.interrupted;
    if (!player || !gap) return;
    const key = `${player.player_id}|${gap.at}`;
    if (this._announced.has(key)) return;
    this._announced.add(key);
    if (Date.now() / 1000 - gap.at > 30) return;
    const t = translator(this._hass);
    this._showToast({ text: t("rotation_interrupted_toast"), undo: gap.undo ? () => void this._resumeRotation(true) : undefined });
  }

  /** Go on with an interrupted Rotation behind what plays now, or bring the old queue back. */
  private async _resumeRotation(restore: boolean): Promise<void> {
    const player = this._player;
    if (!player || !this._hass) return;
    const t = translator(this._hass);
    try {
      await this._hass.callWS({ type: "cloudless_mixtape/rotation/resume", player_id: player.player_id, ...(restore ? { restore: true } : {}) });
    } catch (err: any) {
      if (err?.code === "too_late" || err?.code === "nothing_to_resume") {
        this._showToast({ text: t(err.code === "too_late" ? "rotation_too_late" : "rotation_nothing_to_resume") });
        return;
      }
      this._fail(err);
      return;
    }
    this._bumpQueue();
    this._showToast({ text: t(restore ? "rotation_restored" : "rotation_resumed") });
  }

  private async _dismissInterruption(): Promise<void> {
    const player = this._player;
    if (player) await this._ws({ type: "cloudless_mixtape/rotation/dismiss", player_id: player.player_id });
  }

  /** The hint under the title while a Rotation waits to go on. */
  private _renderInterrupted(t: Translate, player: PlayerState | undefined): TemplateResult | typeof nothing {
    const gap = player?.interrupted;
    if (!gap) return nothing;
    // While the undo is offered there is no room for words beside three buttons on a phone: the icon says it
    return html`<span class="chip paused-rotation mx-fade-in" role="group" aria-label=${t("rotation_interrupted")} title=${t("rotation_interrupted")}>
      ${icon("shuffle")}${gap.undo ? nothing : html`<span>${t("rotation_paused_short")}</span>`}
      <button class="chip-act" @click=${() => this._resumeRotation(false)}>${t("rotation_resume")}</button>
      ${gap.undo ? html`<button class="chip-act" @click=${() => this._resumeRotation(true)}>${t("undo")}</button>` : nothing}
      <button class="chip-x" aria-label=${t("rotation_dismiss")} title=${t("rotation_dismiss")} @click=${this._dismissInterruption}>${icon("close")}</button>
    </span>`;
  }

  /** Queue rows show their actions at once when the panel is wide enough. */
  private _watchList(): void {
    const body = this.renderRoot.querySelector(".panel-body");
    if (body === this._observedList) return;
    this._listObserver ??= new ResizeObserver((entries) => {
      const wide = entries[0].contentRect.width >= WIDE_PX;
      if (wide !== this._wideList) {
        this._wideList = wide;
        this._selected = null;
      }
    });
    this._listObserver.disconnect();
    this._observedList = body;
    if (body) this._listObserver.observe(body);
  }

  /** Only the large player on a narrow page folds its stage. */
  private get _foldable(): boolean {
    return this._stacked && this.dialog;
  }

  private get _folded(): boolean {
    return this._foldable && (this._handFolded || this._autoFolded);
  }

  /** Scrolling the content down folds the stage; pulling down at the top unfolds it. */
  private _watchScroll(): void {
    const body = this._foldable ? this.renderRoot.querySelector<HTMLElement>(".panel-body") : null;
    if (body === this._scrollBody) return;
    this._unwatchScroll();
    this._scrollBody = body;
    if (!body) return;
    body.addEventListener("scroll", this._onBodyScroll, { passive: true });
    body.addEventListener("touchstart", this._onPullStart, { passive: true });
    body.addEventListener("touchmove", this._onPullMove, { passive: true });
    body.addEventListener("touchend", this._onPullEnd, { passive: true });
    body.addEventListener("touchcancel", this._onPullEnd, { passive: true });
    body.addEventListener("wheel", this._onWheel, { passive: true });
  }

  private _unwatchScroll(): void {
    const body = this._scrollBody;
    if (!body) return;
    body.removeEventListener("scroll", this._onBodyScroll);
    body.removeEventListener("touchstart", this._onPullStart);
    body.removeEventListener("touchmove", this._onPullMove);
    body.removeEventListener("touchend", this._onPullEnd);
    body.removeEventListener("touchcancel", this._onPullEnd);
    body.removeEventListener("wheel", this._onWheel);
    this._scrollBody = null;
    cancelAnimationFrame(this._scrollFrame);
  }

  private _onBodyScroll = (): void => {
    if (this._scrollFrame) return;
    this._scrollFrame = requestAnimationFrame(() => {
      this._scrollFrame = 0;
      const body = this._scrollBody;
      if (!body || this._folded || performance.now() < this._ignoreScrollUntil) return;
      // Fold only once the content really moved; unfolding needs a pull at the top (hysteresis)
      if (body.scrollTop > FOLD_AT_PX) this._setFold(true, false);
    });
  };

  private _onPullStart = (event: TouchEvent): void => {
    const touch = event.touches[0];
    this._pull = touch && event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY, top: this._scrollBody?.scrollTop ?? 0 } : null;
  };

  private _onPullMove = (event: TouchEvent): void => {
    const pull = this._pull;
    const touch = event.touches[0];
    if (!pull || !touch || !this._folded || this._handFolded) return;
    if (pull.top > 0 || (this._scrollBody?.scrollTop ?? 0) > 0) return;
    // Rows that are dragged or swiped have the gesture already
    if (this.renderRoot.querySelector(".dragging-row")) return;
    const dy = touch.clientY - pull.y;
    const dx = Math.abs(touch.clientX - pull.x);
    if (dy > PULL_PX && dy > dx * 1.5) {
      this._pull = null;
      this._setFold(false, false);
    }
  };

  private _onPullEnd = (): void => {
    this._pull = null;
  };

  private _onWheel = (event: WheelEvent): void => {
    if (!this._folded || this._handFolded || event.deltaY > -30) return;
    if ((this._scrollBody?.scrollTop ?? 0) <= 0) this._setFold(false, false);
  };

  /** Fold or unfold the stage. By hand it is remembered on this device. */
  private _setFold(folded: boolean, byHand: boolean): void {
    this._ignoreScrollUntil = performance.now() + 450;
    if (byHand || !folded) {
      this._handFolded = byHand && folded;
      if (getPrefs().stage_folded !== this._handFolded) setPref("stage_folded", this._handFolded);
    }
    this._autoFolded = folded && !byHand;
  }

  private _renderFoldBar(
    t: Translate,
    entity: HassEntity | undefined,
    player: PlayerState | undefined,
    hasTrack: boolean,
    playing: boolean,
    picture: string,
  ): TemplateResult {
    const folded = this._folded;
    const toggle = this._foldToggle(t);
    const stop = (event: Event) => event.stopPropagation();
    const song = hasTrack ? this._currentSong(player) : undefined;
    const content = hasTrack
      ? html`${picture
            ? html`<img class="fold-art" src=${picture} alt="" draggable="false" />`
            : html`<span class="fold-art">${icon("music")}</span>`}
          <span class="fold-text">
            <span class="fold-title">${entity!.attributes.media_title}</span>
            <span class="fold-sub">${entity!.attributes.media_artist ?? ""}</span>
          </span>
          ${song
            ? html`<cloudless-mixtape-rating
                class="fold-rating"
                .mode=${this._snapshot!.settings.rating_mode}
                .rating=${song.rating}
                .favorite=${song.favorite}
                .halfStars=${this._snapshot!.settings.half_stars}
                .label=${t(this._snapshot!.settings.rating_mode === "stars" ? "rate" : "favorite")}
                @click=${stop}
                @rate=${(event: CustomEvent<RateDetail>) =>
                  this._rate(event.detail, song.song_id ? { song_id: song.song_id } : { player_id: player!.player_id }, song, true)}
              ></cloudless-mixtape-rating>`
            : nothing}
          <button
            class="btn ghost fold-btn"
            aria-label=${t(playing ? "pause" : "play")}
            @click=${(event: Event) => {
              stop(event);
              this._playPause(playing);
            }}
          >
            ${keyed(playing, icon(playing ? "pause" : "play"))}
          </button>
          <button
            class="btn ghost fold-btn"
            aria-label=${t("next")}
            @click=${(event: Event) => {
              stop(event);
              this._media("media_next_track");
            }}
          >
            ${icon("next")}
          </button>`
      : html`<span class="fold-art">${icon("music")}</span>
          <span class="fold-text">
            <span class="fold-title">${this._nameOf(entity?.entity_id)}</span>
          </span>
          ${player
            ? html`<button
                class="pill primary fold-pill"
                @click=${(event: Event) => {
                  stop(event);
                  void this._toggleRotation();
                }}
              >
                ${icon("shuffle")}<span>${t("rotation_start")}</span>
              </button>`
            : nothing}`;
    return html`<div
        class="fold-bar"
        role="button"
        tabindex=${folded ? "0" : "-1"}
        aria-hidden=${folded ? "false" : "true"}
        aria-label=${t("stage_unfold")}
        @click=${() => this._setFold(false, true)}
        @keydown=${(event: KeyboardEvent) => (event.key === "Enter" || event.key === " ") && event.target === event.currentTarget && this._setFold(false, true)}
      >
        ${content}${folded ? toggle : nothing}
      </div>`;
  }

  /** The button that folds the stage by hand, or opens it again. */
  private _foldToggle(t: Translate): TemplateResult {
    const folded = this._folded;
    return html`<button
      class="btn ghost fold-toggle"
      aria-label=${t(folded ? "stage_unfold" : "stage_fold")}
      title=${t(folded ? "stage_unfold" : "stage_fold")}
      aria-expanded=${folded ? "false" : "true"}
      @click=${(event: Event) => {
        event.stopPropagation();
        this._setFold(!folded, true);
      }}
    >
      ${icon("chevron")}
    </button>`;
  }

  /** A card that is older than the integration says so once, and offers to load the new one. */
  private _hintUpdate(): void {
    const served = this._snapshot?.frontend_version;
    if (updateHinted || !served || !OWN_VERSION || served === OWN_VERSION || this._toast) return;
    updateHinted = true;
    const t = translator(this._hass);
    this._showToast({
      text: t("card_updated"),
      actions: [
        { label: t("reload"), run: () => window.location.reload(), primary: true },
        { label: t("later"), run: () => undefined },
      ],
    });
  }

  /** The lyrics and the suggestions fill the room between title and controls, however tall these are. */
  private _watchParts(): void {
    const stage = this.renderRoot.querySelector<HTMLElement>(".stage");
    const top = stage?.querySelector<HTMLElement>(":scope > .top") ?? null;
    const bottom = stage?.querySelector<HTMLElement>(":scope > .bottom") ?? null;
    if (top === this._observedTop && bottom === this._observedBottom) return;
    this._partsObserver ??= new ResizeObserver(() => {
      const box = this.renderRoot.querySelector<HTMLElement>(".stage");
      if (!box) return;
      if (this._observedTop) box.style.setProperty("--top-h", `${(this._observedTop as HTMLElement).offsetHeight}px`);
      if (this._observedBottom) box.style.setProperty("--bot-h", `${(this._observedBottom as HTMLElement).offsetHeight}px`);
    });
    this._partsObserver.disconnect();
    this._observedTop = top;
    this._observedBottom = bottom;
    if (top) this._partsObserver.observe(top);
    if (bottom) this._partsObserver.observe(bottom);
  }

  // ----------------------------------------------------------------- state

  /** The media player this card shows: a fixed one, the one of a View Assist display, or the one that plays. */
  private get _entityId(): string | null {
    return this._remote ?? this._ownEntityId;
  }

  private get _ownEntityId(): string | null {
    const fixed = this.config.entity;
    if (fixed && fixed !== "auto") return fixed;
    const sensor = this.config.view_assist_sensor || lsGet("view_assist_sensor");
    const device = sensor ? this._hass?.states[sensor]?.attributes?.musicplayer_device : null;
    if (device) return device;
    if (this.config.fallback_entity) return this.config.fallback_entity;
    const own = this._deviceEntity;
    if (own && (this._snapshot?.players ?? []).some((player) => player.entity_id === own)) return own;
    const players = (this._snapshot?.players ?? []).filter((player) => player.entity_id && player.available);
    const latched = players.find((player) => player.entity_id === this._latched);
    const playing = players.find((player) => player.state === "playing");
    const chosen = latched && (latched.state === "playing" || !playing) ? latched : (playing ?? players[0]);
    this._latched = chosen?.entity_id ?? null;
    return this._latched;
  }

  private get _entity(): HassEntity | undefined {
    const id = this._entityId;
    return id ? this._hass?.states[id] : undefined;
  }

  private get _player(): PlayerState | undefined {
    const id = this._entityId;
    return id ? this._snapshot?.players.find((player) => player.entity_id === id) : undefined;
  }

  private _url(path: string | undefined | null): string {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/.test(path)) return path;
    return this._hass?.hassUrl ? this._hass.hassUrl(path) : path;
  }


  private async _loadQueue(): Promise<void> {
    const player = this._player;
    if (!player || !this._hass || this._tier === "icon" || this._tier === "mini") return;
    if (this._tier === "compact" && this.config.show_next === false) return;
    const key = [player.player_id, player.queue_revision, player.current_item_id, player.rotation?.auto_items.length].join("|");
    if (key === this._queueKey) return;
    this._queueKey = key;
    this._queueLoading = true;
    try {
      const queue = await this._hass.callWS<QueueData>({ type: "cloudless_mixtape/queue", player_id: player.player_id });
      if (key === this._queueKey) {
        this._settleGhosts(this._queue, queue);
        this._queue = queue;
      }
    } catch {
      if (key === this._queueKey) this._queue = null;
    } finally {
      if (key === this._queueKey) {
        this._queueLoading = false;
        this.requestUpdate();
      }
    }
  }

  private async _loadAccent(entity: HassEntity | undefined): Promise<void> {
    if (withDisplay(this.config).accent_from_cover === false) return;
    const picture = this._url(entity?.attributes.entity_picture_local ?? entity?.attributes.entity_picture);
    if (picture === this._accentFor) return;
    this._accentFor = picture;
    // In the app, pictures of Home Assistant are not readable across origins; the app hands them over itself.
    const imageSrc = this._hass?.mixtape_app?.image_src;
    const readable = picture && imageSrc ? await imageSrc(picture).catch(() => picture) : picture;
    const accent = readable ? await accentOf(readable) : null;
    if (picture === this._accentFor) this._accent = accent;
  }

  // ---------------------------------------------------------------- render

  override render() {
    const t = translator(this._hass);
    const tier = this._tier;
    if (tier === "icon") {
      return html`<button class="icon-only" aria-label=${t("open_player")} @click=${() => this._open(this._startTab())}>${icon("music")}</button>`;
    }
    const entity = this._entity;
    const player = this._player;
    // A player that stopped keeps its title: it shows, ready to go on
    const hasTrack = !!entity && !GONE.includes(entity.state) && !!entity.attributes.media_title;
    const playing = this._playOverride ?? entity?.state === "playing";
    const picture = hasTrack ? this._url(entity!.attributes.entity_picture_local ?? entity!.attributes.entity_picture) : "";
    const classes = [
      "root",
      `t-${tier}`,
      this._stacked ? "stacked" : "",
      playing ? "playing" : "paused",
      hasTrack ? "has-track" : "idle",
      picture ? "has-art" : "",
      withDisplay(this.config).effects === "lite" ? "lite" : "",
      this._lyricsOn && hasTrack && tier !== "mini" ? "lyrics-on" : "",
      this._suggesting(entity, hasTrack, playing) ? "overlay-on" : "",
      this._foldable ? "foldable" : "",
      this._folded ? "folded" : "",
    ].join(" ");
    return html`<div
      class=${classes}
      style=${this._accent ? `--mx-accent:${this._accent}` : ""}
      @mx-toast=${this._onToast}
      @mx-sheet=${(event: CustomEvent<Sheet>) => this._openSheet(event.detail)}
      @mx-tags=${(event: CustomEvent<TagsDetail>) => this._onTags(event.detail)}
      @mx-queued=${() => this._bumpQueue()}
      @mx-title-play=${(event: CustomEvent<{ item: MediaItem }>) => void this._queueUri(event.detail.item, "play")}
      @mx-title-changed=${(event: CustomEvent<TitleChangedDetail>) => this._onTitleChanged(event.detail.patches)}
      @mx-version-chosen=${(event: CustomEvent<VersionChosenDetail>) => void this._onVersionChosen(event.detail)}
    >
      <div class="backdrop" style=${picture ? `background-image:url('${picture}')` : ""}></div>
      ${this._renderOffline(t)}
      <div class="stage-box">
        <div class="stage">${this._renderStage(t, entity, player, hasTrack, playing, picture)}</div>
        ${this._foldable ? this._renderFoldBar(t, entity, player, hasTrack, playing, picture) : nothing}
      </div>
      ${tier === "medium" ? this._renderBelow(t, player) : nothing} ${tier === "large" ? this._renderPanel(t, player) : nothing}
      ${this._sheet ? this._renderSheet(t, player) : nothing}
      ${this._toast
        ? keyed(this._toastId, html`<div class="toast ${this._toastOut ? "out" : ""} ${this._toast.actions ? "question" : ""}" role=${this._toast.actions ? "alertdialog" : "status"}>
            <span>${this._toast.text}</span>
            ${this._toast.undo ? html`<button @click=${this._undo}>${t("undo")}</button>` : nothing}
            ${this._toast.actions?.map(
              (action) =>
                html`<button class=${action.primary ? "primary" : ""} @click=${() => this._answer(action.run)}>${action.label}</button>`,
            )}
          </div>`)
        : nothing}
    </div>`;
  }

  private _renderStage(
    t: Translate,
    entity: HassEntity | undefined,
    player: PlayerState | undefined,
    hasTrack: boolean,
    playing: boolean,
    picture: string,
  ): TemplateResult {
    const tier = this._tier;
    const expandable = !this.dialog && !this.page && tier !== "large";
    const extras = hasTrack && tier !== "mini";
    const topActions = html`<div class="top-actions">
      ${extras
        ? html`<button
              class="btn ghost ${this._lyricsOn ? "on" : ""}"
              aria-label=${t("lyrics")}
              aria-pressed=${this._lyricsOn ? "true" : "false"}
              title=${t("lyrics")}
              @click=${this._toggleLyrics}
            >
              ${icon("quote")}
            </button>
            ${this._hasLights(player)
              ? html`<button
                  class="btn ghost lamp ${player!.light_show ? "on" : ""}"
                  aria-label=${t("lights")}
                  aria-pressed=${player!.light_show ? "true" : "false"}
                  title=${t("lights")}
                  @click=${() => this._openSheet({ kind: "lights" })}
                >
                  ${icon("bulb")}
                </button>`
              : nothing}
            <button class="btn ghost" aria-label=${t("more_actions")} title=${t("more_actions")} @click=${() => this._openSheet({ kind: "menu" })}>
              ${icon("more")}
            </button>`
        : nothing}
      ${expandable ? html`<button class="btn ghost" aria-label=${t("open_player")} @click=${() => this._open(this._startTab())}>${icon("expand")}</button>` : nothing}
      ${this._foldable && !this._folded ? this._foldToggle(t) : nothing}
      ${this.dialog && !this.page
        ? html`<button class="btn ghost" aria-label=${t("close")} @click=${this._requestClose}>${icon("close")}</button>`
        : nothing}
    </div>`;

    if (!entity || !hasTrack) {
      const message = !this._entityId
        ? this._error
          ? t("not_ready")
          : t("no_player")
        : !entity
          ? t("player_missing")
          : this._snapshot && !this._snapshot.connected
            ? t("not_connected")
            : t("nothing_playing");
      return html`
        <div class="top"><div class="meta">${entity ? this._whereChip(t, entity, true) : nothing}</div>${topActions}</div>
        <div class="idle-box">
          ${icon("music", "idle-icon")}
          ${tier !== "mini" ? html`<div class="idle-text">${message}</div>` : nothing}
          ${player && tier !== "mini" && player.interrupted
            ? html`<button class="pill primary" @click=${() => this._resumeRotation(false)}>${icon("shuffle")}<span>${t("rotation_resume_long")}</span></button>`
            : player && tier !== "mini"
              ? html`<button class="pill primary" @click=${this._toggleRotation}>${icon("shuffle")}<span>${t("rotation_start")}</span></button>`
              : nothing}
          ${player && tier !== "mini" && this._snapshot?.presets.length
            ? html`<div class="chips center">
                ${this._snapshot.presets.slice(0, 4).map(
                  (preset) => html`<button class="pill" @click=${() => this._startPreset(preset.id)}><span>${preset.name}</span></button>`,
                )}
              </div>`
            : nothing}
          ${player && tier !== "mini" ? this._renderTiles(4) : nothing}
          ${player && tier === "large"
            ? html`<button class="pill quiet" @click=${this._openParty}>${icon("party")}<span>${t("party_view")}</span></button>`
            : nothing}
        </div>
      `;
    }

    const attributes = entity.attributes;
    if (picture !== this._artNow) {
      this._artPrev = this._artNow;
      this._artNow = picture;
    }
    // The old cover stays underneath until the new one has faded in
    const art = picture
      ? html`${this._artPrev ? html`<img class="art art-prev" src=${this._artPrev} alt="" draggable="false" />` : nothing}${keyed(
          picture,
          html`<img class="art art-new" src=${picture} alt="" draggable="false" @load=${this._artLoaded} @error=${this._artLoaded} />`,
        )}`
      : html`<div class="art-fallback mx-fade-in">${icon("music")}</div>`;
    const playButton = html`<button class="btn play" aria-label=${t(playing ? "pause" : "play")} @click=${() => this._playPause(playing)}>
      ${keyed(playing, icon(playing ? "pause" : "play"))}
    </button>`;

    if (tier === "mini") {
      return html`${art}
        <div class="scrim"></div>
        <div class="mini-box">${playButton}</div>
        <div class="top">${html`<div class="meta"></div>`}${topActions}</div>`;
    }

    const duration = Number(attributes.media_duration) || 0;
    const position = Number(attributes.media_position) || 0;
    const reported = Date.parse(attributes.media_position_updated_at ?? "");
    const song = this._currentSong(player);
    const rotation = player?.rotation;
    const next = this._queue?.items[0];
    const showNext = tier === "compact" && this.config.show_next !== false && next && this._queue?.player_id === player?.player_id;
    const volume = this._volumeOverride ?? (Number(attributes.volume_level) || 0);
    const showVolume = this.config.show_volume !== false && attributes.volume_level !== undefined;
    const volumeRow = showVolume && (this._volumeOpen || (tier === "large" && !this._stacked));

    return html`
      ${art}
      <div class="scrim"></div>
      <div class="top">
        <div class="meta">
          ${keyed(
            `${attributes.media_title}|${attributes.media_artist ?? ""}`,
            html`<div class="title mx-meta-in">${attributes.media_title}</div>
              <div class="artist mx-meta-in">${attributes.media_artist ?? ""}</div>`,
          )}
          <div class="chips-row">
            ${tier !== "compact" ? this._whereChip(t, entity, false) : nothing}
            ${rotation
              ? html`<button class="chip" @click=${() => this._open("mix")}>
                  ${icon(rotation.settings.only_unrated ? "star" : "shuffle")}<span>${rotation.settings.only_unrated
                    ? t("rating_round")
                    : (rotation.preset ?? t("rotation"))}</span>
                </button>`
              : nothing}
            ${player?.profile && this._snapshot?.profile && player.profile.id !== this._snapshot.profile.id && attributes.media_title
              ? html`<span class="chip" title=${t("plays_for", { name: player.profile.name })}>
                  ${icon("account")}<span>${t("plays_for", { name: player.profile.name })}</span>
                </span>`
              : nothing}
            ${player?.sleep_until
              ? html`<button class="chip" @click=${() => this._openSheet({ kind: "sleep" })}>
                  ${icon("sleep")}<span><cloudless-mixtape-countdown .until=${player.sleep_until}></cloudless-mixtape-countdown></span>
                </button>`
              : nothing}
            ${rotation ? nothing : this._renderInterrupted(t, player)}
            ${song ? this._renderSongTags(t, song) : nothing}
          </div>
        </div>
        ${topActions}
      </div>
      <div
        class="tap"
        @pointerdown=${this._swipeStart}
        @pointerup=${this._swipeEnd}
        @pointercancel=${() => (this._swipe = null)}
      ></div>
      ${this._lyricsOn && player
        ? html`<cloudless-mixtape-lyrics
            class="lyrics mx-fade-in"
            .hass=${this._hass}
            .player=${player.player_id}
            .song=${song?.uri ?? attributes.media_title ?? ""}
            .position=${position}
            .reportedAt=${reported}
            .duration=${duration}
            .playing=${entity.state === "playing"}
            .online=${withDisplay(this.config).lyrics_online !== false}
            .offset=${player.lyrics_offset ?? 0}
          ></cloudless-mixtape-lyrics>`
        : nothing}
      ${this._suggesting(entity, true, playing) ? this._renderSuggestions(t) : nothing}
      <div class="bottom">
        <div class="rate-row">
          ${song
            ? html`<cloudless-mixtape-rating
                class="rating"
                .mode=${this._snapshot!.settings.rating_mode}
                .rating=${song.rating}
                .favorite=${song.favorite}
                .halfStars=${this._snapshot!.settings.half_stars}
                .label=${t(this._snapshot!.settings.rating_mode === "stars" ? "rate" : "favorite")}
                @rate=${(event: CustomEvent<RateDetail>) =>
                  this._rate(event.detail, song.song_id ? { song_id: song.song_id } : { player_id: player!.player_id }, song, true)}
              ></cloudless-mixtape-rating>`
            : html`<span></span>`}
          ${song && song.in_library === false && song.uri && !this._addedUris.has(song.uri)
            ? html`<button
                class="lib-add mx-fade-in ${tier === "compact" ? "small" : ""}"
                aria-label=${t("add_library")}
                title=${t("add_library")}
                @click=${() => this._addPlaying(song.uri, attributes.media_title ?? song.title)}
              >
                ${icon("libAdd")}${tier === "compact" ? nothing : html`<span>${t("add_library_short")}</span>`}
              </button>`
            : nothing}
          ${showNext
            ? html`<button class="next-up" @click=${() => this._open("queue")}>
                ${icon("queue")}<span class="next-text">${next.title}</span>${this._queue!.total > 1
                  ? html`<span class="count">${this._queue!.total}</span>`
                  : nothing}
              </button>`
            : nothing}
        </div>
        <cloudless-mixtape-fold
          .open=${!!volumeRow}
          .content=${() => html`<div class="volume">
            <button class="btn small" aria-label=${t("mute")} @click=${() => this._mute(!attributes.is_volume_muted)}>
              ${icon(attributes.is_volume_muted ? "volumeOff" : "volume")}
            </button>
            <cloudless-mixtape-steady class="steady">
              <input
                type="range"
                min="0"
                max="100"
                aria-label=${t("volume")}
                .value=${String(Math.round(volume * 100))}
                @input=${this._volumeInput}
                @change=${this._volumeChange}
              />
            </cloudless-mixtape-steady>
          </div>`}
        ></cloudless-mixtape-fold>
        <cloudless-mixtape-progress
          .position=${position}
          .reportedAt=${reported}
          .duration=${duration}
          .playing=${entity.state === "playing"}
          .label=${attributes.media_title ?? ""}
          @mx-seek=${(event: CustomEvent<{ position: number }>) => this._media("media_seek", { seek_position: event.detail.position })}
        ></cloudless-mixtape-progress>
        <div class="controls">
          ${player
            ? html`<button
                class="btn side ${rotation ? "on" : ""}"
                aria-label=${t(rotation ? "rotation_stop" : "rotation_start")}
                aria-pressed=${rotation ? "true" : "false"}
                @pointerdown=${this._pressStart}
                @pointerup=${this._pressEnd}
                @pointerleave=${this._pressCancel}
                @pointercancel=${this._pressCancel}
                @contextmenu=${(event: Event) => event.preventDefault()}
                @keydown=${(event: KeyboardEvent) => (event.key === "Enter" || event.key === " ") && this._toggleRotation()}
              >
                ${icon("shuffle")}
              </button>`
            : html`<span class="btn side"></span>`}
          <button class="btn skip" aria-label=${t("previous")} @click=${() => this._media("media_previous_track")}>${icon("prev")}</button>
          ${playButton}
          <button class="btn skip" aria-label=${t("next")} @click=${() => this._media("media_next_track")}>${icon("next")}</button>
          ${showVolume && !(tier === "large" && !this._stacked)
            ? html`<button
                class="btn side ${this._volumeOpen ? "on" : ""}"
                aria-label=${t("volume")}
                aria-pressed=${this._volumeOpen ? "true" : "false"}
                @click=${() => (this._volumeOpen = !this._volumeOpen)}
              >
                ${icon(attributes.is_volume_muted ? "volumeOff" : "volume")}
              </button>`
            : html`<span class="btn side"></span>`}
        </div>
      </div>
    `;
  }

  /** Medium size: the next titles under the cover. */
  private _renderBelow(t: Translate, player: PlayerState | undefined): TemplateResult | typeof nothing {
    const items = this._queue?.player_id === player?.player_id ? (this._queue?.items ?? []) : [];
    if (!player || !items.length) return nothing;
    return html`<div class="below">
      <div class="below-head">
        <h3>${t("up_next")}</h3>
        <button class="pill quiet" @click=${() => this._open("mix")}>${icon("tune")}<span>${player.rotation?.preset ?? t("mix")}</span></button>
      </div>
      ${repeat(
        items.slice(0, 3),
        (item) => item.item_id,
        (item, index) => this._renderRow(t, item, false, index),
      )}
      ${this._queue!.total > 3
        ? html`<button class="more" @click=${() => this._open("queue")}>${t("queue_more", { n: this._queue!.total - 3 })}</button>`
        : nothing}
    </div>`;
  }

  private _renderPanel(t: Translate, player: PlayerState | undefined): TemplateResult {
    const tabs = TABS;
    return html`<div class="panel">
      <div class="tabs" role="tablist">
        ${tabs.map(
          (tab) =>
            html`<button
              role="tab"
              data-tab=${tab}
              aria-selected=${this.tab === tab ? "true" : "false"}
              class=${this.tab === tab ? "on" : ""}
              @click=${() => (this.tab = tab)}
            >
              ${tab === "settings" && (this._snapshot?.open_items ?? 0) > 0 ? html`<i class="tab-dot" aria-hidden="true"></i>` : nothing}
              ${icon(TAB_ICONS[tab], "tab-ic")}<span class="tab-label">${t(tab)}</span><span class="tab-short">${tab === "queue" || tab === "settings" ? t(`tab_short_${tab}`) : t(tab)}</span>
            </button>`,
        )}
      </div>
      <div class="panel-body" style="--mx-dir:${this._tabDir}">
        ${keyed(
          this.tab,
          html`<div class="pane ${this.tab === "library" ? "" : "mx-pane-in"}">
            ${this.tab === "mix"
          ? html`<cloudless-mixtape-mix .hass=${this._hass} .snapshot=${this._snapshot} .player=${player}></cloudless-mixtape-mix>`
          : this.tab === "settings"
            ? html`<cloudless-mixtape-settings .hass=${this._hass} .snapshot=${this._snapshot} .config=${this.config}></cloudless-mixtape-settings>`
            : this.tab === "library"
              ? nothing
              : this._renderQueue(t, player)}
          </div>`,
        )}
        ${this._libraryUsed
          ? html`<cloudless-mixtape-library
              ?hidden=${this.tab !== "library"}
              .hass=${this._hass}
              .snapshot=${this._snapshot}
              .player=${player}
              .playing=${this._entity?.state === "playing"}
            ></cloudless-mixtape-library>`
          : nothing}
      </div>
    </div>`;
  }

  private _renderQueue(t: Translate, player: PlayerState | undefined): TemplateResult {
    const queue = this._queue?.player_id === player?.player_id ? this._queue : null;
    if (!player) return html`<p class="sub">${t(this._error ? "not_ready" : "no_player")}</p>`;
    if (!queue && this._queueLoading) return this._renderSkeleton();
    const entries = queue ? this._withGhosts(queue.items) : [];
    const passed = queue?.unavailable ?? [];
    if (!queue || (!entries.length && !passed.length)) return html`<p class="sub mx-fade-in">${t("queue_empty")}</p>`;
    const skipped = passed.map((entry, index) => this._renderPassed(t, entry, index));
    const more = queue.total > queue.items.length ? html`<p class="sub">${t("queue_more", { n: queue.total - queue.items.length })}</p>` : nothing;
    const rows = (list: QueueEntry[]) =>
      repeat(
        list,
        (entry) => this._rowKey(entry),
        (entry, index) => this._renderRow(t, entry.item, true, index, entry.ghost),
      );
    const tools = html`<div class="q-tools">
      <button class="pill ${this._qSelecting ? "on" : "quiet"}" aria-pressed=${this._qSelecting ? "true" : "false"} @click=${this._toggleQueueSelect}>
        ${icon("select")}<span>${t("select")}</span>
      </button>
    </div>`;
    const bar = html`<cloudless-mixtape-fold class="select-fold" .open=${this._qSelecting} .content=${() => this._renderQueueSelectBar(t)}></cloudless-mixtape-fold>`;
    if (!player.rotation) return html`${tools}<div class="queue">${skipped}${rows(entries)}${more}</div>${bar}`;
    const yours = entries.filter((entry) => !entry.item.auto);
    const auto = entries.filter((entry) => entry.item.auto);
    return html`${tools}<div class="queue">
        ${skipped} ${yours.length ? html`<h3 class="yours">${t("queue_yours")}</h3>${rows(yours)}` : nothing}
        ${auto.length ? html`<h3>${t("queue_auto")}</h3>${rows(auto)}` : nothing} ${more}
      </div>
      ${bar}`;
  }

  /** A song Rotation drew that no service could play: greyed, for knowing why it did not come. */
  private _renderPassed(t: Translate, entry: PassedOver, index: number): TemplateResult {
    const who = entry.artists.join(", ");
    return html`<div class="q-row q-passed mx-row-in" style="--i:${index}">
      <div class="q-main">
        ${entry.image ? html`<img class="q-art" src=${entry.image} alt="" loading="lazy" draggable="false" />` : html`<span class="q-art">${icon("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${entry.title}</span>
          <span class="q-artist">${icon("block")}<span>${t("queue_unavailable")}${who ? ` · ${who}` : ""}</span></span>
        </span>
      </div>
    </div>`;
  }

  private _toggleQueueSelect(): void {
    if (this._qSelecting) this._endQueueSelect();
    else {
      this._qSelecting = true;
      this._selected = null;
    }
  }

  private _endQueueSelect(): void {
    if (!this._qSelecting && !this._qPicked.size) return;
    this._qSelecting = false;
    this._qPicked = new Set();
  }

  private _pickQueued(item: QueueItem): void {
    const picked = new Set(this._qPicked);
    if (picked.has(item.item_id)) picked.delete(item.item_id);
    else picked.add(item.item_id);
    this._qPicked = picked;
  }

  private _renderQueueSelectBar(t: Translate): TemplateResult {
    const items = (this._queue?.items ?? []).filter((item) => !this._ghosts.has(item.item_id));
    const picked = items.filter((item) => this._qPicked.has(item.item_id));
    const uris = [...new Set(picked.map((item) => item.uri).filter(Boolean))];
    const all = items.length > 0 && picked.length === items.length;
    const none = !picked.length;
    return html`<div class="select-bar" role="toolbar" aria-label=${t("select")}>
      <span class="sel-count">${none ? t("select_hint") : t("selected_n", { n: picked.length })}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${none} @click=${() => this._openSheet({ kind: "tags", title: t("tags_n_songs", { n: picked.length }), target: { uris } })}>
          ${icon("tag")}<span>${t("tags_menu")}</span>
        </button>
        <button class="pill" ?disabled=${none} @click=${() => this._openSheet({ kind: "playlists", uris, title: t("selected_n", { n: picked.length }) })}>
          ${icon("playlistAdd")}<span>${t("add_playlist")}</span>
        </button>
        <button class="pill" ?disabled=${!items.length} @click=${() => (this._qPicked = all ? new Set() : new Set(items.map((item) => item.item_id)))}>
          <span>${t(all ? "select_none" : "select_all")}</span>
        </button>
        <button class="pill quiet" @click=${() => this._endQueueSelect()}>${t("done")}</button>
      </div>
    </div>`;
  }

  /** The queue with the rows that were just removed, each in the place it had. */
  private _withGhosts(items: QueueItem[]): QueueEntry[] {
    if (!this._ghosts.size) return items.map((item) => ({ item }));
    const entries: QueueEntry[] = items.map((item) => ({ item, ghost: this._ghosts.get(item.item_id) }));
    const placed = new Set(entries.filter((entry) => entry.ghost).map((entry) => entry.item.item_id));
    const waiting = [...this._ghosts.entries()].filter(([id]) => !placed.has(id)).sort((a, b) => a[1].index - b[1].index);
    for (const [, ghost] of waiting) {
      const after = ghost.prev === null ? -1 : entries.findIndex((entry) => entry.item.item_id === ghost.prev);
      const at = after >= 0 || ghost.prev === null ? after + 1 : Math.min(ghost.index, entries.length);
      entries.splice(at, 0, { item: ghost.item, ghost });
    }
    return entries;
  }

  private _rowKey(entry: QueueEntry): string {
    return this._aliases.get(entry.item.item_id) ?? entry.item.item_id;
  }

  private _renderDevices(t: Translate, current: PlayerState | undefined): TemplateResult {
    const hass = this._hass!;
    const device = this._deviceEntity;
    const lite = withDisplay(this.config).effects === "lite";
    const order = { playing: 0, paused: 1 } as Record<string, number>;
    const all = (this._snapshot?.players ?? []).filter((player) => player.entity_id && hass.states[player.entity_id]);
    if (!all.length) return html`<p class="sub">${t("no_devices")}</p>`;
    const byId = new Map(all.map((player) => [player.entity_id!, player]));
    const entityOf = (player: PlayerState) => hass.states[player.entity_id!];
    const nameOf = (player: PlayerState) => this._nameOf(player.entity_id, player.name);
    // HA knows first when a speaker comes or goes; Mixtape's own note can lag behind for a player in a group
    const reachableOf = (player: PlayerState) => {
      const state = entityOf(player)?.state;
      return state ? state !== "unavailable" && state !== "unknown" : player.available;
    };
    const busyOf = (player: PlayerState) => reachableOf(player) && (player.state === "playing" || player.state === "paused");
    const mine = current?.entity_id ? hass.states[current.entity_id] : undefined;
    const canGroup = !!mine && ((mine.attributes.supported_features ?? 0) & FEATURE_GROUPING) > 0;

    // Active kept groups first: Mixtape knows who belongs to them, also speakers that went away
    const groups: PlayerState[][] = [];
    const placed = new Set<string>();
    const actives = this._snapshot?.active_groups ?? [];
    const waitingFor = new Map<string, string>(); // member → leader it can be brought back to
    for (const active of actives) {
      const ids = [active.leader, ...active.members.filter((id) => id !== active.leader)];
      const list = ids.map((id) => byId.get(id)).filter((entry): entry is PlayerState => !!entry && !placed.has(entry.entity_id!));
      if (!list.length || list[0].entity_id !== active.leader) continue;
      list.forEach((entry) => placed.add(entry.entity_id!));
      groups.push(list);
      active.waiting.forEach((id) => waitingFor.set(id, active.leader));
    }
    // Then every group the players report, its leader first; a player stands in one place only
    for (const player of all) {
      const ids = entityOf(player).attributes.group_members;
      if (!Array.isArray(ids) || ids.length < 2 || placed.has(ids[0])) continue;
      const list = [...new Set(ids as string[])].map((id) => byId.get(id)).filter((entry): entry is PlayerState => !!entry);
      if (list.length < 2 || list.some((entry) => placed.has(entry.entity_id!))) continue;
      list.forEach((entry) => placed.add(entry.entity_id!));
      groups.push(list);
    }
    const topGroup = current ? groups.find((group) => group.includes(current)) : undefined;
    const otherGroups = groups.filter((group) => group !== topGroup);

    const action = (name: IconName, label: string, run: () => void) =>
      html`<button class="btn small" aria-label=${label} title=${label} @click=${run}>${icon(name)}</button>`;
    const call = (service: string, data: Record<string, unknown>) =>
      hass.callService("media_player", service, data).catch((err) => this._fail(err));
    const eq = html`<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span>`;
    const songOf = (player: PlayerState) => (player.song ? `${player.song.title} · ${player.song.artists.join(", ")}` : "");
    const coverOf = (player: PlayerState) => {
      const picture = entityOf(player).attributes.entity_picture;
      return !lite && picture ? html`<img class="dev-cover" src=${picture} alt="" loading="lazy" />` : nothing;
    };

    // A slider that shows its value in a small bubble while it is dragged
    // The slider only moves on a clear sideways drag: scrolling over it or touching it changes nothing
    const slider = (value: number, label: string, change: (level: number) => void) => html`<cloudless-mixtape-steady
      class="slider"
      style="--p:${value}"
    >
      <input
        type="range"
        min="0"
        max="100"
        aria-label=${label}
        .value=${String(value)}
        @input=${(event: Event) => this._showBubble(event.target as HTMLInputElement)}
        @blur=${(event: Event) => this._hideBubble(event.target as HTMLInputElement)}
        @change=${(event: Event) => {
          const input = event.target as HTMLInputElement;
          this._hideBubble(input);
          change(Number(input.value) / 100);
        }}
      />
      <output class="bubble" aria-hidden="true">${value} %</output>
    </cloudless-mixtape-steady>`;
    // A slider with a mute button in front of it
    const volumeOf = (player: PlayerState) => {
      const entity = entityOf(player);
      const volume = Number(entity.attributes.volume_level);
      if (!reachableOf(player) || !Number.isFinite(volume)) return nothing;
      const muted = !!entity.attributes.is_volume_muted;
      return html`<div class="volume">
        <button
          class="mute"
          aria-label=${t(muted ? "unmute" : "mute")}
          title=${t(muted ? "unmute" : "mute")}
          aria-pressed=${muted ? "true" : "false"}
          @click=${() => call("volume_mute", { entity_id: player.entity_id, is_volume_muted: !muted })}
        >
          ${icon(muted ? "volumeOff" : "volume")}
        </button>
        ${slider(Math.round(volume * 100), `${t("volume")} ${player.name}`, (level) =>
          call("volume_set", { entity_id: player.entity_id, volume_level: level }),
        )}
      </div>`;
    };
    // One slider for a whole group: every member moves by the same factor
    const groupVolume = (group: PlayerState[]) => {
      const levels = group
        .filter(reachableOf)
        .map((player) => ({ id: player.entity_id!, level: Number(entityOf(player).attributes.volume_level) }))
        .filter((entry) => Number.isFinite(entry.level));
      if (levels.length < 2) return nothing;
      const mean = levels.reduce((sum, entry) => sum + entry.level, 0) / levels.length;
      const kept = this._keptGroup(group);
      return html`<div class="volume group-volume">
        ${kept ? html`<span class="group-label" title=${t("group_volume")}>${icon("devGroup")}${kept.name}</span>` : icon("speakers")}
        ${slider(Math.round(mean * 100), t("group_volume"), (target) => {
          for (const entry of levels) {
            const level = mean > 0.005 ? Math.min(1, Math.max(0, (entry.level * target) / mean)) : target;
            call("volume_set", { entity_id: entry.id, volume_level: Math.round(level * 100) / 100 });
          }
        })}
      </div>`;
    };

    // One line per device: icon and name (with a short note), volume, buttons
    type Place = "free" | "top" | "group";
    const row = (player: PlayerState, index: number, place: Place, leaderId?: string) => {
      const here = player === current;
      const self = player.entity_id === device;
      const reachable = reachableOf(player);
      const busy = busyOf(player);
      const hasVolume = reachable && Number.isFinite(Number(entityOf(player).attributes.volume_level));
      const name = html`<span class="device-name">${icon(this._deviceIcon(player), "dev-ic")}${nameOf(player)}</span>`;
      let buttons: unknown = nothing;
      const backTo = place !== "free" ? waitingFor.get(player.entity_id!) : undefined;
      const activeLeader = place !== "free" ? actives.find((entry) => entry.members.includes(player.entity_id!))?.leader : undefined;
      if (backTo) {
        buttons = html`${action("link", t("group_rejoin"), () =>
          void this._ws({ type: "cloudless_mixtape/groups/rejoin", leader: backTo, member: player.entity_id }),
        )}
        ${action("remoteTv", t("control"), () => this._control(player))}`;
      } else if (!reachable && activeLeader && activeLeader !== player.entity_id) {
        buttons = action("linkOff", t("ungroup"), () =>
          void this._ws({ type: "cloudless_mixtape/groups/drop", leader: activeLeader, member: player.entity_id }),
        );
      } else if (reachable && here) {
        const leads = topGroup?.[0] === player;
        buttons = topGroup ? action("linkOff", t(leads ? "dissolve_group" : "leave_group"), () => this._unjoin(player.entity_id!)) : nothing;
      } else if (reachable && place !== "free") {
        const leads = place === "group" && leaderId === player.entity_id;
        buttons = html`${action("linkOff", t(leads ? "dissolve_group" : "ungroup"), () => this._unjoin(player.entity_id!))}
        ${action("remoteTv", t("control"), () => this._control(player))}`;
      } else if (reachable) {
        buttons = html`${busy
          ? action(player.state === "playing" ? "pause" : "play", t(player.state === "playing" ? "pause" : "play"), () =>
              call("media_play_pause", { entity_id: player.entity_id }),
            )
          : nothing}
        ${canGroup && current && player.state === "playing"
          ? action("headphones", t("listen_along"), () => this._join(player.entity_id!, current.entity_id!))
          : nothing}
        ${canGroup && current && player.state !== "playing" ? action("link", t("group"), () => this._join(current.entity_id!, player.entity_id!)) : nothing}
        ${current && busy ? action("bringHere", t("bring_here"), () => this._bringHere(player, current)) : nothing}
        ${action("remoteTv", t("control"), () => this._control(player))}`;
      }
      const actions = buttons !== nothing ? html`<span class="device-actions">${buttons}</span>` : html`<span></span>`;
      if (here) {
        return html`<div class="device hero mx-row-in ${self ? "self" : ""}" style="--i:${index}" data-flip=${player.entity_id!} aria-current="true">
          <div class="device-text">${name}</div>
          ${actions} ${hasVolume ? html`<div class="hero-volume">${volumeOf(player)}</div>` : nothing}
        </div>`;
      }
      const note = !reachable ? t("state_off") : backTo ? t("plays_elsewhere") : place === "free" && busy ? songOf(player) : "";
      const twoLines = place === "free" && busy;
      const cover = twoLines ? coverOf(player) : nothing;
      return html`<div
        class="device mx-row-in ${twoLines ? "two-lines" : ""} ${self ? "self" : ""} ${reachable ? "" : "gone"}"
        style="--i:${index}"
        data-flip=${player.entity_id!}
        title=${self ? t("this_device") : ""}
      >
        <div class="device-text ${hasVolume ? "" : "wide"} ${cover === nothing ? "" : "with-cover"}">
          ${cover}
          <div class="dt">
            ${name}
            ${note
              ? html`<span class="sub ${!reachable && place !== "free" ? "warn" : ""}"
                  >${!reachable && place !== "free" ? icon("alert") : nothing}${reachable && player.state === "playing" ? eq : nothing}${note}</span
                >`
              : nothing}
          </div>
        </div>
        ${hasVolume ? volumeOf(player) : nothing} ${actions}
      </div>`;
    };

    // The head of a block: what plays, quick controls, and for groups a way to keep them under a name
    const head = (leader: PlayerState, group: PlayerState[] | null, top: boolean) => {
      const playing = leader.state === "playing";
      const busy = busyOf(leader);
      const key = group ? group.map((player) => player.entity_id).join(",") : "";
      const kept = group ? this._keptGroup(group) : undefined;
      const control = (service: string) => (top ? this._media(service) : call(service, { entity_id: leader.entity_id }));
      return html`<div
          class="block-head ${!top && leader.song ? "with-cover" : ""}"
          @contextmenu=${(event: Event) => {
            if (!group) return;
            event.preventDefault();
            if (this._savingGroup !== key) this._startSaving(key, kept);
          }}
        >
          ${!top && leader.song ? coverOf(leader) : nothing}
          <div class="block-title">

            <span class="block-song">${playing ? eq : nothing}${leader.song ? leader.song.title : t("nothing_playing")}</span>
            ${leader.song ? html`<span class="sub">${leader.song.artists.join(", ")}</span>` : nothing}
          </div>
          <span class="device-actions">
            ${busy || leader.song
              ? html`${action(playing ? "pause" : "play", t(playing ? "pause" : "play"), () => control("media_play_pause"))}
                ${action("next", t("next"), () => control("media_next_track"))}`
              : nothing}
            ${group
              ? html`<button
                  class="btn small"
                  aria-label=${t("group_options")}
                  title=${t("group_options")}
                  aria-expanded=${this._savingGroup === key ? "true" : "false"}
                  @click=${() => this._startSaving(key, kept)}
                >
                  ${icon("more")}
                </button>`
              : nothing}
            ${!top ? action("remoteTv", t("control"), () => this._control(leader)) : nothing}
          </span>
        </div>
        ${group
          ? html`<cloudless-mixtape-fold
              .open=${this._savingGroup === key}
              .content=${() =>
                html`${this._renderGroupActions(t, group)}${kept ? this._renderGroupMenu(t, kept) : this._renderGroupName(t, group)}`}
            ></cloudless-mixtape-fold>`
          : nothing}`;
    };

    // A group that lost one of its speakers says so, instead of playing on with a gap
    const groupWarning = (group: PlayerState[]) => {
      const lost = group.filter((player) => !reachableOf(player));
      if (!lost.length) return nothing;
      return html`<div class="group-warning" role="status">
        ${icon("alert")}<span>${lost.length === 1 ? t("group_lost_one", { name: nameOf(lost[0]) }) : t("group_lost", { n: lost.length })}</span>
      </div>`;
    };

    // A kept group changed by hand says how, and offers to keep the change or go back
    const groupChange = (group: PlayerState[]) => {
      const active = actives.find((entry) => entry.leader === group[0]?.entity_id);
      if (!active || (!active.added.length && !active.removed.length)) return nothing;
      const kept = (this._snapshot?.saved_groups ?? []).find((saved) => saved.id === active.group_id);
      if (!kept) return nothing;
      const label = (id: string) => {
        const player = byId.get(id);
        return player ? nameOf(player) : this._nameOf(id, id);
      };
      const parts = [...active.added.map((id) => `+ ${label(id)}`), ...active.removed.map((id) => `− ${label(id)}`)];
      return html`<div class="group-change">
        <span class="group-change-text">${t("group_changed")}: ${parts.join(" · ")}</span>
        <span class="group-change-actions">
          <button class="pill quiet" @click=${() => this._groupChange(active.leader, "adopt", kept.name)}>
            <span>${t("group_adopt", { name: kept.name })}</span>
          </button>
          <button class="pill quiet" @click=${() => this._groupChange(active.leader, "reset", kept.name)}><span>${t("group_reset_button")}</span></button>
        </span>
      </div>`;
    };

    let index = 0;
    // The block on top: the player shown here, alone or with its group
    const topBlock = () => {
      if (!current?.entity_id) return nothing;
      if (topGroup) {
        const members = [current, ...topGroup.filter((player) => player !== current)];
        return html`<div class="device-group here-block" role="group" aria-label=${t("group_tag")}>
          ${head(topGroup[0], topGroup, true)} ${groupChange(topGroup)} ${groupWarning(topGroup)} ${groupVolume(topGroup)}
          ${repeat(members, (player) => player.entity_id!, (player) => row(player, index++, "top"))}
        </div>`;
      }
      const entity = entityOf(current);
      const reachable = reachableOf(current);
      return html`<div class="device-group here-block single ${current.entity_id === device ? "self" : ""}">
        ${head(current, null, true)}
        <div class="block-name">
          ${icon(this._deviceIcon(current), "dev-ic")}${this._nameOf(current.entity_id, current.name)}${reachable ? nothing : html` · ${t("state_off")}`}
        </div>
        ${reachable && Number.isFinite(Number(entity?.attributes.volume_level)) ? html`<div class="hero-volume">${volumeOf(current)}</div>` : nothing}
      </div>`;
    };
    // Other groups: the same build, a little quieter
    const groupBlock = (group: PlayerState[]) =>
      html`<div class="device-group other" role="group" aria-label=${t("group_tag")} data-flip=${"g:" + group[0].entity_id}>
        ${head(group[0], group, false)} ${groupChange(group)} ${groupWarning(group)} ${groupVolume(group)}
        ${repeat(group, (player) => player.entity_id!, (player) => row(player, index++, "group", group[0].entity_id!))}
      </div>`;

    const loose = all.filter((player) => !placed.has(player.entity_id!) && player !== current);
    const selfRow = loose.filter((player) => player.entity_id === device && reachableOf(player));
    const rest = loose.filter((player) => player.entity_id !== device || !reachableOf(player));
    const reachable = rest.filter(reachableOf);
    const gone = rest.filter((player) => !reachableOf(player));
    // The rest by room: rooms by name, devices without a room last; what plays first, then by name
    const rooms = new Map<string, PlayerState[]>();
    for (const player of reachable) {
      const area = this._areaOf(player.entity_id!);
      rooms.set(area ?? "", [...(rooms.get(area ?? "") ?? []), player]);
    }
    const roomList = [...rooms.entries()]
      .map(([area, players]) => ({
        area,
        name: area ? (hass.areas?.[area]?.name ?? area) : t("no_room"),
        players: players.sort((a, b) => (order[a.state] ?? 2) - (order[b.state] ?? 2) || nameOf(a).localeCompare(nameOf(b))),
      }))
      .sort((a, b) => Number(!a.area) - Number(!b.area) || a.name.localeCompare(b.name));
    const together = [topGroup, ...otherGroups].filter((group): group is PlayerState[] => !!group?.length);
    const activeIds = new Set(actives.map((active) => active.group_id));
    const isTogether = (kept: SavedGroup) =>
      activeIds.has(kept.id) ||
      together.some((group) => group.length === kept.members.length && group.every((player) => kept.members.includes(player.entity_id!)));
    const allKept = this._snapshot?.saved_groups ?? [];
    const saved = allKept.filter((kept) => !isTogether(kept)).sort((a, b) => (b.last_used ?? 0) - (a.last_used ?? 0) || a.name.localeCompare(b.name));

    // Where this playback is heard on top, then saved groups to start, then everything else
    return html`${current?.entity_id ? html`<h4 class="dev-section">${t("dev_here")}</h4><div class="devices">${topBlock()}</div>` : nothing}
      ${saved.length ? html`<h4 class="dev-section">${t("dev_saved")}</h4>${this._renderSavedGroups(t, saved)}` : nothing}
      <h4 class="dev-section">${t("dev_others")}</h4>
      <div class="devices">
        ${repeat(selfRow, (player) => player.entity_id!, (player) => row(player, index++, "free"))}
        ${repeat(otherGroups, (group) => group[0].entity_id!, (group) => groupBlock(group))}
        ${repeat(
          roomList,
          (room) => room.area || "-",
          (room) =>
            html`${getPrefs().room_headings && (roomList.length > 1 || room.area) ? html`<h4 class="room-head">${room.name}</h4>` : nothing}
            ${repeat(room.players, (player) => player.entity_id!, (player) => row(player, index++, "free"))}`,
        )}
        ${gone.length
          ? html`<button class="gone-toggle" aria-expanded=${this._goneOpen ? "true" : "false"} @click=${() => (this._goneOpen = !this._goneOpen)}>
                <span>${t("devices_gone", { n: gone.length })}</span>${icon("chevron", this._goneOpen ? "turn" : "")}
              </button>
              <cloudless-mixtape-fold
                .open=${this._goneOpen}
                .content=${() =>
                  html`<div class="devices">${repeat(gone, (player) => player.entity_id!, (player) => row(player, index++, "free"))}</div>`}
              ></cloudless-mixtape-fold>`
          : nothing}
      </div>`;
  }

  /** Where the music plays: the player's name with a speaker, and how many play along. Opens the devices. */
  private _whereChip(t: Translate, entity: HassEntity, idle: boolean): TemplateResult {
    const members = entity.attributes.group_members;
    const more = Array.isArray(members) ? new Set(members as string[]).size - 1 : 0;
    const name = this._nameOf(entity.entity_id);
    return html`<button class="chip where ${idle ? "idle" : ""}" aria-label=${t("where_label", { name })} @click=${() => this._openSheet({ kind: "devices" })}>
      ${icon("speakers")}<span>${name}${more > 0 ? html` <b>+${more}</b>` : nothing}</span>
    </button>`;
  }

  /** The kind of a device, for the small icon before its name: from the registry, the entity and its name. */
  private _deviceIcon(player: PlayerState): IconName {
    const hass = this._hass!;
    const entity = hass.states[player.entity_id!];
    const registry = hass.entities?.[player.entity_id!];
    const info = registry?.device_id ? hass.devices?.[registry.device_id] : undefined;
    const kind = String(entity?.attributes.device_class ?? "");
    const text = [player.name, entity?.attributes.friendly_name, info?.model, info?.manufacturer, info?.name]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    if (kind === "tv" || /\b(tv|fernseher|television|bravia|webos|oled|fire ?tv|chromecast)\b/.test(text)) return "devTv";
    if (kind === "receiver" || /\b(avr|receiver|denon|marantz|onkyo|heos)\b/.test(text)) return "devReceiver";
    if (/\b(web|browser|firefox|chrome|safari|edge)\b/.test(text)) return "devWeb";
    if (/\b(macbook|laptop|notebook|thinkpad)\b/.test(text)) return "devLaptop";
    if (/\b(tablet|ipad|fire hd|tab)\b/.test(text)) return "devTablet";
    if (/\b(pixel|iphone|phone|handy|galaxy)\b/.test(text)) return "phone";
    if (/\b(echo|alexa|amzn|amazon|nest|google home|homepod)\b/.test(text)) return "devSmart";
    if (/\b(sendspindroid|android)\b/.test(text)) return "phone";
    if (/\b(hue|light|licht|lampe)\b/.test(text)) return "devLights";
    if (/\b(group|gruppe|zone)\b/.test(text)) return "devGroup";
    return "devSpeaker";
  }

  /**
   * The room of an entity: its own area, otherwise the one of its device. Players that Music Assistant brings
   * in often have neither, so a room whose name stands as a word in the player's name counts too.
   */
  private _areaOf(entityId: string): string | null {
    const hass = this._hass!;
    const registry = hass.entities?.[entityId];
    if (registry?.area_id) return registry.area_id;
    const deviceArea = registry?.device_id ? hass.devices?.[registry.device_id]?.area_id : null;
    if (deviceArea) return deviceArea;
    const name = String(hass.states[entityId]?.attributes.friendly_name ?? "").toLocaleLowerCase();
    let best: string | null = null;
    let length = 0;
    for (const [id, area] of Object.entries(hass.areas ?? {})) {
      const word = area.name.toLocaleLowerCase();
      if (word.length <= length) continue;
      const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, "u").test(name)) {
        best = id;
        length = word.length;
      }
    }
    return best;
  }

  private _showBubble(input: HTMLInputElement): void {
    const wrap = input.parentElement;
    if (!wrap) return;
    window.clearTimeout((wrap as any)._bubbleTimer);
    wrap.style.setProperty("--p", input.value);
    const bubble = wrap.querySelector("output");
    if (bubble) bubble.textContent = `${input.value} %`;
    wrap.classList.add("drag");
  }

  private _hideBubble(input: HTMLInputElement): void {
    const wrap = input.parentElement;
    if (!wrap) return;
    window.clearTimeout((wrap as any)._bubbleTimer);
    (wrap as any)._bubbleTimer = window.setTimeout(() => wrap.classList.remove("drag"), 600);
  }

  // ----------------------------------------------------------------- kept groups

  private _startSaving(key: string, kept?: SavedGroup): void {
    this._editMembers = null;
    this._savingGroup = this._savingGroup === key ? null : key;
    this._groupName = "";
    if (kept) this._renameText = kept.name;
  }

  /** The kept group with exactly these players, if there is one. */
  private _keptGroup(group: PlayerState[]): SavedGroup | undefined {
    const active = (this._snapshot?.active_groups ?? []).find((entry) => entry.leader === group[0]?.entity_id);
    if (active) return (this._snapshot?.saved_groups ?? []).find((saved) => saved.id === active.group_id);
    const ids = new Set(group.map((player) => player.entity_id));
    return (this._snapshot?.saved_groups ?? []).find(
      (saved) => saved.members.length === ids.size && saved.members.every((id) => ids.has(id)),
    );
  }

  /** What can be done with a group that plays together: split it up, or start Rotation on it. */
  private _renderGroupActions(t: Translate, group: PlayerState[]): TemplateResult {
    const leader = group[0];
    const dissolve = () => {
      this._savingGroup = null;
      // An active kept group is split up by Mixtape, so it does not hold on to its speakers
      if ((this._snapshot?.active_groups ?? []).some((entry) => entry.leader === leader.entity_id)) {
        void this._ws({ type: "cloudless_mixtape/groups/dissolve", leader: leader.entity_id });
        return;
      }
      for (const player of group.slice(1)) this._unjoin(player.entity_id!);
    };
    const rotation = async () => {
      const running = !!leader.rotation;
      const done = await this._ws(
        running
          ? { type: "cloudless_mixtape/rotation/stop", player_id: leader.player_id }
          : { type: "cloudless_mixtape/rotation/start", player_id: leader.player_id, upcoming: "auto" },
      );
      if (done) {
        this._savingGroup = null;
        this._showToast({ text: t(running ? "rotation_stopped" : "rotation_started_on", { name: leader.name }) });
      }
    };
    // The leader carries the music of the group, so its sleep timer stops all of it
    const sleep = async (minutes: number) => {
      const done = await this._ws({ type: "cloudless_mixtape/sleep", player_id: leader.player_id, minutes });
      if (done) this._showToast({ text: minutes ? t("sleep_set_group", { n: minutes }) : t("sleep_cleared") });
    };
    return html`<div class="group-actions">
        <button class="pill" @click=${rotation}>${icon("shuffle")}<span>${t(leader.rotation ? "rotation_stop" : "rotation_start")}</span></button>
        <button class="pill" @click=${dissolve}>${icon("linkOff")}<span>${t("dissolve_group")}</span></button>
      </div>
      <div class="group-sleep">
        <span class="group-sleep-label" title=${t("sleep_timer")} aria-label=${t("sleep_timer")}
          >${icon("sleep")}${leader.sleep_until
            ? html`<cloudless-mixtape-countdown .until=${leader.sleep_until}></cloudless-mixtape-countdown>`
            : nothing}</span
        >
        ${[15, 30, 60].map(
          (minutes) => html`<button class="pill quiet" @click=${() => sleep(minutes)}><span>${t("sleep_minutes", { n: minutes })}</span></button>`,
        )}
        ${leader.sleep_until ? html`<button class="pill quiet" @click=${() => sleep(0)}><span>${t("off")}</span></button>` : nothing}
      </div>`;
  }

  private _renderGroupName(t: Translate, group: PlayerState[]): TemplateResult {
    const save = async () => {
      const name = this._groupName.trim();
      if (!name) return;
      const done = await this._ws({
        type: "cloudless_mixtape/groups/save",
        name,
        members: group.map((player) => player.entity_id),
      });
      if (!done) return;
      this._savingGroup = null;
      this._showToast({ text: t("group_saved", { name }) });
    };
    return html`<div class="group-name">
      <input
        type="text"
        maxlength="60"
        placeholder=${t("group_name")}
        aria-label=${t("group_name")}
        .value=${this._groupName}
        @input=${(event: Event) => (this._groupName = (event.target as HTMLInputElement).value)}
        @keydown=${(event: KeyboardEvent) => event.key === "Enter" && void save()}
      />
      <button class="btn small accept" aria-label=${t("save")} title=${t("save")} ?disabled=${!this._groupName.trim()} @click=${save}>
        ${icon("check")}
      </button>
      <button class="btn small" aria-label=${t("cancel")} title=${t("cancel")} @click=${() => (this._savingGroup = null)}>${icon("close")}</button>
    </div>`;
  }

  /** Kept groups as chips: a tap brings the group together, ⋯ renames or deletes it. */
  private _renderSavedGroups(t: Translate, saved: SavedGroup[]): TemplateResult {
    const open = saved.find((group) => group.id === this._groupMenu);
    return html`<div class="saved-groups">
        ${repeat(
          saved,
          (group) => group.id,
          (group) => html`<span class="saved-group ${group.id === this._groupMenu ? "on" : ""}">
            <button
              class="saved-name"
              title=${t("group_restore_hint")}
              aria-haspopup="menu"
              aria-expanded=${group.id === this._groupMenu ? "true" : "false"}
              @pointerdown=${(event: PointerEvent) => this._chipDown(event, group)}
              @pointerup=${() => window.clearTimeout(this._chipTimer)}
              @pointerleave=${() => window.clearTimeout(this._chipTimer)}
              @pointercancel=${() => window.clearTimeout(this._chipTimer)}
              @contextmenu=${(event: Event) => {
                event.preventDefault();
                window.clearTimeout(this._chipTimer);
                if (Date.now() < this._chipPressed) return;
                this._chipPressed = Date.now() + 600;
                this._openChipMenu(group, true);
              }}
              @click=${() => {
                if (Date.now() < this._chipPressed) return;
                this._restoreGroup(group);
              }}
            >
              ${icon("devGroup")}<span>${group.name}</span>
            </button>
          </span>`,
        )}
      </div>
      <cloudless-mixtape-fold
        .open=${!!open}
        .content=${() => (open ? this._renderGroupMenu(t, open) : nothing)}
      ></cloudless-mixtape-fold>`;
  }

  private _chipTimer = 0;
  /** Until when a click is the end of a long press and must not bring the group together. */
  private _chipPressed = 0;

  private _chipDown(event: PointerEvent, group: SavedGroup): void {
    if (event.button !== 0) return;
    window.clearTimeout(this._chipTimer);
    this._chipTimer = window.setTimeout(() => {
      if (Date.now() < this._chipPressed) return;
      this._chipPressed = Date.now() + 600;
      navigator.vibrate?.(10);
      this._openChipMenu(group, true);
    }, 450);
  }

  private _openChipMenu(group: SavedGroup, open = false): void {
    this._editMembers = null;
    this._groupMenu = open || this._groupMenu !== group.id ? group.id : null;
    this._renameText = group.name;
  }

  private _renderGroupMenu(t: Translate, group: SavedGroup): TemplateResult {
    const names = group.members.map((id) => this._nameOf(id, id)).join(", ");
    const rename = async () => {
      const name = this._renameText.trim();
      if (!name || name === group.name) return;
      const done = await this._ws({ type: "cloudless_mixtape/groups/save", group_id: group.id, name, members: group.members });
      if (done) {
        this._groupMenu = null;
        this._savingGroup = null;
      }
    };
    const remove = async () => {
      const done = await this._ws({ type: "cloudless_mixtape/groups/delete", group_id: group.id });
      if (!done) return;
      this._groupMenu = null;
      this._savingGroup = null;
      this._showToast({
        text: t("group_deleted", { name: group.name }),
        undo: () =>
          void this._ws({ type: "cloudless_mixtape/groups/save", group_id: group.id, name: group.name, members: group.members }),
      });
    };
    const editing = this._editMembers;
    const saveMembers = async () => {
      if (!editing || editing.size < 2) return;
      const done = await this._ws({ type: "cloudless_mixtape/groups/save", group_id: group.id, name: group.name, members: [...editing] });
      if (done) {
        this._editMembers = null;
        this._showToast({ text: t("group_saved", { name: group.name }) });
      }
    };
    const everyone = (this._snapshot?.players ?? []).filter((player) => player.entity_id && this._hass?.states[player.entity_id]);
    return html`<div class="group-menu">
      <p class="sub">${names}</p>
      ${editing
        ? html`<div class="member-pick">
            ${everyone.map(
              (player) => html`<label class="member-option">
                <input
                  type="checkbox"
                  .checked=${editing.has(player.entity_id!)}
                  @change=${(event: Event) => {
                    const next = new Set(editing);
                    if ((event.target as HTMLInputElement).checked) next.add(player.entity_id!);
                    else next.delete(player.entity_id!);
                    this._editMembers = next;
                  }}
                />
                ${icon(this._deviceIcon(player), "dev-ic")}<span>${this._nameOf(player.entity_id, player.name)}</span>
              </label>`,
            )}
            <div class="group-name">
              <button class="pill primary" ?disabled=${editing.size < 2} @click=${saveMembers}><span>${t("save")}</span></button>
              <button class="pill quiet" @click=${() => (this._editMembers = null)}><span>${t("cancel")}</span></button>
            </div>
          </div>`
        : html`<button class="pill quiet edit-members" @click=${() => (this._editMembers = new Set(group.members))}>
            ${icon("devGroup")}<span>${t("edit_members")}</span>
          </button>`}
      <div class="group-name">
        <input
          type="text"
          maxlength="60"
          aria-label=${t("group_name")}
          .value=${this._renameText}
          @input=${(event: Event) => (this._renameText = (event.target as HTMLInputElement).value)}
          @keydown=${(event: KeyboardEvent) => event.key === "Enter" && void rename()}
        />
        <button
          class="btn small accept"
          aria-label=${t("rename")}
          title=${t("rename")}
          ?disabled=${!this._renameText.trim() || this._renameText.trim() === group.name}
          @click=${rename}
        >
          ${icon("check")}
        </button>
        <button class="btn small danger" aria-label=${t("delete")} title=${t("delete")} @click=${remove}>${icon("trash")}</button>
      </div>
    </div>`;
  }

  /** Bring a kept group together; Mixtape holds it together from then on, also with speakers that went away. */
  private async _restoreGroup(group: SavedGroup): Promise<void> {
    const t = translator(this._hass);
    const done = await this._ws({ type: "cloudless_mixtape/groups/activate", group_id: group.id });
    if (done) this._showToast({ text: t("group_restored", { name: group.name }) });
  }

  /** An active group's changes by hand: keep them for the kept group, or go back to it. */
  private async _groupChange(leader: string, action: "adopt" | "reset", name: string): Promise<void> {
    const t = translator(this._hass);
    const done = await this._ws({ type: `cloudless_mixtape/groups/${action}`, leader });
    if (done) this._showToast({ text: t(action === "adopt" ? "group_adopted" : "group_reset", { name }) });
  }

  private _control(player: PlayerState): void {
    this._remote = player.entity_id === this._ownEntityId ? null : player.entity_id;
    this._queue = null;
    this._queueKey = "";
    this._selected = null;
  }

  /** Add a player to the group of another one. */
  private _join(leader: string, member: string): void {
    this._hass?.callService("media_player", "join", { entity_id: leader, group_members: [member] }).catch((err) => this._fail(err));
  }

  private _unjoin(member: string): void {
    this._hass?.callService("media_player", "unjoin", { entity_id: member }).catch((err) => this._fail(err));
  }

  private async _bringHere(source: PlayerState, target: PlayerState): Promise<void> {
    const done = await this._ws({ type: "cloudless_mixtape/transfer", source_player_id: source.player_id, player_id: target.player_id });
    if (done) this._showToast({ text: translator(this._hass)("brought_here", { name: source.name }) });
  }

  private _renderRow(t: Translate, item: QueueItem, interactive: boolean, index = 0, ghost?: QueueGhost): TemplateResult {
    const settings = this._snapshot?.settings;
    const stars = settings?.rating_mode === "stars";
    const wide = interactive && this._wideList;
    const open = interactive && !wide && this._selected === item.item_id;
    const mark = stars
      ? item.rating !== null
        ? html`<span class="mark">${icon("star")}${(item.rating / 20).toLocaleString(this._hass?.language)}</span>`
        : nothing
      : item.favorite
        ? html`<span class="mark">${icon("heart")}</span>`
        : nothing;
    const selecting = interactive && this._qSelecting;
    const picked = selecting && this._qPicked.has(item.item_id);
    const swappable = interactive && !ghost && !selecting && !!this._player && hasVersions(item);
    const main = html`<button
      class="q-main"
      ?disabled=${!!ghost}
      role=${selecting ? "checkbox" : nothing}
      aria-checked=${selecting ? (picked ? "true" : "false") : nothing}
      aria-expanded=${interactive && !wide && !ghost && !selecting ? (open ? "true" : "false") : nothing}
      @click=${() => {
        if (ghost) return;
        if (!interactive) this._open("queue");
        else if (selecting) this._pickQueued(item);
        else if (wide) this._openSheet({ kind: "item", item: asMediaItem(item), queueItemId: item.item_id });
        else this._selected = open ? null : item.item_id;
      }}
    >
        ${selecting && !ghost ? html`<span class="pick mx-fade-in" aria-hidden="true">${icon("check")}</span>` : nothing}
        ${item.image ? html`<img class="q-art" src=${item.image} alt="" loading="lazy" draggable="false" />` : html`<span class="q-art">${icon("music")}</span>`}
        <span class="q-text">
          <span class="q-title">${item.title}</span>
          <span class="q-artist ver-line">${versionMarks(t, item, swappable ? () => this._swapVersion(item) : undefined)}<span class="who">${item.artists.join(", ")}</span></span>
        </span>
        ${tagDots(item.tags, this._snapshot?.tags)} ${mark}
        <span class="q-time">${item.duration ? fmtTime(item.duration) : ""}</span>
    </button>`;
    if (!interactive) return html`<div class="q-row mx-row-in ${item.blocked ? "blocked" : ""}" style="--i:${index}" data-flip=${item.item_id}>${main}</div>`;
    const swipe = this._queueSwipe(t);
    const rateable = !!settings && !!(item.song_id || item.uri);
    const removed = !!ghost && !ghost.restoring;
    const more = html`<button
      class="btn small"
      aria-label=${t("more_actions")}
      title=${t("more_actions")}
      @click=${() => this._openSheet({ kind: "item", item: asMediaItem(item), queueItemId: item.item_id })}
    >
      ${icon("more")}
    </button>`;
    return html`<cloudless-mixtape-swipe
      class="q-row mx-row-in ${open && !selecting ? "open" : ""} ${picked ? "picked" : ""} ${item.blocked ? "blocked" : ""}"
      style="--i:${index}"
      data-flip=${this._aliases.get(item.item_id) ?? item.item_id}
      data-item=${item.item_id}
      ?disabled=${!!ghost || selecting}
      .removed=${removed}
      .removedText=${t("removed_mark")}
      .undoText=${t("undo")}
      .undoable=${!!ghost?.undo}
      .longPress=${!ghost && !selecting}
      .start=${swipe.start}
      .end=${swipe.end}
      @mx-swipe=${(event: CustomEvent<SwipeDetail>) =>
        void this._queueAction(event.detail.id as "play" | "next" | "remove", item, event.detail.row)}
      @mx-undo=${() => void this._undoGhost(item.item_id)}
      @mx-longpress=${(event: CustomEvent<LongPressDetail>) => this._dragFrom(event.detail.row, event.detail.pointerId, event.detail.y)}
    >
      <div class="q-line">
        ${main}
        ${wide && !ghost && !selecting
          ? html`<span class="q-inline">
              <button class="btn small" aria-label=${t("play_next")} title=${t("play_next")} @click=${() => this._queueAction("next", item)}>
                ${icon("playNext")}
              </button>
              <button class="btn small" aria-label=${t("remove")} title=${t("remove")} @click=${() => this._queueAction("remove", item)}>${icon("trash")}</button>
              ${rateable ? this._rateButton(t, item, true) : nothing} ${more}
            </span>`
          : nothing}
        ${ghost || selecting
          ? nothing
          : html`<span
              class="q-grip"
              data-noswipe
              aria-hidden="true"
              title=${t("drag_row")}
              @pointerdown=${(event: PointerEvent) => this._grip(event)}
              @click=${(event: Event) => event.stopPropagation()}
            >
              ${icon("drag")}
            </span>`}
      </div>
      ${wide || ghost || selecting
        ? nothing
        : html`<cloudless-mixtape-fold
            data-noswipe
            .open=${open}
            .content=${() => html`<div class="q-actions">
              ${rateable ? this._rateButton(t, item, false) : html`<span></span>`}
              <span class="q-buttons">
                <button class="btn small" aria-label=${t("play_now")} title=${t("play_now")} @click=${() => this._queueAction("play", item)}>${icon("play")}</button>
                <button class="btn small" aria-label=${t("play_next")} title=${t("play_next")} @click=${() => this._queueAction("next", item)}>
                  ${icon("playNext")}
                </button>
                <button class="btn small" aria-label=${t("remove")} title=${t("remove")} @click=${() => this._queueAction("remove", item)}>${icon("trash")}</button>
                ${more}
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`}
    </cloudless-mixtape-swipe>`;
  }

  /** The way into the rating window from a queue row: a star or heart that shows the rating. */
  private _rateButton(t: Translate, item: QueueItem, small: boolean): TemplateResult {
    const stars = this._snapshot?.settings.rating_mode === "stars";
    const rated = stars ? item.rating !== null : item.favorite;
    const symbol = icon(stars ? (rated ? "star" : "starOutline") : rated ? "heart" : "heartOutline");
    const target: RatingItem = {
      song_id: item.song_id,
      uri: item.uri,
      title: item.title,
      artists: item.artists,
      image: item.image,
      rating: item.rating,
      favorite: item.favorite,
      tags: item.tags,
    };
    const label = t("rate_song", { title: item.title });
    const open = () => this._openSheet({ kind: "rate", target });
    if (small) return html`<button class="btn small ${rated ? "rated" : ""}" aria-label=${label} title=${t("rate")} @click=${open}>${symbol}</button>`;
    return html`<button class="rate-btn ${rated ? "rated" : ""}" aria-label=${label} @click=${open}>
      ${symbol}<span>${stars && rated ? (item.rating! / 20).toLocaleString(this._hass?.language) : t("rate")}</span>
    </button>`;
  }

  /** What swiping a queue row offers: play next or now to the right, leave the queue to the left. */
  private _queueSwipe(t: Translate): { start: SwipeAction[]; end: SwipeAction[] } {
    const language = this._hass?.language ?? "";
    if (this._swipeCache?.language !== language) {
      this._swipeCache = {
        language,
        start: [
          { id: "next", label: t("play_next"), icon: "playNext", tone: "accent" },
          { id: "play", label: t("play_now"), icon: "play", tone: "muted" },
        ],
        end: [{ id: "remove", label: t("remove"), icon: "trash", tone: "danger", leaves: true }],
      };
    }
    return this._swipeCache;
  }

  /** Grey rows in the shape of the real ones, so nothing jumps when they arrive. */
  private _renderSkeleton(count = 6): TemplateResult {
    return html`<div class="queue" aria-busy="true">
      ${Array.from({ length: count }, () => html`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`;
  }

  private _rowOf(itemId: string): MixtapeSwipe | null {
    return [...this.renderRoot.querySelectorAll<MixtapeSwipe>("cloudless-mixtape-swipe")].find((row) => row.dataset.item === itemId) ?? null;
  }

  // --------------------------------------------------------------- actions

  private _currentSong(player: PlayerState | undefined) {
    const song = player?.song;
    if (!song || !this._snapshot) return null;
    const override = this._songOverride;
    const rated = override && override.uri === song.uri ? { ...song, rating: override.rating, favorite: override.favorite } : song;
    const tags = this._songTags;
    return tags && tags.uri === song.uri ? { ...rated, tags: tags.tags } : rated;
  }

  /** The tags of the current song, small under its title; a tap changes them. */
  private _renderSongTags(t: Translate, song: { song_id: number | null; uri: string; title: string; tags?: number[] }): TemplateResult | typeof nothing {
    const tags = tagsOf(song.tags, this._snapshot?.tags);
    if (!tags.length) return nothing;
    const open = () => this._openSheet({ kind: "tags", title: t("tags_for", { title: song.title }), target: this._songTarget(song), known: song.tags });
    const shown = tags.slice(0, 3);
    return html`${shown.map(
      (tag) => html`<button class="chip tag-mark mx-fade-in" style="--tag:${tagColor(tag.color)}" title=${t("tags_menu")} @click=${open}>
        <i class="dot"></i>${tag.shared ? icon("people") : nothing}<span>${tag.name}</span>
      </button>`,
    )}${tags.length > shown.length
      ? html`<button class="chip tag-mark" title=${tags.slice(3).map((tag) => tag.name).join(", ")} @click=${open}><span>+${tags.length - shown.length}</span></button>`
      : nothing}`;
  }

  /** How the integration finds a song: by its id when known, else by its address. */
  private _songTarget(song: { song_id?: number | null; uri: string }): { song_ids?: number[]; uris?: string[] } {
    return song.song_id ? { song_ids: [song.song_id] } : { uris: [song.uri] };
  }

  /** Tags were given or taken somewhere: every row and window showing those songs follows. */
  private _onTags(detail: TagsDetail): void {
    const uris = new Set(detail.target.uris ?? []);
    const ids = new Set(detail.target.song_ids ?? []);
    const hits = (entry: { uri: string; song_id?: number | null }) => uris.has(entry.uri) || (!!entry.song_id && ids.has(entry.song_id));
    const apply = (tags: number[] | undefined) => {
      const next = new Set((tags ?? []).filter((id) => !detail.remove.includes(id)));
      detail.add.forEach((id) => next.add(id));
      return [...next];
    };
    if (this._queue) {
      this._queue = { ...this._queue, items: this._queue.items.map((item) => (hits(item) ? { ...item, tags: apply(item.tags) } : item)) };
    }
    const sheet = this._sheet;
    if (sheet?.kind === "rate" && hits(sheet.target)) this._sheet = { kind: "rate", target: { ...sheet.target, tags: apply(sheet.target.tags) } };
    const song = this._currentSong(this._player);
    if (song && hits(song)) this._songTags = { uri: song.uri, tags: apply(song.tags) };
    (this._library() as (HTMLElement & { patchTags?(detail: TagsDetail): void }) | null)?.patchTags?.(detail);
  }

  private _media(service: string, data: Record<string, unknown> = {}): void {
    const entity_id = this._entityId;
    if (!entity_id || !this._hass) return;
    this._hass.callService("media_player", service, { entity_id, ...data }).catch((err) => this._fail(err));
  }

  private _playPause(playing: boolean): void {
    // Show the answer at once; the real state follows within a moment
    this._playOverride = !playing;
    window.clearTimeout(this._playTimer);
    this._playTimer = window.setTimeout(() => (this._playOverride = null), 2500);
    this._media(playing ? "media_pause" : "media_play");
  }

  private _mute(muted: boolean): void {
    this._media("volume_mute", { is_volume_muted: muted });
  }

  private _volumeInput(event: Event): void {
    window.clearTimeout(this._volumeTimer);
    const level = Number((event.target as HTMLInputElement).value) / 100;
    this._volumeOverride = level;
    if (Date.now() - this._volumeSentAt >= VOLUME_SEND_MS) {
      this._volumeSentAt = Date.now();
      this._media("volume_set", { volume_level: level });
    }
  }

  private _volumeChange(event: Event): void {
    const level = Number((event.target as HTMLInputElement).value) / 100;
    this._media("volume_set", { volume_level: level });
    // Hold the level until the player reports its own; a new drag starts a new hold
    window.clearTimeout(this._volumeTimer);
    this._volumeTimer = window.setTimeout(() => (this._volumeOverride = null), 1500);
  }

  private _swipeStart(event: PointerEvent): void {
    this._swipe = { x: event.clientX, y: event.clientY };
  }

  private _swipeEnd(event: PointerEvent): void {
    const start = this._swipe;
    this._swipe = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (this.config.swipe !== false) this._media(dx < 0 ? "media_next_track" : "media_previous_track");
    } else if (Math.abs(dx) < 8 && Math.abs(dy) < 8 && !this.dialog && this._tier !== "large") {
      this._open(this._startTab());
    }
  }

  private _pressStart(): void {
    this._pressCancel();
    const press = {
      long: false,
      timer: window.setTimeout(() => {
        press.long = true;
        this._open("mix");
      }, LONG_PRESS_MS),
    };
    this._press = press;
  }

  private _pressEnd(): void {
    const press = this._press;
    this._pressCancel();
    if (press && !press.long) void this._toggleRotation();
  }

  private _pressCancel(): void {
    if (this._press) window.clearTimeout(this._press.timer);
    this._press = null;
  }

  private async _toggleRotation(): Promise<void> {
    const player = this._player;
    if (!player) return;
    if (player.rotation) await this._ws({ type: "cloudless_mixtape/rotation/stop", player_id: player.player_id });
    else await this._startRotation(player, { type: "cloudless_mixtape/rotation/start", player_id: player.player_id });
  }

  private async _startPreset(preset: number): Promise<void> {
    const player = this._player;
    if (!player) return;
    const message = { type: "cloudless_mixtape/rotation/start", player_id: player.player_id, preset };
    if (player.rotation) await this._ws(message);
    else await this._startRotation(player, message);
  }

  /** A fresh start. With a long list waiting after the current song, ask first what becomes of it. */
  private async _startRotation(player: PlayerState, message: Record<string, unknown>): Promise<void> {
    const count = this._hass ? await waitingToAsk(this._hass, player) : 0;
    if (!count) {
      await this._ws(message);
      return;
    }
    const t = translator(this._hass);
    const start = (upcoming: Upcoming) => void this._ws({ ...message, upcoming });
    this._showToast({
      text: t("waiting_question", { n: count }),
      actions: [
        { label: t("replace"), run: () => start("replace"), primary: true },
        { label: t("start_after"), run: () => start("keep") },
        { label: t("cancel"), run: () => undefined },
      ],
    });
  }

  private async _rate(
    detail: RateDetail,
    target: RateTarget,
    before: { uri: string; rating: number | null; favorite: boolean },
    current: boolean,
    silent = false,
  ): Promise<void> {
    const t = translator(this._hass);
    const stars = detail.rating !== undefined;
    const message = stars
      ? { type: "cloudless_mixtape/rate", ...target, rating: detail.rating }
      : { type: "cloudless_mixtape/favorite", ...target, favorite: detail.favorite };
    const hoped = { uri: before.uri, rating: stars ? detail.rating! : before.rating, favorite: stars ? before.favorite : detail.favorite! };
    if (current) this._songOverride = hoped;
    else this._patchQueue(before.uri, hoped);
    this._patchRateSheet(before.uri, hoped);
    const result = await this._ws<{ song_id: number; rating: number | null; favorite: boolean | number }>(message);
    if (current) this._songOverride = null;
    if (!result || result === true) {
      if (!current) this._patchQueue(before.uri, before);
      this._patchRateSheet(before.uri, before);
      return;
    }
    const after = { rating: result.rating, favorite: !!result.favorite };
    this._patchQueue(before.uri, { ...after, song_id: result.song_id });
    this._patchRateSheet(before.uri, { ...after, song_id: result.song_id });
    this._library()?.patchSong(before.uri, { ...after, song_id: result.song_id });
    if (silent) return;
    const undo = () =>
      void this._rate(
        stars ? { rating: before.rating } : { favorite: before.favorite },
        { song_id: result.song_id },
        { uri: before.uri, ...after },
        current,
        true,
      );
    let text: string;
    if (!stars) text = t(detail.favorite ? "favorite_on" : "favorite_off");
    else if (detail.rating === null) text = t("rated_none");
    else if (detail.rating === 20) text = t("rated_star");
    else text = t("rated_stars", { n: (detail.rating! / 20).toLocaleString(this._hass?.language) });
    this._showToast({ text, undo });
  }

  /** The rating window shows what was just chosen. */
  private _patchRateSheet(uri: string, change: Partial<RatingItem>): void {
    const sheet = this._sheet;
    if (sheet?.kind === "rate" && sheet.target.uri === uri) this._sheet = { kind: "rate", target: { ...sheet.target, ...change } };
  }

  private _library():
    | (HTMLElement & {
        patchSong(uri: string, change: Partial<MediaItem>): void;
        patchSongs(patches: TitlePatch[]): void;
        markInLibrary(uri: string, libraryUri?: string): void;
      })
    | null {
    return this.renderRoot.querySelector("cloudless-mixtape-library");
  }

  /** The queue tab, or the "next" button, bounces when something went into the queue. */
  private _bumpQueue(): void {
    bump(this.renderRoot.querySelector('.tabs [data-tab="queue"]') ?? this.renderRoot.querySelector(".next-up"));
  }

  private _patchQueue(uri: string, change: Partial<QueueItem>): void {
    if (!this._queue || !uri) return;
    this._queue = {
      ...this._queue,
      items: this._queue.items.map((item) => (item.uri === uri ? { ...item, ...change } : item)),
    };
  }

  private async _queueAction(action: "play" | "next" | "remove", item: QueueItem, swiped?: MixtapeSwipe): Promise<void> {
    if (action === "remove") return this._removeQueued(item, swiped);
    const player = this._player;
    if (!player) return;
    const t = translator(this._hass);
    const done = await this._ws({ type: `cloudless_mixtape/queue/${action}`, player_id: player.player_id, item_id: item.item_id });
    if (!done) return;
    this._selected = null;
    window.setTimeout(() => flash(this._rowOf(item.item_id)), 320 * motion(this));
    if (action === "next") this._showToast({ text: t("moved_next", { title: item.title }) });
  }

  /**
   * Take a row out of the queue. It flies out to the side and comes back marked as removed, with an undo,
   * then folds away after a moment.
   */
  private async _removeQueued(item: QueueItem, swiped?: MixtapeSwipe): Promise<void> {
    const player = this._player;
    if (!player || this._ghosts.has(item.item_id)) return;
    const items = this._queue?.items ?? [];
    const position = items.findIndex((entry) => entry.item_id === item.item_id);
    const prev = position > 0 ? items[position - 1].item_id : null;
    if (!swiped) await this._rowOf(item.item_id)?.flyOut(-1);
    this._selected = null;
    this._setGhost(item.item_id, { item, prev, index: Math.max(position, 0), restoring: false });
    const done = await this._ws({ type: "cloudless_mixtape/queue/remove", player_id: player.player_id, item_id: item.item_id });
    if (!done) {
      this._dropGhost(item.item_id);
      return;
    }
    const undo =
      item.uri && position >= 0
        ? async () =>
            !!(await this._ws({ type: "cloudless_mixtape/queue/add", player_id: player.player_id, uris: [item.uri], position }))
        : undefined;
    const ghost = this._ghosts.get(item.item_id);
    if (ghost) this._setGhost(item.item_id, { ...ghost, undo });
    this._ghostTimers.set(
      item.item_id,
      window.setTimeout(() => void this._vanishGhost(item.item_id), GHOST_MS),
    );
  }

  private _setGhost(id: string, ghost: QueueGhost): void {
    const ghosts = new Map(this._ghosts);
    ghosts.set(id, ghost);
    this._ghosts = ghosts;
  }

  private _dropGhost(id: string): void {
    window.clearTimeout(this._ghostTimers.get(id));
    this._ghostTimers.delete(id);
    if (!this._ghosts.has(id)) return;
    const ghosts = new Map(this._ghosts);
    ghosts.delete(id);
    this._ghosts = ghosts;
  }

  /** The moment is over: the marked row folds away. */
  private async _vanishGhost(id: string): Promise<void> {
    const ghost = this._ghosts.get(id);
    if (!ghost || ghost.restoring) return;
    const row = this._rowOf(id);
    if (row?.isConnected) await row.vanish();
    this._dropGhost(id);
  }

  /** Put a removed row back. It shows normal at once and keeps its place until the queue has it again. */
  private async _undoGhost(id: string): Promise<void> {
    const ghost = this._ghosts.get(id);
    if (!ghost?.undo || ghost.restoring) return;
    window.clearTimeout(this._ghostTimers.get(id));
    this._setGhost(id, { ...ghost, restoring: true });
    const done = await ghost.undo();
    if (!done) {
      const now = this._ghosts.get(id);
      if (now) this._setGhost(id, { ...now, restoring: false });
      this._ghostTimers.set(id, window.setTimeout(() => void this._vanishGhost(id), GHOST_MS));
      return;
    }
    // Should the queue not bring it back, the placeholder does not stay forever
    this._ghostTimers.set(id, window.setTimeout(() => this._dropGhost(id), 4000));
  }

  /** A new queue arrived: rows that came back by undo take over the element of their placeholder. */
  private _settleGhosts(previous: QueueData | null, queue: QueueData): void {
    const restoring = [...this._ghosts.entries()].filter(([, ghost]) => ghost.restoring);
    if (!restoring.length) return;
    const known = new Set(previous?.items.map((item) => item.item_id) ?? []);
    const fresh = queue.items.filter((item) => !known.has(item.item_id));
    for (const [id, ghost] of restoring) {
      const back = fresh.find((item) => item.uri === ghost.item.uri && !this._aliases.has(item.item_id));
      if (!back) continue;
      this._aliases.set(back.item_id, this._aliases.get(id) ?? id);
      this._dropGhost(id);
    }
  }

  // ------------------------------------------------------------ reordering

  /** The handle of a row: dragging starts at once. */
  private _grip(event: PointerEvent): void {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const row = (event.currentTarget as HTMLElement).closest<HTMLElement>("cloudless-mixtape-swipe");
    if (!row) return;
    event.preventDefault();
    event.stopPropagation();
    this._dragFrom(row, event.pointerId, event.clientY);
  }

  private _queueRows(): HTMLElement[] {
    return [...this.renderRoot.querySelectorAll<HTMLElement>(".queue cloudless-mixtape-swipe.q-row:not([removed])")];
  }

  private _dragFrom(row: HTMLElement, pointerId: number, y: number): void {
    if (!this._queue || !this._player) return;
    this._selected = null;
    startDrag(
      {
        scroller: () => this.renderRoot.querySelector<HTMLElement>(".panel-body"),
        rows: () => this._queueRows(),
        drop: (moved, from, to) => {
          const ids = this._queueRows().map((element) => element.dataset.item!);
          void this._moveQueued(moved.dataset.item!, ids, from, to);
        },
        hover: (moved, from, to) => {
          // A song of Rotation pulled up becomes one of yours: show where it lands
          const item = this._queue?.items.find((entry) => entry.item_id === moved.dataset.item);
          const becomes = !!this._player?.rotation && !!item?.auto && to < from;
          if (becomes) moved.dataset.becomes = translator(this._hass)("queue_yours");
          else delete moved.dataset.becomes;
          this.renderRoot.querySelector(".queue h3.yours")?.classList.toggle("drop-target", becomes);
        },
        end: () => {
          delete row.dataset.becomes;
          this.renderRoot.querySelector(".queue h3.yours")?.classList.remove("drop-target");
        },
      },
      row,
      pointerId,
      y,
    );
  }

  /** One step up or down, from the menu. */
  private _moveBy(id: string, step: number): void {
    const ids = this._queueRows().map((element) => element.dataset.item!);
    const from = ids.indexOf(id);
    const to = from + step;
    if (from < 0 || to < 0 || to >= ids.length) return;
    void this._moveQueued(id, ids, from, to);
  }

  /**
   * Move a row to a new place: the list shows the new order at once, the rows glide from where they were
   * drawn, and the queue follows. Should it refuse, the rows glide back.
   */
  private async _moveQueued(id: string, shown: string[], from: number, to: number): Promise<void> {
    const queue = this._queue;
    const player = this._player;
    if (!queue || !player) return;
    const order = [...shown];
    order.splice(to, 0, ...order.splice(from, 1));
    const byId = new Map(queue.items.map((item) => [item.item_id, item]));
    const moved = byId.get(id);
    if (!moved) return;
    // A song of Rotation pulled up becomes one of yours and goes to the end of your part, as the queue does it
    const promoted = !!player.rotation && moved.auto && to < from;
    if (promoted) {
      order.splice(order.indexOf(id), 1);
      const yours = order.filter((other) => byId.get(other) && !byId.get(other)!.auto).length;
      order.splice(yours, 0, id);
    }
    const landed: QueueItem = promoted ? { ...moved, auto: false } : moved;
    const listed = order.map((other) => (other === id ? landed : byId.get(other))).filter((item): item is QueueItem => !!item);
    const rest = queue.items.filter((item) => !order.includes(item.item_id));
    const items = [...listed, ...rest];
    const position = items.findIndex((item) => item.item_id === id);
    this._flipBefore = measure(this.renderRoot.querySelector(".queue, .below"));
    this._queue = { ...queue, items };
    const done = await this._ws({ type: "cloudless_mixtape/queue/move", player_id: player.player_id, item_id: id, position });
    if (!done && this._queue?.items === items) {
      this._flipBefore = measure(this.renderRoot.querySelector(".queue, .below"));
      this._queue = queue;
    }
  }

  private async _ws<T = unknown>(message: Record<string, unknown>): Promise<T | true | undefined> {
    if (!this._hass) return undefined;
    try {
      return ((await this._hass.callWS<T>(message)) ?? true) as T | true;
    } catch (err) {
      this._fail(err);
      return undefined;
    }
  }

  private _fail(err: any): void {
    this._showToast({ text: translator(this._hass)("failed", { detail: err?.message ?? String(err) }) });
  }

  // ----------------------------------------------------------------- toast

  private _onToast(event: CustomEvent<Toast>): void {
    event.stopPropagation();
    this._showToast(event.detail);
  }

  private _showToast(toast: Toast): void {
    this._toast = toast;
    this._toastOut = false;
    this._toastId += 1;
    window.clearTimeout(this._toastTimer);
    this._toastTimer = window.setTimeout(() => this._hideToast(), toast.actions ? QUESTION_MS : TOAST_MS);
  }

  private _answer(run: () => void): void {
    this._hideToast();
    run();
  }

  /** Let the message slide away, then drop it. */
  private _hideToast(): void {
    const shown = this._toast;
    if (!shown) return;
    this._toastOut = true;
    window.clearTimeout(this._toastTimer);
    this._toastTimer = window.setTimeout(() => {
      if (this._toast === shown) {
        this._toast = null;
        this._toastOut = false;
      }
    }, 200 * motion(this));
  }

  /** A new cover has arrived: it fades in over the old one, which then goes. */
  private _artLoaded(event: Event): void {
    (event.target as HTMLElement).classList.add("loaded");
    const previous = this._artPrev;
    if (!previous) return;
    window.setTimeout(
      () => {
        if (this._artPrev !== previous) return;
        this._artPrev = "";
        this.requestUpdate();
      },
      600 * motion(this) + 20,
    );
  }

  private _undo(): void {
    const undo = this._toast?.undo;
    this._hideToast();
    undo?.();
  }

  // ------------------------------------------------------- lyrics, suggestions

  private _toggleLyrics(): void {
    this._lyricsOn = !this._lyricsOn;
    lsSet(STORE_LYRICS, this._lyricsOn ? "1" : "0");
  }

  /** Remember when the music stopped, to offer something new after a moment. */
  private _trackPause(entity: HassEntity | undefined): void {
    const paused = !!entity && entity.state !== "playing" && !!entity.attributes.media_title;
    const key = `${entity?.entity_id}|${entity?.attributes.media_title}`;
    if (!paused) {
      this._pausedAt = null;
      this._suggestHidden = false;
      window.clearTimeout(this._pauseTimer);
      return;
    }
    if (this._pausedAt === null || key !== this._pauseKey) {
      this._pausedAt = Date.now();
      this._pauseKey = key;
      window.clearTimeout(this._pauseTimer);
      this._pauseTimer = window.setTimeout(() => this.requestUpdate(), this._pauseDelay + 50);
    }
  }

  private get _pauseDelay(): number {
    return Math.max(0, Number(this.config.pause_delay ?? 3)) * 1000;
  }

  private _suggesting(entity: HassEntity | undefined, hasTrack: boolean, playing: boolean): boolean {
    if (!hasTrack || playing || !entity || this._suggestHidden || withDisplay(this.config).pause_view === "none") return false;
    if (this._tier === "mini" || this._tier === "icon" || this._lyricsOn || this._pausedAt === null) return false;
    if (Date.now() - this._pausedAt < this._pauseDelay) return false;
    this._loadRecent();
    return !!this._recent?.length;
  }

  /** Recently played, fetched again after a while; after an empty answer sooner. */
  private _loadRecent(): void {
    if (this._recentLoading || !this._hass) return;
    const wait = this._recent?.length ? 5 * 60_000 : 30_000;
    if (this._recentAt && Date.now() - this._recentAt < wait) return;
    this._recentLoading = true;
    void recentItems(this._hass).then((items) => {
      this._recent = items;
      this._recentAt = Date.now();
      this._recentLoading = false;
    });
  }

  private _renderTiles(count: number): TemplateResult | typeof nothing {
    this._loadRecent();
    const items = (this._recent ?? []).slice(0, count);
    if (!items.length) return nothing;
    return html`<div class="tiles">
      ${items.map(
        (item) =>
          html`<button class="tile" title=${item.title} @click=${() => this._playItem(item)}>
            ${item.image ? html`<img src=${item.image} alt="" loading="lazy" />` : html`<span class="tile-art">${icon("music")}</span>`}
            <span class="tile-name">${item.title}</span>
          </button>`,
      )}
    </div>`;
  }

  private _renderSuggestions(t: Translate): TemplateResult {
    return html`<div class="suggest" role="dialog" aria-label=${t("suggestions")}>
      <div class="suggest-head">
        <span>${t("suggestions")}</span>
        <button class="btn ghost" aria-label=${t("close")} @click=${() => (this._suggestHidden = true)}>${icon("close")}</button>
      </div>
      ${this._renderTiles(12)}
    </div>`;
  }

  private async _playItem(item: MediaItem): Promise<void> {
    const player = this._player;
    if (!player) return;
    this._suggestHidden = true;
    const done = await this._ws({ type: "cloudless_mixtape/queue/add", player_id: player.player_id, uris: [item.uri], mode: "play" });
    if (done) this._showToast({ text: translator(this._hass)("playing_now", { title: item.title }) });
  }

  // ------------------------------------------------------------------- sheet

  private _openSheet(sheet: Sheet): void {
    if (sheet.kind === "versions" && !sheet.info) {
      void this._prepareVersions(sheet);
      return;
    }
    window.clearTimeout(this._sheetTimer);
    this._sheetOut = false;
    this._sheet = sheet;
    this._sheetData = null;
    this._naming = false;
    if (sheet.kind === "playlists") {
      this._ws<MediaItem[]>({ type: "cloudless_mixtape/library/playlists" }).then((found) => {
        if (this._sheet === sheet) this._sheetData = Array.isArray(found) ? found : [];
      });
    }
    if (sheet.kind === "menu") {
      this._removeAsked = false;
      void this._loadRelated(sheet);
    }
    if (sheet.kind === "item" && sheet.item.media_type === "artist" && this._hass) {
      const uri = sheet.item.uri;
      this._sheetFollow = null;
      this._hass
        .callWS<{ following: boolean; follow_id?: number }>({ type: "cloudless_mixtape/follow/state", uri })
        .then((state) => {
          if (this._sheet === sheet) this._sheetFollow = { uri, id: state?.following ? (state.follow_id ?? null) : null };
        })
        .catch(() => undefined);
    }
  }

  /** Album and artists of the song playing, once per song; then whether the profile follows its first artist. */
  private async _loadRelated(sheet: Sheet): Promise<void> {
    const song = this._currentSong(this._player);
    const hass = this._hass;
    if (!song?.uri || !hass) return;
    if (this._related?.uri !== song.uri) {
      const load = hass
        .callWS<{ album?: MediaItem | null; artists?: MediaItem[] }>({
          type: "cloudless_mixtape/library/related",
          uri: song.uri,
          ...(song.song_id ? { song_id: song.song_id } : {}),
        })
        .then((found) => ({ album: found?.album ?? null, artists: found?.artists ?? [] }))
        .catch(() => ({ album: null, artists: [] as MediaItem[] }));
      this._related = { uri: song.uri, load };
    }
    this._sheetFollow = null;
    const artist = (await this._related.load).artists[0];
    if (!artist || this._sheet !== sheet) return;
    try {
      const state = await hass.callWS<{ following: boolean; follow_id?: number }>({ type: "cloudless_mixtape/follow/state", uri: artist.uri });
      if (this._sheet === sheet) this._sheetFollow = { uri: artist.uri, id: state?.following ? (state.follow_id ?? null) : null };
    } catch {
      // Without an answer the menu offers no following
    }
  }

  /** Go from the song playing to its album or one of its artists, in the library. */
  private async _goRelated(kind: "album" | "artist", name: string, index = 0): Promise<void> {
    const t = translator(this._hass);
    const related = this._related;
    const found = related ? await related.load : null;
    const item =
      kind === "album"
        ? found?.album
        : (found?.artists.find((artist) => artist.title.toLowerCase() === name.toLowerCase()) ?? found?.artists[index]);
    if (!item) {
      this._closeSheet();
      this._showToast({ text: t("go_missing", { name }) });
      return;
    }
    this._showInLibrary(item);
  }

  /** Show an album, artist or playlist in the library tab: here if there is room, else in the large player. */
  private _showInLibrary(item: MediaItem): void {
    this._closeSheet();
    if (this.dialog || this._tier === "large") {
      this._libraryUsed = true;
      this.tab = "library";
      void this.updateComplete.then(() => (this._library() as (HTMLElement & { show?(item: MediaItem): void }) | null)?.show?.(item));
    } else this._open("library", item);
  }

  /** Take the song playing out of the library, after asking if the profile wants that. */
  private async _removePlaying(song: Song, title: string): Promise<void> {
    if (getPrefs().confirm_library_remove && !this._removeAsked) {
      this._removeAsked = true;
      return;
    }
    const t = translator(this._hass);
    this._closeSheet();
    const result = await this._ws<{ restore_uri?: string } | null>({ type: "cloudless_mixtape/library/remove", uri: song.uri });
    if (!result) return;
    const restore = result === true ? undefined : result.restore_uri;
    this._showToast({
      text: t("removed_library", { title }),
      undo: restore ? () => void this._addToLibrary(restore, title) : undefined,
    });
  }

  /** Never play this version again, and go on to the next song. */
  private async _blockPlaying(song: Song, title: string): Promise<void> {
    if (!song.song_id) return;
    const t = translator(this._hass);
    this._closeSheet();
    const done = await this._ws({ type: "cloudless_mixtape/title/change", action: "block", song_id: song.song_id, blocked: true });
    if (!done) return;
    this._media("media_next_track");
    this._showToast({
      text: t("blocked_done", { title }),
      undo: () => void this._ws({ type: "cloudless_mixtape/title/change", action: "block", song_id: song.song_id, blocked: false }),
    });
  }

  private async _toggleSheetFollow(item: MediaItem): Promise<void> {
    const follow = this._sheetFollow;
    if (!follow || !this._hass) return;
    const t = translator(this._hass);
    this._closeSheet();
    try {
      if (follow.id !== null) {
        await this._hass.callWS({ type: "cloudless_mixtape/follow/remove", follow_id: follow.id });
        this._showToast({ text: t("unfollowed", { name: item.title }) });
      } else {
        await this._hass.callWS({ type: "cloudless_mixtape/follow/add", uri: item.uri, name: item.title });
        this._showToast({ text: t("followed", { name: item.title }) });
      }
    } catch (err: any) {
      if (err?.code === "not_an_artist" || err?.code === "no_releases_source") this._showToast({ text: t("follow_unavailable") });
      else this._fail(err);
    }
  }

  /** The sheet slides down first, then it is gone. */
  private _closeSheet(): void {
    const sheet = this._sheet;
    if (!sheet || this._sheetOut) return;
    this._sheetOut = true;
    window.clearTimeout(this._sheetTimer);
    this._sheetTimer = window.setTimeout(() => {
      if (this._sheet === sheet && this._sheetOut) {
        this._sheet = null;
        this._sheetData = null;
      }
      this._sheetOut = false;
    }, 230 * motion(this));
  }

  private _renderSheet(t: Translate, player: PlayerState | undefined): TemplateResult {
    const sheet = this._sheet!;
    let title = "";
    let body: TemplateResult | typeof nothing = nothing;
    if (sheet.kind === "menu") {
      title = this._entity?.attributes.media_title ?? t("more_actions");
      body = this._renderMenu(t, player);
    } else if (sheet.kind === "devices") {
      title = t("devices");
      body = this._renderDevices(t, player);
    } else if (sheet.kind === "lights") {
      title = t("lights");
      body = html`<cloudless-mixtape-lights
        .hass=${this._hass}
        .player=${player?.player_id ?? ""}
        .revision=${player?.light_show?.revision ?? 0}
        .names=${(id: string) => {
          const other = this._snapshot?.players.find((entry) => entry.player_id === id);
          return other ? this._nameOf(other.entity_id, other.name) : id;
        }}
        @mx-toast=${this._onToast}
      ></cloudless-mixtape-lights>`;
    } else if (sheet.kind === "sleep") {
      title = t("sleep_timer");
      const left = player?.sleep_until ? Math.max(0, player.sleep_until - Date.now() / 1000) : 0;
      body = html`${left ? html`<p class="sub">${t("sleep_left", { time: fmtTime(left) })}</p>` : nothing}
        <div class="chips">
          ${SLEEP_MINUTES.map(
            (minutes) => html`<button class="pill" @click=${() => this._sleep(minutes)}><span>${t("sleep_minutes", { n: minutes })}</span></button>`,
          )}
          ${left ? html`<button class="pill quiet" @click=${() => this._sleep(0)}><span>${t("sleep_off")}</span></button>` : nothing}
        </div>`;
    } else if (sheet.kind === "playlists") {
      title = t("add_playlist");
      const playlists = this._sheetData as MediaItem[] | null;
      body = html`<div class="sheet-list">
          <button class="sheet-item ${this._naming ? "on" : ""}" @click=${() => (this._naming = !this._naming)}>
            ${icon("playlistAdd")}<span>${t("new_playlist")}</span>
          </button>
          <cloudless-mixtape-fold
            .open=${this._naming}
            .content=${() => html`<form class="name-row" @submit=${(event: Event) => this._createPlaylist(event, sheet.uris, sheet.title)}>
              <input type="text" name="name" maxlength="80" required placeholder=${t("playlist_name")} aria-label=${t("playlist_name")} />
              <button class="pill primary">${t("create")}</button>
            </form>`}
          ></cloudless-mixtape-fold>
          ${!playlists
            ? html`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`
            : !playlists.length
              ? html`<p class="sub">${t("no_playlists")}</p>`
              : playlists.map(
                  (playlist, index) =>
                    html`<button class="sheet-item mx-row-in" style="--i:${index}" @click=${() => this._addToPlaylist(playlist, sheet.uris)}>
                      ${icon("queue")}<span>${playlist.title}</span>
                    </button>`,
                )}
        </div>`;
    } else if (sheet.kind === "device") {
      title = t("play_on");
      const others = (this._snapshot?.players ?? []).filter(
        (other) => other.entity_id && other.available && other.player_id !== player?.player_id,
      );
      body = html`<p class="sub">${sheet.title}</p>
        <div class="sheet-list">
          ${others.map(
            (other) =>
              html`<div class="sheet-device">
                <span>${this._nameOf(other.entity_id, other.name)}</span>
                <span class="chips">
                  <button class="pill primary" @click=${() => this._playOn(other, sheet.uri, sheet.title, "play")}><span>${t("play_now")}</span></button>
                  <button class="pill" @click=${() => this._playOn(other, sheet.uri, sheet.title, "next")}><span>${t("play_next")}</span></button>
                  <button class="pill" @click=${() => this._playOn(other, sheet.uri, sheet.title, "end")}><span>${t("add_end")}</span></button>
                </span>
              </div>`,
          )}
          ${others.length ? nothing : html`<p class="sub">${t("no_devices")}</p>`}
        </div>`;
    } else if (sheet.kind === "explain") {
      title = t("why");
      body = this._renderExplain(t, sheet.title, sheet.data);
    } else if (sheet.kind === "radio") {
      title = t("radio");
      const source = getPrefs().radio_source;
      body = html`<p class="sub">${t("radio_like", { title: sheet.title })}</p>
        <div class="radio-source">
          <span>${t("radio_source")}</span>
          <div class="segmented">
            ${(["library", "catalog"] as const).map(
              (value) =>
                html`<button class=${source === value ? "on" : ""} @click=${() => (setPref("radio_source", value), this.requestUpdate())}>
                  ${t(value === "library" ? "radio_library" : "radio_catalog")}
                </button>`,
            )}
          </div>
        </div>
        <div class="radio-when">
          <button class="pill primary" @click=${() => this._startRadio(sheet.uri, sheet.title, "play")}>${icon("play")}<span>${t("radio_now")}</span></button>
          <button class="pill" @click=${() => this._startRadio(sheet.uri, sheet.title, "next")}>${icon("playNext")}<span>${t("play_next")}</span></button>
          <button class="pill" @click=${() => this._startRadio(sheet.uri, sheet.title, "end")}>${icon("addEnd")}<span>${t("later")}</span></button>
        </div>`;
    } else if (sheet.kind === "rate") {
      const target = sheet.target;
      const settings = this._snapshot?.settings;
      title = t("rate");
      body = html`<div class="rate-sheet">
        ${target.image ? html`<img class="rate-art" src=${target.image} alt="" draggable="false" />` : html`<span class="rate-art">${icon("music")}</span>`}
        <div class="rate-text">
          <b>${target.title}</b>
          <span class="sub">${target.artists.join(", ")}</span>
        </div>
        ${settings
          ? html`<cloudless-mixtape-rating
              class="rate-big"
              .mode=${settings.rating_mode}
              .rating=${target.rating}
              .favorite=${target.favorite}
              .halfStars=${settings.half_stars}
              .label=${t(settings.rating_mode === "stars" ? "rate" : "favorite")}
              @rate=${(event: CustomEvent<RateDetail>) =>
                this._rate(event.detail, target.song_id ? { song_id: target.song_id } : { uri: target.uri }, target, false)}
            ></cloudless-mixtape-rating>`
          : nothing}
        <cloudless-mixtape-tag-picker
          class="rate-tags"
          .hass=${this._hass}
          .tags=${this._snapshot?.tags ?? []}
          .target=${this._songTarget(target)}
          .known=${target.tags}
        ></cloudless-mixtape-tag-picker>
      </div>`;
    } else if (sheet.kind === "tags") {
      title = t("tags");
      body = html`<p class="sub">${sheet.title}</p>
        <cloudless-mixtape-tag-picker
          .hass=${this._hass}
          .tags=${this._snapshot?.tags ?? []}
          .target=${sheet.target}
          .known=${sheet.known}
        ></cloudless-mixtape-tag-picker>`;
    } else if (sheet.kind === "title") {
      title = t("title_info");
      body = html`<cloudless-mixtape-title-info
        .hass=${this._hass}
        .settings=${this._snapshot?.settings}
        .songId=${sheet.song_id}
        .canPlay=${!!player}
      ></cloudless-mixtape-title-info>`;
    } else if (sheet.kind === "versions") {
      title = t(sheet.mode === "swap" ? "swap_version" : sheet.mode === "queue" ? "queue_as" : "play_as");
      body = html`<p class="sub">${sheet.item.title}</p>
        <cloudless-mixtape-version-chooser
          .hass=${this._hass}
          .settings=${this._snapshot?.settings}
          .info=${sheet.info ?? null}
          .mode=${sheet.mode}
          .current=${sheet.item.song_id ?? 0}
        ></cloudless-mixtape-version-chooser>`;
    } else if (sheet.kind === "item") {
      const item = sheet.item;
      const queued = this._queue?.items.find((entry) => entry.item_id === sheet.queueItemId);
      title = item.title;
      body = html`<div class="sheet-list">
        ${player && queued
          ? html`<button class="sheet-item" @click=${() => (this._closeSheet(), this._queueAction("play", queued))}>${icon("play")}<span>${t("play_now")}</span></button>
              <button class="sheet-item" @click=${() => (this._closeSheet(), this._queueAction("next", queued))}>${icon("playNext")}<span>${t("play_next")}</span></button>
              <button class="sheet-item" @click=${() => (this._closeSheet(), this._queueAction("remove", queued))}>${icon("trash")}<span>${t("remove")}</span></button>
              ${this._renderMoveItems(t, queued)}
              ${hasVersions(queued)
                ? html`<button class="sheet-item" @click=${() => this._swapVersion(queued)}>${icon("swap")}<span>${t("swap_version")}</span></button>`
                : nothing}
              ${player.rotation && queued.auto && queued.song_id
                ? html`<button class="sheet-item" @click=${() => this._why(queued.song_id!, queued.title)}>${icon("help")}<span>${t("why")}</span></button>`
                : nothing}`
          : player
            ? html`<button class="sheet-item" @click=${() => this._queueUri(item, "play")}>${icon("play")}<span>${t("play_now")}</span></button>
                ${sheet.from
                  ? html`<button class="sheet-item" @click=${() => (this._closeSheet(), sheet.from?.())}>${icon("playFrom")}<span>${t("play_from")}</span></button>`
                  : nothing}
                ${item.media_type !== "track"
                  ? html`<button class="sheet-item" @click=${() => this._queueUri(item, "play", false, true)}>
                      ${icon("shuffle")}<span>${t("shuffle_play_long")}</span>
                    </button>`
                  : nothing}
                <button class="sheet-item" @click=${() => this._queueUri(item, "next")}>${icon("playNext")}<span>${t("play_next")}</span></button>
                <button class="sheet-item" @click=${() => this._queueUri(item, "end")}>${icon("addEnd")}<span>${t("add_end")}</span></button>
                ${hasVersions(item)
                  ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "versions", item, mode: "play", ask: true })}>
                        ${icon("swap")}<span>${t("play_as")}</span>
                      </button>
                      <button class="sheet-item" @click=${() => this._openSheet({ kind: "versions", item, mode: "queue", ask: true })}>
                        ${icon("swap")}<span>${t("queue_as")}</span>
                      </button>`
                  : nothing}`
            : nothing}
        ${item.media_type === "track" && item.song_id
          ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "title", song_id: item.song_id!, title: item.title })}>
              ${icon("info")}<span>${t("title_info")}</span>
            </button>`
          : nothing}
        ${item.media_type === "artist" && this._sheetFollow?.uri === item.uri
          ? html`<button class="sheet-item ${this._sheetFollow.id !== null ? "on" : ""}" @click=${() => this._toggleSheetFollow(item)}>
              ${icon("bell")}<span>${t(this._sheetFollow.id !== null ? "unfollow" : "follow")}</span>
            </button>`
          : nothing}
        ${!item.in_library && item.media_type !== "tag"
          ? html`<button class="sheet-item" @click=${() => this._addToLibrary(item.uri, item.title)}>${icon("libAdd")}<span>${t("add_library")}</span></button>`
          : nothing}
        ${item.media_type === "track"
          ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "playlists", uris: [item.uri], title: item.title })}>
              ${icon("queue")}<span>${t("add_playlist")}</span>
            </button>`
          : nothing}
        <button
          class="sheet-item"
          @click=${() =>
            this._openSheet({
              kind: "tags",
              title: t("tags_for", { title: item.title }),
              target: item.media_type === "track" ? this._songTarget(item) : { uris: [item.uri] },
              known: item.media_type === "track" ? item.tags : undefined,
            })}
        >
          ${icon("tag")}<span>${t(item.media_type === "track" ? "tags_menu" : "tags_all_songs")}</span>
        </button>
        <button class="sheet-item" @click=${() => this._openSheet({ kind: "device", uri: item.uri, title: item.title })}>
          ${icon("speakers")}<span>${t("play_on")}</span>
        </button>
        ${item.media_type === "track" && player
          ? html`<button class="sheet-item" @click=${() => this._radio(item.uri, item.title)}>${icon("radio")}<span>${t("radio")}</span></button>`
          : nothing}
      </div>`;
    }
    return html`<div class="sheet-wrap ${this._sheetOut ? "out" : ""}" @click=${this._closeSheet}>
      <div class="sheet" role="dialog" aria-label=${title} @click=${(event: Event) => event.stopPropagation()}>
        <div class="sheet-head">
          <b>${title}</b>
          <button class="btn small" aria-label=${t("close")} @click=${this._closeSheet}>${icon("close")}</button>
        </div>
        ${keyed(sheet.kind, html`<div class="sheet-body mx-fade-in">${body}</div>`)}
      </div>
    </div>`;
  }

  /** Up and down in the queue: the way to reorder without dragging. */
  private _renderMoveItems(t: Translate, queued: QueueItem): TemplateResult | typeof nothing {
    const ids = this._queueRows().map((element) => element.dataset.item!);
    const at = ids.indexOf(queued.item_id);
    if (at < 0) return nothing;
    return html`${at > 0
      ? html`<button class="sheet-item" @click=${() => (this._closeSheet(), this._moveBy(queued.item_id, -1))}>
          ${icon("arrowUp")}<span>${t("move_up")}</span>
        </button>`
      : nothing}
    ${at < ids.length - 1
      ? html`<button class="sheet-item" @click=${() => (this._closeSheet(), this._moveBy(queued.item_id, 1))}>
          ${icon("arrowDown")}<span>${t("move_down")}</span>
        </button>`
      : nothing}`;
  }

  /** A home without lights needs no light show, and an older Mixtape knows none. */
  private _hasLights(player: PlayerState | undefined): boolean {
    if (!player || player.light_show === undefined) return false;
    return !!player.light_show || Object.keys(this._hass?.states ?? {}).some((id) => id.startsWith("light."));
  }

  private _renderMenu(t: Translate, player: PlayerState | undefined): TemplateResult {
    const entity = this._entity;
    const song = this._currentSong(player);
    const features = Number(entity?.attributes.supported_features ?? 0);
    const repeat = String(entity?.attributes.repeat ?? "off");
    const left = player?.sleep_until ? Math.max(0, player.sleep_until - Date.now() / 1000) : 0;
    const title = entity?.attributes.media_title ?? "";
    const artists = (song?.artists ?? []).filter(Boolean).slice(0, 3);
    const follow = this._sheetFollow;
    const artistName = artists[0] ?? "";
    return html`<div class="sheet-list">
      <button class="sheet-item ${this._lyricsOn ? "on" : ""}" @click=${() => (this._toggleLyrics(), this._closeSheet())}>
        ${icon("quote")}<span>${t("lyrics")}</span>
      </button>
      ${player
        ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "devices" })}>${icon("speakers")}<span>${t("devices")}</span></button>
            <button class="sheet-item" @click=${() => this._openSheet({ kind: "sleep" })}>
              ${icon("sleep")}<span>${t("sleep_timer")}</span>${left ? html`<em>${fmtTime(left)}</em>` : nothing}
            </button>`
        : nothing}
      ${this._hasLights(player)
        ? html`<button class="sheet-item ${player!.light_show ? "on" : ""}" @click=${() => this._openSheet({ kind: "lights" })}>${icon("bulb")}<span>${t("lights")}</span></button>`
        : nothing}
      ${player?.light_show && song?.song_id
        ? html`<cloudless-mixtape-lights-song .hass=${this._hass} .song=${song.song_id} @mx-toast=${this._onToast}></cloudless-mixtape-lights-song>`
        : nothing}
      ${player && song?.uri
        ? html`<button class="sheet-item" @click=${() => this._radio(song.uri, title)}>${icon("radio")}<span>${t("radio")}</span></button>`
        : nothing}
      ${player?.rotation && song?.song_id
        ? html`<button class="sheet-item" @click=${() => this._why(song.song_id!, title)}>${icon("help")}<span>${t("why")}</span></button>`
        : nothing}
      ${song?.uri && (song.album || artists.length)
        ? html`<hr class="sheet-sep" />
            ${song.album
              ? html`<button class="sheet-item" @click=${() => this._goRelated("album", song.album)}>${icon("music")}<span>${t("go_album")}</span><em>${song.album}</em></button>`
              : nothing}
            ${artists.map(
              (name, index) =>
                html`<button class="sheet-item" @click=${() => this._goRelated("artist", name, index)}>${icon("person")}<span>${t("go_artist")}</span><em>${name}</em></button>`,
            )}
            ${follow
              ? html`<button
                  class="sheet-item ${follow.id !== null ? "on" : ""}"
                  @click=${() => this._toggleSheetFollow({ uri: follow.uri, title: artistName } as MediaItem)}
                >
                  ${icon("bell")}<span>${t(follow.id !== null ? "unfollow" : "follow")}</span><em>${artistName}</em>
                </button>`
              : nothing}`
        : nothing}
      <hr class="sheet-sep" />
      ${song?.song_id
        ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "title", song_id: song.song_id!, title })}>${icon("info")}<span>${t("title_info")}</span></button>`
        : nothing}
      ${song && !song.in_library && song.uri
        ? html`<button class="sheet-item" @click=${() => this._addToLibrary(song.uri, title)}>${icon("libAdd")}<span>${t("add_library")}</span></button>`
        : nothing}
      ${song && song.in_library && song.uri
        ? html`<button class="sheet-item ${this._removeAsked ? "on" : ""}" @click=${() => this._removePlaying(song, title)}>
            ${icon("libRemove")}<span>${t(this._removeAsked ? "remove_library_sure" : "remove_library")}</span>
          </button>`
        : nothing}
      ${song?.uri
        ? html`<button class="sheet-item" @click=${() => this._openSheet({ kind: "playlists", uris: [song.uri], title })}>
              ${icon("queue")}<span>${t("add_playlist")}</span>
            </button>
            <button
              class="sheet-item"
              @click=${() => this._openSheet({ kind: "tags", title: t("tags_for", { title }), target: this._songTarget(song), known: song.tags })}
            >
              ${icon("tag")}<span>${t("tags_menu")}</span>
            </button>`
        : nothing}
      ${song?.song_id
        ? html`<button class="sheet-item" @click=${() => this._blockPlaying(song, title)}>${icon("block")}<span>${t("block_song")}</span></button>`
        : nothing}
      <hr class="sheet-sep" />
      ${features & FEATURE_SHUFFLE && !player?.rotation
        ? html`<button
            class="sheet-item ${entity?.attributes.shuffle ? "on" : ""}"
            @click=${() => this._media("shuffle_set", { shuffle: !entity?.attributes.shuffle })}
          >
            ${icon("shuffle")}<span>${t("ma_shuffle")}</span>
          </button>`
        : nothing}
      ${features & FEATURE_REPEAT
        ? html`<button
            class="sheet-item ${repeat !== "off" ? "on" : ""}"
            @click=${() => this._media("repeat_set", { repeat: repeat === "off" ? "all" : repeat === "all" ? "one" : "off" })}
          >
            ${icon(repeat === "one" ? "repeatOnce" : "repeat")}<span>${t(`repeat_${repeat === "one" ? "one" : repeat === "all" ? "all" : "off"}`)}</span>
          </button>`
        : nothing}
      <button class="sheet-item" @click=${() => (this._closeSheet(), this._openParty())}>${icon("party")}<span>${t("party_view")}</span></button>
      ${!this.dialog && !this.page && this._tier !== "large"
        ? html`<button class="sheet-item" @click=${() => (this._closeSheet(), this._open(this._startTab()))}>${icon("expand")}<span>${t("open_player")}</span></button>`
        : nothing}
    </div>`;
  }

  private _renderExplain(t: Translate, title: string, data: Explain | null): TemplateResult {
    if (!data) return html`<p class="sub">${t("loading")}</p>`;
    if (data.excluded || !data.share) return html`<p class="sub">${title}</p><p>${t("why_excluded")}</p>`;
    const language = this._hass?.language ?? "en";
    const number = (value: number, digits = 2) => value.toLocaleString(language, { maximumFractionDigits: digits });
    const when = intervalWords(t, data.interval_days);
    const stars = this._snapshot?.settings.rating_mode === "stars";
    const rating = stars
      ? data.rating === null || data.rating === undefined
        ? "–"
        : `${number((data.rating ?? 0) / 20, 1)} ★`
      : data.favorite
        ? "♥"
        : "–";
    return html`<p class="sub">${title}</p>
      <div class="why">
        ${when ? html`<b class="why-big">${t("why_interval", { when })}</b>` : nothing}
        <span>${t("why_relative", { n: number(data.relative ?? 1, 1) })}</span>
        <span class="sub">${t("why_rank", { rank: (data.rank ?? 0).toLocaleString(language), songs: data.songs.toLocaleString(language) })}</span>
        <div class="why-factors">
          <span>${t("why_rating")}</span><span>${rating}</span><b>${t("why_factor", { n: number(data.rating_factor ?? 1) })}</b>
          <span>${t("why_age")}</span><span>${t("why_age_days", { n: ageWords(data.age_days ?? 0, language) })}</span><b>${t("why_factor", { n: number(data.age_factor ?? 1) })}</b>
          ${data.skip_factor !== null && data.skip_factor !== undefined
            ? html`<span>${t("why_skips")}</span><span>${data.skipped_plays ?? 0}</span><b>${t("why_factor", { n: number(data.skip_factor) })}</b>`
            : nothing}
        </div>
        <span class="sub">${t("why_plays", { done: data.completed_plays ?? 0, skipped: data.skipped_plays ?? 0 })}</span>
      </div>`;
  }

  private async _why(songId: number, title: string): Promise<void> {
    const player = this._player;
    if (!player) return;
    const sheet: Sheet = { kind: "explain", title, data: null };
    this._openSheet(sheet);
    const data = await this._ws<Explain>({ type: "cloudless_mixtape/rotation/explain", song_id: songId, player_id: player.player_id });
    if (this._sheet === sheet && data && data !== true) this._sheet = { ...sheet, data };
    else if (this._sheet === sheet) this._closeSheet();
  }

  private async _sleep(minutes: number): Promise<void> {
    const player = this._player;
    if (!player) return;
    const t = translator(this._hass);
    const done = await this._ws({ type: "cloudless_mixtape/sleep", player_id: player.player_id, minutes });
    if (!done) return;
    this._closeSheet();
    this._showToast({ text: minutes ? t("sleep_set", { n: minutes }) : t("sleep_cleared") });
  }

  /** More like a song: a small window asks where the songs come from and when they play. */
  private _radio(uri: string, title: string): void {
    if (!this._player) return;
    this._openSheet({ kind: "radio", uri, title });
  }

  private async _startRadio(uri: string, title: string, mode: "play" | "next" | "end"): Promise<void> {
    const player = this._player;
    if (!player) return;
    const t = translator(this._hass);
    this._closeSheet();
    const source = getPrefs().radio_source;
    const result = await this._ws<{ added?: number; item_ids?: string[] }>({
      type: "cloudless_mixtape/radio",
      player_id: player.player_id,
      uri,
      mode,
      source,
    });
    if (!result) return;
    const added = result === true ? undefined : result.added;
    const ids = result === true ? [] : (result.item_ids ?? []);
    if (added === 0) {
      this._showToast({ text: t("radio_none") });
      return;
    }
    this._bumpQueue();
    const undo = ids.length
      ? async () => {
          for (const id of ids) {
            if (!(await this._ws({ type: "cloudless_mixtape/queue/remove", player_id: player.player_id, item_id: id }))) return;
          }
          this._showToast({ text: t("radio_removed") });
        }
      : undefined;
    const count = added ?? ids.length;
    this._showToast({
      text: count ? t(mode === "play" ? "radio_playing" : "radio_queued", { n: count }) : t("radio_started", { title }),
      undo,
    });
  }

  /** Put an item into this player's queue from the menu. Playing at once asks first while music runs. */
  private async _queueUri(item: MediaItem, mode: "play" | "next" | "end", confirmed = false, shuffle = false): Promise<void> {
    const player = this._player;
    if (!player) return;
    const t = translator(this._hass);
    this._closeSheet();
    const versions = hasVersions(item);
    if (versions && mode === "play") {
      // Which version plays: asked, unless one always plays
      void this._prepareVersions({ kind: "versions", item, mode: "play" });
      return;
    }
    if (mode === "play" && !confirmed && this._entity?.state === "playing") {
      this._showToast({
        text: t("replace_question"),
        actions: [
          { label: t("replace"), run: () => void this._queueUri(item, "play", true, shuffle), primary: true },
          { label: t("rather_next"), run: () => void this._queueUri(item, "next", false, shuffle) },
          { label: t("cancel"), run: () => undefined },
        ],
      });
      return;
    }
    const uri = versions ? ((await this._chosenUri(item.song_id!)) ?? item.uri) : item.uri;
    await this._enqueue(player, uri, item.title, mode, "", shuffle);
  }

  // --------------------------------------------------------------- versions

  /** The version a title draws for the queue: the preferred one, or one by its stars. */
  private async _chosenUri(songId: number): Promise<string | null> {
    try {
      const chosen = await this._hass!.callWS<{ song_id: number; uri: string | null }>({ type: "cloudless_mixtape/title/choose", song_id: songId });
      return chosen?.uri ?? null;
    } catch {
      return null;
    }
  }

  /**
   * Before choosing a version: the title is read; playing a title whose preferred version always plays
   * starts that one at once, everything else opens the chooser.
   */
  private async _prepareVersions(sheet: Extract<Sheet, { kind: "versions" }>): Promise<void> {
    const songId = sheet.item.song_id;
    if (!songId) return;
    const info = await this._ws<TitleInfo>({ type: "cloudless_mixtape/title", song_id: songId });
    if (!info || info === true) return;
    if (sheet.mode === "play" && !sheet.ask && info.always_preferred) {
      const preferred = info.versions.find((version) => version.song_id === info.preferred_song && playable(version));
      if (preferred) return this._queueUri(versionItem(translator(this._hass), preferred), "play");
    }
    this._openSheet({ ...sheet, info });
  }

  /** Another version for a waiting queue row, at the same place. */
  private _swapVersion(item: QueueItem): void {
    this._openSheet({ kind: "versions", item: asMediaItem(item), mode: "swap", ask: true, queueItemId: item.item_id });
  }

  /** A version was chosen in the chooser: remembered if it should always play, then played, queued or swapped in. */
  private async _onVersionChosen(detail: VersionChosenDetail): Promise<void> {
    const sheet = this._sheet;
    if (sheet?.kind !== "versions") return;
    const t = translator(this._hass);
    const version = detail.version;
    const item = versionItem(t, version);
    this._closeSheet();
    if (detail.always) {
      const done = await this._ws({ type: "cloudless_mixtape/title/change", action: "prefer", song_id: version.song_id, always: true });
      if (!done) return;
    }
    if (detail.mode !== "swap") return this._queueUri(item, detail.mode);
    const player = this._player;
    if (!player || !sheet.queueItemId || version.song_id === sheet.item.song_id) {
      if (detail.always) this._showToast({ text: t("prefer_always_done", { title: item.title }) });
      return;
    }
    const done = await this._ws({ type: "cloudless_mixtape/queue/swap", player_id: player.player_id, item_id: sheet.queueItemId, song_id: version.song_id });
    if (!done) return;
    this._showToast({ text: t("version_swapped", { title: item.title }) });
    // The queue shows the new row at once instead of waiting for the next revision
    this._queueKey = "";
    void this._loadQueue();
  }

  /** Songs of a title changed in the info view: queue and library rows follow. */
  private _onTitleChanged(patches: TitlePatch[]): void {
    const changes = patches.filter((patch) => Object.keys(patch.change).length);
    if (!changes.length) return;
    const bySong = new Map(changes.map((patch) => [patch.song_id, patch.change]));
    if (this._queue) {
      this._queue = {
        ...this._queue,
        items: this._queue.items.map((item) => {
          const change = item.song_id ? bySong.get(item.song_id) : undefined;
          return change ? { ...item, ...change, rating: change.rating ?? null, favorite: change.favorite ?? item.favorite } : item;
        }),
      };
    }
    this._library()?.patchSongs(changes);
  }

  /** Into the queue of a player, with a message that can take it out again. */
  private async _enqueue(
    target: PlayerState,
    uri: string,
    title: string,
    mode: "play" | "next" | "end",
    prefix = "",
    shuffle = false,
  ): Promise<void> {
    const t = translator(this._hass);
    const result = await this._ws<{ item_ids?: string[] }>({
      type: "cloudless_mixtape/queue/add",
      player_id: target.player_id,
      uris: [uri],
      mode,
      ...(shuffle ? { shuffle: true } : {}),
    });
    if (!result) return;
    if (target.player_id === this._player?.player_id) this._bumpQueue();
    const ids = result === true ? [] : (result.item_ids ?? []);
    const undo =
      mode !== "play" && ids.length
        ? async () => {
            for (const id of ids) {
              if (!(await this._ws({ type: "cloudless_mixtape/queue/remove", player_id: target.player_id, item_id: id }))) return;
            }
            this._showToast({ text: t("removed", { title }) });
          }
        : undefined;
    const text = t(shuffle ? "shuffle_playing" : mode === "play" ? "playing_now" : mode === "next" ? "moved_next" : "added_end", { title });
    this._showToast({ text: prefix ? `${prefix}: ${text}` : text, undo });
  }

  /** The playing song into the library, from the button beside its rating. */
  private async _addPlaying(uri: string, title: string): Promise<void> {
    this._addedUris = new Set([...this._addedUris, uri]);
    if (await this._addToLibrary(uri, title)) return;
    // Nothing came of it: the button comes back
    const left = new Set(this._addedUris);
    left.delete(uri);
    this._addedUris = left;
  }

  private async _addToLibrary(uri: string, title: string): Promise<boolean> {
    const t = translator(this._hass);
    const result = await this._ws<{ uri?: string }>({ type: "cloudless_mixtape/library/add", uri });
    this._closeSheet();
    if (!result) return false;
    const libraryUri = result === true ? undefined : result.uri;
    this._library()?.markInLibrary(uri, libraryUri);
    const undo = libraryUri
      ? async () => {
          const removed = await this._ws({ type: "cloudless_mixtape/library/remove", uri: libraryUri });
          if (!removed) return;
          this._library()?.patchSong(libraryUri, { in_library: false, uri });
          this._showToast({ text: t("removed_library", { title }) });
        }
      : undefined;
    this._showToast({ text: t("added_library", { title }), undo });
    return true;
  }

  private async _addToPlaylist(playlist: MediaItem, uris: string[]): Promise<void> {
    const t = translator(this._hass);
    const done = await this._ws({ type: "cloudless_mixtape/library/add_to_playlist", playlist_id: playlist.item_id, name: playlist.title, uris });
    this._closeSheet();
    if (!done) return;
    this._showToast({ text: t("added_playlist", { name: playlist.title }), undo: () => void this._takeFromPlaylist(playlist, uris) });
  }

  private async _takeFromPlaylist(playlist: MediaItem, uris: string[]): Promise<void> {
    const done = await this._ws({ type: "cloudless_mixtape/library/remove_from_playlist", playlist_id: playlist.item_id, uris });
    if (done) this._showToast({ text: translator(this._hass)("removed", { title: playlist.title }) });
  }

  /** A new playlist, with the song in it at once. */
  private async _createPlaylist(event: Event, uris: string[], title: string): Promise<void> {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const name = String(new FormData(form).get("name") ?? "").trim();
    if (!name) return;
    const t = translator(this._hass);
    const playlist = await this._ws<MediaItem>({ type: "cloudless_mixtape/library/create_playlist", name });
    if (!playlist || playlist === true) return;
    const done = await this._ws({ type: "cloudless_mixtape/library/add_to_playlist", playlist_id: playlist.item_id, name: playlist.title, uris });
    this._closeSheet();
    if (!done) return;
    this._showToast({
      text: t("added_new_playlist", { title, name: playlist.title || name }),
      undo: () => void this._takeFromPlaylist(playlist, uris),
    });
  }

  private async _playOn(target: PlayerState, uri: string, title: string, mode: "play" | "next" | "end"): Promise<void> {
    this._closeSheet();
    await this._enqueue(target, uri, title, mode, target.name);
  }

  // ---------------------------------------------------------------- dialog

  /** Show a tab of the large player: here if there is room, otherwise over the whole screen. */
  private _open(tab: Tab, item?: MediaItem): void {
    if (this.dialog || this._tier === "large") {
      this.tab = tab;
      return;
    }
    this._closeDialog();
    const dialog = document.createElement("cloudless-mixtape-dialog") as HTMLElement & {
      hass?: Hass;
      config?: CardConfig;
      tab?: Tab;
      item?: MediaItem;
    };
    dialog.hass = this._hass;
    dialog.config = { ...this.config, size: "large", entity: this._entityId ?? this.config.entity };
    dialog.tab = tab;
    dialog.item = item;
    dialog.addEventListener("mx-closed", () => {
      if (this._dialogElement === dialog) this._dialogElement = null;
    });
    document.body.appendChild(dialog);
    this._dialogElement = dialog;
  }

  /** The party over the whole screen, for a television across the room. */
  private _openParty(): void {
    this._partyElement?.remove();
    const party = document.createElement("cloudless-mixtape-party") as HTMLElement & { hass?: Hass; config?: CardConfig; entity?: string | null };
    party.hass = this._hass;
    party.config = this.config;
    party.entity = this._entityId;
    party.addEventListener("mx-closed", () => {
      if (this._partyElement === party) this._partyElement = null;
    });
    document.body.appendChild(party);
    this._partyElement = party;
  }

  private _closeDialog(): void {
    this._dialogElement?.remove();
    this._dialogElement = null;
  }

  private _requestClose(): void {
    this.dispatchEvent(new CustomEvent("mx-close", { bubbles: true, composed: true }));
  }
}

/** A queue row as an item of the library, for the menu that rows of both share. */
function asMediaItem(item: QueueItem): MediaItem {
  return {
    media_type: "track",
    uri: item.uri,
    item_id: item.item_id,
    provider: "",
    title: item.title,
    version: "",
    artists: item.artists,
    album: item.album,
    duration: item.duration,
    year: null,
    owner: "",
    image: item.image,
    favorite: item.favorite,
    in_library: item.in_library,
    song_id: item.song_id,
    rating: item.rating,
    tags: item.tags,
    title_id: item.title_id,
    version_kind: item.version_kind,
    version_label: item.version_label,
    versions: item.versions,
    title_rating: item.title_rating,
    blocked: item.blocked,
  };
}

if (!customElements.get("cloudless-mixtape-player")) customElements.define("cloudless-mixtape-player", MixtapePlayer);
