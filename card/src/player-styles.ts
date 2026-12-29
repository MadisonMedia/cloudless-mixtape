import { css } from "lit";

export const playerStyles = css`
  :host {
    display: block;
    container-type: inline-size;
    --mx-accent: hsl(252 85% 76%);
    --mx-on-accent: #14141a;
    --mx-text: #fff;
    --mx-sub: rgba(255, 255, 255, 0.72);
    --mx-line: rgba(255, 255, 255, 0.12);
  }
  :host([dialog]) {
    height: 100%;
  }
  .root {
    position: relative;
    /* Room for the phone's status and gesture bars inside the Mixtape app: the backdrop shows
       behind them, the controls stay clear of them. Unset everywhere else. */
    box-sizing: border-box;
    padding-top: var(--mixtape-inset-top, 0px);
    padding-bottom: var(--mixtape-inset-bottom, 0px);
    overflow: hidden;
    /* clip, not hidden: nothing may scroll the blurred backdrop into view */
    overflow: clip;
    isolation: isolate;
    background: #101014;
    color: var(--mx-text);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, "Roboto", system-ui, sans-serif));
    line-height: 1.3;
    user-select: none;
    -webkit-user-select: none;
    --mx-t: var(--mx-motion, 1);
    --mx-ease: cubic-bezier(0.2, 0.8, 0.2, 1);
    /* The colour of a new cover flows in instead of switching */
    transition: --mx-accent calc(var(--mx-t) * 0.9s) ease;
  }
  .offline-note {
    position: absolute;
    top: calc(var(--mixtape-inset-top, 0px) + 6px);
    left: 50%;
    transform: translateX(-50%);
    z-index: 6;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 12px;
    border-radius: 999px;
    background: rgba(16, 16, 20, 0.78);
    color: var(--mx-sub);
    font-size: 12.5px;
    white-space: nowrap;
    pointer-events: none;
  }
  .offline-note .ic {
    width: 16px;
    height: 16px;
  }
  .backdrop {
    position: absolute;
    inset: -12%;
    z-index: -1;
    background-size: cover;
    background-position: center;
    filter: blur(48px) saturate(1.4) brightness(0.36);
    transform: scale(1.1);
    transition: background-image calc(var(--mx-t) * 0.9s) ease;
  }
  .idle .backdrop {
    inset: 0;
    transform: none;
    filter: none;
    background:
      radial-gradient(120% 90% at 0% 0%, color-mix(in srgb, var(--mx-accent) 45%, transparent), transparent 60%),
      radial-gradient(100% 90% at 100% 100%, color-mix(in srgb, var(--mx-accent) 25%, #3a1d5c), transparent 65%), #121218;
  }
  .stage-box {
    position: relative;
    aspect-ratio: 1 / 1;
    min-width: 0;
    min-height: 0;
  }
  .stage {
    position: absolute;
    inset: 0;
    overflow: hidden;
    overflow: clip;
    container-type: size;
  }

  /* ---------- sizes ---------- */
  .t-large {
    display: grid;
    grid-template-columns: minmax(280px, 44%) minmax(0, 1fr);
    height: clamp(440px, 58cqw, 620px);
  }
  :host([dialog]) .t-large {
    height: 100%;
  }
  .t-large .stage-box {
    aspect-ratio: auto;
    height: 100%;
  }
  .t-large.stacked {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    height: auto;
  }
  .t-large.stacked .stage-box {
    height: min(100cqw, 46vh);
    min-height: 300px;
  }
  .t-large.stacked .panel {
    height: 460px;
  }
  :host([dialog]) .t-large.stacked {
    height: 100%;
  }
  :host([dialog]) .t-large.stacked .panel {
    height: auto;
  }

  /* ---------- cover ---------- */
  .art,
  .art-fallback {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .art {
    object-fit: cover;
    transition:
      filter 0.5s ease,
      transform 0.6s var(--mx-ease),
      opacity calc(var(--mx-t) * 0.6s) ease;
  }
  /* A new cover fades in over the old one once it has loaded */
  .art-new {
    opacity: 0;
  }
  .art-new.loaded {
    opacity: 1;
  }
  .paused .art {
    filter: saturate(0.75) brightness(0.85);
  }
  .art-fallback {
    display: grid;
    place-items: center;
    background: linear-gradient(135deg, color-mix(in srgb, var(--mx-accent) 45%, #222), #15151b);
  }
  .art-fallback .ic {
    width: 30%;
    height: 30%;
    fill: rgba(255, 255, 255, 0.25);
  }
  .scrim {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background:
      linear-gradient(180deg, rgba(0, 0, 0, 0.72) 0%, rgba(0, 0, 0, 0.3) 24%, transparent 44%),
      linear-gradient(0deg, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.45) 30%, transparent 58%);
  }

  /* ---------- buttons on the cover ---------- */
  .btn {
    display: grid;
    place-items: center;
    border-radius: 50%;
    flex: none;
    transition:
      transform 0.15s ease,
      background-color 0.2s,
      color 0.2s;
  }
  button.btn:active {
    transform: scale(0.9);
  }
  .ghost {
    width: clamp(36px, 11cqmin, 44px);
    height: clamp(36px, 11cqmin, 44px);
    background: rgba(0, 0, 0, 0.32);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
  .ghost .ic {
    width: 22px;
    height: 22px;
  }
  .btn.small {
    width: 40px;
    height: 40px;
  }
  .btn.small .ic {
    width: 22px;
    height: 22px;
  }

  .top {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 3;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: clamp(12px, 4.5cqmin, 20px) clamp(12px, 4cqmin, 18px) 6px clamp(14px, 5cqmin, 22px);
    pointer-events: none;
  }
  .top > * {
    pointer-events: auto;
  }
  .meta {
    flex: 1;
    min-width: 0;
    pointer-events: none;
  }
  .meta > button {
    pointer-events: auto;
  }
  .title {
    font-size: clamp(15px, 5.2cqmin, 23px);
    font-weight: 650;
    line-height: 1.2;
    letter-spacing: -0.01em;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    text-shadow: 0 1px 12px rgba(0, 0, 0, 0.4);
  }
  .artist {
    margin-top: 3px;
    font-size: clamp(12px, 3.8cqmin, 16px);
    color: var(--mx-sub);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 100%;
    height: 28px;
    margin-top: 8px;
    padding: 0 11px;
    border-radius: 999px;
    font-size: 12.5px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.38);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  .chip .ic {
    width: 15px;
    height: 15px;
    color: var(--mx-accent);
  }
  .chip span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .chip.paused-rotation {
    gap: 4px;
    padding-right: 4px;
    pointer-events: auto;
    position: relative;
    z-index: 3;
  }
  .chip.paused-rotation .chip-act {
    flex: none;
    height: 22px;
    padding: 0 9px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 650;
    color: var(--mx-on-accent, #111);
    background: var(--mx-accent);
  }
  .chip.paused-rotation .chip-act + .chip-act {
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.14);
  }
  .chip.paused-rotation .chip-x {
    flex: none;
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    border-radius: 50%;
  }
  .chip.paused-rotation .chip-x .ic {
    width: 14px;
    height: 14px;
    color: var(--mx-sub);
  }
  .lib-add {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: 32px;
    margin-left: auto;
    padding: 0 12px 0 10px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    background: rgba(0, 0, 0, 0.38);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    transition: transform calc(var(--mx-t) * 0.15s) var(--mx-ease);
  }
  .lib-add:active {
    transform: scale(0.94);
  }
  .lib-add.small {
    width: 32px;
    padding: 0;
    justify-content: center;
  }
  .lib-add .ic {
    width: 18px;
    height: 18px;
    color: var(--mx-accent);
  }
  .top-actions {
    flex: none;
    display: flex;
    gap: 8px;
  }
  /* Where the title would hardly fit, starting a light show is left to the menu */
  @container (max-width: 345px) {
    .top-actions .lamp:not(.on) {
      display: none;
    }
  }

  .tap {
    position: absolute;
    inset: 0;
    z-index: 1;
    touch-action: pan-y;
  }

  .bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 2;
    display: grid;
    gap: clamp(2px, 1.4cqmin, 8px);
    padding: 0 clamp(12px, 4.5cqmin, 22px) clamp(10px, 4cqmin, 20px);
  }
  /* Nothing in the bottom part may make it wider than the card, however long a title is */
  .bottom {
    grid-template-columns: minmax(0, 1fr);
  }
  .bottom > * {
    min-width: 0;
  }
  .rate-row .rating {
    flex: none;
  }
  .rate-row .next-up {
    flex: 0 1 auto;
    max-width: 55%;
  }
  .rate-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    min-height: 36px;
  }
  .rating {
    margin-left: -6px;
    --mx-rating-size: clamp(22px, 6.4cqmin, 28px);
    --mx-rating-hit: clamp(32px, 9.6cqmin, 42px);
    --mx-rating-gap: 0px;
  }
  .next-up {
    min-width: 0;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    height: 30px;
    padding: 0 10px;
    border-radius: 999px;
    font-size: 12.5px;
    background: rgba(0, 0, 0, 0.36);
    border: 1px solid var(--mx-line);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
  .next-up .ic {
    width: 16px;
    height: 16px;
  }
  .next-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .count {
    flex: none;
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 700;
    line-height: 18px;
    text-align: center;
    background: #fff;
    color: #111;
  }
  @container (max-width: 300px) {
    .next-text {
      display: none;
    }
  }

  .progress,
  .volume {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .volume .btn.small {
    margin-left: -9px;
    width: 36px;
    height: 36px;
  }
  .time {
    flex: none;
    min-width: 34px;
    font-size: 11.5px;
    font-variant-numeric: tabular-nums;
    color: var(--mx-sub);
  }
  .time:last-child {
    text-align: right;
  }
  .bar {
    flex: 1;
    height: 28px;
    display: flex;
    align-items: center;
    cursor: pointer;
    touch-action: none;
  }
  .track {
    width: 100%;
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.26);
    overflow: hidden;
  }
  .fill {
    height: 100%;
    background: var(--mx-accent);
    border-radius: 2px;
  }

  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
  }
  .play {
    width: clamp(52px, 17cqmin, 72px);
    height: clamp(52px, 17cqmin, 72px);
    background: #fff;
    color: #111;
  }
  .play .ic {
    width: 46%;
    height: 46%;
  }
  .skip {
    width: clamp(42px, 13cqmin, 54px);
    height: clamp(42px, 13cqmin, 54px);
  }
  .skip .ic {
    width: 62%;
    height: 62%;
  }
  .side {
    width: clamp(38px, 11cqmin, 46px);
    height: clamp(38px, 11cqmin, 46px);
    touch-action: manipulation;
  }
  .side .ic {
    width: 54%;
    height: 54%;
  }
  .side.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }

  /* ---------- mini and icon ---------- */
  .mini-box,
  .idle-box {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: grid;
    place-items: center;
  }
  .t-mini .play {
    width: 46cqmin;
    height: 46cqmin;
    max-width: 72px;
    max-height: 72px;
  }
  .t-mini .top {
    padding: 6px;
  }
  .t-mini .ghost {
    width: 28px;
    height: 28px;
  }
  .t-mini .ghost .ic {
    width: 16px;
    height: 16px;
  }
  .icon-only {
    display: grid;
    place-items: center;
    width: 100%;
    min-height: 48px;
    aspect-ratio: 1 / 1;
    max-height: 96px;
    color: var(--primary-text-color, inherit);
  }
  .icon-only .ic {
    width: 28px;
    height: 28px;
  }

  /* ---------- nothing plays ---------- */
  .idle-box {
    align-content: safe center;
    gap: 12px;
    padding: 56px 16px 16px;
    text-align: center;
    overflow-y: auto;
    scrollbar-width: none;
  }
  .idle-icon {
    width: clamp(36px, 16cqmin, 64px);
    height: clamp(36px, 16cqmin, 64px);
    opacity: 0.4;
  }
  .idle-text {
    font-size: clamp(14px, 4.6cqmin, 18px);
    color: var(--mx-sub);
  }
  .chips.center {
    justify-content: center;
  }
  @container (max-height: 300px) {
    .idle-box .chips {
      display: none;
    }
  }

  /* ---------- under the cover, medium size ---------- */
  .below {
    display: grid;
    gap: 2px;
    padding: 12px 12px 12px;
  }
  .below-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 6px 4px;
  }
  .more {
    justify-self: start;
    padding: 6px;
    font-size: 13px;
    color: var(--mx-sub);
  }

  /* ---------- panel ---------- */
  .panel {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    min-width: 0;
    min-height: 0;
    background: rgba(16, 16, 20, 0.5);
  }
  .tabs {
    display: flex;
    gap: 4px;
    padding: 10px 14px 0;
    border-bottom: 1px solid var(--mx-line);
  }
  :host([dialog]) .tabs {
    padding-right: 14px;
  }
  .tabs button {
    position: relative;
    min-height: 44px;
    padding: 0 12px;
    font-size: 14.5px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .tabs button.on {
    color: var(--mx-text);
  }
  /* Something waits in the settings: open questions */
  .tabs .tab-dot {
    position: absolute;
    top: 9px;
    right: 3px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--mx-accent);
    box-shadow: 0 0 0 2px var(--mx-bg, #101014);
  }
  .tabs .tab-ic,
  .tabs .tab-short {
    display: none;
  }
  /* Narrow: an app-like navigation with icon and short label, all tabs in view */
  @container (max-width: 560px) {
    .tabs {
      gap: 0;
      padding: 4px 4px 0;
    }
    .tabs button {
      flex: 1 1 0;
      min-width: 0;
      display: grid;
      justify-items: center;
      gap: 2px;
      min-height: 52px;
      padding: 4px 2px 6px;
      font-size: 11px;
      font-weight: 600;
    }
    .tabs .tab-ic {
      display: block;
      width: 22px;
      height: 22px;
    }
    .tabs .tab-dot {
      top: 5px;
      right: auto;
      left: calc(50% + 7px);
    }
    .tabs .tab-label {
      display: none;
    }
    .tabs .tab-short {
      display: block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tabs button.on::after {
      left: 22%;
      right: 22%;
    }
  }
  .tabs button.on::after {
    content: "";
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: -1px;
    height: 3px;
    border-radius: 3px 3px 0 0;
    background: var(--mx-accent);
  }
  .panel-body {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 16px 18px 24px;
    scrollbar-width: thin;
    scrollbar-color: rgba(255, 255, 255, 0.25) transparent;
  }
  .panel-body p {
    margin: 0;
  }

  /* ---------- queue ---------- */
  .queue {
    display: grid;
    gap: 2px;
    margin: 0 -8px;
  }
  .queue h3 {
    padding: 12px 8px 6px;
  }
  .queue h3:first-child {
    padding-top: 0;
  }
  .queue > p {
    padding: 10px 8px 0;
  }
  .q-row {
    border-radius: 12px;
  }
  .q-row.open {
    --mx-swipe-bg: rgba(255, 255, 255, 0.08);
  }
  .q-main {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 6px 8px;
    text-align: left;
    border-radius: 12px;
  }
  .q-art {
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 8px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .q-art .ic {
    width: 20px;
    height: 20px;
    opacity: 0.5;
  }
  .q-text {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .q-title,
  .q-artist {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .q-title {
    font-size: 14.5px;
    font-weight: 550;
  }
  .q-artist {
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
  .q-time {
    flex: none;
    min-width: 32px;
    text-align: right;
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
    color: var(--mx-sub);
  }
  .q-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 0 6px 6px 8px;
  }
  .q-actions cloudless-mixtape-rating {
    --mx-rating-size: 22px;
    --mx-rating-hit: 36px;
    --mx-rating-gap: 0px;
    margin-left: -6px;
  }
  .q-buttons {
    display: flex;
    gap: 2px;
  }

  .q-main {
    touch-action: pan-y;
  }
  .q-line {
    display: flex;
    align-items: center;
  }
  .q-line .q-main {
    flex: 1;
    min-width: 0;
  }
  .q-grip {
    flex: none;
    display: grid;
    place-items: center;
    width: 34px;
    height: 44px;
    color: var(--mx-sub);
    opacity: 0.55;
    cursor: grab;
    touch-action: none;
    transition: opacity 0.15s;
  }
  .q-grip:hover {
    opacity: 1;
  }
  .q-grip .ic {
    width: 20px;
    height: 20px;
    fill: currentColor;
  }
  .q-row {
    -webkit-user-select: none;
    user-select: none;
  }
  .q-row.shifting {
    transition: transform calc(var(--mx-t) * 0.22s) cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  .q-row.dragging-row {
    position: relative;
    z-index: 5;
    cursor: grabbing;
    --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 14%, #26262e);
    box-shadow:
      0 14px 30px rgba(0, 0, 0, 0.5),
      0 0 0 1px color-mix(in srgb, var(--mx-accent) 40%, transparent);
  }
  .q-row.dragging-row[data-becomes]::after {
    content: "→ " attr(data-becomes);
    position: absolute;
    z-index: 3;
    top: 50%;
    right: 44px;
    transform: translateY(-50%);
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--mx-on-accent, #14141a);
    background: var(--mx-accent);
    animation: mx-pop calc(var(--mx-t) * 0.22s) ease-out both;
  }
  @keyframes mx-pop {
    from {
      opacity: 0;
      transform: translateY(-50%) scale(0.8);
    }
  }
  .queue h3 {
    transition:
      color 0.2s,
      text-shadow 0.2s;
  }
  .queue h3.drop-target {
    color: var(--mx-accent);
    text-shadow: 0 0 12px color-mix(in srgb, var(--mx-accent) 60%, transparent);
  }
  .q-passed {
    opacity: 0.5;
  }
  .q-passed .q-main {
    cursor: default;
  }
  .q-passed .q-art {
    filter: grayscale(1);
  }
  .q-passed .q-artist {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .q-passed .q-artist .ic {
    width: 14px;
    height: 14px;
  }
  .q-passed .q-artist span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  cloudless-mixtape-swipe[removed] .q-title,
  cloudless-mixtape-swipe[removed] .q-artist {
    text-decoration: line-through;
    text-decoration-color: rgba(255, 255, 255, 0.5);
  }
  .q-inline {
    flex: none;
    display: flex;
    align-items: center;
    padding-right: 4px;
  }
  .q-inline .btn.small {
    color: var(--mx-sub);
    transition:
      color 0.15s,
      background-color 0.15s;
  }
  .q-inline .btn.small:hover,
  .q-inline .btn.small:focus-visible {
    color: var(--mx-text);
    background: rgba(255, 255, 255, 0.08);
  }
  .btn.small.rated {
    color: var(--mx-accent);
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

  /* ---------- rating window ---------- */
  .rate-sheet {
    display: grid;
    justify-items: center;
    gap: 10px;
    padding: 6px 0 8px;
    text-align: center;
  }
  .rate-art {
    width: 104px;
    height: 104px;
    border-radius: 14px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.4);
    animation: mx-pop-in calc(var(--mx-t) * 0.36s) var(--mx-ease) both;
  }
  .rate-art .ic {
    width: 36px;
    height: 36px;
    opacity: 0.5;
  }
  .rate-text {
    display: grid;
    gap: 2px;
    max-width: 100%;
  }
  .rate-text b {
    font-size: 16px;
  }
  .rate-big {
    --mx-rating-size: 34px;
    --mx-rating-hit: 50px;
    --mx-rating-gap: 0px;
    margin-top: 4px;
  }
  .name-row {
    display: flex;
    gap: 8px;
    padding: 2px 8px 10px;
  }
  .radio-source {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 14px;
    font-size: 14px;
  }
  .radio-when {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding-bottom: 4px;
  }
  .radio-when .pill {
    flex: 1 1 auto;
    justify-content: center;
  }
  .name-row input {
    flex: 1;
    min-width: 0;
  }
  @keyframes mx-pop-in {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }

  /* ---------- devices ---------- */
  .devices {
    display: grid;
    gap: 8px;
  }
  .device {
    display: grid;
    grid-template-columns: minmax(90px, 38%) minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    min-height: 52px;
    padding: 4px 8px 4px 14px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid transparent;
    transition:
      background-color calc(var(--mx-t) * 0.25s),
      border-color calc(var(--mx-t) * 0.25s),
      opacity calc(var(--mx-t) * 0.25s);
  }
  .device.hero {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0;
    padding: 10px 8px 6px 14px;
    border-color: var(--mx-accent);
    background: color-mix(in srgb, var(--mx-accent) 18%, rgba(255, 255, 255, 0.06));
  }
  .device.hero .device-name {
    font-size: 17px;
    font-weight: 700;
  }
  .device.hero .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hero-volume {
    grid-column: 1 / -1;
    padding-right: 6px;
  }
  .block-head {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 8px;
    padding: 10px 8px 4px 14px;
  }
  .block-label {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-accent);
  }
  .block-label .ic {
    width: 14px;
    height: 14px;
  }
  .block-title {
    display: grid;
    min-width: 0;
  }
  .block-song {
    font-size: 16px;
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .block-title .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .block-name {
    padding: 6px 14px 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--mx-sub);
  }
  .device-group.single .block-name:last-child {
    padding-bottom: 12px;
  }
  .device-group.single .hero-volume {
    padding: 0 14px 6px;
  }
  .device-group.self {
    background: color-mix(in srgb, var(--mx-accent) 12%, rgba(255, 255, 255, 0.08));
  }
  .device-group .device.hero {
    border: 0;
    background: color-mix(in srgb, var(--mx-accent) 18%, transparent);
  }
  .device.here {
    min-height: 60px;
    border-color: var(--mx-accent);
    background: color-mix(in srgb, var(--mx-accent) 18%, rgba(255, 255, 255, 0.06));
  }
  .device.here .device-name {
    font-size: 16.5px;
    font-weight: 700;
  }
  .device.self {
    background: color-mix(in srgb, var(--mx-accent) 16%, rgba(255, 255, 255, 0.06));
  }
  .device-group {
    display: grid;
    border-radius: 14px;
    border: 1px solid color-mix(in srgb, var(--mx-accent) 55%, transparent);
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
  }
  .device-group .device {
    border-radius: 0;
    border: 0;
    background: transparent;
  }
  .device-group .device + .device {
    border-top: 1px solid var(--mx-line);
  }
  .device-group .device.here {
    background: color-mix(in srgb, var(--mx-accent) 18%, transparent);
  }
  .group-head {
    display: grid;
    gap: 2px;
    padding: 10px 14px 2px;
    border-bottom: 1px solid var(--mx-line);
  }
  .group-title {
    font-size: 14px;
    font-weight: 600;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-group .device.self {
    background: color-mix(in srgb, var(--mx-accent) 14%, transparent);
  }
  .device.gone {
    opacity: 0.5;
  }
  .device-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .device-text {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
  }
  .device-name {
    font-size: 15px;
    font-weight: 600;
  }
  .device-text .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-actions {
    flex: none;
    display: flex;
    gap: 2px;
  }
  .device .volume {
    padding-right: 6px;
    min-height: 32px;
  }
  .device .volume .ic,
  .group-volume .ic {
    width: 20px;
    height: 20px;
    color: var(--mx-sub);
  }
  .device .volume .mute {
    all: unset;
    display: grid;
    place-items: center;
    width: 32px;
    height: 32px;
    margin-left: -6px;
    border-radius: 50%;
    cursor: pointer;
  }
  .device .volume .mute[aria-pressed="true"] .ic {
    color: var(--mx-accent);
  }
  .device .volume input {
    flex: 1;
    min-width: 0;
  }
  /* a slider with its value in a bubble while it is dragged */
  .slider {
    position: relative;
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    min-height: 40px;
    /* the page keeps scrolling up and down over a slider; sideways drags come to us */
    touch-action: pan-y;
    cursor: pointer;
  }
  .slider input {
    flex: 1;
    min-width: 0;
  }
  cloudless-mixtape-steady.steady {
    flex: 1;
    min-width: 0;
    min-height: 36px;
  }
  .bubble {
    position: absolute;
    bottom: calc(100% - 2px);
    left: calc(9px + (100% - 18px) * var(--p, 0) / 100);
    padding: 2px 8px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
    color: var(--mx-on-accent);
    background: var(--mx-accent);
    pointer-events: none;
    opacity: 0;
    transform: translate(-50%, 4px) scale(0.7);
    transition:
      opacity calc(var(--mx-t) * 0.15s),
      transform calc(var(--mx-t) * 0.2s) var(--mx-ease);
  }
  .slider.drag .bubble {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
  /* the kind of device before its name */
  .device-name .dev-ic,
  .block-name .dev-ic,
  .dev-ic {
    display: inline-block;
    width: 18px;
    height: 18px;
    margin-right: 8px;
    vertical-align: -3px;
    color: var(--mx-sub);
    flex: none;
  }
  .device.hero .dev-ic {
    width: 20px;
    height: 20px;
    color: var(--mx-text);
  }
  .device-text .dt {
    display: grid;
    min-width: 0;
  }
  .device-text.with-cover {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .dev-cover {
    flex: none;
    width: 40px;
    height: 40px;
    border-radius: 8px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
  }
  .block-head.with-cover {
    grid-template-columns: auto minmax(0, 1fr) auto;
  }
  .block-name .dev-ic {
    width: 16px;
    height: 16px;
    margin-right: 6px;
  }
  /* groups that are not shown here: the same build, quieter */
  .device-group.other {
    border-color: var(--mx-line);
    background: rgba(255, 255, 255, 0.05);
  }
  .device-group.other .block-song {
    font-size: 14.5px;
  }
  .sheet-sep {
    margin: 4px 8px;
    border: 0;
    border-top: 1px solid var(--mx-line);
  }
  .sheet-sep:first-child,
  .sheet-sep + .sheet-sep,
  .sheet-sep:last-child {
    display: none;
  }
  .dev-section {
    margin: 6px 4px 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .chip.where b {
    font-weight: 700;
    color: var(--mx-accent);
  }
  .chip.where.idle {
    margin-top: 0;
  }
  .room-head {
    margin: 10px 4px 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  /* kept groups */
  .saved-groups {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }
  .saved-group {
    display: inline-flex;
    align-items: center;
    border-radius: 999px;
    border: 1px solid var(--mx-line);
    background: rgba(255, 255, 255, 0.08);
    overflow: hidden;
    transition: border-color calc(var(--mx-t) * 0.2s);
  }
  .saved-group.on {
    border-color: var(--mx-accent);
  }
  .saved-name {
    all: unset;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    cursor: pointer;
    font-size: 13.5px;
    font-weight: 600;
  }
  .saved-name {
    padding: 0 14px 0 12px;
    -webkit-touch-callout: none;
    user-select: none;
  }
  .saved-name .ic {
    width: 18px;
    height: 18px;
  }
  .saved-name:active {
    background: rgba(255, 255, 255, 0.08);
  }
  .device .sub.warn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: #ffcf70;
  }
  .device .sub.warn .ic {
    width: 15px;
    height: 15px;
  }
  .group-change {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin: 2px 14px 6px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .group-change-text {
    flex: 1 1 160px;
    min-width: 0;
  }
  .group-change-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .group-change .pill {
    min-height: 32px;
    padding: 0 12px;
    font-size: 13px;
  }
  .group-warning {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 2px 14px 6px;
    padding: 6px 10px;
    border-radius: 10px;
    font-size: 13px;
    color: #ffcf70;
    background: rgba(255, 190, 70, 0.12);
  }
  .group-warning .ic {
    flex: none;
    width: 18px;
    height: 18px;
  }
  .group-sleep .pill {
    min-height: 34px;
    padding: 0 12px;
  }
  .group-sleep {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 0 14px 8px;
  }
  .group-sleep-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-right: 4px;
    font-size: 13px;
    color: var(--mx-sub);
  }
  .group-sleep-label .ic {
    width: 18px;
    height: 18px;
  }
  .group-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 4px 14px 8px;
  }
  .member-pick {
    display: grid;
    gap: 2px;
  }
  .member-option {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    font-size: 14px;
    cursor: pointer;
  }
  .member-option input {
    width: 18px;
    height: 18px;
    accent-color: var(--mx-accent);
  }
  .member-option .ic {
    width: 18px;
    height: 18px;
    color: var(--mx-sub);
  }
  .edit-members {
    justify-self: start;
  }
  .group-menu {
    display: grid;
    gap: 6px;
    margin-bottom: 10px;
    padding: 10px 12px;
    border-radius: 14px;
    background: rgba(255, 255, 255, 0.06);
  }
  .group-menu .sub {
    margin: 0;
  }
  .group-name {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 4px 14px 8px;
  }
  .group-menu .group-name {
    padding: 0;
  }
  .group-name input {
    flex: 1 1 auto;
    min-width: 0;
    margin-right: 4px;
  }
  .group-name .btn.accept:not([disabled]) {
    color: var(--mx-accent);
  }
  .group-name .btn[disabled] {
    opacity: 0.35;
  }
  .group-name .btn.danger {
    color: #ff6b6b;
  }
  .device .volume {
    min-height: 40px;
    padding-right: 0;
  }
  .device-text.wide {
    grid-column: 1 / 3;
  }
  .device.two-lines {
    grid-template-columns: minmax(0, 1fr) auto;
    row-gap: 0;
    padding-top: 8px;
  }
  .device.two-lines .volume {
    grid-column: 1 / -1;
    grid-row: 2;
    padding-right: 6px;
  }
  .device.two-lines .device-text.wide {
    grid-column: 1;
  }
  .device.two-lines .sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .device-name {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .group-volume {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 20px 6px 14px;
  }
  .group-volume + .device {
    border-top: 1px solid var(--mx-line);
  }
  .group-volume input {
    flex: 1;
    min-width: 0;
  }
  .group-label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    max-width: 42%;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--mx-accent);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .group-label .ic {
    flex: none;
    color: var(--mx-accent);
  }
  .gone-toggle {
    all: unset;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 13.5px;
    font-weight: 600;
    color: var(--mx-sub);
    cursor: pointer;
  }
  .gone-toggle .ic {
    width: 20px;
    height: 20px;
    transition: transform calc(var(--mx-t) * 0.25s) var(--mx-ease);
  }
  .gone-toggle .ic.turn {
    transform: rotate(180deg);
  }
  /* a small equalizer in front of what plays */
  .eq {
    display: inline-flex;
    align-items: flex-end;
    gap: 2px;
    width: 12px;
    height: 11px;
    margin-right: 6px;
    vertical-align: -1px;
  }
  .eq i {
    flex: 1;
    height: 100%;
    border-radius: 1px;
    background: var(--mx-accent);
    transform-origin: bottom;
    animation: mx-eq 0.9s ease-in-out infinite;
  }
  .eq i:nth-child(2) {
    animation-delay: -0.3s;
  }
  .eq i:nth-child(3) {
    animation-delay: -0.6s;
  }
  @keyframes mx-eq {
    0%,
    100% {
      transform: scaleY(0.3);
    }
    50% {
      transform: scaleY(1);
    }
  }
  .lite .eq i {
    animation: none;
    transform: scaleY(0.7);
  }
  /* ---------- tags ---------- */
  .chip.tag-mark {
    gap: 6px;
    padding: 0 10px;
    font-weight: 550;
  }
  .chip.tag-mark .dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--tag);
  }
  .rate-tags {
    justify-self: stretch;
    margin-top: 6px;
    text-align: left;
  }
  .rate-tags::part(chips) {
    justify-content: center;
  }

  /* ---------- picking rows ---------- */
  .q-tools {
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
      border-color 0.15s;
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
  .q-row.picked {
    --mx-swipe-bg: color-mix(in srgb, var(--mx-accent) 16%, transparent);
  }
  .q-row.picked .pick {
    background: var(--mx-accent);
    border-color: var(--mx-accent);
    color: var(--mx-on-accent);
  }
  .q-row.picked .pick .ic {
    opacity: 1;
    transform: none;
  }
  .select-fold {
    position: sticky;
    bottom: 0;
    z-index: 2;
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

  @media (prefers-reduced-motion: reduce) {
    .eq i {
      animation: none;
      transform: scaleY(0.7);
    }
  }
  .tabs {
    overflow-x: auto;
    scrollbar-width: none;
  }
  @container (min-width: 561px) {
    .tabs button {
      flex: none;
    }
  }

  /* ---------- message ---------- */
  .toast {
    position: absolute;
    left: 50%;
    bottom: 14px;
    z-index: 10;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: 12px;
    max-width: calc(100% - 24px);
    padding: 9px 14px;
    border-radius: 12px;
    font-size: 13.5px;
    background: rgba(32, 32, 40, 0.96);
    border: 1px solid var(--mx-line);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
  }
  .toast span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .toast button {
    flex: none;
    font-weight: 700;
    color: var(--mx-accent);
    min-height: 28px;
  }
  .toast.question {
    flex-wrap: wrap;
    justify-content: flex-end;
    width: min(420px, calc(100% - 24px));
  }
  .toast.question span {
    flex: 1 1 100%;
    white-space: normal;
  }
  .toast.question button {
    padding: 0 10px;
    border-radius: 999px;
  }
  .toast.question button.primary {
    background: var(--mx-accent);
    color: var(--mx-on-accent, #000);
  }

  /* ---------- chips under the title ---------- */
  .chips-row {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chips-row:empty {
    display: none;
  }
  .ghost.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }

  /* ---------- lyrics ---------- */
  .lyrics {
    position: absolute;
    left: clamp(14px, 5cqmin, 22px);
    right: clamp(14px, 5cqmin, 22px);
    top: calc(var(--top-h, 90px) + 4px);
    bottom: calc(var(--bot-h, 150px) + 4px);
    z-index: 2;
  }
  .lyrics-on .art {
    filter: blur(8px) brightness(0.34) saturate(1.2);
    transform: scale(1.06);
  }
  .lyrics-on .tap {
    display: none;
  }
  .lyrics-on .title {
    -webkit-line-clamp: 1;
  }

  /* ---------- suggestions after a pause, start view ---------- */
  .overlay-on .art {
    filter: blur(16px) brightness(0.3) saturate(1.2);
    transform: scale(1.08);
  }
  .overlay-on .tap,
  .overlay-on .rate-row {
    visibility: hidden;
  }
  .suggest {
    /* Between the title and the controls; the row of stars gives way */
    --room: calc(100cqh - var(--top-h, 90px) - var(--bot-h, 150px) + 36px);
    --tile: clamp(52px, calc(var(--room) - 62px), 120px);
    position: absolute;
    left: 0;
    right: 0;
    top: calc(var(--top-h, 90px) - 4px);
    z-index: 3;
    display: grid;
    gap: 6px;
    padding: 0 clamp(12px, 4.5cqmin, 22px);
  }
  .suggest .tiles {
    grid-template-columns: none;
    grid-auto-flow: column;
    grid-auto-columns: var(--tile);
    overflow-x: auto;
    scrollbar-width: none;
    padding-bottom: 2px;
  }
  .suggest .tiles::-webkit-scrollbar {
    display: none;
  }
  .suggest-head {
    justify-self: stretch;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .suggest-head .ghost {
    width: 32px;
    height: 32px;
  }
  .suggest-head .ghost .ic {
    width: 18px;
    height: 18px;
  }
  .tiles {
    justify-self: stretch;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(clamp(64px, 22cqmin, 104px), 1fr));
    gap: 10px;
    align-content: start;
    overflow: hidden;
  }
  .idle-box .tiles {
    display: flex;
    width: min(100%, 460px);
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
  }
  .idle-box .tile {
    flex: 0 0 clamp(72px, 22cqw, 104px);
    scroll-snap-align: start;
  }
  .tile {
    display: grid;
    gap: 4px;
    min-width: 0;
    text-align: left;
  }
  .tile img,
  .tile-art {
    width: 100%;
    aspect-ratio: 1 / 1;
    border-radius: 10px;
    object-fit: cover;
    background: rgba(255, 255, 255, 0.08);
    display: grid;
    place-items: center;
  }
  .tile-art .ic {
    width: 30%;
    height: 30%;
    opacity: 0.5;
  }
  .tile-name {
    font-size: 12px;
    line-height: 1.2;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .tile:active {
    transform: scale(0.97);
  }
  @container (max-height: 420px) {
    .idle-box .tiles {
      display: none;
    }
  }

  /* ---------- sheet: the menu and its pickers ---------- */
  .sheet-wrap {
    position: absolute;
    inset: 0;
    z-index: 20;
    display: flex;
    align-items: flex-end;
    justify-content: center;
    background: rgba(0, 0, 0, 0.45);
    animation: mx-fade 0.15s ease;
  }
  .sheet {
    width: min(100%, 520px);
    max-height: 92%;
    display: flex;
    flex-direction: column;
    border-radius: 18px 18px 0 0;
    background: rgba(28, 28, 36, 0.98);
    border: 1px solid var(--mx-line);
    border-bottom: 0;
    box-shadow: 0 -12px 40px rgba(0, 0, 0, 0.45);
    animation: mx-rise 0.2s ease;
  }
  .sheet-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 8px 4px 18px;
  }
  .sheet-head b {
    font-size: 15px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px 14px 18px;
    display: grid;
    gap: 10px;
    align-content: start;
  }
  .sheet-body p {
    margin: 0;
  }
  .sheet-list {
    display: grid;
    gap: 2px;
  }
  .sheet-item {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 46px;
    padding: 0 8px;
    border-radius: 12px;
    font-size: 15px;
    text-align: left;
  }
  .sheet-item:hover,
  .sheet-item:focus-visible {
    background: rgba(255, 255, 255, 0.07);
  }
  .sheet-item .ic {
    width: 22px;
    height: 22px;
    color: var(--mx-sub);
  }
  .sheet-item.on .ic {
    color: var(--mx-accent);
  }
  .sheet-item span {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-item em {
    font-style: normal;
    font-size: 13px;
    color: var(--mx-sub);
    font-variant-numeric: tabular-nums;
    margin-left: auto;
    max-width: 55%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sheet-device {
    display: grid;
    gap: 6px;
    padding: 10px 8px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    font-size: 15px;
    font-weight: 600;
  }
  .why {
    display: grid;
    gap: 8px;
  }
  .why-big {
    font-size: 19px;
    font-weight: 700;
  }
  .why-factors {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 6px 14px;
    padding: 10px 12px;
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.05);
    font-size: 14px;
  }
  .why-factors b {
    font-variant-numeric: tabular-nums;
    text-align: right;
  }
  @keyframes mx-fade {
    from {
      opacity: 0;
    }
  }
  @keyframes mx-rise {
    from {
      transform: translateY(24px);
      opacity: 0;
    }
  }

  /* ---------- movement ---------- */
  .pane {
    min-width: 0;
  }
  .mx-meta-in {
    animation: mx-meta-in calc(var(--mx-t) * 0.45s) var(--mx-ease) both;
  }
  .artist.mx-meta-in {
    animation-delay: calc(var(--mx-t) * 70ms);
  }
  .play .ic {
    animation: mx-pop calc(var(--mx-t) * 0.3s) var(--mx-ease);
  }
  /* The stage around them takes swipes; chips that are buttons take taps */
  .chips-row > button.chip {
    pointer-events: auto;
  }
  .chips-row .chip {
    animation: mx-chip-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
  }
  .tabs button {
    transition: color 0.2s;
  }
  .tabs button.on::after {
    animation: mx-tab-line calc(var(--mx-t) * 0.3s) var(--mx-ease) both;
  }
  .suggest {
    animation: mx-meta-in calc(var(--mx-t) * 0.4s) var(--mx-ease) both;
  }
  .toast {
    animation: mx-toast-in calc(var(--mx-t) * 0.32s) var(--mx-ease) both;
  }
  .toast.out {
    animation: mx-toast-out calc(var(--mx-t) * 0.2s) ease both;
    pointer-events: none;
  }
  .sheet-wrap {
    animation: mx-fade calc(var(--mx-t) * 0.22s) ease both;
  }
  .sheet {
    animation: mx-sheet-in calc(var(--mx-t) * 0.34s) var(--mx-ease) both;
  }
  .sheet-wrap.out {
    animation: mx-fade-out calc(var(--mx-t) * 0.23s) ease both;
    pointer-events: none;
  }
  .sheet-wrap.out .sheet {
    animation: mx-sheet-out calc(var(--mx-t) * 0.23s) cubic-bezier(0.4, 0, 1, 1) both;
  }
  @keyframes mx-meta-in {
    from {
      opacity: 0;
      transform: translateY(6px);
    }
  }
  @keyframes mx-pop {
    from {
      transform: scale(0.55);
      opacity: 0.2;
    }
  }
  @keyframes mx-chip-in {
    from {
      transform: scale(0.85);
      opacity: 0;
    }
  }
  @keyframes mx-tab-line {
    from {
      transform: scaleX(0.2);
      opacity: 0;
    }
  }
  @keyframes mx-toast-in {
    from {
      transform: translate(-50%, 16px) scale(0.96);
      opacity: 0;
    }
  }
  @keyframes mx-toast-out {
    to {
      transform: translate(-50%, 10px) scale(0.98);
      opacity: 0;
    }
  }
  @keyframes mx-fade-out {
    to {
      opacity: 0;
    }
  }
  @keyframes mx-sheet-in {
    from {
      transform: translateY(100%);
    }
  }
  @keyframes mx-sheet-out {
    to {
      transform: translateY(100%);
    }
  }

  /* ---------- narrow page: the stage folds to a bar ---------- */
  .foldable .stage-box {
    transition:
      height calc(var(--mx-t) * 0.34s) var(--mx-ease),
      min-height calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .foldable .stage {
    transition:
      opacity calc(var(--mx-t) * 0.22s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
    transform-origin: 50% 0;
  }
  .foldable.folded .stage-box {
    height: 68px;
    min-height: 0;
  }
  .foldable.folded .stage {
    opacity: 0;
    transform: scale(0.96) translateY(-12px);
    pointer-events: none;
    visibility: hidden;
    transition:
      opacity calc(var(--mx-t) * 0.18s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease),
      visibility 0s linear calc(var(--mx-t) * 0.34s);
  }
  .fold-bar {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 6px 0 12px;
    cursor: pointer;
    opacity: 0;
    transform: translateY(10px);
    pointer-events: none;
    background: rgba(16, 16, 20, 0.35);
    transition:
      opacity calc(var(--mx-t) * 0.24s) ease,
      transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .folded .fold-bar {
    opacity: 1;
    transform: none;
    pointer-events: auto;
    transition-delay: calc(var(--mx-t) * 0.08s);
  }
  .fold-bar:focus-visible {
    outline: 2px solid var(--mx-accent);
    outline-offset: -2px;
  }
  .fold-art {
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 8px;
    object-fit: cover;
    display: grid;
    place-items: center;
    background: rgba(255, 255, 255, 0.08);
  }
  .fold-art .ic {
    width: 22px;
    height: 22px;
    opacity: 0.6;
  }
  .fold-text {
    flex: 1 1 auto;
    min-width: 0;
    display: grid;
    gap: 2px;
  }
  .fold-title,
  .fold-sub {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .fold-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--mx-text);
  }
  .fold-sub {
    font-size: 12.5px;
    color: var(--mx-sub);
  }
  .fold-rating {
    flex: none;
    --mx-rating-size: 18px;
    --mx-rating-hit: 28px;
    --mx-rating-gap: 0px;
  }
  @container (max-width: 519px) {
    .fold-rating {
      display: none;
    }
  }
  .fold-btn,
  .fold-toggle {
    flex: none;
  }
  .fold-pill {
    flex: none;
    min-height: 36px;
    padding: 0 12px;
  }
  .fold-toggle .ic {
    transform: rotate(180deg);
    transition: transform calc(var(--mx-t) * 0.34s) var(--mx-ease);
  }
  .folded .fold-toggle .ic {
    transform: none;
  }

  /* ---------- lite mode for weak displays ---------- */
  .lite {
    --mx-motion: 0;
    --mx-t: 0;
  }
  .lite .backdrop {
    filter: none;
    opacity: 0.25;
    transform: none;
    inset: 0;
  }
  .lite * {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    animation: none !important;
    transition: none !important;
  }
  .lite.lyrics-on .art,
  .lite.overlay-on .art {
    filter: brightness(0.25);
    transform: none;
  }
  .lite .ghost,
  .lite .chip,
  .lite .next-up {
    background: rgba(0, 0, 0, 0.6);
  }

  @media (prefers-reduced-motion: reduce) {
    * {
      transition: none !important;
      animation: none !important;
    }
  }
`;
