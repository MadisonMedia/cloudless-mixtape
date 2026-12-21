// The Library tab: browse playlists, albums, artists and tracks, search, and put music into the queue.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { repeat } from "lit/directives/repeat.js";

import { translator, type Translate } from "./i18n";
import { icon } from "./icons";
import { controls } from "./styles";
import { flash, flip, measure, motionStyles } from "./motion";
import { getPrefs, onPrefs, type Prefs } from "./prefs";
import "./swipe";
import type { MixtapeSwipe, SwipeAction, SwipeDetail } from "./swipe";
import { tagColor, tagDots, tagStyles, type TagsDetail } from "./tags";
import { hasVersions, versionMarks, versionStyles, type TitlePatch } from "./titles";
import type {
  DiscoverResult,
  DiscoverRow,
  ElsewhereSong,
  Hass,
  MediaItem,
  MediaPage,
  MediaType,
  PlayerState,
  RatingItem,
  SearchResult,
  SearchType,
  Sheet,
  Snapshot,
  TagTarget,
} from "./types";
import { recentItems } from "./recent";
import { startDrag } from "./reorder";
import { fmtTime, lsGet, lsSet } from "./util";

type Category = MediaType | "recent";

const CATEGORIES: Category[] = ["recent", "playlist", "tag", "album", "artist", "track"];
const SEARCH_ORDER: SearchType[] = ["track", "album", "artist", "playlist"];
const PAGE = 60;
const SEARCH_DELAY = 350;
const STORE_CATEGORY = "cloudless_mixtape_library_category";
const STORE_SORT = "cloudless_mixtape_library_sort";

/** How a list is sorted: by name A to Z, or the newest added, the newest released, the best rated first; `reverse` turns it round. */
type SortKey = "name" | "added" | "released" | "rating";
interface ListSort {
  sort: SortKey;
  reverse: boolean;
}
const SORT_KEYS: SortKey[] = ["name", "added", "released", "rating"];
const PLAIN_SORT: ListSort = { sort: "name", reverse: false };
/** The lists that can be sorted, and the songs of an opened tag. */
const SORTABLE = new Set<string>(["track", "album", "artist", "tag-songs"]);

function storedSorts(): Record<string, ListSort> {
  try {
    const stored = JSON.parse(lsGet(STORE_SORT) ?? "{}") as Record<string, Partial<ListSort>>;
    const sorts: Record<string, ListSort> = {};
    for (const [key, value] of Object.entries(stored ?? {})) {
      if (SORTABLE.has(key) && SORT_KEYS.includes(value?.sort as SortKey)) sorts[key] = { sort: value.sort as SortKey, reverse: !!value.reverse };
    }
    return sorts;
  } catch {
    return {};
  }
}

/** Songs of an opened tag in a chosen order; what has no date or rating comes last either way. */
function sortSongs(items: MediaItem[], how: ListSort): MediaItem[] {
  if (how.sort === "name") return how.reverse ? [...items].reverse() : items;
  const value = (item: MediaItem): number | string | null =>
    how.sort === "added" ? (item.added ?? null) : how.sort === "rating" ? (item.rating ?? null) : (item.released ?? (item.year ? String(item.year) : null));
  const known = items.filter((item) => value(item) !== null);
  const unknown = items.filter((item) => value(item) === null);
  known.sort((a, b) => {
    const [x, y] = [value(a)!, value(b)!];
    const order = x < y ? 1 : x > y ? -1 : 0; // the newest or best first
    return how.reverse ? -order : order;
  });
  return [...known, ...unknown];
}
/** From this width on, rows show their actions at once instead of opening on a tap. */
const WIDE_PX = 520;
/** The most songs a list brings into the queue when it plays on from one of them. */
const RUN_MAX = 500;
/** How long a removed row stays in place, marked, with its undo. */
const GHOST_MS = 5000;
/** Names of music services, for the heading over their catalog. */
const PROVIDERS: Record<string, string> = {
  apple_music: "Apple Music",
  spotify: "Spotify",
  tidal: "Tidal",
  deezer: "Deezer",
  qobuz: "Qobuz",
  ytmusic: "YouTube Music",
  soundcloud: "SoundCloud",
  plex: "Plex",
  jellyfin: "Jellyfin",
  subsonic: "Subsonic",
  opensubsonic: "Subsonic",
  tunein: "TuneIn",
};

type Mode = "play" | "next" | "end";

/** A row's place among versions of one title that follow each other in a list. */
interface RowFold {
  /** The first of them, which stands for all: the key of its group, how many it hides, whether they show. */
  group?: string;
  hidden?: number;
  open?: boolean;
  /** One of the others, shown indented under the first. */
  sub?: boolean;
}

/** A list that plays on from one of its songs. */
interface Run {
  /** The song tapped and those the list shows behind it. */
  items: MediaItem[];
  /** Where the list goes on when it has not loaded all: what to ask the server for, and from which place. */
  more: { args: Record<string, unknown>; offset: number } | null;
  /** Each title once, in its preferred version. Albums and playlists play as they stand. */
  titles: boolean;
}

interface Detail {
  item: MediaItem;
  tracks: MediaItem[] | null;
  albums: MediaItem[];
  failed?: boolean;
}

