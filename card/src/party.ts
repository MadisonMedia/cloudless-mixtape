// The party view: the whole screen for the song, what comes next and the code guests join with.
// Made for a television across the room, so everything is large and the controls stay hidden.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";

import { Ticker, livePosition } from "./clock";
import { translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import { shifted } from "./lyrics";
import { motion, motionStyles } from "./motion";
import "./party-panel";
import type { MixtapePartyPanel } from "./party-panel";
import { getPrefs, withDisplay } from "./prefs";
import { qrPath } from "./qr";
import { scriptData } from "./script";
import { storeFor } from "./store";
import { controls } from "./styles";
import type { CardConfig, Guest, Hass, HassEntity, PartyChange, PartyInfo, PartyLook, PlayerState, QueueData, QueueItem, Snapshot } from "./types";
import { accentOf } from "./util";

/** The address for guests runs out and the settings change: ask again this often. */
const ASK_MS = 30_000;
/** The controls go this long after the last key or movement. */
const CONTROLS_MS = 5_000;
/** A choice takes longer, and the settings close by themselves when nobody touches them any more. */
const QUESTION_MS = 20_000;
const PANEL_MS = 120_000;
/** So long a new request stands out in the list. */
const FRESH_MS = 9_000;
/** Against burn-in the sides change places, and in between everything moves a little. */
const SWAP_MS = 600_000;
/** Arrows, OK and the space bar bring the hidden controls; everything else keeps its meaning. */
const WAKE_KEYS = [13, 32, 37, 38, 39, 40];
const DRIFT_MS = 60_000;
const DRIFT: [number, number][] = [[0, 0], [1, 0.6], [0.4, -0.8], [-0.8, -0.4], [-1, 0.8], [0.2, 1]]; // prettier-ignore

export class MixtapeParty extends LitElement {
  @property({ attribute: false }) config: CardConfig = {};
  /** The media player to show while the party has none of its own. */
  @property() entity: string | null = null;

  @state() private _snapshot: Snapshot | null = null;
  @state() private _party: PartyInfo | null = null;
  @state() private _queue: QueueData | null = null;
  @state() private _accent: string | null = null;
  @state() private _now = Date.now();
  @state() private _awake = false;
  @state() private _swapped = false;
  @state() private _drift = 0;
  /** The view chosen by somebody who may not change the party: it counts on this screen alone. */
  @state() private _look: PartyLook | null = null;
  /** The song without lyrics: its cover shows instead, also with karaoke. */
  @state() private _wordless = "";
  /** What fills the queue behind the guests' requests: a preset, or null for requests alone. */
  @state() private _filler: number | null | undefined;
  @state() private _busy = false;
  /** The settings are open. */
  @state() private _panel = false;
  /** An offset of the lyrics just chosen here, until the integration reports it back. */
  @state() private _offset: number | null = null;
  /** The covers that are loaded: the one that shows, over the one before while it fades in. */
  @state() private _pictures: string[] = [];
  /** Requests that just came in. */
  @state() private _fresh = new Set<string>();
  @state() private _size: [number, number] = [window.innerWidth, window.innerHeight];
  /** Of the height, what the camera and the bars of a phone take, in pixels. */
  @state() private _unsafe = 0;
  @state() private _error = "";

  private _hass?: Hass;
  private _unsubscribe: (() => void) | null = null;
  private _timers: number[] = [];
  private _awakeTimer: number | undefined;
  private _queueKey = "";
  /** The queue did not come: tried again together with the party. */
  private _queueFailed = false;
  private _accentFor = "";
  private _pictureFor = "";
  /** The requests as last seen in the queue of a player. */
  private _wishes: { player: string; seen: Set<string> } | null = null;
  private _freshTimers: number[] = [];
  private _offsetTimer: number | undefined;
  private _lookBefore = "";
  private _coverBox: DOMRect | null = null;
  private _fitted = "";
  private _asked = 0;
  /** Where the rows of the list were before it changed, by their name. */
  private _rows: Map<string, { element: HTMLElement; box: DOMRect; thumb?: DOMRect }> | null = null;
  /** Requests to greet with the next drawing of the list. */
  private _greet = new Set<string>();
  private _songBefore = "";
  private _qrFor = "";
  private _qr: ReturnType<typeof qrPath> = null;
  private _fullscreen = false;
  private _wakeLock: { release(): Promise<void> } | null = null;
  private _previousFocus: Element | null = null;
  private _ticker = new Ticker(() => (this._now = Date.now()));

  static override styles = [
    controls,
    motionStyles,
    css`
      :host {
        position: fixed;
        inset: 0;
        z-index: 1001;
        display: block;
        overflow: hidden;
        outline: none;
        background: #101014;
        color: #fff;
        font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, "Roboto", system-ui, sans-serif));
        line-height: 1.2;
        user-select: none;
        -webkit-user-select: none;
        --mx-text: #fff;
        --mx-line: rgba(255, 255, 255, 0.14);
        --mx-on-accent: #101014;
        --mx-accent: hsl(252 85% 76%);
        --safe-top: 0px;
        --safe-right: 0px;
        --safe-bottom: 0px;
        --safe-left: 0px;
        animation: come 0.3s ease;
      }
      /* Room for the camera and the bars of a phone; the television's old engine knows nothing of it */
      @supports (top: env(safe-area-inset-top)) {
        :host {
          --safe-top: env(safe-area-inset-top, 0px);
          --safe-right: env(safe-area-inset-right, 0px);
          --safe-bottom: env(safe-area-inset-bottom, 0px);
          --safe-left: env(safe-area-inset-left, 0px);
        }
      }
      :host([lite]) {
        animation: none;
        --mx-motion: 0;
      }
      :host([asleep]) {
        cursor: none;
      }
      .backdrop {
        position: absolute;
        inset: -12%;
        background-size: cover;
        background-position: center;
        filter: blur(48px) saturate(1.4) brightness(0.36);
        transform: scale(1.1);
        animation: come calc(var(--mx-motion, 1) * 1.2s) ease;
      }
      .backdrop.plain {
        inset: 0;
        filter: none;
        transform: none;
        background: radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--mx-accent) 28%, transparent), transparent 60%), #121218;
      }
      .page {
        position: absolute;
        inset: 0;
        display: grid;
        grid-template-columns: minmax(0, 1fr) 48vmin;
        grid-template-rows: minmax(0, 1fr);
        grid-column-gap: 5.5vmin;
        padding: calc(6vmin + var(--safe-top)) calc(6vmin + var(--safe-right)) calc(6vmin + var(--safe-bottom)) calc(6vmin + var(--safe-left));
        transition:
          transform 3s ease,
          padding-top calc(var(--mx-motion, 1) * 0.4s) cubic-bezier(0.2, 0.8, 0.2, 1);
        --mx-lyrics-size: 6.4vmin;
      }
      .page.swap {
        grid-template-columns: 48vmin minmax(0, 1fr);
      }
      .page.tight {
        grid-template-columns: minmax(0, 1fr) 44vmin;
        --mx-lyrics-size: 5vmin;
      }
      .page.tight.swap {
        grid-template-columns: 44vmin minmax(0, 1fr);
      }
      .main,
      .side {
        grid-row: 1;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
      }
      .main {
        grid-column: 1;
        animation: come calc(var(--mx-motion, 1) * 0.5s) ease;
      }
      .side {
        grid-column: 2;
      }
      /* While the controls show, the list makes room for them */
      .keyed .side {
        padding-top: var(--keys);
      }
      .swap .main {
        grid-column: 2;
      }
      .swap .side {
        grid-column: 1;
      }

      /* The words of the song. Those marked data-fit shrink until they fit, see _fit() */
      [data-fit] {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      [data-fit].two {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        white-space: normal;
      }
      .name {
        flex: none;
        max-width: 100%;
        font-size: 7.4vmin;
        font-weight: 800;
        line-height: 1.2;
        letter-spacing: -0.03em;
        color: var(--mx-accent);
      }
      .title {
        flex: none;
        max-width: 100%;
        font-size: 6.4vmin;
        font-weight: 800;
        line-height: 1.12;
        letter-spacing: -0.03em;
      }
      .artist {
        flex: none;
        display: flex;
        align-items: center;
        max-width: 100%;
        margin-top: 0.8vmin;
        font-size: 3.5vmin;
        font-weight: 500;
        color: rgba(255, 255, 255, 0.75);
      }
      .artist > span:first-child {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .wish {
        flex: none;
        display: flex;
        align-items: center;
        margin-left: 2vmin;
        font-size: 0.8em;
        font-weight: 700;
        color: var(--mx-accent);
      }
      .wish .ic {
        width: 1.3em;
        height: 1.3em;
        margin-right: 0.3em;
      }
      .cover {
        flex: none;
        position: relative;
        display: grid;
        place-items: center;
        width: 50vmin;
        height: 50vmin;
        border-radius: 2.4vmin;
        overflow: hidden;
        background: rgba(255, 255, 255, 0.08);
        box-shadow: 0 1.5vmin 5vmin rgba(0, 0, 0, 0.45);
        transform-origin: 0 0;
      }
      .cover .ic {
        width: 36%;
        height: 36%;
        opacity: 0.5;
      }
      .cover img {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        object-fit: cover;
        animation: cover-in calc(var(--mx-motion, 1) * 0.9s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .bar {
        flex: none;
        width: 100%;
        height: 0.8vmin;
        margin-top: 2.6vmin;
        border-radius: 1vmin;
        background: rgba(255, 255, 255, 0.2);
        overflow: hidden;
      }
      .bar div {
        height: 100%;
        border-radius: 1vmin;
        background: var(--mx-accent);
        transform-origin: left center;
      }
      cloudless-mixtape-lyrics {
        flex: 1 1 0;
        min-width: 0;
        min-height: 0;
      }
      cloudless-mixtape-lyrics[brief] {
        flex: none;
        margin-top: 3vmin;
        font-size: 4.6vmin;
      }
      .rest {
        flex: 1;
      }

      /* Cover: the song beside its words */
      .cover-look .name {
        margin-bottom: 3vmin;
      }
      .duo {
        flex: 1;
        display: flex;
        min-height: 0;
      }
      .now {
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 50vmin;
        min-width: 0;
      }
      .named .now {
        justify-content: flex-start;
      }
      .now .title {
        margin-top: 3vmin;
      }
      .duo cloudless-mixtape-lyrics {
        margin-left: 6vmin;
        --mx-lyrics-size: 4.7vmin;
      }
      .alone .name {
        text-align: center;
      }
      .alone .now {
        align-items: center;
        justify-content: center;
        width: 100%;
        text-align: center;
      }
      .alone .cover {
        width: 54vmin;
        height: 54vmin;
      }
      .alone .bar {
        width: 54vmin;
        max-width: 100%;
      }
      .tight .cover {
        width: 44vmin;
        height: 44vmin;
      }
      .tight .now {
        width: 100%;
      }

      /* Karaoke and stage: the song above, small or large, and its words over the whole width */
      .head {
        flex: none;
        display: flex;
        align-items: center;
      }
      .head .about {
        flex: 1;
        min-width: 0;
        margin-left: 2.6vmin;
      }
      .head + .bar {
        margin-bottom: 1.4vmin;
      }
      .karaoke-look .cover {
        width: 12vmin;
        height: 12vmin;
        border-radius: 1.4vmin;
      }
      .karaoke-look .title {
        font-size: 4.6vmin;
      }
      .karaoke-look .artist {
        font-size: 3vmin;
      }
      .karaoke-look .name {
        flex: 0 1 auto;
        max-width: 55%;
        margin-left: 4vmin;
      }
      .stage-look .cover {
        width: 32vmin;
        height: 32vmin;
      }
      .stage-look .about {
        margin-left: 4vmin;
      }
      .stage-look .title {
        margin-top: 1vmin;
        font-size: 14vmin;
        line-height: 1.08;
        letter-spacing: -0.045em;
      }

      /* Poster: the cover as large as the screen allows, everything else on it */
      .art {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: calc(100% - 46vmin);
        overflow: hidden;
        -webkit-mask-image: linear-gradient(90deg, #000 72%, transparent);
        mask-image: linear-gradient(90deg, #000 72%, transparent);
      }
      .art.swap {
        left: auto;
        right: 0;
        -webkit-mask-image: linear-gradient(270deg, #000 72%, transparent);
        mask-image: linear-gradient(270deg, #000 72%, transparent);
      }
      .art div {
        position: absolute;
        inset: 0;
        background-size: cover;
        background-position: center;
        animation: come calc(var(--mx-motion, 1) * 1.2s) ease;
      }
      .art .shade {
        animation: none;
        background: linear-gradient(rgba(10, 8, 16, 0.5), transparent 26%, transparent 34%, rgba(10, 8, 16, 0.9) 82%);
      }
      .poster-look .name {
        color: #fff;
      }
      .poster-look .title {
        font-size: 16vmin;
        line-height: 1.08;
        letter-spacing: -0.05em;
      }
      .poster-look .artist {
        font-size: 4.2vmin;
        color: rgba(255, 255, 255, 0.85);
      }

      /* What comes next, and the way in */
      h2 {
        flex: none;
        display: flex;
        align-items: center;
        height: 4.6vmin;
        margin: 0;
        font-size: 2.6vmin;
        font-weight: 700;
      }
      .entry + h2 {
        margin-top: 2vmin;
      }
      h2 .ic {
        width: 3vmin;
        height: 3vmin;
        margin-right: 1.2vmin;
        color: var(--mx-accent);
      }
      .entry {
        flex: none;
        display: flex;
        align-items: center;
        position: relative;
        height: 7.5vmin;
        margin: 0 -1.2vmin;
        padding: 0 1.2vmin;
        border-radius: 1.4vmin;
        overflow: hidden;
        transition: color calc(var(--mx-motion, 1) * 0.9s) ease;
      }
      .entry > * {
        position: relative;
      }
      /* The colour of a new request comes and goes on a sheet of its own, and light runs over it */
      .entry::before {
        content: "";
        position: absolute;
        inset: 0;
        background: var(--mx-accent);
        opacity: 0;
        transform: scaleX(0.7);
        transform-origin: left center;
        transition:
          opacity calc(var(--mx-motion, 1) * 0.9s) ease,
          transform calc(var(--mx-motion, 1) * 0.9s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .entry::after {
        content: "";
        position: absolute;
        top: 0;
        bottom: 0;
        left: 0;
        width: 40%;
        background: linear-gradient(100deg, transparent, rgba(255, 255, 255, 0.55), transparent);
        opacity: 0;
      }
      .entry.fresh {
        z-index: 1;
        color: var(--mx-on-accent);
      }
      .entry.fresh::before {
        opacity: 1;
        transform: none;
      }
      .entry.fresh::after {
        animation: shine calc(var(--mx-motion, 1) * 3.6s) ease-in-out 0.5s 2;
      }
      .entry.fresh .thumb {
        animation: beat calc(var(--mx-motion, 1) * 0.9s) ease-in-out 0.6s 3;
      }
      .thumb {
        flex: none;
        display: grid;
        place-items: center;
        width: 6vmin;
        height: 6vmin;
        border-radius: 0.8vmin;
        object-fit: cover;
        background: rgba(255, 255, 255, 0.08);
      }
      .thumb .ic {
        width: 3.4vmin;
        height: 3.4vmin;
        opacity: 0.5;
      }
      .words {
        flex: 1;
        min-width: 0;
        margin-left: 1.9vmin;
      }
      .words div {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .song {
        font-size: 2.8vmin;
        font-weight: 700;
      }
      .by {
        margin-top: 0.2vmin;
        font-size: 2.2vmin;
        color: rgba(255, 255, 255, 0.68);
      }
      /* Two lines in the place of one: who sings it, and above that what is new */
      .words .by {
        height: 1.25em;
        line-height: 1.25;
        transition: color calc(var(--mx-motion, 1) * 0.9s) ease;
      }
      .by.told div {
        transform: translateY(-100%);
        transition: transform calc(var(--mx-motion, 1) * 0.7s) cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      .by.told div:first-child {
        font-weight: 700;
      }
      .fresh .by {
        color: inherit;
      }
      .fresh .by.told div {
        transform: none;
      }
      /* What leaves the list, on its way out */
      .leaving {
        position: absolute;
        inset: 0;
        overflow: hidden;
        pointer-events: none;
      }
      .leaving > * {
        position: absolute;
        margin: 0;
        transform-origin: 0 0;
      }
      .spark {
        width: 1.1vmin;
        height: 1.1vmin;
        border-radius: 50%;
        background: var(--mx-accent);
      }
      .entry > .ic {
        width: 3.2vmin;
        height: 3.2vmin;
        margin-left: 1.4vmin;
        color: var(--mx-accent);
      }
      .entry.fresh > .ic {
        color: inherit;
      }
      .join {
        flex: none;
        display: flex;
        align-items: center;
        margin-top: auto;
      }
      .code {
        flex: none;
        display: block;
        border-radius: 1.4vmin;
        background: #fff;
      }
      .invite {
        min-width: 0;
        margin-left: 2.6vmin;
        font-size: 3vmin;
        font-weight: 700;
        line-height: 1.25;
        overflow-wrap: anywhere;
      }
      .join.big {
        margin-bottom: auto;
      }
      .join.wide .invite {
        margin-left: 2vmin;
        font-size: 2.6vmin;
      }
      .hint {
        margin-top: 2vmin;
        font-size: 3vmin;
        color: rgba(255, 255, 255, 0.7);
      }

      /* The party has not begun: what plays between the requests, and off it goes */
      .begin {
        justify-content: center;
      }
      .begin h2 {
        height: auto;
        margin: 4vmin 0 1.6vmin;
      }
      .invite-title {
        font-size: 5vmin;
        font-weight: 800;
      }
      .options {
        display: flex;
        flex-wrap: wrap;
        margin: -0.8vmin;
      }
      .options button,
      .go {
        max-width: 100%;
        min-height: 44px;
        padding: 1.4vmin 3vmin;
        border-radius: 6vmin;
        font-size: 2.6vmin;
        font-weight: 700;
        background: rgba(255, 255, 255, 0.14);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .options button {
        margin: 0.8vmin;
      }
      .options button.on {
        background: rgba(255, 255, 255, 0.9);
        color: #101014;
      }
      .go {
        margin-top: 4vmin;
        padding: 2vmin 5vmin;
        font-size: 3.4vmin;
        background: var(--mx-accent);
        color: var(--mx-on-accent);
      }
      .begin button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }

      /* An upright screen: one above the other */
      .page.upright {
        display: flex;
        flex-direction: column;
      }
      .upright .main {
        flex: 1;
      }
      .upright .side {
        flex: none;
        margin-top: 4vmin;
      }
      /* A phone is held in the hand but small: larger rows than its width would give. See _renderRows() */
      .upright h2 {
        height: 5.8vmin;
        font-size: 3.4vmin;
      }
      .upright .entry + h2 {
        margin-top: 2.5vmin;
      }
      .upright .entry {
        height: 9.4vmin;
      }
      .upright .thumb {
        width: 7.6vmin;
        height: 7.6vmin;
      }
      .upright .song {
        font-size: 3.7vmin;
      }
      .upright .by {
        font-size: 3vmin;
      }
      .upright .karaoke-look .wish {
        display: none;
      }
      .upright .join {
        margin-top: 3vmin;
      }
      .upright .now {
        justify-content: center;
      }
      .art.upright {
        right: 0;
        bottom: 34%;
        width: 100%;
        -webkit-mask-image: linear-gradient(#000 76%, transparent);
        mask-image: linear-gradient(#000 76%, transparent);
      }

      .keys {
        position: absolute;
        top: calc(6vmin + var(--safe-top));
        right: calc(6vmin + var(--safe-right));
        display: flex;
        transition:
          opacity 0.25s ease,
          visibility 0s;
      }
      .keys.swap {
        right: auto;
        left: calc(6vmin + var(--safe-left));
      }
      :host([asleep]) .keys {
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.6s ease,
          visibility 0s linear 0.6s;
      }
      .keys button {
        display: grid;
        place-items: center;
        width: calc(var(--keys) - 16px);
        height: calc(var(--keys) - 16px);
        margin-right: 12px;
        border-radius: 50%;
        background: rgba(255, 255, 255, 0.14);
      }
      .keys button:last-child {
        margin-right: 0;
      }
      .keys button:focus-visible {
        outline: 4px solid #fff;
        outline-offset: 3px;
      }
      .keys .ic {
        width: 30px;
        height: 30px;
      }
      @media (max-width: 560px), (max-height: 560px) {
        .keys button {
          margin-right: 6px;
        }
        .keys .ic {
          width: 24px;
          height: 24px;
        }
      }
      @keyframes come {
        from {
          opacity: 0;
        }
      }
      @keyframes cover-in {
        from {
          opacity: 0;
          transform: scale(1.08);
        }
      }
      @keyframes shine {
        0% {
          opacity: 1;
          transform: translateX(-100%);
        }
        40% {
          opacity: 1;
          transform: translateX(260%);
        }
        100% {
          opacity: 0;
          transform: translateX(260%);
        }
      }
      @keyframes beat {
        50% {
          transform: scale(1.1);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        :host {
          animation: none;
        }
        .page {
          transition: none;
        }
      }
    `,
  ];

  // ------------------------------------------------------------- lifecycle

  set hass(hass: Hass | undefined) {
    const old = this._hass;
    this._hass = hass;
    if (!hass) return;
    if (this.isConnected) this._connect();
    const id = this._player?.entity_id ?? this.entity;
    // Home Assistant hands over a new object on every change anywhere in the house
    if (!old || old.language !== hass.language || (id && old.states[id] !== hass.states[id])) this.requestUpdate();
  }

  get hass(): Hass | undefined {
    return this._hass;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.setAttribute("role", "dialog");
    this.setAttribute("aria-modal", "true");
    this.setAttribute("aria-label", translator(this._hass)("party_view"));
    this.setAttribute("asleep", "");
    this.toggleAttribute("lite", this._lite);
    this.tabIndex = -1;
    this._previousFocus = document.activeElement;
    window.addEventListener("keydown", this._onKey, true);
    this.addEventListener("pointermove", this._wake);
    this.addEventListener("pointerdown", this._wake);
    document.addEventListener("fullscreenchange", this._onFullscreen);
    document.addEventListener("visibilitychange", this._onVisible);
    window.addEventListener("resize", this._onResize);
    this._onResize();
    const started = Date.now();
    this._timers = [
      window.setInterval(() => void this._ask(), ASK_MS),
      window.setInterval(() => {
        if (!this._guard) return;
        this._drift = (this._drift + 1) % DRIFT.length;
        this._swapped = Math.floor((Date.now() - started) / SWAP_MS) % 2 === 1;
      }, DRIFT_MS),
    ];
    this._connect();
    void this._ask();
    void this._keepScreenOn();
    this._fillScreen();
    this.focus({ preventScroll: true });
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("keydown", this._onKey, true);
    this.removeEventListener("pointermove", this._wake);
    this.removeEventListener("pointerdown", this._wake);
    document.removeEventListener("fullscreenchange", this._onFullscreen);
    document.removeEventListener("visibilitychange", this._onVisible);
    window.removeEventListener("resize", this._onResize);
    this._timers.forEach((timer) => window.clearInterval(timer));
    this._freshTimers.forEach((timer) => window.clearTimeout(timer));
    window.clearTimeout(this._awakeTimer);
    this._ticker.stop();
    this._unsubscribe?.();
    this._unsubscribe = null;
    void this._wakeLock?.release().catch(() => undefined);
    this._wakeLock = null;
    if (this._fullscreen && document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    this.dispatchEvent(new CustomEvent("mx-closed"));
    if (this._previousFocus instanceof HTMLElement) this._previousFocus.focus?.();
  }

  close(): void {
    this.remove();
  }

  private _connect(): void {
    if (this._unsubscribe || !this._hass) return;
    const store = storeFor(this._hass);
    const take = () => (this._snapshot = scriptData(store.snapshot, getPrefs().script));
    this._unsubscribe = store.subscribe(take);
    take();
  }

  private async _ask(): Promise<void> {
    if (!this._hass || document.hidden) return;
    const asked = ++this._asked;
    if (this._queueFailed) {
      this._queueKey = "";
      this.requestUpdate();
    }
    try {
      const party = await this._hass.callWS<PartyInfo | null>({ type: "cloudless_mixtape/party", watching: true });
      if (asked === this._asked) this._party = party;
    } catch (err: any) {
      // An older integration knows no party. After a mere hiccup the last answer holds.
      if (asked === this._asked && err?.code === "unknown_command") this._party = null;
    }
  }

  private _onResize = (): void => {
    this._size = [window.innerWidth, window.innerHeight];
    const style = getComputedStyle(this);
    this._unsafe = ["--safe-top", "--safe-bottom"].reduce((sum, name) => sum + (parseFloat(style.getPropertyValue(name)) || 0), 0);
  };

  /** The height the controls take from the list, in pixels. */
  private get _keys(): number {
    return Math.min(...this._size) <= 560 ? 60 : 78;
  }

  /** The controls show, over the list that makes room for them. */
  private get _keyed(): boolean {
    return this._awake && !this._panel;
  }

  private get _swap(): boolean {
    return this._swapped && this._guard && this._shape !== "upright";
  }

  /** "upright", "tight" for a screen like a tablet's, or nothing for a wide one. */
  private get _shape(): "" | "tight" | "upright" {
    const ratio = this._size[0] / Math.max(1, this._size[1]);
    return ratio < 1 ? "upright" : ratio < 1.56 ? "tight" : "";
  }

  /** A browser fills the screen when it may; the app and the television do so anyway. */
  private _fillScreen(): void {
    if (this._hass?.mixtape_app || !document.fullscreenEnabled || document.fullscreenElement) return;
    this.requestFullscreen?.().then(
      () => (this._fullscreen = true),
      () => undefined,
    );
  }

  private _onFullscreen = (): void => {
    if (this._fullscreen && !document.fullscreenElement) this.close();
  };

  private async _keepScreenOn(): Promise<void> {
    try {
      const lock = await (navigator as any).wakeLock?.request("screen");
      if (this.isConnected) this._wakeLock = lock ?? null;
      else void lock?.release();
    } catch {
      /* the device decides */
    }
  }

  private _onVisible = (): void => {
    if (document.hidden) return;
    void this._ask();
    void this._keepScreenOn();
  };

  // -------------------------------------------------------------- controls

  private _wake = (): void => {
    const asleep = !this._awake;
    this._awake = true;
    window.clearTimeout(this._awakeTimer);
    this._awakeTimer = window.setTimeout(() => {
      this._awake = false;
      this._shutPanel();
      // A hidden button must not be pressed by accident
      this.focus({ preventScroll: true });
    }, this._panel ? PANEL_MS : this._closed ? QUESTION_MS : CONTROLS_MS);
    if (asleep) this._error = "";
  };

  private _openPanel = (): void => {
    this._panel = true;
    this._error = "";
    this._wake();
  };

  private _closePanel = (): void => {
    this._error = "";
    this._shutPanel(() => {
      this._wake();
      this._focusOn(".keys .gear");
    });
  };

  /** The settings slide out the way they came. */
  private _shutPanel(then?: () => void): void {
    const panel = this.renderRoot.querySelector<MixtapePartyPanel>("cloudless-mixtape-party-panel");
    const shut = () => {
      this._panel = false;
      then?.();
    };
    if (!panel || !motion(this)) return shut();
    const away = `translateX(${this._swap ? -40 : 40}px)`;
    const leave = panel.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 0, transform: away },
      ],
      { duration: 200, easing: "ease-in", fill: "forwards" },
    );
    leave.onfinish = shut;
  }

  /** For the whole party, or on this screen alone for those who may not change it. */
  private _chooseLook(view: PartyLook): void {
    this._wordless = "";
    if (this._party?.can_manage && this._party.view) void this._setUp({ view });
    else this._look = view;
  }

  /** Change the party and show it at once. Presses may follow each other faster than the answers. */
  private async _setUp(change: PartyChange): Promise<void> {
    if (!this._hass || !this._party) return;
    this._asked += 1;
    this._party = { ...this._party, ...change };
    this._error = "";
    this._wake();
    try {
      await this._hass.callWS({ type: "cloudless_mixtape/party/settings", ...change });
    } catch (err: any) {
      this._error = translator(this._hass)("failed", { detail: err?.message ?? String(err) });
    }
    await this._ask();
  }

  private get _lyricsOffset(): number {
    return this._offset ?? this._player?.lyrics_offset ?? 0;
  }

  private _shiftLyrics(presses: number): void {
    const player = this._player?.player_id;
    if (!player) return;
    const seconds = shifted(this._lyricsOffset, presses);
    this._offset = seconds;
    this._error = "";
    this._wake();
    // Several presses in a row send one value
    window.clearTimeout(this._offsetTimer);
    this._offsetTimer = window.setTimeout(async () => {
      try {
        await this._hass?.callWS({ type: "cloudless_mixtape/lyrics/offset", player_id: player, seconds });
      } catch (err: any) {
        if (this._offset === seconds) this._offset = null;
        this._error = translator(this._hass)("failed", { detail: err?.message ?? String(err) });
      }
    }, 600);
  }

  private _focusOn(selector: string): void {
    void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(selector)?.focus());
  }

  private _start = async (): Promise<void> => {
    const player = this._player;
    if (!player) return;
    const preset = player.rotation ? null : this._chosenFiller;
    await this._change({ type: "cloudless_mixtape/party/start", player_id: player.player_id, preset });
  };

  private _end = async (): Promise<void> => {
    await this._change({ type: "cloudless_mixtape/party/end" });
    if (this._error) return;
    this._shutPanel();
    this.focus({ preventScroll: true });
  };

  /** Start or end the party, then see how it stands: it may have begun although the music did not. */
  private async _change(message: { type: string; [key: string]: unknown }): Promise<void> {
    if (!this._hass || this._busy) return;
    this._busy = true;
    this._error = "";
    try {
      await this._hass.callWS(message);
    } catch (err: any) {
      const t = translator(this._hass);
      this._error = err?.code === "party_missing" ? t("party_missing") : t("failed", { detail: err?.message ?? String(err) });
    }
    await this._ask();
    this._busy = false;
  }

  private _onKey = (event: KeyboardEvent): void => {
    if (event.key === "Escape") {
      // Only this view closes, not what lies under it
      event.preventDefault();
      event.stopImmediatePropagation();
      const panel = this.renderRoot.querySelector<MixtapePartyPanel>("cloudless-mixtape-party-panel");
      if (!panel) this.close();
      else if (!panel.back()) this._closePanel();
      return;
    }
    const asleep = !this._awake;
    this._wake();
    if (!asleep || !WAKE_KEYS.includes(event.keyCode)) return;
    // The first key only brings the controls
    event.preventDefault();
    event.stopImmediatePropagation();
    this._focusOn(this._closed ? ".go" : ".keys button");
  };

  private _media(service: string): void {
    const id = this._entity?.entity_id;
    if (id) void this._hass?.callService("media_player", service, { entity_id: id }).catch(() => undefined);
  }

  // ------------------------------------------------------------------ data

  private get _lite(): boolean {
    return withDisplay(this.config).effects === "lite";
  }

  private get _guard(): boolean {
    return this._party?.burn_in_guard ?? true;
  }

  /** Guests have no access, and who looks may change that. */
  private get _closed(): boolean {
    return !!this._party && !this._party.url && this._party.can_manage && !!this._player;
  }

  private get _chosenFiller(): number | null {
    const presets = this._snapshot?.presets ?? [];
    if (this._filler === null || presets.some((preset) => preset.id === this._filler)) return this._filler ?? null;
    return presets[0]?.id ?? null;
  }

  /** The player guests fill, otherwise the one the view was opened on. */
  private get _player(): PlayerState | undefined {
    const players = this._snapshot?.players ?? [];
    const wanted = this._party?.player_id;
    return (
      (wanted ? players.find((player) => player.player_id === wanted) : undefined) ??
      players.find((player) => player.entity_id === this.entity) ??
      players.find((player) => player.state === "playing")
    );
  }

  private get _entity(): HassEntity | undefined {
    const id = this._player?.entity_id ?? this.entity;
    return id ? this._hass?.states[id] : undefined;
  }

  private _url(path: string | undefined | null): string {
    if (!path) return "";
    if (/^(https?:|data:|blob:)/.test(path)) return path;
    return this._hass?.hassUrl ? this._hass.hassUrl(path) : path;
  }

  private async _loadQueue(): Promise<void> {
    const player = this._player;
    if (!player || !this._hass) return;
    const key = [player.player_id, player.queue_revision, player.current_item_id, player.rotation?.auto_items.length].join("|");
    if (key === this._queueKey) return;
    this._queueKey = key;
    this._queueFailed = false;
    try {
      const queue = await this._hass.callWS<QueueData>({ type: "cloudless_mixtape/queue", player_id: player.player_id });
      if (key !== this._queueKey) return;
      this._queue = queue;
      this._noteWishes(queue);
    } catch {
      if (key === this._queueKey) this._queueFailed = true;
    }
  }

  /** Requests that were not there a moment ago stand out for a while, also those moved up from the mix. */
  private _noteWishes(queue: QueueData): void {
    const wishes = new Map(queue.items.filter((item) => item.guest).map((item) => [`${item.item_id}|${item.guest}`, item.item_id]));
    const seen = this._wishes?.player === queue.player_id ? this._wishes.seen : null;
    this._wishes = { player: queue.player_id, seen: new Set(wishes.keys()) };
    const fresh = seen ? [...wishes].filter(([key]) => !seen.has(key)).map(([, id]) => id) : [];
    if (!fresh.length) return;
    this._greet = new Set(fresh);
    this._fresh = new Set([...this._fresh, ...fresh]);
    this._freshTimers.push(
      window.setTimeout(() => (this._fresh = new Set([...this._fresh].filter((id) => !fresh.includes(id)))), FRESH_MS),
    );
  }

  /** The next cover fades in over the last one once it is there. */
  private _loadPicture(picture: string): void {
    if (picture === this._pictureFor) return;
    this._pictureFor = picture;
    if (!picture) {
      this._pictures = [];
      return;
    }
    const image = new Image();
    image.onload = () => {
      if (picture === this._pictureFor) this._pictures = [...this._pictures.filter((other) => other !== picture).slice(-1), picture];
    };
    image.onerror = () => {
      if (picture === this._pictureFor) this._pictures = [];
    };
    image.src = picture;
  }

  private async _loadAccent(picture: string): Promise<void> {
    if (picture === this._accentFor || withDisplay(this.config).accent_from_cover === false) return;
    this._accentFor = picture;
    const imageSrc = this._hass?.mixtape_app?.image_src;
    const readable = picture && imageSrc ? await imageSrc(picture).catch(() => picture) : picture;
    const accent = readable ? await accentOf(readable) : null;
    if (picture === this._accentFor) this._accent = accent;
  }

  override willUpdate(changed: PropertyValues): void {
    this.toggleAttribute("asleep", !this._awake);
    if (["_queue", "_fresh", "_awake", "_panel", "_party", "_size"].some((name) => changed.has(name))) this._rows = this._measureRows();
    const look = `${this._shownLook}|${this._wordless === this._song}`;
    this._coverBox = this._lookBefore && look !== this._lookBefore ? (this.renderRoot.querySelector(".cover")?.getBoundingClientRect() ?? null) : null;
    this._lookBefore = look;
    // The integration has the new offset: it takes over from the one chosen here
    if (this._offset !== null && Math.abs((this._player?.lyrics_offset ?? 0) - this._offset) < 0.01) this._offset = null;
  }

  override updated(): void {
    this._moveRows();
    this._bringSong();
    void this._loadQueue();
    void this._loadAccent(this._picture);
    this._loadPicture(this._picture);
    this._fit();
    this._growCover();
    this._ticker.run(this.isConnected && this._entity?.state === "playing");
  }

  private _measureRows(): NonNullable<typeof this._rows> {
    const rows: NonNullable<typeof this._rows> = new Map();
    this.renderRoot.querySelectorAll<HTMLElement>(".side [data-flip]").forEach((element) => {
      const thumb = element.querySelector(".thumb")?.getBoundingClientRect();
      rows.set(element.dataset.flip!, { element, box: element.getBoundingClientRect(), thumb });
    });
    return rows;
  }

  /**
   * The list never jumps: rows glide to their new place, new ones come in from the edge, and those that
   * leave fade away. The cover of the song that begins flies from its row to the large one.
   */
  private _moveRows(): void {
    const before = this._rows;
    this._rows = null;
    const greet = this._greet;
    if (!before) return;
    this._greet = new Set();
    if (!motion(this)) return;
    const [width, height] = this._size;
    const unit = Math.min(width, height) / 100;
    const ease = "cubic-bezier(0.2, 0.8, 0.2, 1)";
    let late = 0;
    const here = new Set<string>();
    this.renderRoot.querySelectorAll<HTMLElement>(".side [data-flip]").forEach((element) => {
      const name = element.dataset.flip!;
      here.add(name);
      const old = before.get(name);
      const box = element.getBoundingClientRect();
      const wished = greet.has(name);
      if (old) {
        const dy = old.box.top - box.top;
        if (Math.abs(dy) < 1 || Math.abs(dy) > 2000) return;
        const start = `translateY(${dy}px)`;
        element.animate(
          wished
            ? [{ transform: `${start} scale(1)` }, { transform: `translateY(${dy * 0.5}px) scale(1.09)`, offset: 0.45 }, { transform: "translateY(0px) scale(1)" }]
            : [{ transform: start }, { transform: "none" }],
          { duration: wished ? 1000 : 560, easing: wished ? "ease-in-out" : ease },
        );
      } else {
        element.animate(
          [
            { opacity: 0, transform: wished ? `translateX(${26 * unit}px) scale(1.06)` : `translateY(${1.6 * unit}px)` },
            { opacity: 1, transform: "none" },
          ],
          { duration: wished ? 900 : 450, delay: wished ? 180 : 40 * late++, easing: ease, fill: "backwards" },
        );
      }
      if (wished) this._sparkle(box, unit);
    });
    const layer = this.renderRoot.querySelector<HTMLElement>(".leaving");
    if (!layer) return;
    before.forEach(({ element, box, thumb }, name) => {
      if (here.has(name) || !box.width) return;
      const place = (ghost: HTMLElement, at: DOMRect) => {
        Object.assign(ghost.style, { left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`, height: `${at.height}px` });
        layer.append(ghost);
      };
      const ghost = element.cloneNode(true) as HTMLElement;
      place(ghost, box);
      const cover = this.renderRoot.querySelector(".cover")?.getBoundingClientRect();
      const starts = name === this._queue?.current_item_id;
      if (starts && thumb && cover?.width) {
        const small = ghost.querySelector<HTMLElement>(".thumb")!;
        const flying = small.cloneNode(true) as HTMLElement;
        small.style.visibility = "hidden";
        place(flying, thumb);
        const end = `translate(${cover.left - thumb.left}px, ${cover.top - thumb.top}px) scale(${cover.width / thumb.width})`;
        flying.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 1, transform: end, offset: 0.75 },
            { opacity: 0, transform: end },
          ],
          { duration: 1100, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
        ).onfinish = () => flying.remove();
      }
      ghost.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: starts ? `translateX(${-6 * unit}px)` : `translateY(${1.6 * unit}px)` },
        ],
        { duration: 320, easing: "ease-in", fill: "forwards" },
      ).onfinish = () => ghost.remove();
    });
  }

  /** A few sparks around the cover of a new request. */
  private _sparkle(box: DOMRect, unit: number): void {
    const layer = this.renderRoot.querySelector<HTMLElement>(".leaving");
    if (!layer) return;
    const [x, y] = [box.left + 4 * unit, box.top + box.height / 2];
    for (let index = 0; index < 12; index += 1) {
      const spark = document.createElement("i");
      spark.className = "spark";
      Object.assign(spark.style, { left: `${x}px`, top: `${y}px` });
      layer.append(spark);
      const angle = (index / 12) * Math.PI * 2 + Math.random() * 0.4;
      const far = (7 + Math.random() * 6) * unit;
      const [dx, dy] = [Math.cos(angle) * far, Math.sin(angle) * far];
      spark.animate(
        [
          { opacity: 0, transform: "translate(0px, 0px) scale(0.4)" },
          { opacity: 1, transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) scale(1.2)`, offset: 0.4 },
          { opacity: 0, transform: `translate(${dx}px, ${dy + 2 * unit}px) scale(0.2)` },
        ],
        { duration: 900 + Math.random() * 400, delay: 750, easing: "ease-out", fill: "both" },
      ).onfinish = () => spark.remove();
    }
  }

  /** The words of the next song rise into place one after the other. */
  private _bringSong(): void {
    const song = this._song;
    const before = this._songBefore;
    this._songBefore = song;
    if (!song || !before || song === before || !motion(this)) return;
    this.renderRoot.querySelectorAll<HTMLElement>(".main .title, .main .artist").forEach((element, index) => {
      element.animate(
        [
          { opacity: 0, transform: "translateY(60%)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 700, delay: 120 + index * 110, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
      );
    });
  }

  /** Titles and names as large as their place allows: smaller first, then in two lines. */
  private _fit(): void {
    const texts = [...this.renderRoot.querySelectorAll<HTMLElement>("[data-fit]")];
    const key = [this._shownLook, ...this._size, this._wordless === this._song, ...texts.map((element) => element.textContent)].join("|");
    if (key === this._fitted) return;
    this._fitted = key;
    for (const element of texts) {
      element.style.fontSize = "";
      element.classList.remove("two");
    }
    for (const element of texts) {
      const ratio = element.clientWidth / element.scrollWidth;
      if (!(ratio < 1)) continue;
      const two = ratio < 0.55;
      const size = parseFloat(getComputedStyle(element).fontSize);
      // Never smaller than the artist below; what does not fit then ends in dots
      const least = Math.min(...this._size) * 0.036;
      element.style.fontSize = `${Math.floor(Math.max(least, size * (two ? Math.min(0.55, ratio * 1.7) : ratio * 0.99)))}px`;
      element.classList.toggle("two", two);
    }
  }

  /** From one view to the next the cover grows or shrinks to its new place. */
  private _growCover(): void {
    const from = this._coverBox;
    this._coverBox = null;
    const cover = this.renderRoot.querySelector<HTMLElement>(".cover");
    if (!from || !cover || !motion(this)) return;
    const to = cover.getBoundingClientRect();
    if (!to.width) return;
    cover.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})` }, { transform: "none" }], {
      duration: 600,
      easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
    });
  }

  // ---------------------------------------------------------------- render

  private get _hasTrack(): boolean {
    const entity = this._entity;
    return !!entity && !["off", "unavailable", "unknown"].includes(entity.state) && !!entity.attributes.media_title;
  }

  private get _picture(): string {
    const attributes = this._entity?.attributes;
    return this._hasTrack ? this._url(attributes?.entity_picture_local ?? attributes?.entity_picture) : "";
  }

  private get _song(): string {
    return this._hasTrack ? (this._player?.song?.uri ?? this._entity?.attributes.media_title ?? "") : "";
  }

  /** The view as chosen: here, for the party, or by an older integration that only knows karaoke. */
  private get _chosenLook(): PartyLook {
    return this._look ?? this._party?.view ?? (this._party?.karaoke ? "karaoke" : "cover");
  }

  /** The view as shown: without words to sing, or before the party, the cover takes the place. */
  private get _shownLook(): PartyLook {
    const look = this._chosenLook;
    if (!this._song || this._closed) return "cover";
    return look !== "poster" && this._wordless === this._song ? "cover" : look;
  }

  private get _codeSize(): number {
    const size = { small: 12, medium: 18, large: 30 }[this._party?.code_size ?? "medium"];
    return this._hasTrack ? size : Math.max(size, 30);
  }

  override render() {
    const t = translator(this._hass);
    const entity = this._entity;
    const player = this._player;
    const playing = entity?.state === "playing";
    const queue = this._queue && this._queue.player_id === player?.player_id ? this._queue : null;
    // The queue may still tell of the song before
    const guest = queue && queue.current_item_id === player?.current_item_id ? (queue.current_guest ?? null) : null;
    const look = this._shownLook;
    const [x, y] = this._guard ? DRIFT[this._drift] : [0, 0];
    const swap = this._swap ? "swap" : "";
    const shape = `${this._shape} ${swap}`;
    // An upright screen has the controls above everything
    const top = this._keyed && this._shape === "upright" ? `;padding-top:calc(6vmin + var(--safe-top) + ${this._keys}px)` : "";
    const poster = look === "poster" && this._pictures.length > 0;
    return html`<div style="--keys:${this._keys}px${this._accent ? `;--mx-accent:${this._accent}` : ""}">
      ${this._lite || !this._pictures.length
        ? html`<div class="backdrop plain"></div>`
        : repeat(
            this._pictures,
            (picture) => picture,
            (picture) => html`<div class="backdrop" style="background-image:url('${picture}')"></div>`,
          )}
      ${poster
        ? html`<div class="art ${shape}">
            ${repeat(
              this._pictures,
              (picture) => picture,
              (picture) => html`<div style="background-image:url('${picture}')"></div>`,
            )}
            <div class="shade"></div>
          </div>`
        : nothing}
      <div class="page ${shape} ${this._keyed && this._shape !== "upright" ? "keyed" : ""}" style="transform:translate(${x}vmin, ${y}vmin)${top}">
        ${this._renderMain(t, look, guest, playing)}${this._renderSide(t, queue, look)}
      </div>
      <div class="leaving" aria-hidden="true"></div>
      ${this._panel
        ? html`<cloudless-mixtape-party-panel
            ?left=${this._swap}
            .hass=${this._hass}
            .party=${this._party}
            .view=${this._chosenLook}
            .offset=${player ? this._lyricsOffset : null}
            .error=${this._error}
            @mx-done=${this._closePanel}
            @mx-look=${(event: CustomEvent<PartyLook>) => this._chooseLook(event.detail)}
            @mx-shift=${(event: CustomEvent<number>) => this._shiftLyrics(event.detail)}
            @mx-change=${(event: CustomEvent<PartyChange>) => void this._setUp(event.detail)}
            @mx-end=${this._end}
          ></cloudless-mixtape-party-panel>`
        : nothing}
      <div class="keys ${swap}" ?hidden=${this._panel}>
        <button aria-label=${t(playing ? "pause" : "play")} title=${t(playing ? "pause" : "play")} @click=${() => this._media("media_play_pause")}>
          ${icon(playing ? "pause" : "play")}
        </button>
        <button aria-label=${t("next")} title=${t("next")} @click=${() => this._media("media_next_track")}>${icon("next")}</button>
        <button class="gear" aria-label=${t("party_panel")} title=${t("party_panel")} @click=${this._openPanel}>${icon("settings")}</button>
        <button aria-label=${t("close")} title=${t("close")} @click=${this.close}>${icon("close")}</button>
      </div>
    </div>`;
  }

  private _renderMain(t: Translate, look: PartyLook, guest: Guest | null, playing: boolean): TemplateResult {
    const attributes = this._entity?.attributes ?? {};
    const name = this._party?.name ? html`<div class="name" data-fit>${this._party.name}</div>` : nothing;
    if (!this._hasTrack) {
      return html`<div class="main cover-look alone">
        ${name}
        <div class="duo">
          <div class="now">
            ${this._renderCover()}
            <div class="title" data-fit>${t("nothing_playing")}</div>
            ${this._party?.url && this._party.can_add ? html`<div class="hint">${t("party_first")}</div>` : nothing}
          </div>
        </div>
      </div>`;
    }
    const duration = Number(attributes.media_duration) || 0;
    const reported = Date.parse(attributes.media_position_updated_at ?? "");
    const position = livePosition(Number(attributes.media_position) || 0, reported, playing, duration, this._now);
    const title = html`<div class="title" data-fit>${attributes.media_title}</div>`;
    const artist = html`<div class="artist">
      <span>${attributes.media_artist ?? ""}</span>${guest
        ? html`<span class="wish">${icon(guest === "boost" ? "playNext" : "person")}${t(guest === "boost" ? "party_boost" : "party_request")}</span>`
        : nothing}
    </div>`;
    const bar = duration ? html`<div class="bar"><div style="transform:scaleX(${(position / duration).toFixed(4)})"></div></div>` : nothing;
    const worded = this._wordless !== this._song;
    const lyrics = (brief: boolean) =>
      worded && this._player
        ? html`<cloudless-mixtape-lyrics
            big
            ?brief=${brief}
            .hass=${this._hass}
            .player=${this._player.player_id}
            .song=${this._song}
            .position=${Number(attributes.media_position) || 0}
            .reportedAt=${reported}
            .duration=${duration}
            .playing=${playing}
            .online=${withDisplay(this.config).lyrics_online !== false}
            .offset=${this._lyricsOffset}
            .ahead=${this._party?.lyrics_ahead ?? true}
            @mx-wordless=${() => (this._wordless = this._song)}
          ></cloudless-mixtape-lyrics>`
        : nothing;
    switch (look) {
      case "poster":
        return html`<div class="main poster-look">${name}<div class="rest"></div>${title}${artist}${lyrics(true)}${bar}</div>`;
      case "karaoke":
        return html`<div class="main karaoke-look">
          <div class="head">${this._renderCover()}<div class="about">${title}${artist}</div>${name}</div>
          ${bar}${lyrics(false)}
        </div>`;
      case "stage":
        return html`<div class="main stage-look">
          <div class="head">${this._renderCover()}<div class="about">${name}${title}${artist}</div></div>
          ${bar}${lyrics(false)}
        </div>`;
      default: {
        // Beside the cover the words need a wide screen, otherwise two lines go below it
        const beside = this._shape === "" && worded;
        return html`<div class="main cover-look ${beside ? "" : "alone"} ${this._party?.name ? "named" : ""}">
          ${name}
          <div class="duo">
            <div class="now">${this._renderCover()}${title}${artist}${bar}${beside ? nothing : lyrics(true)}</div>
            ${beside ? lyrics(false) : nothing}
          </div>
        </div>`;
      }
    }
  }

  private _renderCover(): TemplateResult {
    return html`<div class="cover">
      ${this._pictures.length
        ? repeat(
            this._pictures,
            (picture) => picture,
            (picture) => html`<img src=${picture} alt="" draggable="false" />`,
          )
        : icon("music")}
    </div>`;
  }

  private _renderSide(t: Translate, queue: QueueData | null, look: PartyLook): TemplateResult {
    if (this._closed) return this._renderBegin(t);
    const code = this._renderCode(t);
    const items = queue?.items ?? [];
    return html`<div class="side">
      ${this._renderRows(t, items, code !== nothing, look)}
      ${code === nothing
        ? this._party && !this._party.url
          ? html`<div class="hint">${t(this._party.can_manage ? "party_no_player" : "party_closed")}</div>`
          : nothing
        : html`<div class="join ${items.length ? "" : "big"} ${this._codeSize > 20 ? "wide" : ""}">
            ${code}
            <div class="invite">${this._party?.text || t(this._party?.can_add ? "party_invite" : "party_join")}</div>
          </div>`}
      ${this._error && !this._panel ? html`<div class="hint">${this._error}</div>` : nothing}
    </div>`;
  }

  /** As many songs as there is room for, under a heading for the requests and one for the rest. */
  private _renderRows(t: Translate, items: QueueItem[], coded: boolean, look: PartyLook): unknown {
    // In hundredths of the shorter side, as the styles measure
    const [width, height] = this._size;
    const upright = this._shape === "upright";
    const taken = upright ? { cover: 98, poster: 88, stage: 84, karaoke: 72 }[look] : 0;
    let room = ((height - this._unsafe - (this._keyed ? this._keys : 0)) / Math.min(width, height)) * 100 - 12 - taken - (coded ? this._codeSize + (upright ? 7 : 4) : 0);
    const shown: { item: QueueItem; heading: Key | null }[] = [];
    let before: Key | null = null;
    for (const item of items) {
      const heading: Key = item.guest ? "party_requests" : item.auto ? "party_from_mix" : "up_next";
      const cost = (7.5 + (heading === before ? 0 : shown.length ? 6.6 : 4.6)) * (upright ? 1.26 : 1);
      if (cost > room) break;
      room -= cost;
      shown.push({ item, heading: heading === before ? null : heading });
      before = heading;
    }
    // A new request further down shows in the last row while it is new
    const last = shown[shown.length - 1];
    const hidden = items.slice(shown.length).find((item) => this._fresh.has(item.item_id));
    if (last && hidden && !this._fresh.has(last.item.item_id)) last.item = hidden;
    return repeat(
      shown,
      ({ item }) => item.item_id,
      ({ item, heading }) => html`${heading
        ? html`<h2 data-flip="heading ${heading}">${icon(heading === "party_requests" ? "person" : "music")}${t(heading)}</h2>`
        : nothing}${this._renderRow(t, item)}`,
    );
  }

  private _renderBegin(t: Translate): TemplateResult {
    const player = this._player!;
    const chosen = this._chosenFiller;
    const option = (id: number | null, name: string) =>
      html`<button class=${chosen === id ? "on" : ""} aria-pressed=${chosen === id ? "true" : "false"} @click=${() => (this._filler = id)}>${name}</button>`;
    return html`<div class="side begin">
      <div class="invite-title">${t("party_begin")}</div>
      <div class="hint">${t("party_begin_hint", { player: player.name })}</div>
      ${player.rotation
        ? html`<div class="hint">${t("party_rotation_on")}</div>`
        : html`<h2>${t("party_filler")}</h2>
            <div class="options">
              ${(this._snapshot?.presets ?? []).map((preset) => option(preset.id, preset.name))} ${option(null, t("party_filler_none"))}
            </div>`}
      <div><button class="go" ?disabled=${this._busy} @click=${this._start}>${t(this._busy ? "party_starting" : "party_start")}</button></div>
      ${this._error && !this._panel ? html`<div class="hint">${this._error}</div>` : nothing}
    </div>`;
  }

  private _renderRow(t: Translate, item: QueueItem): TemplateResult {
    const fresh = this._fresh.has(item.item_id);
    const artists = item.artists.join(", ");
    return html`<div class="entry ${fresh ? "fresh" : ""}" data-flip=${item.item_id}>
      ${item.image ? html`<img class="thumb" src=${this._url(item.image)} alt="" draggable="false" />` : html`<span class="thumb">${icon("music")}</span>`}
      <div class="words">
        <div class="song">${item.title}</div>
        <div class="by ${item.guest ? "told" : ""}">
          ${item.guest ? html`<div aria-hidden=${fresh ? "false" : "true"}>${t(item.guest === "boost" ? "party_boost" : "party_new_request")}</div>` : nothing}
          <div>${artists}</div>
        </div>
      </div>
      ${item.guest === "boost" ? icon("playNext") : nothing}
    </div>`;
  }

  private _renderCode(t: Translate): TemplateResult | typeof nothing {
    const url = this._party?.url ?? "";
    if (url !== this._qrFor) {
      this._qrFor = url;
      this._qr = url ? qrPath(url) : null;
    }
    if (!this._qr) return nothing;
    // Four modules of white around it, as readers want it
    const size = this._qr.size + 8;
    const edge = this._codeSize;
    return html`<svg
      class="code"
      style="width:${edge}vmin;height:${edge}vmin"
      viewBox="-4 -4 ${size} ${size}"
      shape-rendering="crispEdges"
      role="img"
      aria-label=${t("party_join")}
    >
      <path d=${this._qr.path} fill="#000"></path>
    </svg>`;
  }
}

if (!customElements.get("cloudless-mixtape-party")) customElements.define("cloudless-mixtape-party", MixtapeParty);
