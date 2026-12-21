// What Chrome 68 lacks and the card (or Lit) uses. Loaded before everything else.

const define = (target: object, name: string, value: unknown): void => {
  if (!(name in target)) Object.defineProperty(target, name, { value, writable: true, configurable: true });
};

define(window, "globalThis", window);
define(window, "queueMicrotask", (task: () => void) => void Promise.resolve().then(task));
define(Object, "fromEntries", (entries: Iterable<[string, unknown]>) => {
  const out: Record<string, unknown> = {};
  for (const [key, value] of entries) out[key] = value;
  return out;
});
define(Array.prototype, "flat", function (this: unknown[], depth = 1): unknown[] {
  return this.reduce<unknown[]>(
    (out, item) => out.concat(Array.isArray(item) && depth > 1 ? (item as unknown[]).flat(depth - 1) : item),
    [],
  );
});
define(Array.prototype, "flatMap", function (this: unknown[], map: (item: unknown, index: number, all: unknown[]) => unknown): unknown[] {
  return ([] as unknown[]).concat(...this.map(map));
});
define(String.prototype, "matchAll", function* (this: string, pattern: RegExp) {
  const again = new RegExp(pattern.source, pattern.flags);
  for (let match = again.exec(this); match; match = again.exec(this)) {
    yield match;
    if (!match[0]) again.lastIndex += 1;
  }
});
define(Element.prototype, "toggleAttribute", function (this: Element, name: string, force = !this.hasAttribute(name)): boolean {
  if (force) this.setAttribute(name, "");
  else this.removeAttribute(name);
  return force;
});
define(Element.prototype, "replaceChildren", function (this: Element, ...nodes: (Node | string)[]): void {
  while (this.lastChild) this.lastChild.remove();
  this.append(...nodes);
});
define(DocumentFragment.prototype, "replaceChildren", (Element.prototype as unknown as { replaceChildren: unknown }).replaceChildren);

// Before Chrome 70 a sort mixes up equal entries of lists longer than ten.
{
  const probe = Array.from({ length: 512 }, (_, i) => ({ key: i % 2, i }));
  const stable = probe.sort((a, b) => a.key - b.key).every((item, i, all) => !i || all[i - 1].key !== item.key || all[i - 1].i < item.i);
  if (!stable) {
    const sort = Array.prototype.sort;
    const byText = (a: unknown, b: unknown): number => {
      if (a === undefined || b === undefined) return a === b ? 0 : a === undefined ? 1 : -1;
      const [x, y] = [String(a), String(b)];
      return x < y ? -1 : x > y ? 1 : 0;
    };
    Object.defineProperty(Array.prototype, "sort", {
      value: function (this: unknown[], compare: (a: unknown, b: unknown) => number = byText): unknown[] {
        const pairs = Array.from(this, (item, i) => ({ item, i }));
        sort.call(pairs, (a: { item: unknown; i: number }, b: { item: unknown; i: number }) => compare(a.item, b.item) || a.i - b.i);
        pairs.forEach(({ item }, i) => (this[i] = item));
        return this;
      },
      writable: true,
      configurable: true,
    });
  }
}

// Animations of an element, for those started with animate().
if (!("getAnimations" in (Element.prototype as object))) {
  const running = new WeakMap<Element, Set<Animation>>();
  const animate = Element.prototype.animate;
  const elements = Element.prototype as { animate: typeof animate };
  elements.animate = function (this: Element, frames, options): Animation {
    const animation = animate.call(this, frames, options);
    const all = running.get(this) ?? new Set<Animation>();
    running.set(this, all.add(animation));
    const done = (): void => void all.delete(animation);
    animation.addEventListener("finish", done);
    animation.addEventListener("cancel", done);
    return animation;
  };
  define(Element.prototype, "getAnimations", function (this: Element): Animation[] {
    return Array.from(running.get(this) ?? []);
  });
}

export {};
