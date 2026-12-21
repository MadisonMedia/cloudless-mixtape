// The card's styles for old web engines, first of all Chrome 68 (LG televisions from 2020).
//
// esbuild lowers the script, but not the styles inside css`…`. This rewrites what the old engine
// does not know and fails for anything it has no answer to, so a new style in the card cannot
// break the television unnoticed. What needs numbers from the page (container units, the parts
// of a colour) becomes a custom property that src/legacy.ts fills in.

const FLEX = /^(inline-)?flex$/;

/** Values that depend on the container or window, computed by src/legacy.ts: its text by name. */
export const computed = new Map();

function computedName(expression) {
  const text = expression.replace(/\s+/g, " ").trim();
  if (!computed.has(text)) computed.set(text, `--lg-${computed.size}`);
  return computed.get(text);
}

/** `name(…)` in the text with its arguments, innermost brackets included. */
function eachCall(text, name, replace) {
  let out = "";
  let from = 0;
  const start = new RegExp(`(^|[^\\w-])${name}\\(`, "g");
  for (let match = start.exec(text); match; match = start.exec(text)) {
    const at = match.index + match[1].length;
    const open = at + name.length;
    let depth = 0;
    let end = open;
    const parts = [];
    let part = open + 1;
    for (; end < text.length; end += 1) {
      if (text[end] === "(") depth += 1;
      else if (text[end] === ")" && --depth === 0) break;
      else if (text[end] === "," && depth === 1) {
        parts.push(text.slice(part, end).trim());
        part = end + 1;
      }
    }
    parts.push(text.slice(part, end).trim());
    out += text.slice(from, at) + replace(parts, text.slice(at, end + 1));
    from = end + 1;
    start.lastIndex = from;
  }
  return out + text.slice(from);
}

const NAMED = { transparent: [0, 0, 0, 0], white: [255, 255, 255, 1], black: [0, 0, 0, 1] };

function parseColor(text) {
  if (NAMED[text]) return NAMED[text];
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text)?.[1];
  if (hex) return [...(hex.length === 3 ? [...hex].map((c) => c + c) : hex.match(/../g)).map((c) => parseInt(c, 16)), 1];
  const rgb = /^rgba?\(([^)]*)\)$/.exec(text)?.[1].split(",").map(Number);
  if (rgb && rgb.length >= 3 && rgb.every(Number.isFinite)) return [rgb[0], rgb[1], rgb[2], rgb[3] ?? 1];
  const hsl = /^hsl\((\d+) (\d+)% (\d+)%\)$/.exec(text)?.slice(1).map(Number);
  if (hsl) {
    const [h, s, l] = [hsl[0], hsl[1] / 100, hsl[2] / 100];
    const f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return [f(0), f(8), f(4), 1];
  }
  throw new Error(`no colour for old engines: ${text}`);
}

const round = (value) => String(Math.round(value * 1000) / 1000);

/** color-mix() of a colour kept in a custom property with a fixed one, from the property's parts. */
export function mixColors(text) {
  return eachCall(text, "color-mix", ([space, first, second], whole) => {
    const match = /^var\((--[\w-]+)(?:,\s*([^)]+))?\)\s+(\d+)%$/.exec(first);
    if (space !== "in srgb" || !match) throw new Error(`no color-mix for old engines: ${whole}`);
    const [, name, fallback, percent] = match;
    const spare = fallback ? parseColor(fallback) : null;
    const [r, g, b, a] = parseColor(second);
    const p = Number(percent) / 100;
    const alpha = p + (1 - p) * a;
    const channel = (key, index, fixed) => {
      const part = `var(${name}-${key}${spare ? `, ${spare[index]}` : ""})`;
      const add = (fixed * a * (1 - p)) / alpha;
      return `calc(${part} * ${round(p / alpha)}${add ? ` + ${round(add)}` : ""})`;
    };
    return `rgba(${channel("r", 0, r)}, ${channel("g", 1, g)}, ${channel("b", 2, b)}, ${round(alpha)})`;
  });
}

/** Colours whose parts mixColors needs; src/legacy.ts adds the parts where a style attribute sets them. */
const PARTED = ["--mx-accent", "--tag", "--tone"];

