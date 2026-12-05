// Cloudless Mixtape: the player card for Home Assistant.

import "./card";
import "./editor";
import "./panel";

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

window.customCards = window.customCards ?? [];
if (!window.customCards.some((card) => card.type === "cloudless-mixtape-card")) {
  window.customCards.push({
    type: "cloudless-mixtape-card",
    name: "Cloudless Mixtape",
    description: "Player for Music Assistant with ratings and Rotation",
    preview: true,
    documentationURL: "https://github.com/MadisonMedia/cloudless-mixtape",
  });
}
