// The logo as an icon of Home Assistant, "cloudless:mixtape": in one color, the way Home Assistant draws icons,
// and as soon as the picture is there, in color on top of it.
// Apart from ICON, the same file is part of every Cloudless building block with an entry in the sidebar.
const ICON = {
  name: "mixtape",
  picture: "logo.svg",
  path: "M94.9 465.2L85.8 465.4L76.8 463.9L68.8 460.9L61.2 456.5L56.2 452.2L50.1 445.2L45.5 437.2L42.6 428.8L18.1 254.2L18.6 245.8L21.1 236.2L25.1 227.8L30.8 220.4L37.8 214L42.2 211.1L50.2 207.5L59.8 205.2L330.2 167.1L341.8 166.5L351.2 168.1L361.2 172.1L371.2 179.2L376.3 184.8L380.4 190.8L382.9 195.8L385.4 203.2L409.4 372.8L409.8 381.8L407.4 394.2L402.9 404.2L397.2 411.6L392.8 415.9L385.8 420.9L374.8 425.4L325.2 432.9L303.3 399.2L299.8 396.1L292.8 393.2L286.2 393.1L165.2 410.1L157.8 413L153.6 416.8L151 420.8L139.6 458.8ZM141.8 355.3L294.2 333.9L307.8 329.9L316.2 324.9L323.3 318.8L329.4 310.8L333.4 302.8L335.9 293.8L336.8 284.8L335.4 273.2L332.4 264.2L329.4 258.8L324.3 251.8L314.2 243.1L308.8 240L300.8 237.1L294.2 235.7L287.2 235.1L272.8 236.6L127.2 257.1L120.8 258.6L114.2 261L105.8 266.1L99.2 271.9L95.1 276.8L90 285.2L87.1 293.2L85.6 302.2L85.6 309.8L87.1 318.8L90.1 327.2L94.6 334.8L101.2 342.4L108.2 347.9L117.2 352.4L125.8 354.9L135.2 355.7ZM139 329.8L132.2 330L128.8 329.3L120.8 325.4L114.7 318.8L111.6 311.2L111 306.2L111.6 301.2L112.5 297.8L115.1 292.8L121.8 286.1L125.2 284.1L130.2 282.6L135.2 282.1L139.8 282.6L145.8 284.6L149.8 287.1L156 294.2L158.8 302.8L158.4 311.8L156.8 316.2L154.4 320.2L147.8 326.4L143.8 328.5ZM291.7 308.2L282.8 308.4L276.8 306.4L272.8 303.9L266.7 297.2L263.6 289.2L263.1 283.8L263.7 279.8L265.1 275.2L267.6 270.8L270.8 267.1L274.8 264.1L283.2 261.1L287.2 260.8L293.2 261.5L297.8 263.2L301.8 265.6L308 272.8L309.9 276.8L310.9 281.2L310.4 290.8L306.9 298.2L303.2 302.5L299.2 305.5Z",
  secondaryPath: "M433.4 330.2L427.5 329.8L410.4 207.2L406.8 191.2L401 178.2L395.9 170.8L387.1 161.2L376.2 153L364.2 147.1L356.2 144.6L342.8 142.6L333.8 142.6L147.8 168.5L161.1 83.8L163 77.8L166.5 70.8L174.4 61.2L181.2 56.1L191.2 51.6L203.8 49.6L210.8 50.1L463.2 90.1L470.8 92.1L478.2 95.6L482.8 98.6L488.9 104.2L494 111.2L497.9 119.8L499.9 129.2L500 137.8L474.9 296.2L473.4 301.2L469.5 309.2L464.5 315.8L457.8 321.9L446.2 327.9L440.8 329.4Z",
};

const shared = (window.cloudlessIcons ??= {});

if (!shared.add) {
  const icons = new Map();
  const waiting = new Map();
  const sheets = new Map();
  const ours = new WeakSet();
  let drawn = [];

  // Home Assistant asks here for icons that start with "cloudless:". Those of a script that is still loading come later.
  (window.customIcons ??= {}).cloudless = {
    getIcon: (name) =>
      icons.has(name)
        ? Promise.resolve(icons.get(name))
        : new Promise((resolve) => waiting.set(name, [...(waiting.get(name) || []), resolve])),
  };

  /** Put the picture over an icon that shows a logo, or take it away when it now shows something else. */
  const paint = (el) => {
    try {
      const sheet = sheets.get(el.path);
      const now = el.shadowRoot.adoptedStyleSheets;
      if (sheet ? now.includes(sheet) : !now.some((s) => ours.has(s))) return;
      el.shadowRoot.adoptedStyleSheets = [...now.filter((s) => !ours.has(s)), ...(sheet ? [sheet] : [])];
    } catch (_err) {
      // The icon stays in one color.
    }
  };

  const colorize = (path, url) => {
    const img = new Image();
    img.onload = () => {
      try {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(
          `:host { background-image: url("${url}"); background-position: center; background-size: contain; background-repeat: no-repeat; background-origin: content-box; } svg { visibility: hidden; }`,
        );
        ours.add(sheet);
        sheets.set(path, sheet);
        drawn = drawn.filter((ref) => ref.deref());
        drawn.forEach((ref) => paint(ref.deref()));
      } catch (_err) {
        // The icon stays in one color.
      }
    };
    img.src = url;
  };

  /** Entries of the sidebar that were drawn before "cloudless:" was known stay empty, so they ask again. */
  const askAgain = (name) => {
    const main = document.querySelector("home-assistant")?.shadowRoot?.querySelector("home-assistant-main");
    for (const el of main?.shadowRoot?.querySelector("ha-sidebar")?.shadowRoot?.querySelectorAll("ha-icon") || []) {
      if (el.icon !== `cloudless:${name}` || el.shadowRoot?.querySelector("ha-svg-icon")?.path) continue;
      el.icon = undefined;
      // Home Assistant remembers that it did not know the icon.
      el._legacy = false;
      el.updateComplete?.then(() => (el.icon = `cloudless:${name}`));
    }
  };

  shared.get = (name) => icons.get(name);
  shared.add = ({ name, path, secondaryPath }, url) => {
    if (icons.has(name)) return;
    const icon = { path, secondaryPath, viewBox: "0 0 512 512" };
    icons.set(name, icon);
    waiting.get(name)?.forEach((resolve) => resolve(icon));
    waiting.delete(name);
    colorize(path, url);
    askAgain(name);
  };

  customElements
    .whenDefined("ha-svg-icon")
    .then(() => {
      const proto = customElements.get("ha-svg-icon").prototype;
      const updated = proto.updated;
      proto.updated = function (...args) {
        updated?.apply(this, args);
        // Remembered only until the picture is there.
        if (!sheets.has(this.path) && [...icons.values()].some((i) => i.path === this.path)) drawn.push(new WeakRef(this));
        paint(this);
      };
    })
    .catch(() => {});
}

shared.add(ICON, new URL(ICON.picture, import.meta.url).href + new URL(import.meta.url).search);
