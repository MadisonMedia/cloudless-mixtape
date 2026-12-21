// Write the built cards also as .br and .gz beside it. Home Assistant hands those out to
// browsers that accept them, so the card loads in a quarter of the bytes.
// With --check, only make sure the compressed files hold exactly the built cards.
import { readFileSync, writeFileSync } from "node:fs";
import { brotliCompressSync, brotliDecompressSync, constants, gunzipSync, gzipSync } from "node:zlib";

const frontend = new URL("../custom_components/cloudless_mixtape/frontend/", import.meta.url);
const cards = ["cloudless-mixtape-card.js", "cloudless-mixtape-card-legacy.js"];
const files = {
  br: {
    pack: (data) =>
      brotliCompressSync(data, {
        params: {
          [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT,
          [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
          [constants.BROTLI_PARAM_SIZE_HINT]: data.length,
        },
      }),
    unpack: brotliDecompressSync,
  },
  gz: { pack: (data) => gzipSync(data, { level: 9 }), unpack: gunzipSync },
};

let failed = false;
for (const name of cards) {
  const card = new URL(name, frontend);
  const source = readFileSync(card);
  for (const [ext, { pack, unpack }] of Object.entries(files)) {
    const target = new URL(`${card.href}.${ext}`);
    if (process.argv.includes("--check")) {
      let same = false;
      try {
        same = unpack(readFileSync(target)).equals(source);
      } catch {
        same = false;
      }
      if (!same) {
        console.error(`${target.pathname} is not the built card. Build the card again.`);
        failed = true;
      }
    } else {
      writeFileSync(target, pack(source));
    }
  }
}
process.exit(failed ? 1 : 0);