function colorParts(name, value) {
  const alias = /^var\((--[\w-]+)(?:,\s*([^)]+))?\)$/.exec(value);
  if (alias) {
    const spare = alias[2] ? parseColor(alias[2]) : null;
    return ["r", "g", "b"].map((key, i) => [`${name}-${key}`, `var(${alias[1]}-${key}${spare ? `, ${spare[i]}` : ""})`]);
  }
  const color = parseColor(value);
  return ["r", "g", "b"].map((key, i) => [`${name}-${key}`, String(color[i])]);
}

const CONTAINER_UNIT = /\d(cqw|cqh|cqmin)\b/;
const COMPUTABLE = /^[\d.\s+\-*/(),]*$/;
/** Only numbers, px, window and container units: src/legacy.ts can compute it. */
const computable = (text) => COMPUTABLE.test(text.replace(/\b(clamp|min|max|calc)\b|(?<=\d)(px|vw|vh|cqw|cqh|cqmin)\b/g, ""));

/** min(), max(), clamp() and container units in a value. */
function lengths(text) {
  let out = text;
  for (const name of ["clamp", "min", "max"]) {
    out = eachCall(out, name, (parts, whole) => {
      if (computable(whole)) return `var(${computedName(whole)})`;
      // the count of a row in its list, limited where src/legacy.ts sees it set
      if (whole === "min(var(--i, 0), 14)") return "var(--i, 0)";
      // a tile between two limits: the limits only matter in a very small card
      if (name === "clamp" && parts[1].startsWith("calc(var(")) return parts[1];
      throw new Error(`no ${name}() for old engines: ${whole}`);
    });
  }
  return out.replace(/\b\d+(\.\d+)?(cqw|cqh|cqmin)\b/g, (whole) => `var(${computedName(whole)})`);
}

function declaration(name, value) {
  switch (name) {
    case "inset": {
      const [top, right = top, bottom = top, left = right] = value.split(/\s+/);
      return [["top", top], ["right", right], ["bottom", bottom], ["left", left]];
    }
    case "overflow":
      return value === "clip" ? [] : [[name, value]];
    case "aspect-ratio":
      return []; // see squareRules
    case "container-type":
      return [];
    // Measured on the television (Chrome 68): a layer for each row of a list halves the frame
    // rate, one for the list as a whole doubles it.
    case "will-change":
      return [];
    case "overflow-y":
      return value === "auto" ? [[name, value], ["will-change", "transform"]] : [[name, value]];
    case "appearance":
      return [["-webkit-appearance", value], [name, value]];
    case "overflow-wrap":
      return value === "anywhere" ? [["word-break", "break-word"]] : [[name, value]];
    case "width": {
      // min() with a percentage: one part as the width, the other as its limit
      const parts = /^min\((.*)\)$/.exec(value) && !computable(value) ? [] : null;
      if (parts) {
        eachCall(value, "min", (found) => (parts.push(...found), ""));
        const relative = parts.find((part) => part.includes("%"));
        const limit = parts.find((part) => part !== relative);
        if (parts.length === 2 && relative && computable(limit)) return [["width", relative], ["max-width", lengths(limit)]];
      }
      break;
    }
  }
  if (/\ddvh\b/.test(value)) return []; // the line before it says the same in vh
  const mixed = lengths(mixColors(value));
  const out = [[name, mixed]];
  if (PARTED.includes(name)) out.push(...colorParts(name, value));
  return out;
}

// ---- reading the styles ----

function parse(text) {
  const root = { children: [] };
  const stack = [root];
  let start = 0;
  const statement = (end) => {
    const line = text.slice(start, end).trim();
    if (!line) return;
    const at = line.indexOf(":");
    if (line.startsWith("@") || line.startsWith("§") || at < 0) stack[stack.length - 1].children.push({ raw: line });
    else stack[stack.length - 1].children.push({ name: line.slice(0, at).trim(), value: line.slice(at + 1).trim() });
  };
  let brackets = 0;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (c === "(") brackets += 1;
    else if (c === ")") brackets -= 1;
    else if (brackets) continue;
    else if (c === ";") {
      statement(i);
      start = i + 1;
    } else if (c === "{") {
      const node = { prelude: text.slice(start, i).trim().replace(/\s+/g, " "), children: [] };
      // styles taken over from elsewhere stand before a rule without a semicolon
      const taken = /^((?:§\d+§\s*)+)(.+)$/.exec(node.prelude);
      if (taken) {
        stack[stack.length - 1].children.push({ raw: taken[1].trim() });
        node.prelude = taken[2];
      }
      stack[stack.length - 1].children.push(node);
      stack.push(node);
      start = i + 1;
    } else if (c === "}") {
      statement(i);
      stack.pop();
      start = i + 1;
    }
  }
  statement(text.length);
  return root.children;
}

