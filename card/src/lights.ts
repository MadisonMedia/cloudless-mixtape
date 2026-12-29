// The light show: the window in the player that chooses which lights go with the music, the wish for a
// single song, and the page of the settings with areas, modes and the Hue bridge.

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { property, state } from "lit/decorators.js";

import { translator, type Key, type Translate } from "./i18n";
import { icon } from "./icons";
import "./motion";
import { controls } from "./styles";
import type { Hass, LightArea, LightLamp, LightMode, LightsView } from "./types";

const PAIR_EVERY_MS = 2_000;
const PAIR_TRIES = 20;
const SEARCH_FROM = 9; // so many lights are easier to find by typing
const ADJUST_MAX = 2;
const BUILT_IN = ["calm", "gentle", "balanced", "party"];
const STAGES = [0, 1, 2, 3, 4];
const COLORS = ["cover", "stage", "palette", "white"] as const;
const SHARES = ["beats", "bass", "loudness", "highs"] as const;
const PALETTE_MAX = 6;
const PALETTE_START = ["#ff3d71", "#7c4dff", "#00c2ff"];

export function modeName(t: Translate, mode: LightMode | undefined): string {
  if (!mode) return "";
  return mode.name || (BUILT_IN.includes(mode.id) ? t(`lights_mode_${mode.id}` as Key) : mode.id);
}

