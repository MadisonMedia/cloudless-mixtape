// Build the card for old web engines (Chrome 68, Safari 15) beside the usual one: the Mixtape
// app on a television or an old tablet loads it instead. Run it after the usual build, whose
// version it names in its first line: that is the version the integration compares.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { computed, conditions, legacyCss, mixColors, readButtons, readStyles } from "./legacy-css.mjs";

const { build } = createRequire(import.meta.url)("esbuild");

const source = new URL("./src/", import.meta.url);
const output = new URL("../custom_components/cloudless_mixtape/frontend/", import.meta.url);
const STYLE = /css`((?:[^`\\]|\\.)*)`/g;

const uncommented = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "");

/** Put `§n§` in place of each ${…}, so the styles can be read. */
function held(text) {
  const parts = [];
  const styles = uncommented(text).replace(/\$\{[^{}]*\}/g, (part) => `§${parts.push(part) - 1}§`);
  return { styles, back: (out) => out.replace(/§(\d+)§/g, (_, n) => parts[Number(n)]) };
}

const files = readdirSync(source).filter((name) => name.endsWith(".ts"));
for (const name of files) {
  const text = readFileSync(new URL(name, source), "utf8");
  readButtons(text);
  for (const [, style] of text.matchAll(STYLE)) readStyles(held(style).styles);
}

const styles = {
  name: "styles",
  setup(run) {
    run.onLoad({ filter: /[\\/]src[\\/][\w-]+\.ts$/ }, ({ path }) => {
      const contents = readFileSync(path, "utf8").replace(STYLE, (_, text) => {
        const { styles: held_, back } = held(text);
        try {
          return `css\`${back(legacyCss(held_))}\``;
        } catch (error) {
          throw new Error(`${path}: ${error.message}`);
        }
      });
      // colours mixed in the script (animations), and a tag that takes the accent colour
      return {
        contents: mixColors(contents).replace(
          'style="--tag:var(--mx-accent)"',
          'style="--tag:var(--mx-accent);--tag-r:var(--mx-accent-r);--tag-g:var(--mx-accent-g);--tag-b:var(--mx-accent-b)"',
        ),
        loader: "ts",
      };
    });
    // Known once all styles are read: the last module of the bundle carries it.
    run.onResolve({ filter: /^legacy-values$/ }, () => ({ path: "legacy-values", namespace: "values" }));
    run.onLoad({ filter: /.*/, namespace: "values" }, () => {
      for (const name of files) {
        for (const [, text] of readFileSync(new URL(name, source), "utf8").matchAll(STYLE)) legacyCss(held(text).styles);
      }
      const values = Object.fromEntries([...computed].map(([text, name]) => [name, text]));
      return { contents: `export const VALUES = ${JSON.stringify(values)}; export const CONDITIONS = ${JSON.stringify([...conditions])};`, loader: "js" };
    });
  },
};

const version = createHash("sha256")
  .update(readFileSync(new URL("cloudless-mixtape-card.js", output)))
  .digest("hex")
  .slice(0, 10);

await build({
  entryPoints: [fileURLToPath(new URL("legacy.ts", source))],
  bundle: true,
  format: "esm",
  target: ["chrome68", "safari15"],
  minify: !process.argv.includes("--readable"),
  legalComments: "none",
  tsconfigRaw: { compilerOptions: { target: "ES2022", experimentalDecorators: true, useDefineForClassFields: false } },
  banner: { js: `/*mixtape-card ${version}*/` },
  outfile: fileURLToPath(new URL("cloudless-mixtape-card-legacy.js", output)),
  nodePaths: (process.env.NODE_PATH ?? "").split(":").filter(Boolean),
  plugins: [styles],
  logLevel: "warning",
});