function print(nodes) {
  return nodes
    .map((node) => {
      if (node.raw !== undefined) return node.raw.startsWith("§") ? node.raw : `${node.raw};`;
      if (node.name !== undefined) return `${node.name}:${node.value};`;
      return `${node.prelude}{${print(node.children)}}`;
    })
    .join("\n");
}

function selectors(prelude) {
  const out = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i <= prelude.length; i += 1) {
    if (prelude[i] === "(") depth += 1;
    else if (prelude[i] === ")") depth -= 1;
    else if (i === prelude.length || (prelude[i] === "," && !depth)) {
      out.push(prelude.slice(from, i).trim());
      from = i + 1;
    }
  }
  return out;
}

const lastPart = (selector) => selector.split(/[\s>+~]+(?![^(]*\))/).pop();
const plain = (part) => part.replace(/:{1,2}[\w-]+(\([^)]*\))?/g, "") || part;

// ---- gap in flex boxes ----

/** What the card's rules say about a class on its own, to understand a rule that only changes a part. */
const known = new Map();

function read(nodes) {
  for (const node of nodes) {
    if (!node.children) continue;
    if (node.prelude.startsWith("@")) {
      if (!/^@(-webkit-)?keyframes/.test(node.prelude)) read(node.children);
      continue;
    }
    const own = Object.fromEntries(node.children.filter((d) => d.name).map((d) => [d.name, d.value]));
    for (const selector of selectors(node.prelude)) {
      if (/[\s>+~]/.test(selector.replace(/\([^)]*\)/g, ""))) continue;
      const key = plain(selector);
      const entry = known.get(key) ?? {};
      for (const name of ["display", "gap", "flex-direction", "flex-wrap"]) if (own[name] && !entry[name]) entry[name] = own[name];
      known.set(key, entry);
    }
  }
}

/** Every style first tells what it says about its classes. */
export const readStyles = (text) => read(parse(text));

const LAYOUT = ["display", "gap", "flex-direction", "flex-wrap"];

function gapRules(prelude, own) {
  if (!LAYOUT.some((name) => own[name])) return [];
  const rules = [];
  for (const selector of selectors(prelude)) {
    if (/::/.test(selector)) continue;
    // every class of the element's last part may say something, the first that does counts
    const part = plain(lastPart(selector));
    const bases = [part, ...(part.match(/\.[\w-]+/g) ?? [])].map((key) => known.get(key)).filter(Boolean);
    const all = (name) => own[name] ?? bases.find((base) => base[name])?.[name];
    const display = all("display");
    const gap = all("gap");
    if (!gap) continue;
    const children = `${selector} > * + *`;
    if (!display || !FLEX.test(display)) {
      // a flex box elsewhere, a grid here: its margins go
      if (own.display && bases.some((base) => FLEX.test(base.display ?? "") && base.gap)) {
        rules.push({ prelude: `${selector} > *`, children: [{ name: "margin-left", value: "0" }, { name: "margin-top", value: "0" }] });
      }
      continue;
    }
    const [rowGap, columnGap = rowGap] = lengths(gap).match(/var\([^)]*\)|\S+/g);
    const direction = all("flex-direction") ?? "row";
    const changed = !own.display && (own["flex-direction"] || own["flex-wrap"]);
    if (/^wrap/.test(all("flex-wrap") ?? "")) {
      // each child brings its gap to the right and below, the box gives the last ones back
      const at = (side) => own[`margin-${side}`] ?? margin(own.margin, side);
      const back = (value, size) => (value && value !== "0" ? `calc(${value} - ${size})` : size === "0" ? "0" : `calc(0px - ${size})`);
      rules.push(
        { prelude: `${selector} > *`, children: [{ name: "margin-right", value: columnGap }, { name: "margin-bottom", value: rowGap }, ...(changed ? [{ name: "margin-left", value: "0" }] : [])] },
        { prelude: selector, children: [{ name: "margin-right", value: back(at("right"), columnGap) }, { name: "margin-bottom", value: back(at("bottom"), rowGap) }] },
      );
      continue;
    }
    if (own["flex-wrap"] === "nowrap" && bases.some((base) => /^wrap/.test(base["flex-wrap"] ?? ""))) {
      // a box that wraps elsewhere: what that rule gave its children and took from it goes
      const none = ["margin-right", "margin-bottom"].map((name) => ({ name, value: "0" }));
      rules.push({ prelude: `${selector} > *`, children: none }, { prelude: selector, children: none.filter(({ name }) => !own[name] && !own.margin) });
    }
    const side = { row: "margin-left", "row-reverse": "margin-right", column: "margin-top", "column-reverse": "margin-bottom" }[direction];
    const value = direction.startsWith("row") ? columnGap : rowGap;
    rules.push({ prelude: children, children: [...(changed && side !== "margin-left" ? [{ name: "margin-left", value: "0" }] : []), { name: side, value }] });
  }
  return rules;
}