function toast(host: HTMLElement, text: string): void {
  host.dispatchEvent(new CustomEvent("mx-toast", { detail: { text }, bubbles: true, composed: true }));
}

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
    .rows {
      display: grid;
      gap: 2px;
    }
    .line {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 46px;
    }
    .line select {
      flex: none;
      max-width: 45%;
    }
    .pick {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 46px;
      text-align: left;
      font-size: 15px;
    }
    .pick > span,
    .line > .what {
      min-width: 0;
      flex: 1;
      display: grid;
      gap: 1px;
    }
    .pick b,
    .what b {
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .box {
      flex: none;
      width: 22px;
      height: 22px;
      border-radius: 6px;
      border: 2px solid var(--mx-sub);
      display: grid;
      place-items: center;
      transition: background-color 0.15s;
    }
    .box .ic {
      width: 16px;
      height: 16px;
      opacity: 0;
    }
    .on > .box {
      background: var(--mx-accent);
      border-color: var(--mx-accent);
      color: var(--mx-on-accent);
    }
    .on > .box .ic {
      opacity: 1;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      min-height: 36px;
    }
    .top .chips {
      justify-content: flex-end;
    }
    .note {
      display: grid;
      margin: 10px 0;
      gap: 10px;
      justify-items: start;
      padding: 10px 12px;
      border-radius: 12px;
      background: rgba(255, 193, 94, 0.13);
      border: 1px solid rgba(255, 193, 94, 0.4);
      font-size: 13.5px;
    }
    .note.plain {
      background: rgba(255, 255, 255, 0.05);
      border-color: var(--mx-line);
    }
    .sliders {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
      gap: 10px 20px;
    }
    .list {
      max-height: 300px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .form {
      display: grid;
      gap: 12px;
      padding: 6px 0 10px;
    }
    .form input[type="text"],
    input[type="search"] {
      width: 100%;
    }
    .head-row {
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 46px;
      text-align: left;
      font-size: 15px;
    }
    .head-row > span {
      flex: 1;
      min-width: 0;
      display: grid;
      gap: 1px;
    }
    .head-row .ic {
      width: 20px;
      height: 20px;
      color: var(--mx-sub);
      transition: transform 0.2s;
    }
    .head-row.open .ic {
      transform: rotate(180deg);
    }
    .palette {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    input[type="color"] {
      width: 40px;
      height: 36px;
      padding: 2px;
      border-radius: 10px;
      border: 1px solid var(--mx-line);
      background: rgba(255, 255, 255, 0.08);
      cursor: pointer;
    }
    .stepper {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .stepper span {
      min-width: 108px;
      text-align: center;
      font-size: 13.5px;
    }
  `,
];

function slider(
  label: string,
  value: number,
  change: (value: number) => void,
  options: { min?: number; max?: number; step?: number; text?: string; ends?: [string, string]; input?: (value: number) => void } = {},
): TemplateResult {
  const read = (event: Event) => Number((event.target as HTMLInputElement).value);
  return html`<div class="field">
    <div class="head"><span>${label}</span><span class="sub">${options.text ?? `${value} %`}</span></div>
    <input
      type="range"
      min=${options.min ?? 0}
      max=${options.max ?? 100}
      step=${options.step ?? 5}
      aria-label=${label}
      .value=${String(value)}
      @input=${(event: Event) => options.input?.(read(event))}
      @change=${(event: Event) => change(read(event))}
    />
    ${options.ends ? html`<div class="ends"><span>${options.ends[0]}</span><span>${options.ends[1]}</span></div>` : nothing}
  </div>`;
}

function toggle(label: string, on: boolean, change: (on: boolean) => void, hint = ""): TemplateResult {
  return html`<div class="line">
    <span class="what"><span>${label}</span>${hint ? html`<span class="sub">${hint}</span>` : nothing}</span>
    <button class="switch ${on ? "on" : ""}" role="switch" aria-checked=${on ? "true" : "false"} aria-label=${label} @click=${() => change(!on)}></button>
  </div>`;
}

function checkRow(name: string, on: boolean, click: () => void, sub: unknown = nothing, disabled = false): TemplateResult {
  return html`<button class="pick ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} aria-label=${name} ?disabled=${disabled} @click=${click}>
    <i class="box">${icon("check")}</i><span><b>${name}</b>${sub}</span>
  </button>`;
}

/** Lights to tick, with a search when there are many. */
function lampList(
  t: Translate,
  lamps: LightLamp[],
  search: string,
  onSearch: (text: string) => void,
  chosen: (lamp: LightLamp) => boolean,
  pick: (lamp: LightLamp) => void,
  sub: (lamp: LightLamp) => unknown = () => nothing,
): TemplateResult {
  const wanted = search.trim().toLocaleLowerCase();
  const shown = wanted ? lamps.filter((lamp) => lamp.name.toLocaleLowerCase().includes(wanted)) : lamps;
  return html`${lamps.length >= SEARCH_FROM
      ? html`<input
          type="search"
          .value=${search}
          placeholder=${t("lights_search")}
          aria-label=${t("lights_search")}
          @input=${(event: Event) => onSearch((event.target as HTMLInputElement).value)}
        />`
      : nothing}
    <div class="rows list">
      ${shown.map((lamp) => checkRow(lamp.name, chosen(lamp), () => pick(lamp), sub(lamp)))}
      ${shown.length ? nothing : html`<p class="sub">${t("lights_none_found")}</p>`}
    </div>`;
}

/** Loads the light show's view and keeps it fresh. */
abstract class LightsBase extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() protected _view: LightsView | null = null;
  @state() protected _failed = "";
  private _asked = 0;

  protected abstract get _target(): string | undefined;

  protected async _load(): Promise<void> {
    if (!this.hass) return;
    const asked = ++this._asked;
    try {
      const view = await this.hass.callWS<LightsView>({ type: "cloudless_mixtape/lights", ...(this._target ? { player_id: this._target } : {}) });
      if (asked === this._asked) this._view = view;
    } catch (err: any) {
      if (asked === this._asked && !this._view) this._failed = err?.message ?? String(err);
    }
  }

  /** Send a change. The answer is the new view, or it is fetched afterwards. */
  protected async _send<T = unknown>(type: string, message: Record<string, unknown> = {}): Promise<T | undefined> {
    if (!this.hass) return undefined;
    const asked = ++this._asked;
    try {
      const answer = await this.hass.callWS<any>({ type: `cloudless_mixtape/lights/${type}`, ...message });
      if (asked === this._asked) {
        if (answer && Array.isArray(answer.areas)) this._view = answer;
        else await this._load();
      }
      return (answer ?? true) as T;
    } catch (err: any) {
      toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
      await this._load();
      return undefined;
    }
  }
}

// ------------------------------------------------------------------ window

/** Which lights go with what a player plays. */
export class MixtapeLights extends LightsBase {
  @property({ attribute: false }) player = "";
  /** Counts up whenever a show changes. */
  @property({ attribute: false }) revision = 0;
  /** The names of the players, for lights that belong to another show. */
  @property({ attribute: false }) names: (id: string) => string = (id) => id;
  @state() private _adding = false;
  @state() private _search = "";
  @state() private _naming = false;
  @state() private _asking = false;
  @state() private _strength: number | null = null;
  @state() private _brightness: number | null = null;

  static override styles = STYLES;

  protected get _target(): string {
    return this.player;
  }

  override updated(changed: PropertyValues): void {
    if (this.hass && this.player && (changed.has("player") || changed.has("revision") || (changed.has("hass") && !this._view && !this._failed))) void this._load();
  }

  override render() {
    const t = translator(this.hass);
    const view = this._view;
    if (!view) return html`<p class="sub">${this._failed || t("loading")}</p>`;
    if (!view.lamps.length) return html`<p class="sub">${t("lights_no_lamps")}</p>`;
    const show = view.show;
    const choice = show?.choice ?? {};
    const lamps = new Map(view.lamps.map((lamp) => [lamp.id, lamp]));
    const single = Object.keys(choice).filter((key) => key.startsWith("light.") && lamps.has(key) && !view.areas.some((area) => area.key === key));
    const areas = view.areas.filter((area) => !area.hidden || area.key in choice);
    const last = Object.keys(view.last?.choice ?? {}).filter((key) => lamps.has(key) || view.areas.some((area) => area.key === key));
    const admin = !!this.hass?.user?.is_admin;
    const set = (next: Record<string, string>) => this._set(next);
    const drop = (key: string) => {
      const { [key]: _gone, ...rest } = choice;
      set(rest);
    };
    const modes = (key: string) => html`<select aria-label=${t("lights_mode")} @change=${(event: Event) => set({ ...choice, [key]: (event.target as HTMLSelectElement).value })}>
      ${view.modes.map((mode) => html`<option value=${mode.id} ?selected=${mode.id === choice[key]}>${modeName(t, mode)}</option>`)}
    </select>`;
    return html`<div class="top">
        <span class="sub">${show ? t(`lights_state_${show.state}` as Key) : t("lights_hint")}</span>
        <span class="chips">
          ${show
            ? html`<button class="pill" @click=${() => this._send("stop", { player_id: this.player })}><span>${t("lights_off")}</span></button>`
            : last.length
              ? html`<button class="pill primary" @click=${() => set(Object.fromEntries(last.map((key) => [key, view.last!.choice[key]])))}>${icon("undo")}<span>${t("lights_last")}</span></button>`
              : nothing}
        </span>
      </div>
      ${show?.problem ? this._renderProblem(t, show.problem) : nothing}
      ${view.bridges.some((bridge) => !bridge.paired)
        ? html`<div class="note plain"><span>${t(admin ? "lights_pair_first" : "lights_pair_first_admin")}</span></div>`
        : nothing}
      ${areas.length
        ? html`<div class="group">
            <h3>${t("lights_areas")}</h3>
            <div class="rows">
              ${areas.map(
                (area) => html`<div class="line">
                  ${checkRow(area.name, area.key in choice, () => (area.key in choice ? drop(area.key) : set({ ...choice, [area.key]: area.mode })), this._areaNote(t, view, area, choice))}
                  ${area.key in choice ? modes(area.key) : nothing}
                </div>`,
              )}
            </div>
          </div>`
        : nothing}
      <div class="group">
        <h3>${t("lights_single")}</h3>
        <div class="rows">
          ${single.map(
            (id) => html`<div class="line">${checkRow(lamps.get(id)!.name, true, () => drop(id), this._lampNote(t, lamps.get(id)!))}${modes(id)}</div>`,
          )}
        </div>
        <div class="chips">
          <button class="pill ${this._adding ? "on" : ""}" aria-expanded=${this._adding ? "true" : "false"} @click=${() => (this._adding = !this._adding)}>
            ${icon("plus")}<span>${t("lights_add")}</span>
          </button>
          ${admin && single.length
            ? html`<button class="pill quiet" @click=${() => (this._naming = !this._naming)}>${icon("save")}<span>${t("lights_save_area")}</span></button>`
            : nothing}
        </div>
        ${this._naming && single.length
          ? html`<form class="line" @submit=${(event: Event) => this._saveArea(event, single)}>
              <input type="text" name="name" maxlength="40" required placeholder=${t("lights_area_name")} aria-label=${t("lights_area_name")} />
              <button class="pill primary"><span>${t("save")}</span></button>
            </form>`
          : nothing}
        ${this._adding
          ? lampList(
              t,
              view.lamps,
              this._search,
              (text) => (this._search = text),
              (lamp) => lamp.id in choice,
              (lamp) => (lamp.id in choice ? drop(lamp.id) : set({ ...choice, [lamp.id]: "balanced" })),
              (lamp) => this._lampNote(t, lamp),
            )
          : nothing}
      </div>
      ${show?.out.length
        ? html`<div class="group">
            <h3>${t("lights_out")}</h3>
            <div class="rows">
              ${show.out.map(
                (id) => html`<div class="line">
                  <span class="what"><b>${lamps.get(id)?.name ?? id}</b></span>
                  <button class="pill" @click=${() => this._send("set", { player_id: this.player, again: [id] })}><span>${t("lights_again")}</span></button>
                </div>`,
              )}
            </div>
          </div>`
        : nothing}
      ${show
        ? html`<div class="group sliders">
            ${slider(t("lights_strength"), this._strength ?? show.strength, (value) => this._slide({ strength: value }), {
              input: (value) => (this._strength = value),
              ends: [t("lights_calmer"), t("lights_stronger")],
            })}
            ${slider(t("lights_brightness"), this._brightness ?? show.brightness, (value) => this._slide({ brightness: value }), {
              min: 5,
              input: (value) => (this._brightness = value),
              ends: [t("lights_darker"), t("lights_brighter")],
            })}
          </div>`
        : nothing}`;
  }

  private _renderProblem(t: Translate, problem: { key: string; detail: string }): TemplateResult {
    const detail = problem.detail;
    if (problem.key === "bridge_busy") {
      return html`<div class="note" role="status">
        <span>${t("lights_busy", { name: detail || "?" })}</span>
        ${this._asking
          ? html`<span>${t("lights_take_over_sure")}</span>
              <span class="chips">
                <button class="pill primary" @click=${() => ((this._asking = false), this._send("take_over", { player_id: this.player }))}><span>${t("lights_take_over")}</span></button>
                <button class="pill quiet" @click=${() => (this._asking = false)}><span>${t("cancel")}</span></button>
              </span>`
          : html`<button class="pill" @click=${() => (this._asking = true)}><span>${t("lights_take_over")}</span></button>`}
      </div>`;
    }
    const known: Record<string, Key> = {
      lights_cannot_join: "lights_problem_join",
      bridge_unpaired: "lights_problem_unpaired",
      bridge_unreachable: "lights_problem_unreachable",
    };
    return html`<div class="note" role="status"><span>${t(known[problem.key] ?? "lights_problem", { detail })}</span></div>`;
  }

  /** What of an area cannot follow the beat. */
  private _areaNote(t: Translate, view: LightsView, area: LightArea, choice: Record<string, string>): unknown {
    const mode = view.modes.find((entry) => entry.id === (choice[area.key] ?? area.mode));
    if (!(area.key in choice)) return nothing;
    const zone = view.show?.zones.find((entry) => entry.key === area.key);
    const all = zone ? zone.fast.length + zone.slow.length : area.lamps.length;
    const slow = zone ? zone.slow.length : area.lamps.filter((id) => !view.lamps.find((lamp) => lamp.id === id)?.fast).length;
    if (!mode || mode.pulse === 0 || !slow || !all) return nothing;
    return html`<span class="sub">${slow === all ? t("lights_only_mood") : t("lights_some_mood", { n: slow, all })}</span>`;
  }

  private _lampNote(t: Translate, lamp: LightLamp): unknown {
    if (lamp.player_id) return html`<span class="sub">${t("lights_elsewhere", { name: this.names(lamp.player_id) })}</span>`;
    return lamp.fast ? nothing : html`<span class="sub">${t("lights_only_mood")}</span>`;
  }

  /** The ticks answer at once; the lights follow. */
  private _set(choice: Record<string, string>): void {
    const view = this._view;
    if (!view) return;
    if (!Object.keys(choice).length) {
      void this._send("stop", { player_id: this.player });
      return;
    }
    const show = view.show ?? { state: "connecting", choice, strength: view.last?.strength ?? 50, brightness: view.last?.brightness ?? 100, stage: 0, zones: [], out: [], problem: null };
    this._view = { ...view, show: { ...show, choice } };
    void this._send("set", { player_id: this.player, choice });
  }

  private async _slide(change: { strength?: number; brightness?: number }): Promise<void> {
    await this._send("set", { player_id: this.player, ...change });
    if (change.strength !== undefined) this._strength = null;
    if (change.brightness !== undefined) this._brightness = null;
  }

  private async _saveArea(event: Event, lamps: string[]): Promise<void> {
    event.preventDefault();
    const name = String(new FormData(event.target as HTMLFormElement).get("name") ?? "").trim();
    if (!name || !this._view?.show) return;
    const { choice } = this._view.show;
    const saved = await this._send<{ key: string }>("area/save", { name, lamps });
    if (!saved) return;
    this._naming = this._adding = false;
    // The new area takes the place of its lights, in the mode most of them had
    const rest = Object.fromEntries(Object.entries(choice).filter(([key]) => !lamps.includes(key)));
    await this._send("set", { player_id: this.player, choice: { ...rest, [saved.key]: choice[lamps[0]] } });
    toast(this, translator(this.hass)("lights_area_saved", { name }));
  }
}

// -------------------------------------------------------------------- song

/** Calmer or stronger lights for one song, for everybody. */
export class MixtapeLightsSong extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @property({ attribute: false }) song = 0;
  @state() private _steps: number | null = null;

  static override styles = [
    ...STYLES,
    css`
      .line {
        padding: 0 8px 6px 44px;
      }
      .what {
        font-size: 15px;
      }
    `,
  ];

  override updated(changed: PropertyValues): void {
    if (changed.has("song") && this.hass && this.song) void this._send();
  }

  override render() {
    const t = translator(this.hass);
    const steps = this._steps;
    const text = !steps ? t("lights_song_normal") : t(steps > 0 ? "lights_song_up" : "lights_song_down", { n: Math.abs(steps) });
    return html`<div class="line">
      <span class="what"><b>${t("lights_song")}</b><span class="sub" aria-live="polite">${text}</span></span>
      <span class="chips">
        <button class="pill" ?disabled=${steps === null || steps <= -ADJUST_MAX} @click=${() => this._send(steps! - 1)}><span>${t("lights_calmer")}</span></button>
        <button class="pill" ?disabled=${steps === null || steps >= ADJUST_MAX} @click=${() => this._send(steps! + 1)}><span>${t("lights_stronger")}</span></button>
      </span>
    </div>`;
  }

  private async _send(steps?: number): Promise<void> {
    const song = this.song;
    const before = this._steps;
    this._steps = steps ?? null;
    try {
      const answer = await this.hass!.callWS<{ steps: number }>({ type: "cloudless_mixtape/lights/song", song_id: song, ...(steps === undefined ? {} : { steps }) });
      if (song === this.song) this._steps = answer.steps;
    } catch (err: any) {
      this._steps = before;
      if (steps !== undefined) toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
    }
  }
}

// ---------------------------------------------------------------- settings

interface AreaDraft {
  key?: string;
  name: string;
  lamps: string[];
}

/** Areas, modes and the Hue bridge. Admins change them, for everybody. */
export class MixtapeLightsPrefs extends LightsBase {
  /** The area or mode folded open. */
  @state() private _open = "";
  @state() private _draft: AreaDraft | null = null;
  @state() private _search = "";
  @state() private _naming = "";
  @state() private _deleting = "";
  /** The bridge that waits for its button, and whether it stayed unpressed. */
  @state() private _pairing = "";
  @state() private _late = "";
  /** A slider being dragged. */
  @state() private _drag: { id: string; value: number } | null = null;
  private _loaded = false;

  static override styles = STYLES;

  protected get _target(): undefined {
    return undefined;
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this._pairing = "";
  }

  override updated(): void {
    if (this.hass && !this._loaded) {
      this._loaded = true;
      void this._load();
    }
  }

  override render() {
    const t = translator(this.hass);
    if (!this.hass?.user?.is_admin) return html`<p class="sub">${t("lights_admin_only")}</p>`;
    const view = this._view;
    if (!view) return html`<p class="sub">${this._failed || t("loading")}</p>`;
    const pause = view.pause_choices.includes(view.pause_seconds) ? view.pause_choices : [view.pause_seconds, ...view.pause_choices];
    return html`${view.bridges.length ? this._renderBridges(t, view) : nothing}
      <div class="group">
        <h3>${t("lights_areas")}</h3>
        <p class="sub">${t("lights_areas_hint")}</p>
        <div class="rows">${view.areas.map((area) => this._renderArea(t, view, area))}</div>
        ${this._draft && !this._draft.key
          ? this._renderDraft(t, view)
          : html`<div class="chips">
              <button class="pill" @click=${() => this._edit({ name: "", lamps: [] })}>${icon("plus")}<span>${t("lights_area_new")}</span></button>
            </div>`}
      </div>
      <div class="group">
        <h3>${t("lights_modes")}</h3>
        <p class="sub">${t("lights_modes_hint")}</p>
        <div class="rows">${view.modes.map((mode) => this._renderMode(t, mode))}</div>
      </div>
      <div class="group">
        <h3>${t("lights_always")}</h3>
        ${toggle(t("lights_include_off"), view.include_off, (on) => this._send("settings", { include_off: on }), t("lights_include_off_hint"))}
        <div class="line">
          <span class="what"><span>${t("lights_pause")}</span><span class="sub">${t("lights_pause_hint")}</span></span>
          <select aria-label=${t("lights_pause")} @change=${(event: Event) => this._send("settings", { pause_seconds: Number((event.target as HTMLSelectElement).value) })}>
            ${pause.map((seconds) => html`<option value=${String(seconds)} ?selected=${seconds === view.pause_seconds}>${seconds ? t("lights_seconds", { n: seconds }) : t("lights_at_once")}</option>`)}
          </select>
        </div>
      </div>
      <p class="sub">${t("lights_flash_note")}</p>`;
  }

  // ------------------------------------------------------------------ bridge

  private _renderBridges(t: Translate, view: LightsView): TemplateResult {
    return html`<div class="group">
      <h3>${t("lights_bridge")}</h3>
      ${view.bridges.map((bridge) => {
        const waits = this._pairing === bridge.id;
        const sub = waits ? t("lights_press") : this._late === bridge.id ? t("lights_press_late") : t(bridge.paired ? "lights_paired" : "lights_unpaired");
        return html`<div class="line">
          <span class="what"><b>${bridge.name}</b><span class="sub" role="status">${sub}</span></span>
          ${waits
            ? html`<button class="pill quiet" @click=${() => (this._pairing = "")}><span>${t("cancel")}</span></button>`
            : bridge.paired
              ? html`<button class="pill quiet" @click=${() => this._send("bridge/forget", { bridge_id: bridge.id })}>${icon("linkOff")}<span>${t("lights_unpair")}</span></button>`
              : html`<button class="pill primary" @click=${() => this._pair(bridge.id)}>${icon("link")}<span>${t("lights_pair")}</span></button>`}
        </div>`;
      })}
      <p class="sub">${t("lights_bridge_hint", { n: view.max_fast })}</p>
    </div>`;
  }

  private async _pair(bridge: string): Promise<void> {
    this._late = "";
    this._pairing = bridge;
    for (let tries = 0; tries < PAIR_TRIES && this._pairing === bridge && this.hass; tries++) {
      try {
        const { paired } = await this.hass.callWS<{ paired: boolean }>({ type: "cloudless_mixtape/lights/bridge/pair", bridge_id: bridge });
        if (paired) {
          this._pairing = "";
          await this._load();
          return;
        }
      } catch (err: any) {
        this._pairing = "";
        toast(this, translator(this.hass)("failed", { detail: err?.message ?? String(err) }));
        return;
      }
      await new Promise((resolve) => window.setTimeout(resolve, PAIR_EVERY_MS));
    }
    if (this._pairing === bridge) {
      this._pairing = "";
      this._late = bridge;
    }
  }

  // ------------------------------------------------------------------- areas

  private _head(id: string, title: string, sub: string): TemplateResult {
    const open = this._open === id;
    return html`<button class="head-row ${open ? "open" : ""}" aria-expanded=${open ? "true" : "false"} @click=${() => this._unfold(open ? "" : id)}>
      <span><b>${title}</b>${sub ? html`<span class="sub">${sub}</span>` : nothing}</span>${icon("chevron")}
    </button>`;
  }

  private _unfold(id: string): void {
    this._open = id;
    this._draft = null;
    this._naming = this._deleting = "";
  }

  private _renderArea(t: Translate, view: LightsView, area: LightArea): TemplateResult {
    const id = `area:${area.key}`;
    const own = area.kind === "own";
    const mode = view.modes.find((entry) => entry.id === area.mode);
    const count = area.lamps.length === 1 ? t("lights_lamp_one") : t("lights_lamps", { n: area.lamps.length });
    const offset = this._drag?.id === id ? this._drag.value : area.offset;
    return html`<div>
      <div class="line">${this._head(id, area.name, [t(`lights_kind_${area.kind}` as Key), count, area.hidden ? t("lights_hidden") : modeName(t, mode)].join(" · "))}</div>
      <cloudless-mixtape-fold
        .open=${this._open === id}
        .content=${() => html`<div class="form">
          ${toggle(t("lights_visible"), !area.hidden, (on) => this._send("settings", { hidden: view.areas.filter((entry) => (entry.key === area.key ? !on : entry.hidden)).map((entry) => entry.key) }))}
          <div class="line">
            <span class="what">${t("lights_default_mode")}</span>
            <select aria-label=${t("lights_default_mode")} @change=${(event: Event) => this._send("settings", { area: area.key, mode: (event.target as HTMLSelectElement).value })}>
              ${view.modes.map((entry) => html`<option value=${entry.id} ?selected=${entry.id === area.mode}>${modeName(t, entry)}</option>`)}
            </select>
          </div>
          ${slider(t("lights_offset"), offset, (value) => this._settle("settings", { area: area.key, offset: value }), {
            min: -300,
            max: 300,
            step: 10,
            text: offset ? t(offset > 0 ? "lights_offset_early" : "lights_offset_late", { n: Math.abs(offset) }) : t("lights_offset_none"),
            input: (value) => (this._drag = { id, value }),
            ends: [t("lights_later"), t("lights_earlier")],
          })}
          <p class="sub">${t("lights_offset_hint")}</p>
          ${own
            ? this._draft?.key === area.key
              ? this._renderDraft(t, view)
              : html`<div class="chips">
                  <button class="pill" @click=${() => this._edit({ key: area.key, name: area.name, lamps: area.lamps })}>${icon("pencil")}<span>${t("lights_area_edit")}</span></button>
                  ${this._deleteButton(t, id, () => this._send("area/delete", { key: area.key }))}
                </div>`
            : nothing}
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`;
  }

  /** Deleting asks a second time. */
  private _deleteButton(t: Translate, id: string, run: () => void): TemplateResult {
    const sure = this._deleting === id;
    return html`<button class="pill ${sure ? "danger" : "quiet"}" @click=${() => (sure ? ((this._deleting = ""), run()) : (this._deleting = id))}>
      ${icon("trash")}<span>${t(sure ? "lights_delete_sure" : "delete")}</span>
    </button>`;
  }

  private _edit(draft: AreaDraft): void {
    this._draft = draft;
    this._search = "";
  }

  private _renderDraft(t: Translate, view: LightsView): TemplateResult {
    const draft = this._draft!;
    return html`<form class="form" @submit=${this._saveDraft}>
      <input
        type="text"
        maxlength="40"
        required
        .value=${draft.name}
        placeholder=${t("lights_area_name")}
        aria-label=${t("lights_area_name")}
        @input=${(event: Event) => (this._draft = { ...draft, name: (event.target as HTMLInputElement).value })}
      />
      ${lampList(
        t,
        view.lamps,
        this._search,
        (text) => (this._search = text),
        (lamp) => draft.lamps.includes(lamp.id),
        (lamp) => (this._draft = { ...draft, lamps: draft.lamps.includes(lamp.id) ? draft.lamps.filter((id) => id !== lamp.id) : [...draft.lamps, lamp.id] }),
      )}
      <div class="chips">
        <button class="pill primary" ?disabled=${!draft.name.trim() || !draft.lamps.length}><span>${t("save")}</span></button>
        <button type="button" class="pill quiet" @click=${() => (this._draft = null)}><span>${t("cancel")}</span></button>
      </div>
    </form>`;
  }

  private async _saveDraft(event: Event): Promise<void> {
    event.preventDefault();
    const draft = this._draft;
    if (!draft?.name.trim() || !draft.lamps.length) return;
    if (await this._send("area/save", { ...draft, name: draft.name.trim() })) this._draft = null;
  }

  // ------------------------------------------------------------------- modes

  private _renderMode(t: Translate, mode: LightMode): TemplateResult {
    const id = `mode:${mode.id}`;
    const change = (values: Partial<LightMode>) => this._settle("mode/save", { mode: { id: mode.id, ...values } });
    const share = (key: "beats" | "bass" | "loudness" | "highs" | "pulse" | "soft" | "unison" | "bright_min" | "bright_max", label: Key, options: { min?: number; max?: number } = {}) => {
      const drag = `${id}:${key}`;
      const value = this._drag?.id === drag ? this._drag.value : mode[key];
      return slider(t(label), value, (next) => change({ [key]: next }), { ...options, step: options.min ? 1 : 5, input: (next) => (this._drag = { id: drag, value: next }) });
    };
    const sub = mode.changed ? t("lights_mode_changed") : mode.own ? t("lights_mode_own") : t(`lights_mode_${mode.id}_hint` as Key);
    return html`<div>
      <div class="line">${this._head(id, modeName(t, mode), sub)}</div>
      <cloudless-mixtape-fold
        .open=${this._open === id}
        .content=${() => html`<div class="form">
          <div class="line">
            <span class="what">${t("lights_max_stage")}</span>
            <select aria-label=${t("lights_max_stage")} @change=${(event: Event) => change({ max_stage: Number((event.target as HTMLSelectElement).value) })}>
              ${STAGES.map((stage) => html`<option value=${String(stage)} ?selected=${stage === mode.max_stage}>${t(`lights_stage_${stage}` as Key)}</option>`)}
            </select>
          </div>
          <div class="line">
            <span class="what">${t("lights_colors")}</span>
            <select aria-label=${t("lights_colors")} @change=${(event: Event) => this._colors(mode, (event.target as HTMLSelectElement).value as LightMode["colors"], change)}>
              ${COLORS.map((colors) => html`<option value=${colors} ?selected=${colors === mode.colors}>${t(`lights_colors_${colors}`)}</option>`)}
            </select>
          </div>
          ${mode.colors === "palette" ? this._renderPalette(t, mode, change) : nothing}
          <h3>${t("lights_reacts")}</h3>
          <div class="sliders">${SHARES.map((key) => share(key, `lights_${key}`))}</div>
          <h3>${t("lights_movement")}</h3>
          <div class="sliders">
            ${share("pulse", "lights_pulse")} ${share("soft", "lights_soft")} ${share("unison", "lights_unison")}
            ${share("bright_min", "lights_bright_min", { min: 1, max: mode.bright_max })} ${share("bright_max", "lights_bright_max", { min: 5 })}
          </div>
          ${toggle(t("lights_white"), mode.white, (on) => change({ white: on }))} ${toggle(t("lights_breath"), mode.breath, (on) => change({ breath: on }), t("lights_breath_hint"))}
          ${toggle(t("lights_peaks"), mode.peaks, (on) => change({ peaks: on }))}
          ${this._naming === id
            ? html`<form class="line" @submit=${(event: Event) => this._copyMode(event, mode)}>
                <input type="text" name="name" maxlength="40" required placeholder=${t("lights_mode_name")} aria-label=${t("lights_mode_name")} />
                <button class="pill primary"><span>${t("save")}</span></button>
              </form>`
            : nothing}
          <div class="chips">
            <button class="pill" @click=${() => (this._naming = this._naming === id ? "" : id)}>${icon("plus")}<span>${t("lights_mode_copy")}</span></button>
            ${mode.own ? this._deleteButton(t, id, () => this._send("mode/delete", { mode_id: mode.id })) : nothing}
            ${mode.changed ? html`<button class="pill quiet" @click=${() => this._send("mode/delete", { mode_id: mode.id })}>${icon("undo")}<span>${t("lights_mode_reset")}</span></button>` : nothing}
          </div>
        </div>`}
      ></cloudless-mixtape-fold>
    </div>`;
  }

  private _colors(mode: LightMode, colors: LightMode["colors"], change: (values: Partial<LightMode>) => void): void {
    change({ colors, ...(colors === "palette" && !mode.palette.length ? { palette: PALETTE_START } : {}) });
  }

  private _renderPalette(t: Translate, mode: LightMode, change: (values: Partial<LightMode>) => void): TemplateResult {
    const palette = mode.palette;
    return html`<div class="palette">
      ${palette.map(
        (color, index) =>
          html`<input
            type="color"
            .value=${color}
            aria-label=${t("lights_color_n", { n: index + 1 })}
            @change=${(event: Event) => change({ palette: palette.map((entry, at) => (at === index ? (event.target as HTMLInputElement).value : entry)) })}
          />`,
      )}
      ${palette.length < PALETTE_MAX ? html`<button class="pill quiet" aria-label=${t("lights_color_add")} @click=${() => change({ palette: [...palette, "#ffffff"] })}>${icon("plus")}</button>` : nothing}
      ${palette.length > 1 ? html`<button class="pill quiet" aria-label=${t("lights_color_remove")} @click=${() => change({ palette: palette.slice(0, -1) })}>${icon("minus")}</button>` : nothing}
    </div>`;
  }

  private async _copyMode(event: Event, mode: LightMode): Promise<void> {
    event.preventDefault();
    const name = String(new FormData(event.target as HTMLFormElement).get("name") ?? "").trim();
    if (!name) return;
    const { id: _id, own: _own, changed: _changed, ...values } = mode;
    const saved = await this._send<{ id: string }>("mode/save", { mode: { ...values, name } });
    if (saved) this._unfold(`mode:${saved.id}`);
  }

  /** A slider let go: it keeps its place until the answer is there. */
  private async _settle(type: string, message: Record<string, unknown>): Promise<void> {
    const drag = this._drag;
    await this._send(type, message);
    if (this._drag === drag) this._drag = null;
  }
}

if (!customElements.get("cloudless-mixtape-lights")) customElements.define("cloudless-mixtape-lights", MixtapeLights);
if (!customElements.get("cloudless-mixtape-lights-song")) customElements.define("cloudless-mixtape-lights-song", MixtapeLightsSong);
if (!customElements.get("cloudless-mixtape-lights-prefs")) customElements.define("cloudless-mixtape-lights-prefs", MixtapeLightsPrefs);