export class MixtapeLibrary extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) snapshot: Snapshot | null = null;
  @property({ attribute: false }) player?: PlayerState;
  @property({ type: Boolean }) playing = false;

  @state() private _category: Category = CATEGORIES.includes(lsGet(STORE_CATEGORY) as Category)
    ? (lsGet(STORE_CATEGORY) as Category)
    : "recent";
  @state() private _favorites = false;
  @state() private _sorts: Record<string, ListSort> = storedSorts();
  @state() private _query = "";
  @state() private _items: MediaItem[] | null = null;
  @state() private _more = false;
  @state() private _loading = false;
  @state() private _found: SearchResult | null = null;
  /** Songs of the search none of the services can play, from MusicBrainz; null until known or when not asked. */
  @state() private _elsewhere: ElsewhereSong[] | null = null;
  @state() private _stack: Detail[] = [];
  @state() private _open: string | null = null;
  @state() private _confirm: MediaItem | null = null;
  /** Whether the question before playing at once is about playing in random order. */
  @state() private _confirmShuffle = false;
  /** Set when the question is about a list that plays on from the song. */
  @state() private _confirmRun: Run | null = null;
  /** The Discover view: rows of new releases, picks and similar artists; null while it loads. */
  @state() private _discover: DiscoverResult | null = null;
  @state() private _discoverLoading = false;
  /** Whether the profile follows the artist of the open detail view; null while unknown. */
  @state() private _follow: { uri: string; id: number | null; busy: boolean } | null = null;
  @state() private _removing: { item: MediaItem; row: MixtapeSwipe | null } | null = null;
  /** Items just taken out of the library, still shown in place with an undo, by URI. */
  @state() private _ghosts: Map<string, LibraryGhost> = new Map();
  private _ghostTimers = new Map<string, number>();
  @state() private _wide = false;
  @state() private _prefs: Prefs = getPrefs();
  /** Picking songs to do something with all of them at once, by URI. */
  @state() private _selecting = false;
  @state() private _picked: Map<string, MediaItem> = new Map();
  /** Groups of versions shown unfolded, by group key. */
  @state() private _expanded: Set<string> = new Set();
  /** An own playlist being renamed: the name as typed; null otherwise. */
  @state() private _renaming: string | null = null;
  /** The question before an own playlist is deleted shows. */
  @state() private _deleting = false;
  /** A change of an own playlist is on its way. */
  @state() private _plBusy = false;
  private _focusRename = false;

  private _listKey = "";
  /** The profile and who leads its library, as last loaded; another one reads the list again. */
  private _modeStamp: string | null = null;
  private _searchTimer: number | undefined;
  /** 1 after opening an item, -1 after going back, 0 before either: the page slides that way. */
  private _navDir = 0;
  /** Scroll positions of the pages under the open one, and where to scroll after the next render. */
  private _scrolls: number[] = [];
  private _scrollTo: number | null = null;
  private _swipeCache = new Map<string, { start: SwipeAction[]; end: SwipeAction[] }>();
  /** What the questions showed last, so they can fold away with their words still in place. */
  private _lastConfirm: MediaItem | null = null;
  private _lastRemoving: MediaItem | null = null;
  private _observer?: ResizeObserver;
  private _stopPrefs?: () => void;
  private _flipBefore: Map<string, number> | null = null;

  static override styles = [
    controls,
    motionStyles,
    tagStyles,
    versionStyles,
    css`
      :host {
        display: block;
        color: var(--mx-text);
        /* Coming back to the tab slides it in like any other */
        animation: mx-pane-in calc(var(--mx-t) * 0.28s) var(--mx-ease) both;
      }
      :host([hidden]) {
        display: none;
      }
      .bar {
        display: grid;
        gap: 10px;
        margin-bottom: 12px;
      }
      .search {
        position: relative;
        display: flex;
      }
      .search .ic {
        position: absolute;
        left: 12px;
        top: 50%;
        width: 20px;
        height: 20px;
        transform: translateY(-50%);
        color: var(--mx-sub);
        pointer-events: none;
      }
      .search input {
        width: 100%;
        height: 42px;
        padding: 0 40px;
        border-radius: 999px;
        font-size: 15px;
      }
      .search button {
        position: absolute;
        right: 4px;
        top: 4px;
        width: 34px;
        height: 34px;
        display: grid;
        place-items: center;
        border-radius: 50%;
      }
      .search button .ic {
        position: static;
        transform: none;
      }
      .chips {
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        margin: 0 -18px;
        padding: 0 18px;
      }
      .chips .pill {
        flex: none;
      }
      .sortbar {
        display: flex;
        gap: 8px;
        margin-top: 10px;
      }
      .sort-pick {
        position: relative;
        padding-right: 10px;
      }
      .sort-pick select {
        appearance: none;
        background: none;
        border: 0;
        color: inherit;
        font: inherit;
        padding: 0 4px;
        cursor: pointer;
      }
      .sort-pick select option {
        color: #111;
      }
      .list {
        display: grid;
        gap: 2px;
        margin: 0 -8px;
      }
      .list h3 {
        padding: 14px 8px 6px;
      }
      .list h3:first-child {
        padding-top: 2px;
      }
      .row {
        display: block;
        min-height: 0;
        border-radius: 12px;
        -webkit-user-select: none;
        user-select: none;
      }
      cloudless-mixtape-swipe[removed] .name,
      cloudless-mixtape-swipe[removed] .by {
        text-decoration: line-through;
        text-decoration-color: rgba(255, 255, 255, 0.5);
      }
      .row.open {
        --mx-swipe-bg: rgba(255, 255, 255, 0.08);
      }
      .line {
        display: flex;
        align-items: center;
      }
      .main {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 6px 8px;
        text-align: left;
        border-radius: 12px;
        touch-action: pan-y;
      }
      .inline {
        flex: none;
        display: flex;
        align-items: center;
        gap: 0;
        padding-right: 4px;
      }
      .inline .icon-btn {
        width: 36px;
        height: 36px;
        color: var(--mx-sub);
        transition:
          color 0.15s,
          background-color 0.15s;
      }
      .inline .icon-btn:hover,
      .inline .icon-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .inline .icon-btn .ic {
        width: 20px;
        height: 20px;
      }
      .icon-btn.rated {
        color: var(--mx-accent);
      }
      .art {
        flex: none;
        width: 46px;
        height: 46px;
        border-radius: 8px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
        display: grid;
        place-items: center;
      }
      .art.round {
        border-radius: 50%;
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
      .name,
      .by {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .name {
        font-size: 14.5px;
        font-weight: 550;
      }
      .by {
        font-size: 13px;
        color: var(--mx-sub);
      }
      .mark {
        flex: none;
        display: inline-flex;
        align-items: center;
        gap: 3px;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .mark .ic {
        width: 14px;
        height: 14px;
        color: var(--mx-accent);
      }
      .mark.lib .ic {
        color: var(--mx-sub);
      }
      .time {
        flex: none;
        min-width: 32px;
        text-align: right;
        font-size: 12.5px;
        font-variant-numeric: tabular-nums;
        color: var(--mx-sub);
      }
      .actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 0 6px 6px 8px;
      }
      .rate-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        padding: 0 12px 0 8px;
        border-radius: 999px;
        font-size: 13.5px;
        font-weight: 600;
        color: var(--mx-sub);
        background: rgba(255, 255, 255, 0.06);
      }
      .rate-btn .ic {
        width: 20px;
        height: 20px;
      }
      .rate-btn.rated {
        color: var(--mx-text);
      }
      .rate-btn.rated .ic {
        color: var(--mx-accent);
      }
      .buttons {
        display: flex;
        gap: 2px;
      }
      .icon-btn {
        width: 40px;
        height: 40px;
        display: grid;
        place-items: center;
        border-radius: 50%;
      }
      .icon-btn .ic {
        width: 22px;
        height: 22px;
      }
      .head {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 14px;
        align-items: center;
        margin: 4px 0 12px;
      }
      .head .art {
        width: 84px;
        height: 84px;
        border-radius: 12px;
      }
      .head .art.round {
        border-radius: 50%;
      }
      .head .name {
        font-size: 18px;
        font-weight: 650;
        white-space: normal;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .back {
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
      .head-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 8px;
      }
      .more {
        justify-self: center;
        margin-top: 10px;
      }
      .confirm-fold {
        position: sticky;
        bottom: 0;
        z-index: 2;
      }
      .confirm {
        display: grid;
        gap: 8px;
        margin: 12px -6px 0;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .confirm .buttons {
        flex-wrap: wrap;
        gap: 8px;
      }
      .list h3.section {
        padding-top: 18px;
        font-size: 16px;
        font-weight: 700;
        letter-spacing: 0;
        text-transform: none;
        color: var(--mx-text);
      }
      .list h3.section:first-child {
        padding-top: 2px;
      }
      .discover {
        display: grid;
        gap: 18px;
      }
      .discover-tools {
        display: flex;
        justify-content: flex-end;
        margin: -4px 0 -10px;
      }
      .shelf {
        display: grid;
        gap: 8px;
        min-width: 0;
      }
      .shelf-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 10px;
      }
      .shelf-text {
        display: grid;
        min-width: 0;
      }
      .shelf-text b {
        font-size: 16px;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .shelf-text .sub {
        font-size: 12px;
      }
      .shelf-scroll {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scrollbar-width: none;
        scroll-snap-type: x proximity;
        margin: 0 -18px;
        padding: 2px 18px 4px;
      }
      .shelf-scroll::-webkit-scrollbar {
        display: none;
      }
      .card {
        flex: none;
        display: grid;
        gap: 4px;
        width: 132px;
        text-align: left;
        scroll-snap-align: start;
        border-radius: 12px;
        transition: transform calc(var(--mx-t) * 0.15s) var(--mx-ease);
      }
      .card:active {
        transform: scale(0.97);
      }
      .card-art {
        display: grid;
        place-items: center;
        width: 132px;
        height: 132px;
        border-radius: 12px;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.06);
        color: var(--mx-sub);
      }
      .card-art.round {
        border-radius: 50%;
      }
      .card-art .ic {
        width: 40px;
        height: 40px;
      }
      .card-title {
        font-size: 13.5px;
        font-weight: 600;
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .card-sub {
        font-size: 12px;
        color: var(--mx-sub);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bone {
        display: block;
        border-radius: 8px;
        background: rgba(255, 255, 255, 0.07);
        animation: mx-bone 1.2s ease-in-out infinite alternate;
      }
      .shelf-text b.bone {
        width: 160px;
        height: 16px;
      }
      .card b.bone {
        width: 90px;
        height: 12px;
      }
      @keyframes mx-bone {
        from {
          opacity: 0.5;
        }
        to {
          opacity: 1;
        }
      }
      .list h4 {
        margin: 0;
        padding: 10px 8px 4px;
        font-size: 12px;
        font-weight: 650;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        color: var(--mx-sub);
      }
      p {
        margin: 0;
      }
      .art.tagged {
        background: color-mix(in srgb, var(--tag) 30%, transparent);
        color: var(--tag);
      }
      .art.tagged .ic {
        opacity: 1;
      }
      .list-tools {
        display: flex;
        justify-content: flex-end;
        margin: -4px 0 4px;
      }
      .pick {
        flex: none;
        width: 24px;
        height: 24px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        border: 2px solid var(--mx-sub);
        transition:
          background-color 0.15s,
          border-color 0.15s,
          transform 0.15s;
      }
      .pick .ic {
        width: 16px;
        height: 16px;
        opacity: 0;
        transform: scale(0.4);
        transition:
          opacity 0.15s,
          transform 0.2s var(--mx-ease);
      }
      .row.picked {
        --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 16%, transparent);
      }
      .row.picked .pick {
        background: var(--mx-accent);
        border-color: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .row.picked .pick .ic {
        opacity: 1;
        transform: none;
      }
      .row.unpickable {
        opacity: 0.4;
      }
      .select-bar {
        display: grid;
        gap: 8px;
        margin: 12px -6px 0;
        padding: 10px 12px;
        border-radius: 14px;
        background: rgba(34, 34, 42, 0.98);
        border: 1px solid var(--mx-line);
        box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
        font-size: 14px;
      }
      .select-bar .sel-count {
        font-weight: 650;
      }
      .select-bar .chips {
        flex-wrap: wrap;
        overflow: visible;
        margin: 0;
        padding: 0;
      }
      .row.sub-version {
        margin-left: 30px;
      }
      .row.sub-version .art {
        width: 38px;
        height: 38px;
      }
      .fold-btn {
        flex: none;
        width: 36px;
        height: 36px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        color: var(--mx-sub);
      }
      .fold-btn .ic {
        width: 20px;
        height: 20px;
        transition: transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
      }
      .fold-btn.open .ic {
        transform: rotate(180deg);
      }
      .fold-btn:hover,
      .fold-btn:focus-visible {
        color: var(--mx-text);
        background: rgba(255, 255, 255, 0.08);
      }
      .grip {
        flex: none;
        display: grid;
        place-items: center;
        width: 30px;
        height: 44px;
        margin-right: -6px;
        color: var(--mx-sub);
        opacity: 0.55;
        cursor: grab;
        touch-action: none;
        transition: opacity 0.15s;
      }
      .grip:hover {
        opacity: 1;
      }
      .grip .ic {
        width: 20px;
        height: 20px;
        fill: currentColor;
      }
      .row.shifting {
        transition: transform calc(var(--mx-t) * 0.22s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .row.dragging-row {
        position: relative;
        z-index: 5;
        cursor: grabbing;
        --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 14%, #26262e);
        box-shadow:
          0 14px 30px rgba(0, 0, 0, 0.5),
          0 0 0 1px color-mix(in srgb, var(--mx-accent) 40%, transparent);
      }
      .row.unavailable .art,
      .row.unavailable .text,
      .row.unavailable .time {
        opacity: 0.45;
      }
      .na {
        font-style: italic;
      }
      .own-tools {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: -2px 0 10px;
      }
      .rename {
        display: grid;
        gap: 8px;
        min-width: 0;
      }
      .rename input {
        width: 100%;
        height: 40px;
        padding: 0 12px;
        border-radius: 10px;
        font-size: 15px;
      }
      .rename .chips {
        gap: 6px;
      }
      .ask {
        display: grid;
        gap: 8px;
        margin-bottom: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--mx-line);
        font-size: 14px;
      }
      .ask .chips {
        gap: 8px;
      }
      .elsewhere .main {
        cursor: default;
      }
      a.yt {
        flex: none;
        margin-right: 4px;
        color: var(--mx-sub);
        text-decoration: none;
      }
      a.yt:hover,
      a.yt:focus-visible {
        color: var(--mx-text);
      }
      a.pill.yt {
        min-height: 32px;
        padding: 0 12px;
        font-size: 12.5px;
      }
      .list .source {
        padding: 8px 8px 0;
        font-size: 12px;
      }
    `,
  ];

  override connectedCallback(): void {
    super.connectedCallback();
    this._observer = new ResizeObserver((entries) => {
      const wide = entries[0].contentRect.width >= WIDE_PX;
      if (wide !== this._wide) {
        this._wide = wide;
        this._open = null;
      }
    });
    this._observer.observe(this);
    this._stopPrefs = onPrefs(() => (this._prefs = getPrefs()));
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearTimeout(this._searchTimer);
    this._observer?.disconnect();
    this._stopPrefs?.();
  }

  override willUpdate(changed: PropertyValues): void {
    // Rows that move when another one leaves or comes back glide to their new place
    // A drag measures before its rows let go of their shifted places; that measure stands
    if (changed.has("_items") || changed.has("_found") || changed.has("_stack")) this._flipBefore = this._flipBefore ?? measure(this.renderRoot);
    if (this._confirm) this._lastConfirm = this._confirm;
    if (this._removing) this._lastRemoving = this._removing.item;
  }

  override updated(changed: PropertyValues): void {
    if (this._flipBefore) {
      // A page that slides in does not glide its rows as well
      if (!changed.has("_stack") || (changed.get("_stack") as Detail[] | undefined)?.length === this._stack.length) flip(this.renderRoot, this._flipBefore, this);
      this._flipBefore = null;
    }
    const snapshot = this.snapshot;
    const mode = snapshot ? `${snapshot.profile?.id ?? ""}|${snapshot.settings?.library_mode ?? ""}` : null;
    if (mode !== null && mode !== this._modeStamp) {
      // Not on the first snapshot: the list that loaded is already this one
      if (this._modeStamp !== null) this._listKey = "";
      this._modeStamp = mode;
    }
    if (this.hass && !this._stack.length) this._load();
    this._takeFresh();
    if (this._focusRename) {
      this._focusRename = false;
      const input = this.renderRoot.querySelector<HTMLInputElement>(".rename input");
      input?.focus();
      input?.select();
    }
    if (this._scrollTo !== null && changed.has("_stack")) {
      // The list scrolls inside the player's panel
      const scroller = this.parentElement;
      if (scroller) scroller.scrollTop = this._scrollTo;
      this._scrollTo = null;
    }
  }

  // ---------------------------------------------------------------- loading

  /** Inside the Mixtape app: kept data turned out outdated, so the open view loads anew, quietly. */
  private _freshSeen: number | null = null;

  private _takeFresh(): void {
    const fresh = this.hass?.mixtape_app?.fresh ?? 0;
    if (this._freshSeen === null) this._freshSeen = fresh;
    if (fresh === this._freshSeen) return;
    this._freshSeen = fresh;
    void this._refreshView();
  }

  private async _refreshView(): Promise<void> {
    if (!this.hass) return;
    if (this._stack.length) return this._reloadDetail();
    const key = this._listKey;
    try {
      if (this._searching) {
        const found = await this.hass.callWS<SearchResult>({ type: "cloudless_mixtape/library/search", query: this._query.trim(), limit: 8 });
        if (key === this._listKey) this._found = found;
      } else if (this._category === "recent") {
        const items = await recentItems(this.hass, true);
        if (key === this._listKey) this._items = items;
      } else if (this._items) {
        // The pages already shown, again in one go, without jumping back to the top
        const pages = Math.max(1, Math.ceil(this._items.length / PAGE));
        const answers = await Promise.all(
          Array.from({ length: pages }, (_, index) =>
            this.hass!.callWS<MediaPage>({
              type: "cloudless_mixtape/library/list",
              media_type: this._category,
              favorite: this._category !== "tag" && this._favorites,
              ...this._sortArgs(),
              limit: PAGE,
              offset: index * PAGE,
            }),
          ),
        );
        if (key !== this._listKey) return;
        this._items = answers.flatMap((page) => page.items);
        this._more = answers[answers.length - 1]?.more ?? false;
      }
    } catch {
      // The kept view stays
    }
  }

  private _sortOf(list: string): ListSort {
    return SORTABLE.has(list) ? (this._sorts[list] ?? PLAIN_SORT) : PLAIN_SORT;
  }

  /** What the list asks the server for; the plain order sends nothing, for older servers. */
  private _sortArgs(): Partial<ListSort> {
    const sorted = this._sortOf(this._category);
    return sorted.sort === "name" && !sorted.reverse ? {} : sorted;
  }

  private _setSort(list: string, sorted: ListSort): void {
    this._sorts = { ...this._sorts, [list]: sorted };
    lsSet(STORE_SORT, JSON.stringify(this._sorts));
    this._endSelect();
    if (this.hass && !this._stack.length) this._load();
  }

  /** The order of a list: which value, and the direction. */
  private _renderSort(t: Translate, list: string): TemplateResult | typeof nothing {
    if (!SORTABLE.has(list)) return nothing;
    const sorted = this._sortOf(list);
    const up = sorted.sort === "name" ? !sorted.reverse : sorted.reverse;
    return html`<div class="sortbar">
      <label class="pill quiet sort-pick">
        ${icon("sort")}
        <select aria-label=${t("sort_by")} @change=${(event: Event) => this._setSort(list, { sort: (event.target as HTMLSelectElement).value as SortKey, reverse: false })}>
          ${SORT_KEYS.map((key) => html`<option value=${key} ?selected=${sorted.sort === key}>${t(`sort_${key}`)}</option>`)}
        </select>
      </label>
      <button
        class="pill quiet"
        aria-label=${t("sort_reverse")}
        title=${t("sort_reverse")}
        aria-pressed=${sorted.reverse ? "true" : "false"}
        @click=${() => this._setSort(list, { ...sorted, reverse: !sorted.reverse })}
      >
        ${icon(up ? "arrowUp" : "arrowDown")}
      </button>
    </div>`;
  }

  private get _searching(): boolean {
    return this._query.trim().length >= 2;
  }

  /** Fetch what the bar asks for, once per combination. */
  private _load(): void {
    const query = this._query.trim();
    const sorted = this._sortOf(this._category);
    const key = this._searching ? `search|${query}` : `${this._category}|${this._favorites}|${sorted.sort}|${sorted.reverse}`;
    if (key === this._listKey) return;
    this._listKey = key;
    window.clearTimeout(this._searchTimer);
    this._elsewhere = null;
    if (this._searching) {
      this._loading = true;
      this._searchTimer = window.setTimeout(async () => {
        try {
          const found = await this.hass!.callWS<SearchResult>({ type: "cloudless_mixtape/library/search", query, limit: 8 });
          if (key === this._listKey) {
            this._found = found;
            // Then what none of the services has, which takes longer
            if (query.length >= 3) void this._searchElsewhere(key, query);
          }
        } catch (err) {
          if (key === this._listKey) this._found = { track: [], album: [], artist: [], playlist: [] };
          this._fail(err);
        } finally {
          if (key === this._listKey) this._loading = false;
        }
      }, SEARCH_DELAY);
      return;
    }
    this._found = null;
    this._items = null;
    if (this._category === "recent") {
      this._more = false;
      void recentItems(this.hass!, true).then((items) => {
        if (key === this._listKey) this._items = items;
      });
      void this._loadDiscover(false);
      return;
    }
    void this._page(key, 0);
  }

  /** Songs MusicBrainz knows that none of the services can play. Says nothing when it fails. */
  private async _searchElsewhere(key: string, query: string): Promise<void> {
    try {
      const found = await this.hass!.callWS<ElsewhereSong[] | { items?: ElsewhereSong[] }>({ type: "cloudless_mixtape/library/search_elsewhere", query });
      const songs = Array.isArray(found) ? found : (found?.items ?? []);
      if (key === this._listKey) this._elsewhere = songs;
    } catch {
      // The section stays away
    }
  }

  /** The Discover rows; the backend keeps them a few hours, a refresh builds them anew. */
  private async _loadDiscover(refresh: boolean): Promise<void> {
    if (!this.hass || this._discoverLoading) return;
    this._discoverLoading = true;
    if (refresh) this._discover = null;
    try {
      const found = await this.hass.callWS<DiscoverResult>({ type: "cloudless_mixtape/discover", ...(refresh ? { refresh: true } : {}) });
      this._discover = { rows: found?.rows ?? [], built_at: found?.built_at ?? null };
    } catch (err) {
      this._discover = this._discover ?? { rows: [], built_at: null };
      if (refresh) this._fail(err);
    } finally {
      this._discoverLoading = false;
    }
  }

  private async _page(key: string, offset: number): Promise<void> {
    this._loading = true;
    try {
      const page = await this.hass!.callWS<MediaPage>({
        type: "cloudless_mixtape/library/list",
        media_type: this._category,
        favorite: this._category !== "tag" && this._favorites,
        ...this._sortArgs(),
        limit: PAGE,
        offset,
      });
      if (key !== this._listKey) return;
      this._items = offset ? [...(this._items ?? []), ...page.items] : page.items;
      this._more = page.more;
    } catch (err) {
      if (key === this._listKey) this._items = this._items ?? [];
      this._fail(err);
    } finally {
      if (key === this._listKey) this._loading = false;
    }
  }

  /** Open an album, an artist or a playlist from elsewhere, from the top of the library. */
  show(item: MediaItem): void {
    this._stack = [];
    this._scrolls = [];
    void this._enter(item);
  }

  private async _enter(item: MediaItem): Promise<void> {
    this._endSelect();
    const detail: Detail = { item, tracks: null, albums: [] };
    this._scrolls.push(this.parentElement?.scrollTop ?? 0);
    this._scrollTo = 0;
    this._navDir = 1;
    this._stack = [...this._stack, detail];
    this._open = null;
    this._follow = null;
    this._renaming = null;
    this._deleting = false;
    if (item.media_type === "artist") void this._loadFollow(item.uri);
    try {
      const found = await this.hass!.callWS<{ tracks?: MediaItem[]; albums?: MediaItem[] }>({
        type: "cloudless_mixtape/library/open",
        media_type: item.media_type,
        item_id: item.item_id,
        provider: item.provider,
      });
      detail.tracks = isOwnPlaylist(item) ? ownTracks(found.tracks ?? []) : (found.tracks ?? []);
      detail.albums = found.albums ?? [];
    } catch (err) {
      detail.tracks = [];
      detail.failed = true;
      this._fail(err);
    }
    this._stack = [...this._stack];
  }

  private async _loadFollow(uri: string): Promise<void> {
    try {
      const state = await this.hass!.callWS<{ following: boolean; follow_id?: number }>({ type: "cloudless_mixtape/follow/state", uri });
      if (this._stack[this._stack.length - 1]?.item.uri === uri) {
        this._follow = { uri, id: state?.following ? (state.follow_id ?? null) : null, busy: false };
      }
    } catch {
      // Following is not offered when the backend cannot tell
    }
  }

  private async _toggleFollow(item: MediaItem): Promise<void> {
    const follow = this._follow;
    if (!follow || follow.busy || !this.hass) return;
    const t = translator(this.hass);
    this._follow = { ...follow, busy: true };
    try {
      if (follow.id !== null) {
        await this.hass.callWS({ type: "cloudless_mixtape/follow/remove", follow_id: follow.id });
        this._follow = { uri: follow.uri, id: null, busy: false };
        this._toast(t("unfollowed", { name: item.title }));
      } else {
        const added = await this.hass.callWS<{ id: number }>({ type: "cloudless_mixtape/follow/add", uri: item.uri, name: item.title });
        this._follow = { uri: follow.uri, id: added?.id ?? 0, busy: false };
        this._toast(t("followed", { name: item.title }));
      }
    } catch (err: any) {
      this._follow = { ...follow, busy: false };
      this._toast(
        err?.code === "not_an_artist" || err?.code === "no_releases_source"
          ? t("follow_unavailable")
          : t("failed", { detail: err?.message ?? String(err) }),
      );
    }
  }

  // ----------------------------------------------------------------- render

  override render() {
    const t = translator(this.hass);
    const detail = this._stack[this._stack.length - 1];
    return html`${keyed(
        this._stack.length,
        html`<div class="pane ${this._navDir ? "mx-pane-in" : ""}" style="--mx-dir:${this._navDir || 1}">
          ${detail ? this._renderDetail(t, detail) : this._renderBrowse(t)}
        </div>`,
      )}
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._confirm} .content=${() => this._renderConfirm(t)}></cloudless-mixtape-fold>
      <cloudless-mixtape-fold class="confirm-fold" .open=${!!this._removing} .content=${() => this._renderRemoving(t)}></cloudless-mixtape-fold>
      <cloudless-mixtape-fold class="confirm-fold" .open=${this._selecting} .content=${() => this._renderSelectBar(t)}></cloudless-mixtape-fold>`;
  }

  private _renderBrowse(t: Translate): TemplateResult {
    return html`
      <div class="bar">
        <div class="search">
          ${icon("search")}
          <input
            type="text"
            inputmode="search"
            enterkeyhint="search"
            autocomplete="off"
            placeholder=${t("search_placeholder")}
            aria-label=${t("search_placeholder")}
            .value=${this._query}
            @input=${(event: Event) => {
              this._query = (event.target as HTMLInputElement).value;
              this._endSelect();
            }}
          />
          ${this._query ? html`<button aria-label=${t("clear")} @click=${() => ((this._query = ""), this._endSelect())}>${icon("close")}</button>` : nothing}
        </div>
        ${this._searching
          ? nothing
          : html`<div class="chips">
              ${CATEGORIES.map(
                (category) =>
                  html`<button class="pill ${category === this._category ? "on" : ""}" @click=${() => this._choose(category)}>
                    <span>${t(`cat_${category}`)}</span>
                  </button>`,
              )}
              <button
                class="pill ${this._favorites ? "on" : ""}"
                ?hidden=${this._category === "tag" || this._category === "recent"}
                aria-pressed=${this._favorites ? "true" : "false"}
                aria-label=${t("only_favorites")}
                title=${t("only_favorites")}
                @click=${() => ((this._favorites = !this._favorites), this._endSelect())}
              >
                ${icon(this._favorites ? "heart" : "heartOutline")}
              </button>
            </div>`}
      </div>
      ${this._searching || this._category === "recent" ? nothing : this._renderSort(t, this._category)}
      ${this._searching ? this._renderFound(t) : this._category === "recent" ? this._renderDiscover(t) : this._renderList(t)}
    `;
  }

  private _renderList(t: Translate): TemplateResult {
    const items = this._items;
    if (!items) return this._renderSkeleton();
    if (!items.length) return html`<p class="sub mx-fade-in">${t(this._category === "tag" ? "tags_none_yet" : "empty_list")}</p>`;
    // Once Mixtape leads, its own playlists come first; the services' automatic ones follow, only shown
    const automatic = this._category === "playlist" ? items.filter((item) => item.automatic) : [];
    const own = automatic.length ? items.filter((item) => !item.automatic) : items;
    return html`${this._category === "track" ? this._selectTools(t) : nothing}
      <div class="list">
      ${this._rows(t, own, false)}
      ${automatic.length ? html`<h3 class="section">${t("pl_automatic")}</h3>${this._rows(t, automatic, false)}` : nothing}
      ${this._more
        ? html`<button class="pill more" ?disabled=${this._loading} @click=${() => this._page(this._listKey, items.length)}>
            <span>${t(this._loading ? "loading" : "load_more")}</span>
          </button>`
        : nothing}
    </div>`;
  }

  /** The start view: what is new from followed artists, the provider's picks, similar artists, fresh tracks, recent. */
  private _renderDiscover(t: Translate): TemplateResult {
    const found = this._discover;
    const recent = this._items;
    if (!found && !recent) return this._renderSkeleton();
    const rows = (found?.rows ?? []).filter((row) => row.items.length);
    if (!rows.some((row) => row.id === "recent") && recent?.length) {
      rows.push({ id: "recent", kind: "playlists", title: "", source: "", items: recent });
    }
    return html`<div class="discover">
      <div class="discover-tools">
        <button class="pill quiet" ?disabled=${this._discoverLoading} @click=${() => this._loadDiscover(true)}>
          ${icon("refresh")}<span>${t(this._discoverLoading ? "loading" : "discover_reload")}</span>
        </button>
      </div>
      ${rows.map((row, index) => this._renderDiscoverRow(t, row, index))}
      ${!found && this._discoverLoading ? this._renderShelfSkeleton() : nothing}
      ${found && !rows.length ? html`<p class="sub mx-fade-in">${t("discover_empty")}</p>` : nothing}
    </div>`;
  }

  private _discoverHeading(t: Translate, row: DiscoverRow): { title: string; source: string } {
    const source = row.source === "apple_music" || row.source.startsWith("apple_music") ? "Apple Music" : providerName(row.source) || "";
    if (row.id === "new_releases") return { title: t("discover_new_releases"), source: t("discover_source_followed") };
    if (row.id === "fresh_tracks") return { title: t("discover_fresh"), source: t("discover_source_similar") };
    if (row.id === "recent") return { title: t("discover_recent"), source: "" };
    if (row.id.startsWith("similar")) return { title: t("discover_similar", { name: row.seed ?? "" }), source: t("discover_source_similar") };
    return { title: row.title || t("discover_for_you"), source: source || row.source };
  }

  private _renderDiscoverRow(t: Translate, row: DiscoverRow, index: number): TemplateResult {
    const { title: heading, source } = this._discoverHeading(t, row);
    const tracks = row.kind === "tracks";
    return html`<section class="shelf mx-row-in" style="--i:${index}">
      <div class="shelf-head">
        <span class="shelf-text">
          <b>${heading}</b>
          ${source ? html`<span class="sub">${source}</span>` : nothing}
        </span>
        ${tracks
          ? html`<span class="shelf-actions">
              <button class="pill" ?disabled=${!this.player} @click=${() => this._addMany(row.items, heading, "play")}>${icon("play")}<span>${t("play_all")}</span></button>
            </span>`
          : nothing}
      </div>
      ${tracks
        ? html`<div class="list">${this._rows(t, row.items.slice(0, 12), true)}</div>`
        : html`<div class="shelf-scroll" role="list">
            ${row.items.map(
              (item) => html`<button class="card" role="listitem" title=${title(item)} @click=${() => this._tapCard(item)}>
                ${item.image
                  ? html`<img class="card-art ${item.media_type === "artist" ? "round" : ""}" src=${item.image} alt="" loading="lazy" draggable="false" />`
                  : html`<span class="card-art ${item.media_type === "artist" ? "round" : ""}">${icon(item.media_type === "artist" ? "person" : "music")}</span>`}
                <span class="card-title">${title(item)}</span>
                <span class="card-sub">${cardLine(t, item)}</span>
              </button>`,
            )}
          </div>`}
    </section>`;
  }

  private _renderShelfSkeleton(): TemplateResult {
    return html`<div class="shelf" aria-busy="true">
      <div class="shelf-head"><span class="shelf-text"><b class="bone"></b></span></div>
      <div class="shelf-scroll">${Array.from({ length: 5 }, () => html`<span class="card"><span class="card-art bone"></span><b class="bone"></b></span>`)}</div>
    </div>`;
  }

  private _tapCard(item: MediaItem): void {
    if (item.media_type === "track") this._menu(item);
    else void this._enter(item);
  }

  /** Several tracks into the queue at once, e.g. the fresh tracks of the Discover view. */
  private async _addMany(items: MediaItem[], name: string, mode: Mode): Promise<void> {
    const t = translator(this.hass);
    const player = this.player;
    if (!player || !this.hass) return this._toast(t("need_player"));
    const uris = items.map((item) => item.uri).filter(Boolean);
    if (!uris.length) return;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/queue/add", player_id: player.player_id, uris, mode });
    } catch (err) {
      return this._fail(err);
    }
    this.dispatchEvent(new CustomEvent("mx-queued", { detail: { mode }, bubbles: true, composed: true }));
    this._toast(t(mode === "play" ? "playing_now" : "added_end", { title: name }));
  }

  /** Search results in two parts: what is in the library, and what the music service's catalog adds. */
  private _renderFound(t: Translate): TemplateResult {
    const found = this._found;
    if (!found) return this._renderSkeleton();
    const part = (inLibrary: boolean) =>
      SEARCH_ORDER.map((type) => [type, (found[type] ?? []).filter((item) => !!item.in_library === inLibrary)] as const).filter(
        ([, items]) => items.length,
      );
    const mine = part(true);
    const catalog = part(false);
    const elsewhere = this._elsewhere ?? [];
    if (!mine.length && !catalog.length && !elsewhere.length) return html`<p class="sub">${t(this._loading ? "loading" : "empty_list")}</p>`;
    const provider = providerName(catalog[0]?.[1][0]?.provider);
    const section = (heading: string, groups: (readonly [SearchType, MediaItem[]])[], showLibrary: boolean) =>
      groups.length
        ? html`<h3 class="section">${heading}</h3>
            ${groups.map(([type, items]) => html`<h4>${t(`cat_${type}`)}</h4>${this._rows(t, items, showLibrary)}`)}`
        : nothing;
    return html`${(found.track ?? []).length ? this._selectTools(t) : nothing}
      <div class="list">
      ${section(t("in_your_library"), mine, false)}
      ${section(provider ? t("in_catalog", { provider }) : t("in_catalog_any"), catalog, true)}
      ${elsewhere.length ? this._renderElsewhere(t, elsewhere) : nothing}
    </div>`;
  }

  /** Songs that exist but none of the services can play: only shown, with a way to look for them on YouTube Music. */
  private _renderElsewhere(t: Translate, songs: ElsewhereSong[]): TemplateResult {
    const label = t("elsewhere_youtube");
    return html`<h3 class="section">${t("elsewhere_title")}</h3>
      ${repeat(
        songs,
        (song) => song.mbid,
        (song, index) => {
          const name = song.version ? `${song.title} (${song.version})` : song.title;
          const line = [song.artists.join(", "), song.album, song.year].filter(Boolean).join(" · ");
          return html`<div class="row mx-row-in unavailable elsewhere" style="--i:${index}">
            <div class="line">
              <div class="main">
                <span class="art">${icon("music")}</span>
                <span class="text">
                  <span class="name">${name}</span>
                  <span class="by">${line}</span>
                </span>
                <span class="time">${song.duration ? fmtTime(song.duration) : ""}</span>
              </div>
              ${song.youtube
                ? this._wide
                  ? html`<a class="pill quiet yt" href=${song.youtube} target="_blank" rel="noopener noreferrer">${icon("search")}<span>${label}</span></a>`
                  : html`<a class="icon-btn yt" href=${song.youtube} target="_blank" rel="noopener noreferrer" aria-label="${label}: ${name}" title=${label}>${icon("search")}</a>`
                : nothing}
            </div>
          </div>`;
        },
      )}
      <p class="sub source">${t("elsewhere_source")}</p>`;
  }

  private _renderDetail(t: Translate, detail: Detail): TemplateResult {
    const { item, albums } = detail;
    const isTag = item.media_type === "tag";
    // The songs of a tag show, and play, in the order chosen for tags
    const tagSort = this._sortOf("tag-songs");
    const tracks = isTag && detail.tracks ? sortSongs(detail.tracks, tagSort) : detail.tracks;
    const plainTag = tagSort.sort === "name" && !tagSort.reverse;
    const playItem = isTag && !plainTag && tracks?.length
      ? { ...item, uri: `mixtape://songs/${tracks.map((entry) => entry.song_id ?? entry.item_id).join(",")}` }
      : item;
    const round = item.media_type === "artist";
    const songs = (tracks ?? []).filter((entry) => entry.media_type === "track");
    // A playlist someone shares only to play shows like any other list
    const own = isOwnPlaylist(item) && item.editable !== false;
    const sharedBy = isOwnPlaylist(item) && item.own === false ? item.owner_name : "";
    const renaming = own && this._renaming !== null;
    return html`
      <button class="back" @click=${this._back}>${icon("back")}${t("back")}</button>
      <div class="head">
        ${this._art(item, round)}
        ${renaming
          ? this._renderRename(t, item)
          : html`<div class="text">
              <span class="name">${title(item)}</span>
              <span class="by">${item.media_type === "tag"
                ? tagLine(t, item)
                : sharedBy
                  ? t("pl_shared_by", { name: sharedBy })
                  : own
                    ? [item.mirror ? t("pl_mirrored") : "", item.shared ? t("pl_shared_all") : ""].filter(Boolean).join(" · ")
                    : subtitle(item)}</span>
              ${tracks ? html`<span class="by">${t("count_tracks", { n: tracks.length })}</span>` : nothing}
            </div>`}
      </div>
      <div class="head-actions">
        <button class="pill primary" ?disabled=${!this.player} @click=${() => this._add(playItem, "play")}>${icon("play")}<span>${t("play_all")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${() => this._add(item, "play", false, null, true)}>${icon("shuffle")}<span>${t("shuffle_play")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${() => this._add(item, "next")}>${icon("playNext")}<span>${t("play_next")}</span></button>
        <button class="pill" ?disabled=${!this.player} @click=${() => this._add(item, "end")}>${icon("addEnd")}<span>${t("add_end")}</span></button>
        <button class="pill" aria-label=${t("tags_all_songs")} title=${t("tags_all_songs")} ?disabled=${!tracks} @click=${() => this._tagAll(item, songs)}>
          ${icon("tag")}
        </button>
        ${songs.length ? html`<button class="pill ${this._selecting ? "on" : ""}" @click=${this._toggleSelect}>${icon("select")}<span>${t("select")}</span></button>` : nothing}
        ${item.media_type === "artist" && this._follow?.uri === item.uri
          ? html`<button
              class="pill ${this._follow.id !== null ? "on" : ""}"
              aria-pressed=${this._follow.id !== null ? "true" : "false"}
              ?disabled=${this._follow.busy}
              @click=${() => this._toggleFollow(item)}
            >
              ${icon(this._follow.id !== null ? "check" : "bell")}<span>${t(this._follow.id !== null ? "following" : "follow")}</span>
            </button>`
          : nothing}
        <button class="pill" aria-label=${t("more_actions")} title=${t("more_actions")} @click=${() => this._menu(item)}>${icon("more")}</button>
      </div>
      ${own ? this._renderOwnTools(t, item) : nothing}
      ${isTag ? this._renderSort(t, "tag-songs") : nothing}
      ${!tracks
        ? this._renderSkeleton()
        : own
          ? html`<div class="list">
              ${this._ownRows(t, tracks)}
              ${!tracks.length ? html`<p class="sub">${t("empty_list")}</p>` : nothing}
            </div>`
          : html`<div class="list">
            ${albums.length ? html`<h3>${t("cat_album")}</h3>${this._rows(t, albums, false)}` : nothing}
            ${albums.length && tracks.length ? html`<h3>${t("cat_track")}</h3>` : nothing}
            ${this._rows(t, tracks, false)}
            ${!tracks.length && !albums.length ? html`<p class="sub">${t("empty_list")}</p>` : nothing}
          </div>`}
    `;
  }

  /** What only an own playlist can do: be renamed, mirrored to Music Assistant or not, and deleted. */
  private _renderOwnTools(t: Translate, item: MediaItem): TemplateResult {
    const busy = this._plBusy;
    const rename = html`<button class="pill quiet" ?disabled=${busy || this._renaming !== null} @click=${() => this._startRename(item)}>
      ${icon("pencil")}<span>${t("rename")}</span>
    </button>`;
    // Someone else's playlist they may change: songs and name, nothing more
    if (item.own === false) return html`<div class="own-tools">${rename}</div>`;
    return html`<div class="own-tools">
        ${rename}
        <button
          class="pill ${item.shared ? "on" : "quiet"}"
          role="switch"
          aria-checked=${item.shared ? "true" : "false"}
          title=${t("pl_share_hint")}
          ?disabled=${busy}
          @click=${() => this._setShared(item, { shared: !item.shared })}
        >
          ${icon("people")}<span>${t("pl_share")}</span>
        </button>
        ${item.shared
          ? html`<button
              class="pill ${item.others_edit ? "on" : "quiet"}"
              role="switch"
              aria-checked=${item.others_edit ? "true" : "false"}
              ?disabled=${busy}
              @click=${() => this._setShared(item, { editable: !item.others_edit })}
            >
              ${icon("pencil")}<span>${t("pl_others_edit")}</span>
            </button>`
          : nothing}
        <button
          class="pill ${item.mirror ? "on" : "quiet"}"
          role="switch"
          aria-checked=${item.mirror ? "true" : "false"}
          title=${t("pl_mirror_hint")}
          ?disabled=${busy}
          @click=${() => this._setMirror(item, !item.mirror)}
        >
          ${icon("swap")}<span>${t("pl_mirror")}</span>
        </button>
        <button class="pill quiet" ?disabled=${busy} aria-expanded=${this._deleting ? "true" : "false"} @click=${() => (this._deleting = !this._deleting)}>
          ${icon("trash")}<span>${t("delete")}</span>
        </button>
      </div>
      <cloudless-mixtape-fold
        .open=${this._deleting}
        .content=${() => html`<div class="ask" role="alertdialog">
          <span>${t("pl_delete_question", { name: item.title })}</span>
          <span class="chips">
            <button class="pill danger" ?disabled=${this._plBusy} @click=${() => this._deletePlaylist(item)}>${icon("trash")}<span>${t("delete")}</span></button>
            <button class="pill quiet" @click=${() => (this._deleting = false)}>${t("cancel")}</button>
          </span>
        </div>`}
      ></cloudless-mixtape-fold>`;
  }

  private _renderRename(t: Translate, item: MediaItem): TemplateResult {
    const name = (this._renaming ?? "").trim();
    return html`<form class="rename" @submit=${(event: Event) => this._rename(event, item)}>
      <input
        type="text"
        maxlength="200"
        required
        placeholder=${t("playlist_name")}
        aria-label=${t("playlist_name")}
        .value=${this._renaming ?? ""}
        @input=${(event: Event) => (this._renaming = (event.target as HTMLInputElement).value)}
        @keydown=${(event: KeyboardEvent) => {
          if (event.key !== "Escape") return;
          event.stopPropagation();
          this._renaming = null;
        }}
      />
      <span class="chips">
        <button class="pill primary" ?disabled=${this._plBusy || !name || name === item.title}>${t("save")}</button>
        <button type="button" class="pill quiet" @click=${() => (this._renaming = null)}>${t("cancel")}</button>
      </span>
    </form>`;
  }

  /** The songs of an own playlist, in their order. A song that is twice in it gets a key of its own each time. */
  private _ownRows(t: Translate, tracks: MediaItem[]) {
    const seen = new Map<string, number>();
    const entries = tracks.map((item) => {
      const base = `song:${item.song_id ?? item.item_id}`;
      const count = seen.get(base) ?? 0;
      seen.set(base, count + 1);
      return { item, key: count ? `${base}#${count}` : base };
    });
    return repeat(
      entries,
      (entry) => entry.key,
      (entry, index) => this._renderRow(t, entry.item, false, index, entry.key, {}, true),
    );
  }

  private _renderRow(t: Translate, item: MediaItem, showLibrary: boolean, index = 0, key = item.uri, fold: RowFold = {}, own = false): TemplateResult {
    const settings = this.snapshot?.settings;
    const stars = settings?.rating_mode === "stars";
    const track = item.media_type === "track";
    const wide = this._wide;
    const open = !wide && this._open === key;
    const round = item.media_type === "artist";
    const mark = !track
      ? nothing
      : stars
        ? item.rating !== null && item.rating !== undefined
          ? html`<span class="mark">${icon("star")}${(item.rating / 20).toLocaleString(this.hass?.language)}</span>`
          : nothing
        : item.favorite
          ? html`<span class="mark">${icon("heart")}</span>`
          : nothing;
    const swipe = this._swipe(t, item, own);
    const rateable = track && !!settings && !!(item.song_id || item.uri);
    const ghost = own ? undefined : this._ghosts.get(item.uri);
    const selecting = this._selecting;
    // A song no service can play has no link: it cannot be picked, queued or opened in the menu
    const playable = !track || !!item.uri;
    const pickable = track && playable;
    const picked = selecting && pickable && this._picked.has(item.uri);
    const unavailable = own && item.available === false;
    return html`<cloudless-mixtape-swipe
      class="row mx-row-in ${open && !ghost && !selecting ? "open" : ""} ${picked ? "picked" : ""} ${selecting && !pickable ? "unpickable" : ""} ${fold.sub ? "sub-version" : ""} ${track && item.blocked ? "blocked" : ""} ${own ? "own-row" : ""} ${unavailable ? "unavailable" : ""}"
      style="--i:${index}"
      data-flip=${key}
      data-uri=${item.uri}
      ?disabled=${(!this.player && !own) || !!ghost || selecting}
      .removed=${!!ghost && !ghost.restoring}
      .removedText=${t("removed_mark")}
      .undoText=${t("undo")}
      .undoable=${!!ghost?.restore}
      .start=${swipe.start}
      .end=${swipe.end}
      @mx-swipe=${(event: CustomEvent<SwipeDetail>) => this._swiped(item, event.detail.id, event.detail.row)}
      @mx-undo=${() => void this._undoRemove(item)}
    >
      <div class="line">
        ${own && !selecting
          ? html`<span
              class="grip"
              data-noswipe
              aria-hidden="true"
              title=${t("drag_row")}
              @pointerdown=${(event: PointerEvent) => this._grip(event)}
              @click=${(event: Event) => event.stopPropagation()}
            >
              ${icon("drag")}
            </span>`
          : nothing}
        <button
          class="main"
          ?disabled=${!!ghost || (selecting && !pickable)}
          role=${selecting && pickable ? "checkbox" : nothing}
          aria-checked=${selecting && pickable ? (picked ? "true" : "false") : nothing}
          aria-expanded=${track && !wide && !ghost && !selecting ? (open ? "true" : "false") : nothing}
          @click=${() => !ghost && (selecting ? pickable && this._pick(item) : this._tap(item, key))}
          @contextmenu=${(event: Event) => {
            event.preventDefault();
            if (!selecting) this._menu(item);
          }}
        >
          ${selecting && pickable ? html`<span class="pick mx-fade-in" aria-hidden="true">${icon("check")}</span>` : nothing}
          ${item.image ? html`<img class="art ${round ? "round" : ""}" src=${item.image} alt="" loading="lazy" draggable="false" />` : this._art(item, round, true)}
          <span class="text">
            <span class="name">${track ? trackTitle(item) : title(item)}</span>
            ${track
              ? html`<span class="by ver-line">${unavailable ? html`<span class="na">${t("pl_unavailable")} · </span>` : nothing}${versionMarks(t, item)}<span class="who"
                    >${subtitle(item)}</span
                  ></span>`
              : html`<span class="by">${item.media_type === "tag"
                  ? [tagLine(t, item), t("n_songs", { n: (item.songs ?? 0).toLocaleString(this.hass?.language) })].filter(Boolean).join(" · ")
                  : isOwnPlaylist(item)
                    ? [item.own === false ? item.owner_name : "", t("n_songs", { n: (item.songs ?? 0).toLocaleString(this.hass?.language) })]
                        .filter(Boolean)
                        .join(" · ")
                    : subtitle(item)}</span>`}
          </span>
          ${showLibrary && item.in_library ? html`<span class="mark lib" title=${t("in_library")} aria-label=${t("in_library")}>${icon("check")}</span>` : nothing}
          ${item.media_type === "playlist" && item.mirror
            ? html`<span class="mark lib" title=${t("pl_mirrored")} aria-label=${t("pl_mirrored")}>${icon("swap")}</span>`
            : nothing}
          ${track ? tagDots(item.tags, this.snapshot?.tags) : nothing} ${mark}
          ${track ? html`<span class="time">${item.duration ? fmtTime(item.duration) : ""}</span>` : nothing}
        </button>
        ${fold.group
          ? html`<button
              class="fold-btn ${fold.open ? "open" : ""}"
              aria-expanded=${fold.open ? "true" : "false"}
              aria-label=${t(fold.open ? "versions_hide" : "versions_show")}
              title=${t(fold.open ? "versions_hide" : "versions_show")}
              @click=${() => this._toggleGroup(fold.group!)}
            >
              ${icon("chevron")}
            </button>`
          : nothing}
        ${wide && !ghost && !selecting
          ? html`<span class="inline">
              <button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("play_next")} title=${t("play_next")} @click=${() => this._add(item, "next")}>
                ${icon("playNext")}
              </button>
              <button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("add_end")} title=${t("add_end")} @click=${() => this._add(item, "end")}>
                ${icon("addEnd")}
              </button>
              ${rateable ? this._rateButton(t, item, true) : nothing}
              ${own
                ? html`<button class="icon-btn" ?disabled=${this._plBusy} aria-label=${t("pl_remove_song")} title=${t("pl_remove_song")} @click=${() => this._unlist(item)}>
                    ${icon("minus")}
                  </button>`
                : nothing}
              <button class="icon-btn" ?disabled=${!playable} aria-label=${t("more_actions")} title=${t("more_actions")} @click=${() => this._menu(item)}>
                ${icon("more")}
              </button>
            </span>`
          : nothing}
      </div>
      ${track && !wide && !ghost && !selecting
        ? html`<cloudless-mixtape-fold
            data-noswipe
            .open=${open}
            .content=${() => html`<div class="actions">
              ${rateable ? this._rateButton(t, item, false) : html`<span></span>`}
              <span class="buttons">
                <button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("play_now")} title=${t("play_now")} @click=${() => this._add(item, "play")}>
                  ${icon("play")}
                </button>
                ${this._listed(item)
                  ? html`<button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("play_from")} title=${t("play_from")} @click=${() => this._playFrom(item)}>
                      ${icon("playFrom")}
                    </button>`
                  : nothing}
                <button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("play_next")} title=${t("play_next")} @click=${() => this._add(item, "next")}>
                  ${icon("playNext")}
                </button>
                <button class="icon-btn" ?disabled=${!this.player || !playable} aria-label=${t("add_end")} title=${t("add_end")} @click=${() => this._add(item, "end")}>
                  ${icon("addEnd")}
                </button>
                ${own
                  ? html`<button class="icon-btn" ?disabled=${this._plBusy} aria-label=${t("pl_remove_song")} title=${t("pl_remove_song")} @click=${() => this._unlist(item)}>
                      ${icon("minus")}
                    </button>`
                  : nothing}
                <button class="icon-btn" ?disabled=${!playable} aria-label=${t("more_actions")} title=${t("more_actions")} @click=${() => this._menu(item)}>
                  ${icon("more")}
                </button>
              </span>
            </div>`}
          ></cloudless-mixtape-fold>`
        : nothing}
    </cloudless-mixtape-swipe>`;
  }

  /** A picture for an item without a cover: a tag in its colour, everything else a note. */
  private _art(item: MediaItem, round: boolean, lazy = false): TemplateResult {
    if (item.image) return html`<img class="art ${round ? "round" : ""}" src=${item.image} alt="" loading=${lazy ? "lazy" : "eager"} draggable="false" />`;
    if (item.media_type === "tag") return html`<span class="art round tagged" style="--tag:${tagColor(item.color)}">${icon(item.shared ? "people" : "tag")}</span>`;
    return html`<span class="art ${round ? "round" : ""}">${icon("music")}</span>`;
  }

  // ---------------------------------------------------------------- picking

  private _selectTools(t: Translate): TemplateResult {
    return html`<div class="list-tools">
      <button class="pill ${this._selecting ? "on" : "quiet"}" aria-pressed=${this._selecting ? "true" : "false"} @click=${this._toggleSelect}>
        ${icon("select")}<span>${t("select")}</span>
      </button>
    </div>`;
  }

  private _toggleSelect(): void {
    if (this._selecting) this._endSelect();
    else {
      this._selecting = true;
      this._open = null;
    }
  }

  private _endSelect(): void {
    if (!this._selecting && !this._picked.size) return;
    this._selecting = false;
    this._picked = new Map();
  }

  private _pick(item: MediaItem): void {
    const picked = new Map(this._picked);
    if (picked.has(item.uri)) picked.delete(item.uri);
    else picked.set(item.uri, item);
    this._picked = picked;
  }

  /** The songs the page shows right now, which "all" picks. */
  private _shownTracks(): MediaItem[] {
    const detail = this._stack[this._stack.length - 1];
    const items = detail ? (detail.tracks ?? []) : this._searching ? (this._found?.track ?? []) : (this._items ?? []);
    return items.filter((item) => item.media_type === "track" && !!item.uri && !this._ghosts.has(item.uri));
  }

  private _renderSelectBar(t: Translate): TemplateResult | typeof nothing {
    const picked = [...this._picked.values()];
    const shown = this._shownTracks();
    const all = shown.length > 0 && shown.every((item) => this._picked.has(item.uri));
    const uris = picked.map((item) => item.uri);
    const none = !picked.length;
    return html`<div class="select-bar" role="toolbar" aria-label=${t("select")}>
      <span class="sel-count">${none ? t("select_hint") : t("selected_n", { n: picked.length })}</span>
      <div class="chips">
        <button class="pill primary" ?disabled=${none} @click=${() => this._sheet({ kind: "tags", title: t("tags_n_songs", { n: picked.length }), target: { uris } })}>
          ${icon("tag")}<span>${t("tags_menu")}</span>
        </button>
        <button class="pill" ?disabled=${none} @click=${() => this._sheet({ kind: "playlists", uris, title: t("selected_n", { n: picked.length }) })}>
          ${icon("playlistAdd")}<span>${t("add_playlist")}</span>
        </button>
        <button class="pill" ?disabled=${!shown.length} @click=${() => (this._picked = all ? new Map() : new Map(shown.map((item) => [item.uri, item])))}>
          <span>${t(all ? "select_none" : "select_all")}</span>
        </button>
        <button class="pill quiet" @click=${() => this._endSelect()}>${t("done")}</button>
      </div>
    </div>`;
  }

  /** Tags for every song of an album, a playlist, a tag or an artist. */
  private _tagAll(item: MediaItem, songs: MediaItem[]): void {
    const t = translator(this.hass);
    // An open list names its songs; an artist means all of theirs, which the integration finds
    const target: TagTarget =
      item.media_type !== "artist" && songs.length
        ? { uris: songs.map((entry) => entry.uri).filter(Boolean) }
        : { uris: [item.uri] };
    this._sheet({ kind: "tags", title: t("tags_for", { title: title(item) }), target });
  }

  private _sheet(sheet: Sheet): void {
    this.dispatchEvent(new CustomEvent("mx-sheet", { detail: sheet, bubbles: true, composed: true }));
  }

  /** Tags were given or taken: rows of those songs show it. */
  patchTags(detail: TagsDetail): void {
    const uris = new Set(detail.target.uris ?? []);
    const ids = new Set(detail.target.song_ids ?? []);
    const change = (item: MediaItem) => {
      if (item.media_type !== "track" || !(uris.has(item.uri) || (item.song_id && ids.has(item.song_id)))) return item;
      const tags = new Set((item.tags ?? []).filter((id) => !detail.remove.includes(id)));
      detail.add.forEach((id) => tags.add(id));
      return { ...item, tags: [...tags] };
    };
    const apply = (items: MediaItem[]) => items.map(change);
    if (this._items) this._items = apply(this._items);
    if (this._found) {
      const found = this._found;
      this._found = Object.fromEntries(SEARCH_ORDER.map((type) => [type, apply(found[type] ?? [])])) as SearchResult;
    }
    this._stack = this._stack.map((detail) => ({ ...detail, tracks: detail.tracks ? apply(detail.tracks) : null }));
    if (this._discover) this._discover = { ...this._discover, rows: this._discover.rows.map((row) => ({ ...row, items: apply(row.items) })) };
  }

  /** The way into the rating window: a small star or heart that shows the rating. */
  private _rateButton(t: Translate, item: MediaItem, small: boolean): TemplateResult {
    const stars = this.snapshot?.settings.rating_mode === "stars";
    const rated = stars ? item.rating !== null && item.rating !== undefined : item.favorite;
    const symbol = icon(stars ? (rated ? "star" : "starOutline") : rated ? "heart" : "heartOutline");
    const label = t("rate_song", { title: item.title });
    const open = () => this._rateWindow(item);
    if (small) {
      return html`<button class="icon-btn ${rated ? "rated" : ""}" aria-label=${label} title=${t("rate")} @click=${open}>${symbol}</button>`;
    }
    return html`<button class="rate-btn ${rated ? "rated" : ""}" aria-label=${label} @click=${open}>
      ${symbol}<span>${stars && rated ? (item.rating! / 20).toLocaleString(this.hass?.language) : t("rate")}</span>
    </button>`;
  }

  /**
   * A list of rows that keeps each row's element while the list changes, so only new rows fade in and the
   * others glide. A track that is twice in a playlist gets a key of its own each time.
   */
  private _rows(t: Translate, items: MediaItem[], showLibrary: boolean) {
    const seen = new Map<string, number>();
    const keyed = items.map((item) => {
      const count = seen.get(item.uri) ?? 0;
      seen.set(item.uri, count + 1);
      return { item, key: count ? `${item.uri}#${count}` : item.uri };
    });
    // Versions of one title that follow each other fold into the first, which opens to show the others
    const entries: { item: MediaItem; key: string; fold: RowFold }[] = [];
    for (let at = 0; at < keyed.length; ) {
      const first = keyed[at];
      const titleId = first.item.media_type === "track" && (first.item.versions ?? 1) > 1 && (first.item.title_id ?? 0) > 0 ? first.item.title_id : null;
      let end = at + 1;
      if (titleId !== null) while (end < keyed.length && keyed[end].item.media_type === "track" && keyed[end].item.title_id === titleId) end += 1;
      if (end - at < 2) {
        entries.push({ ...first, fold: {} });
        at += 1;
        continue;
      }
      const group = `${titleId}|${first.key}`;
      const open = this._expanded.has(group);
      entries.push({ ...first, fold: { group, hidden: end - at - 1, open } });
      if (open) for (let other = at + 1; other < end; other += 1) entries.push({ ...keyed[other], fold: { sub: true } });
      at = end;
    }
    return repeat(
      entries,
      (entry) => entry.key,
      (entry, index) => this._renderRow(t, entry.item, showLibrary, index, entry.key, entry.fold),
    );
  }

  private _toggleGroup(group: string): void {
    const expanded = new Set(this._expanded);
    if (expanded.has(group)) expanded.delete(group);
    else expanded.add(group);
    this._expanded = expanded;
  }

  /** Grey rows in the shape of the real ones while a list loads. */
  private _renderSkeleton(count = 8): TemplateResult {
    return html`<div class="list" aria-busy="true">
      ${Array.from({ length: count }, () => html`<div class="skeleton"><i></i><span><b></b><b></b></span></div>`)}
    </div>`;
  }

  /**
   * What swiping a row offers. To the right it goes into the queue: a full swipe to the end or next, as set
   * on this device. To the left it goes out of the library, for songs and albums that are in it.
   */
  private _swipe(t: Translate, item: MediaItem, own = false): { start: SwipeAction[]; end: SwipeAction[] } {
    // In an own playlist a song goes out of the playlist instead; one no service can play only goes out
    const removable = !own && (item.media_type === "track" || item.media_type === "album") && item.in_library;
    const playable = item.media_type !== "track" || !!item.uri;
    const right = this._prefs.library_swipe_right;
    const asks = this._prefs.confirm_library_remove;
    const key = `${this.hass?.language}|${right}|${removable}|${asks}|${own}|${playable}`;
    let cached = this._swipeCache.get(key);
    if (!cached) {
      const next: SwipeAction = { id: "next", label: t("play_next"), icon: "playNext", tone: right === "next" ? "accent" : "muted" };
      const end: SwipeAction = { id: "end", label: t("add_end"), icon: "addEnd", tone: right === "end" ? "accent" : "muted" };
      const play: SwipeAction = { id: "play", label: t("play_now"), icon: "play", tone: "muted" };
      const more: SwipeAction = { id: "more", label: t("more_actions"), icon: "more", tone: "muted" };
      const unlist: SwipeAction = { id: "unlist", label: t("pl_remove_song"), icon: "minus", tone: "danger" };
      cached = {
        start: !playable ? [] : right === "next" ? [next, end, play] : [end, next, play],
        end: own ? (playable ? [unlist, more] : [unlist]) : removable ? [{ id: "remove", label: t("remove"), icon: "libRemove", tone: "danger", leaves: !asks }, more] : [more],
      };
      this._swipeCache.set(key, cached);
    }
    return cached;
  }

  private _swiped(item: MediaItem, id: string, row: MixtapeSwipe): void {
    if (id === "more") this._menu(item);
    else if (id === "unlist") void this._unlist(item);
    else if (id === "remove") this._askRemove(item, row);
    else void this._add(item, id as Mode, false, row);
  }

  private _renderConfirm(t: Translate): TemplateResult | typeof nothing {
    const item = this._confirm ?? this._lastConfirm;
    if (!item) return nothing;
    const run = this._confirmRun;
    if (run)
      return html`<div class="confirm" role="alertdialog">
        <span>${t("replace_question")}</span>
        <span class="buttons">
          <button class="pill primary" @click=${() => this._playRun(item, run, false)}>${t("replace")}</button>
          <button class="pill" @click=${() => this._playRun(item, run, true)}>${t("after_this")}</button>
          <button class="pill quiet" @click=${() => (this._confirm = null)}>${t("cancel")}</button>
        </span>
      </div>`;
    return html`<div class="confirm" role="alertdialog">
      <span>${t("replace_question")}</span>
      <span class="buttons">
        <button class="pill primary" @click=${() => this._add(item, "play", true, null, this._confirmShuffle)}>${t("replace")}</button>
        <button class="pill" @click=${() => this._add(item, "next", false, null, this._confirmShuffle)}>${t("rather_next")}</button>
        <button class="pill quiet" @click=${() => (this._confirm = null)}>${t("cancel")}</button>
      </span>
    </div>`;
  }

  private _renderRemoving(t: Translate): TemplateResult | typeof nothing {
    const item = this._removing?.item ?? this._lastRemoving;
    if (!item) return nothing;
    return html`<div class="confirm" role="alertdialog">
      <span>${t("remove_library_question", { title: title(item) })}</span>
      <span class="buttons">
        <button class="pill danger" @click=${() => this._confirmRemove()}>${icon("libRemove")}<span>${t("remove")}</span></button>
        <button class="pill quiet" @click=${() => (this._removing = null)}>${t("cancel")}</button>
      </span>
    </div>`;
  }

  // ---------------------------------------------------------------- actions

  private _choose(category: Category): void {
    this._endSelect();
    this._category = category;
    this._open = null;
    lsSet(STORE_CATEGORY, category);
  }

  private _back(): void {
    this._endSelect();
    this._renaming = null;
    this._deleting = false;
    this._scrollTo = this._scrolls.pop() ?? 0;
    this._navDir = -1;
    this._stack = this._stack.slice(0, -1);
    this._open = null;
  }

  /**
   * A tap on a row. Albums, playlists and artists open. A song opens its actions; where they show
   * anyway, the tap brings up everything else that can be done with it.
   */
  private _tap(item: MediaItem, key: string): void {
    const tap = this._prefs.library_tap;
    if (item.media_type !== "track") void this._enter(item);
    else if (tap === "from") this._playFrom(item);
    else if (tap !== "actions") void this._add(item, tap);
    else if (this._wide) this._menu(item);
    else this._open = this._open === key ? null : key;
  }

  /** Put something into the queue. Playing at once asks first while music runs. */
  private async _add(item: MediaItem, mode: Mode, confirmed = false, row?: MixtapeSwipe | null, shuffle = false): Promise<void> {
    const t = translator(this.hass);
    const player = this.player;
    if (!player || !this.hass) return this._toast(t("need_player"));
    const versions = hasVersions(item);
    if (versions && mode === "play") {
      // Which version plays: the player asks, or plays the one that always plays
      this._confirm = null;
      this._open = null;
      return this._sheet({ kind: "versions", item, mode: "play" });
    }
    if (mode === "play" && this.playing && !confirmed && this._prefs.confirm_replace) {
      this._confirm = item;
      this._confirmShuffle = shuffle;
      this._confirmRun = null;
      return;
    }
    this._confirm = null;
    let uri = item.uri;
    if (versions) {
      // Into the queue goes the version the title draws: the preferred one, or one by its stars
      try {
        const chosen = await this.hass.callWS<{ song_id: number; uri: string | null }>({ type: "cloudless_mixtape/title/choose", song_id: item.song_id });
        if (chosen?.uri) uri = chosen.uri;
      } catch {
        // The row's own version then
      }
    }
    let result: { item_ids?: string[] } | null;
    try {
      result = await this.hass.callWS<{ item_ids?: string[] } | null>({
        type: "cloudless_mixtape/queue/add",
        player_id: player.player_id,
        uris: [uri],
        mode,
        ...(shuffle ? { shuffle: true } : {}),
      });
    } catch (err) {
      return this._fail(err);
    }
    this._open = null;
    flash(row ?? this._rowOf(item.uri));
    this.dispatchEvent(new CustomEvent("mx-queued", { detail: { mode }, bubbles: true, composed: true }));
    const ids = result?.item_ids ?? [];
    const undo =
      mode !== "play" && ids.length
        ? async () => {
            try {
              for (const id of ids) await this.hass!.callWS({ type: "cloudless_mixtape/queue/remove", player_id: player.player_id, item_id: id });
              this._toast(t("removed", { title: item.title }));
            } catch (err) {
              this._fail(err);
            }
          }
        : undefined;
    this._toast(
      t(shuffle ? "shuffle_playing" : mode === "play" ? "playing_now" : mode === "next" ? "moved_next" : "added_end", { title: item.title }),
      undo,
    );
  }

  /** Whether a song stands in a list that can play on from it, not in search results or suggestions. */
  private _listed(item: MediaItem): boolean {
    return item.media_type === "track" && (this._stack.length > 0 || (!this._searching && this._category === "track"));
  }

  /** The list a song stands in, from that song on: the tracks of the library, or of what is open. */
  private _runFrom(item: MediaItem): Run | null {
    if (item.media_type !== "track" || !item.uri) return null;
    const detail = this._stack[this._stack.length - 1];
    let list: MediaItem[] | null = null;
    if (detail) list = detail.item.media_type === "tag" && detail.tracks ? sortSongs(detail.tracks, this._sortOf("tag-songs")) : detail.tracks;
    else if (!this._searching && this._category === "track") list = this._items;
    const at = list?.indexOf(item) ?? -1;
    if (!list || at < 0) return null;
    return {
      items: list.slice(at).filter((entry) => entry.media_type === "track" && !!entry.uri && !this._ghosts.has(entry.uri)),
      more: !detail && this._more ? { args: { media_type: "track", favorite: this._favorites, ...this._sortArgs() }, offset: list.length } : null,
      titles: detail?.item.media_type !== "album" && detail?.item.media_type !== "playlist",
    };
  }

  /** Play the list on from a song. Asks first while music runs. Where there is no list, the song plays alone. */
  private _playFrom(item: MediaItem): void {
    const run = this._runFrom(item);
    if (!run) return void this._add(item, "play");
    if (!this.player) return this._toast(translator(this.hass)("need_player"));
    if (this.playing && this._prefs.confirm_replace) {
      this._confirm = item;
      this._confirmRun = run;
      return;
    }
    void this._playRun(item, run, false);
  }

  /** Bring a list into the queue: at once, or when the song that plays now is over. */
  private async _playRun(item: MediaItem, run: Run, after: boolean): Promise<void> {
    const t = translator(this.hass);
    const player = this.player;
    if (!player || !this.hass) return this._toast(t("need_player"));
    this._confirm = null;
    this._open = null;
    let songs = 0;
    try {
      const uris = run.items.map((entry) => entry.uri);
      // What the list has not loaded yet comes from the server, in the same order
      for (let more = run.more; more && uris.length < RUN_MAX; ) {
        const page: MediaPage = await this.hass.callWS<MediaPage>({ type: "cloudless_mixtape/library/list", ...more.args, limit: 200, offset: more.offset });
        uris.push(...page.items.map((entry) => entry.uri).filter((uri) => !!uri && !this._ghosts.has(uri)));
        more = page.more && page.items.length ? { args: more.args, offset: more.offset + page.items.length } : null;
      }
      const result = await this.hass.callWS<{ songs: number }>({
        type: "cloudless_mixtape/queue/play_from",
        player_id: player.player_id,
        uris: uris.slice(0, RUN_MAX),
        titles: run.titles,
        after,
      });
      songs = result.songs;
    } catch (err) {
      return this._fail(err);
    }
    flash(this._rowOf(item.uri));
    this.dispatchEvent(new CustomEvent("mx-queued", { detail: { mode: after ? "next" : "play" }, bubbles: true, composed: true }));
    this._toast(t(after ? "playing_after" : songs > 1 ? "playing_from" : "playing_now", { title: item.title, n: songs.toLocaleString(this.hass.language) }));
  }

  // ------------------------------------------------------- out of the library

  private _askRemove(item: MediaItem, row: MixtapeSwipe | null): void {
    if (this._prefs.confirm_library_remove) this._removing = { item, row };
    else void this._remove(item, row);
  }

  private _confirmRemove(): void {
    const removing = this._removing;
    this._removing = null;
    if (removing) void this._remove(removing.item, removing.row);
  }

  /**
   * Take a song or an album out of the library. Mixtape keeps what it knows. The row flies out to the side
   * and stays in place for a moment, marked, with an undo that takes it in again; then it folds away.
   */
  private async _remove(item: MediaItem, row: MixtapeSwipe | null): Promise<void> {
    if (!this.hass || this._ghosts.has(item.uri)) return;
    const element = row?.isConnected ? row : this._rowOf(item.uri);
    // A row that was swiped all the way is out already; one that asked first comes from its place
    if (element && !(row && row === element && !this._prefs.confirm_library_remove)) await element.flyOut(-1);
    this._setGhost(item.uri, { restoring: false });
    let result: { restore_uri?: string } | null;
    try {
      result = await this.hass.callWS<{ restore_uri?: string } | null>({ type: "cloudless_mixtape/library/remove", uri: item.uri });
    } catch (err) {
      this._dropGhost(item.uri);
      return this._fail(err);
    }
    this._setGhost(item.uri, { restoring: false, restore: result?.restore_uri ?? undefined });
    this._ghostTimers.set(
      item.uri,
      window.setTimeout(() => void this._vanish(item.uri), GHOST_MS),
    );
  }

  /** The moment is over: the marked row folds away, and the lists let go of the item. */
  private async _vanish(uri: string): Promise<void> {
    const ghost = this._ghosts.get(uri);
    if (!ghost || ghost.restoring) return;
    const rows = [...this.renderRoot.querySelectorAll<MixtapeSwipe>("cloudless-mixtape-swipe")].filter((row) => row.dataset.uri === uri);
    await Promise.all(rows.map((row) => row.vanish()));
    this._drop(uri);
    this._dropGhost(uri);
  }

  /** Take an item in again that was just removed. The row shows normal at once. */
  private async _undoRemove(item: MediaItem): Promise<void> {
    const ghost = this._ghosts.get(item.uri);
    if (!ghost?.restore || ghost.restoring || !this.hass) return;
    window.clearTimeout(this._ghostTimers.get(item.uri));
    this._setGhost(item.uri, { ...ghost, restoring: true });
    try {
      const added = await this.hass.callWS<{ uri?: string } | null>({ type: "cloudless_mixtape/library/add", uri: ghost.restore });
      this._dropGhost(item.uri);
      if (added?.uri && added.uri !== item.uri) this._patch(item.uri, { uri: added.uri, in_library: true });
    } catch (err) {
      this._setGhost(item.uri, { ...ghost, restoring: false });
      this._ghostTimers.set(
        item.uri,
        window.setTimeout(() => void this._vanish(item.uri), GHOST_MS),
      );
      this._fail(err);
    }
  }

  private _setGhost(uri: string, ghost: LibraryGhost): void {
    const ghosts = new Map(this._ghosts);
    ghosts.set(uri, ghost);
    this._ghosts = ghosts;
  }

  private _dropGhost(uri: string): void {
    window.clearTimeout(this._ghostTimers.get(uri));
    this._ghostTimers.delete(uri);
    if (!this._ghosts.has(uri)) return;
    const ghosts = new Map(this._ghosts);
    ghosts.delete(uri);
    this._ghosts = ghosts;
  }

  /** Take an item out of every list it is in. Returns where it was, to put it back there. */
  private _drop(uri: string): Places {
    const places: Places = { items: -1, found: null, stack: [] };
    const without = (items: MediaItem[]) => items.filter((entry) => entry.uri !== uri);
    if (this._items) {
      places.items = this._items.findIndex((entry) => entry.uri === uri);
      this._items = without(this._items);
    }
    if (this._found) {
      const found = this._found;
      const type = SEARCH_ORDER.find((media) => found[media]?.some((entry) => entry.uri === uri));
      if (type) {
        places.found = { type, index: found[type].findIndex((entry) => entry.uri === uri) };
        this._found = { ...found, [type]: without(found[type]) };
      }
    }
    this._stack = this._stack.map((detail, index) => {
      const tracks = detail.tracks?.findIndex((entry) => entry.uri === uri) ?? -1;
      const albums = detail.albums.findIndex((entry) => entry.uri === uri);
      places.stack[index] = { tracks, albums };
      return tracks < 0 && albums < 0 ? detail : { ...detail, tracks: detail.tracks ? without(detail.tracks) : null, albums: without(detail.albums) };
    });
    return places;
  }

  private _rowOf(uri: string): MixtapeSwipe | null {
    return [...this.renderRoot.querySelectorAll<MixtapeSwipe>("cloudless-mixtape-swipe")].find((row) => row.dataset.uri === uri) ?? null;
  }

  // -------------------------------------------------------- own playlists

  /** Read the open playlist again after a change, and let the list of playlists load anew. */
  private async _reloadDetail(patch: Partial<MediaItem> = {}): Promise<void> {
    this._listKey = "";
    const detail = this._stack[this._stack.length - 1];
    if (!detail || !this.hass) return;
    const item = { ...detail.item, ...patch };
    let tracks = detail.tracks;
    try {
      const found = await this.hass.callWS<{ tracks?: MediaItem[] }>({
        type: "cloudless_mixtape/library/open",
        media_type: item.media_type,
        item_id: item.item_id,
        provider: item.provider,
      });
      tracks = ownTracks(found.tracks ?? []);
    } catch (err) {
      this._fail(err);
    }
    // Only if the page is still open
    const now = this._stack[this._stack.length - 1];
    if (!now || now.item.uri !== item.uri) return;
    this._stack = [...this._stack.slice(0, -1), { ...now, item: { ...item, songs: tracks?.length ?? item.songs }, tracks }];
  }

  /** Change an own playlist; the page shows how it is afterwards. */
  private async _changePlaylist(item: MediaItem, changes: Record<string, unknown>, patch: Partial<MediaItem> = {}, done?: string): Promise<boolean> {
    if (!this.hass || this._plBusy) return false;
    this._plBusy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/playlists/change", playlist_id: Number(item.item_id), ...changes });
    } catch (err) {
      this._plBusy = false;
      this._fail(err);
      await this._reloadDetail();
      return false;
    }
    this._plBusy = false;
    if (done) this._toast(done);
    await this._reloadDetail(patch);
    return true;
  }

  private _startRename(item: MediaItem): void {
    this._renaming = item.title;
    this._deleting = false;
    this._focusRename = true;
  }

  private async _rename(event: Event, item: MediaItem): Promise<void> {
    event.preventDefault();
    const name = (this._renaming ?? "").trim();
    if (!name || name === item.title) return;
    const t = translator(this.hass);
    if (await this._changePlaylist(item, { name }, { title: name }, t("pl_renamed", { name }))) this._renaming = null;
  }

  private _setMirror(item: MediaItem, mirror: boolean): void {
    const t = translator(this.hass);
    void this._changePlaylist(item, { mirror }, { mirror }, t(mirror ? "pl_mirror_on" : "pl_mirror_off", { name: item.title }));
  }

  /** Share a playlist with all profiles or not, and let them change it or not. */
  private _setShared(item: MediaItem, change: { shared?: boolean; editable?: boolean }): void {
    const t = translator(this.hass);
    const local: Partial<MediaItem> = {
      ...(change.shared !== undefined ? { shared: change.shared } : {}),
      ...(change.editable !== undefined ? { others_edit: change.editable } : {}),
    };
    const done =
      change.shared !== undefined
        ? t(change.shared ? "pl_share_on" : "pl_share_off", { name: item.title })
        : t(change.editable ? "pl_others_edit_on" : "pl_others_edit_off", { name: item.title });
    void this._changePlaylist(item, change, local, done);
  }

  /** Take one song out of the open playlist, at its place. */
  private async _unlist(song: MediaItem): Promise<void> {
    const detail = this._stack[this._stack.length - 1];
    if (!detail || !isOwnPlaylist(detail.item) || song.position === undefined) return;
    this._open = null;
    const t = translator(this.hass);
    await this._changePlaylist(detail.item, { remove_positions: [song.position] }, {}, t("pl_removed_song", { title: trackTitle(song) }));
  }

  private async _deletePlaylist(item: MediaItem): Promise<void> {
    if (!this.hass || this._plBusy) return;
    const t = translator(this.hass);
    this._plBusy = true;
    try {
      await this.hass.callWS({ type: "cloudless_mixtape/playlists/delete", playlist_id: Number(item.item_id) });
    } catch (err) {
      this._fail(err);
      return;
    } finally {
      this._plBusy = false;
    }
    this._listKey = "";
    this._toast(t("pl_deleted", { name: item.title }));
    if (this._stack[this._stack.length - 1]?.item.uri === item.uri) this._back();
  }

  /** The handle of a song in an own playlist: dragging starts at once. */
  private _grip(event: PointerEvent): void {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const row = (event.currentTarget as HTMLElement).closest<HTMLElement>("cloudless-mixtape-swipe");
    const detail = this._stack[this._stack.length - 1];
    if (!row || !detail?.tracks || this._plBusy) return;
    event.preventDefault();
    event.stopPropagation();
    this._open = null;
    startDrag(
      {
        scroller: () => this.parentElement,
        rows: () => [...this.renderRoot.querySelectorAll<HTMLElement>("cloudless-mixtape-swipe.own-row")],
        drop: (_moved, from, to) => void this._movePlaylistSong(from, to),
      },
      row,
      event.pointerId,
      event.clientY,
    );
  }

  /** A song moved to a new place: the list shows it at once, and the playlist gets the whole new order. */
  private async _movePlaylistSong(from: number, to: number): Promise<void> {
    const detail = this._stack[this._stack.length - 1];
    if (!detail?.tracks) return;
    const tracks = [...detail.tracks];
    tracks.splice(to, 0, ...tracks.splice(from, 1));
    // Measured while the rows still sit where the drag left them, so they glide from there
    this._flipBefore = measure(this.renderRoot);
    this._stack = [...this._stack.slice(0, -1), { ...detail, tracks }];
    await this._changePlaylist(detail.item, { order: tracks.map((track) => Number(track.song_id ?? track.item_id)) });
  }

  // -------------------------------------------------------- rating and menu

  /** More for an item: into the library, into a playlist, onto another device. The player shows it. */
  private _menu(item: MediaItem): void {
    if (item.media_type === "track" && !item.uri) return;
    const from = this._listed(item) ? () => this._playFrom(item) : undefined;
    this.dispatchEvent(new CustomEvent("mx-sheet", { detail: { kind: "item", item, from }, bubbles: true, composed: true }));
  }

  /** Lists show the rating; it is changed in a small window the player opens. */
  private _rateWindow(item: MediaItem): void {
    const target: RatingItem = {
      song_id: item.song_id ?? null,
      uri: item.uri,
      title: title(item),
      artists: item.artists,
      image: item.image,
      rating: item.rating ?? null,
      favorite: item.favorite,
      tags: item.tags,
    };
    this.dispatchEvent(new CustomEvent("mx-sheet", { detail: { kind: "rate", target }, bubbles: true, composed: true }));
  }

  /** The library took an item: show it as such wherever it is listed. */
  markInLibrary(uri: string, libraryUri?: string): void {
    this._patch(uri, libraryUri ? { in_library: true, uri: libraryUri } : { in_library: true });
  }

  /** Songs of a title changed (rating, blocked, taken out): their rows follow, found by song. */
  patchSongs(patches: TitlePatch[]): void {
    const bySong = new Map(patches.map((patch) => [patch.song_id, patch.change]));
    const apply = (items: MediaItem[]) =>
      items.map((item) => {
        const change = item.song_id ? bySong.get(item.song_id) : undefined;
        return change ? { ...item, ...change } : item;
      });
    if (this._items) this._items = apply(this._items);
    if (this._found) {
      const found = this._found;
      this._found = Object.fromEntries(SEARCH_ORDER.map((type) => [type, apply(found[type] ?? [])])) as SearchResult;
    }
    this._stack = this._stack.map((detail) => ({ ...detail, tracks: detail.tracks ? apply(detail.tracks) : null }));
    if (this._discover) this._discover = { ...this._discover, rows: this._discover.rows.map((row) => ({ ...row, items: apply(row.items) })) };
  }

  /** A song was rated elsewhere: show it wherever it is listed. */
  patchSong(uri: string, change: Partial<MediaItem>): void {
    this._patch(uri, change);
  }

  private _patch(uri: string, change: Partial<MediaItem>): void {
    const apply = (items: MediaItem[]) => items.map((item) => (item.uri === uri ? { ...item, ...change } : item));
    if (this._items) this._items = apply(this._items);
    if (this._found) {
      const found = this._found;
      this._found = Object.fromEntries(SEARCH_ORDER.map((type) => [type, apply(found[type] ?? [])])) as SearchResult;
    }
    this._stack = this._stack.map((detail) => ({ ...detail, tracks: detail.tracks ? apply(detail.tracks) : null, albums: apply(detail.albums) }));
    if (this._discover) this._discover = { ...this._discover, rows: this._discover.rows.map((row) => ({ ...row, items: apply(row.items) })) };
  }

  private _fail(err: any): void {
    this._toast(translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
  }

  private _toast(text: string, undo?: () => void): void {
    this.dispatchEvent(new CustomEvent("mx-toast", { detail: { text, undo }, bubbles: true, composed: true }));
  }
}

