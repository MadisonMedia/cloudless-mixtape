// The card for old web engines: the usual one, with what its rewritten styles need from the page
// (see legacy-css.mjs). Built by legacy.mjs into a file of its own; the usual card has none of it.

import "./legacy-polyfills";
import "./index";
import { CONDITIONS, VALUES } from "legacy-values";

// ---- the parts of a colour that a style attribute sets, for mixing it ----

const pen = document.createElement("canvas").getContext("2d")!;
const parts = new Map<string, string>();

function colorParts(name: string, color: string): string {
  let numbers = parts.get(color);
  if (numbers === undefined) {
    pen.fillStyle = "#000";
    pen.fillStyle = color;
    const hex = /^#(..)(..)(..)$/.exec(String(pen.fillStyle));
    numbers = hex ? hex.slice(1).map((part) => parseInt(part, 16)).join(",") : "";
    if (parts.size > 200) parts.clear();
    parts.set(color, numbers);
  }
  if (!numbers) return "";
  const [r, g, b] = numbers.split(",");
  return `;${name}-r:${r};${name}-g:${g};${name}-b:${b}`;
}

const setAttribute = Element.prototype.setAttribute;
Element.prototype.setAttribute = function (this: Element, name: string, value: string): void {
  if (name === "style" && typeof value === "string" && value.includes("--")) {
    // the delay of a row stops growing with the fifteenth
    value = value.replace(/--i:(\d+)/, (_, count: string) => `--i:${Math.min(Number(count), 14)}`);
    const color = /(--mx-accent|--tag):\s*([^;]+)/.exec(value);
    if (color && !color[2].startsWith("var(")) value += colorParts(color[1], color[2].trim());
  }
  setAttribute.call(this, name, value);
};

// ---- sizes that depend on the container: the card itself, and the stage inside it ----

interface Box {
  width: number;
  height: number;
  /** Only a container for heights when both its sides are fixed. */
  both: boolean;
}

/** `clamp(36px, 11cqmin, 44px)` and the like, as a function of the container. */
function compile(text: string): (box: Box) => number {
  const code = text
    .replace(/(\d+(?:\.\d+)?)(px|vw|vh|cqw|cqh|cqmin)\b/g, (_, number: string, unit: string) => (unit === "px" ? number : `(${number}*${unit})`))
    .replace(/\bcalc\b/g, "")
    .replace(/\b(min|max)\b/g, "Math.$1");
  const compute = new Function("cqw", "cqh", "cqmin", "vw", "vh", "clamp", `return ${code}`);
  const clamp = (low: number, value: number, high: number): number => Math.max(low, Math.min(value, high));
  return ({ width, height, both }) => {
    const [vw, vh] = [window.innerWidth / 100, window.innerHeight / 100];
    // without a height of its own, the container's height is the window's, as the units have it
    const [cqw, cqh] = [width / 100, both ? height / 100 : vh];
    return compute(cqw, cqh, Math.min(cqw, cqh), vw, vh, clamp) as number;
  };
}

/** Those of the window alone count for the whole page, also outside a player (the dialog). */
const ofContainer = (text: string): boolean => /cq(w|h|min)\b/.test(text);
const compiled = (entries: [string, string][]) => entries.map(([name, text]) => [name, compile(text)] as const);
const values = compiled(Object.entries(VALUES).filter(([, text]) => ofContainer(text)));
const pageValues = compiled(Object.entries(VALUES).filter(([, text]) => !ofContainer(text)));
const conditions = CONDITIONS.map((name) => {
  const [limit, side, size] = name.split("-");
  return { name, limit, side: side as "width" | "height", size: Number(size) };
});

function set(element: HTMLElement, box: Box, list: typeof values): void {
  for (const [name, compute] of list) {
    const next = `${Math.round(compute(box) * 100) / 100}px`;
    if (element.style.getPropertyValue(name) !== next) element.style.setProperty(name, next);
  }
}

function applyPage(): void {
  set(document.documentElement, { width: 0, height: 0, both: false }, pageValues);
}
applyPage();

function apply(element: HTMLElement, box: Box): void {
  set(element, box, values);
  const holds = conditions
    .filter(({ limit, side, size }) => (side === "width" || box.both) && (limit === "min" ? box[side] >= size : box[side] <= size))
    .map(({ name }) => name)
    .join(" ");
  if (element.getAttribute("lg") !== holds) element.setAttribute("lg", holds);
}

const boxes = new Map<HTMLElement, Box>();
const observer = new ResizeObserver((entries) => {
  for (const { target, contentRect } of entries) {
    const element = target as HTMLElement;
    if (!element.isConnected) {
      observer.unobserve(element);
      boxes.delete(element);
      continue;
    }
    const box = { width: contentRect.width, height: contentRect.height, both: element.classList.contains("stage") };
    boxes.set(element, box);
    apply(element, box);
  }
});
window.addEventListener("resize", () => {
  applyPage();
  boxes.forEach((box, element) => apply(element, box));
});

function watch(element: HTMLElement, both: boolean): void {
  if (boxes.has(element)) return;
  const { width, height } = element.getBoundingClientRect();
  const box = { width, height, both };
  boxes.set(element, box);
  apply(element, box);
  observer.observe(element);
}

/** The player is the container; its stage is one of its own. Both may come and go with a redraw. */
const player = customElements.get("cloudless-mixtape-player")!.prototype as { updated(changed: Map<string, unknown>): void };
const updated = player.updated;
player.updated = function (this: HTMLElement, changed) {
  watch(this, false);
  this.shadowRoot?.querySelectorAll<HTMLElement>(".stage").forEach((stage) => watch(stage, true));
  updated.call(this, changed);
};