function margin(shorthand, side) {
  if (!shorthand) return undefined;
  const [top, right = top, bottom = top, left = right] = shorthand.split(/\s+/);
  return { top, right, bottom, left }[side];
}

// ---- grids on buttons ----

/** Classes the card gives to buttons: before Chrome 83 a button cannot be a grid, only a flex box. */
const buttons = new Set();

/** Collect the classes of the buttons in a script's templates. */
export function readButtons(text) {
  for (const [, classes] of text.matchAll(/<button\b(?:\s+(?:type|title|data-[\w-]+)="[^"]*")*\s+class="((?:\$\{[^}]*\}|[^"$])*)"/g)) {
    for (const [name] of classes.matchAll(/[a-z][\w-]+/g)) buttons.add(name);
  }
}

const isButton = (selector) => {
  const part = lastPart(selector);
  return /^button(?![\w-])/.test(part) || (plain(part).match(/\.[\w-]+/g) ?? []).some((name) => buttons.has(name.slice(1)));
};

/** A button's grid as a flex box: a single column, or a row whose one flexible column takes the rest. */
function buttonGrid(prelude, own) {
  if (!/^(inline-)?grid$/.test(own.display ?? "") || !selectors(prelude).some(isButton)) return null;
  const rest = Object.entries(own).filter(([name]) => !/^(display|place-items|justify-items|align-items|grid-|aspect-ratio)/.test(name));
  const display = own.display.replace("grid", "flex");
  const columns = own["grid-template-columns"];
  if (columns) {
    const tracks = columns.replace(/minmax\(0, 1fr\)/g, "1fr").split(" ");
    if (tracks.some((track) => track !== "auto" && track !== "1fr")) throw new Error(`no such grid on a button for old engines: ${columns}`);
    const wide = selectors(prelude).flatMap((selector) => tracks.flatMap((track, i) => (track === "1fr" ? [`${selector} > :nth-child(${i + 1})`] : [])));
    return {
      own: { ...Object.fromEntries(rest), display, "align-items": own["align-items"] ?? "stretch" },
      rules: [{ prelude: wide.join(", "), children: [{ name: "flex", value: "1 1 0" }, { name: "min-width", value: "0" }] }],
    };
  }
  const centred = own["place-items"] === "center";
  const across = centred ? "center" : own["justify-items"] ?? "stretch";
  return {
    own: { ...Object.fromEntries(rest), display, "flex-direction": "column", "align-items": across, ...(centred ? { "justify-content": "center" } : {}) },
    rules: [],
  };
}

// ---- squares ----

/** A square box: something as high as the box is wide stands in it, under its content. A picture
 *  has no such inside; covers are square by themselves. */
function squareRules(prelude, own) {
  const ratio = own["aspect-ratio"];
  if (!ratio) return [];
  const before = selectors(prelude).map((selector) => `${selector}::before`).join(", ");
  if (ratio === "auto") return [{ prelude: before, children: [{ name: "content", value: "none" }] }];
  if (ratio !== "1 / 1") throw new Error(`no aspect-ratio for old engines: ${ratio}`);
  const inside = { prelude: selectors(prelude).map((selector) => `${selector} > *`).join(", "), children: [{ name: "grid-area", value: "1 / 1" }] };
  const square = { content: '""', display: "block", "padding-bottom": "100%", "grid-area": "1 / 1" };
  return [
    { prelude: before, children: Object.entries(square).map(([name, value]) => ({ name, value })) },
    ...(own.display === "grid" ? [inside] : []),
  ];
}

// ---- container queries ----

/** The conditions src/legacy.ts checks on the containers. */
export const conditions = new Set();

function container(node) {
  const match = /^@container \((min|max)-(width|height): (\d+)px\)$/.exec(node.prelude);
  if (!match) throw new Error(`no container query for old engines: ${node.prelude}`);
  const name = `${match[1]}-${match[2]}-${match[3]}`;
  conditions.add(name);
  return node.children.map((rule) => ({
    ...rule,
    prelude: selectors(rule.prelude)
      .map((selector) => `:host([lg~="${name}"]) ${selector}, .stage[lg~="${name}"] ${selector}`)
      .join(", "),
  }));
}

// ---- all of it ----

function rewrite(nodes) {
  const out = [];
  for (const node of nodes) {
    if (!node.children) {
      out.push(node);
      continue;
    }
    if (node.prelude.startsWith("@container")) {
      out.push(...rewrite(container(node)));
      continue;
    }
    if (node.prelude.startsWith("@") && !/keyframes/.test(node.prelude)) {
      out.push({ prelude: node.prelude, children: rewrite(node.children) });
      continue;
    }
    if (/keyframes/.test(node.prelude)) {
      out.push({
        prelude: node.prelude,
        children: node.children.map((step) => ({ prelude: step.prelude, children: declarations(step.children) })),
      });
      continue;
    }
    if (/::part\(/.test(node.prelude)) continue;
    const prelude = node.prelude.replace(/:focus-visible/g, ":focus");
    let own = Object.fromEntries(node.children.filter((d) => d.name).map((d) => [d.name, d.value]));
    const asFlex = buttonGrid(prelude, own);
    if (asFlex) own = asFlex.own;
    const children = declarations(asFlex ? Object.entries(own).map(([name, value]) => ({ name, value })) : node.children);
    if (FLEX.test(own.display ?? "")) children.splice(0, children.length, ...children.filter((d) => d.name !== "gap"));
    out.push({ prelude, children }, ...(asFlex?.rules ?? []), ...gapRules(prelude, own), ...squareRules(prelude, own));
    if (own["scrollbar-width"] === "none") {
      const bars = selectors(prelude).map((selector) => `${selector}::-webkit-scrollbar`).join(", ");
      out.push({ prelude: bars, children: [{ name: "display", value: "none" }] });
    }
  }
  return out;
}

const declarations = (nodes) =>
  nodes.flatMap((node) => (node.name === undefined ? [node] : declaration(node.name, node.value).map(([name, value]) => ({ name, value }))));

/** What Chrome 68 does not know and has no harmless way of ignoring. */
const UNKNOWN =
  /[^-\w](min|max|clamp|color-mix)\(|\d(cqw|cqh|cqmin|cqmax|dvh|svh|lvh)\b|(^|[;{\s])(inset|aspect-ratio|translate|rotate|scale)\s*:|@(container|layer|starting-style)|:(is|where|has)\(|:focus-visible|light-dark\(|oklch\(|conic-gradient\(/;

/** Scrollbars before scrollbar-width and scrollbar-color: narrow and dark in every list. */
const SCROLLBARS =
  "\n::-webkit-scrollbar{width:4px;height:4px;}\n::-webkit-scrollbar-thumb{background:rgba(255, 255, 255, 0.25);border-radius:2px;}\n";

/** One css`…` for old engines. `§n§` stands for what the script fills in. */
export function legacyCss(text) {
  // a shared piece without rules of its own stays as it is
  const out = (text.includes(":host") ? SCROLLBARS : "") + print(rewrite(parse(text)));
  const bad = UNKNOWN.exec(out);
  if (bad) throw new Error(`not for old engines: …${out.slice(Math.max(0, bad.index - 60), bad.index + 60)}…`);
  return out;
}