/** An item that left the library and still shows for a moment. */
interface LibraryGhost {
  /** What takes it in again, once the library has answered. */
  restore?: string;
  /** Undo was asked for and runs. */
  restoring: boolean;
}

interface Places {
  items: number;
  found: { type: SearchType; index: number } | null;
  stack: { tracks: number; albums: number }[];
}

/** The small line under a card of the Discover view. */
function cardLine(t: Translate, item: MediaItem): string {
  if (item.media_type === "album") return [item.artists.join(", "), item.year].filter(Boolean).join(" · ");
  if (item.media_type === "artist") return t("cat_artist_one");
  if (item.media_type === "playlist") return item.owner || t("cat_playlist_one");
  return item.artists.join(", ");
}

/** One of the profile's own playlists in Mixtape, which it can rename, mirror, reorder and delete. */
function isOwnPlaylist(item: MediaItem): boolean {
  return item.media_type === "playlist" && item.provider === "mixtape";
}

/** Songs of an own playlist: one no service can play comes without a link. */
function ownTracks(tracks: MediaItem[]): MediaItem[] {
  return tracks.map((track) => (track.uri ? track : { ...track, uri: "" }));
}

function providerName(provider: string | undefined): string {
  if (!provider || provider === "library") return "";
  const domain = provider.split("--")[0];
  return PROVIDERS[domain] ?? "";
}

function title(item: MediaItem): string {
  return item.version ? `${item.title} (${item.version})` : item.title;
}

/** A song's name; its version shows as a mark beside it when Mixtape knows it. */
function trackTitle(item: MediaItem): string {
  return item.version && item.version_label ? item.title : title(item);
}

/** Whether a tag is shared, and whose it is when it is somebody else's. */
function tagLine(t: Translate, item: MediaItem): string {
  if (!item.shared) return "";
  return item.own === false && item.owner_name ? `${t("tag_shared")} · ${t("tag_of", { name: item.owner_name })}` : t("tag_shared");
}

function subtitle(item: MediaItem): string {
  if (item.media_type === "track") return item.artists.join(", ");
  if (item.media_type === "album") return [item.artists.join(", "), item.year].filter(Boolean).join(" · ");
  if (item.media_type === "playlist") return item.owner;
  return "";
}

if (!customElements.get("cloudless-mixtape-library")) customElements.define("cloudless-mixtape-library", MixtapeLibrary);
