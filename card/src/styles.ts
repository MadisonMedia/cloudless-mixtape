import { css } from "lit";

/** Buttons, sliders and fields. Shared by the player and its panels. */
export const controls = css`
  * {
    box-sizing: border-box;
  }
  [hidden] {
    display: none !important;
  }
  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    margin: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--mx-accent);
    outline-offset: 2px;
  }
  button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .ic {
    width: 24px;
    height: 24px;
    fill: currentColor;
    display: block;
    flex: none;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid var(--mx-line);
    white-space: nowrap;
    max-width: 100%;
    transition:
      background-color 0.2s,
      color 0.2s,
      transform 0.12s;
  }
  .pill span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .pill:active:not(:disabled) {
    transform: scale(0.96);
  }
  .pill .ic {
    width: 18px;
    height: 18px;
  }
  .pill.on,
  .pill.primary {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
    border-color: transparent;
  }
  .pill.quiet {
    background: none;
  }
  .pill.danger {
    color: #ff8a80;
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  h3 {
    margin: 0;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--mx-sub);
  }
  .group {
    display: grid;
    gap: 12px;
    padding: 14px 0;
    border-top: 1px solid var(--mx-line);
  }
  .group:first-child {
    border-top: 0;
    padding-top: 0;
  }
  .field {
    display: grid;
    gap: 4px;
  }
  .field > .head {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 14px;
  }
  .field .ends {
    display: flex;
    justify-content: space-between;
    font-size: 11.5px;
    color: var(--mx-sub);
  }
  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 36px;
    font-size: 14px;
  }
  .row > label,
  .row > span:first-child {
    min-width: 0;
  }
  .sub {
    color: var(--mx-sub);
    font-size: 13px;
  }
  input[type="range"] {
    -webkit-appearance: none;
    appearance: none;
    width: 100%;
    height: 28px;
    margin: 0;
    background: none;
    cursor: pointer;
  }
  input[type="range"]::-webkit-slider-runnable-track {
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.24);
  }
  input[type="range"]::-moz-range-track {
    height: 4px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.24);
  }
  input[type="range"]::-webkit-slider-thumb {
    -webkit-appearance: none;
    width: 18px;
    height: 18px;
    margin-top: -7px;
    border-radius: 50%;
    background: var(--mx-accent);
    border: 0;
  }
  input[type="range"]::-moz-range-thumb {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background: var(--mx-accent);
    border: 0;
  }
  select,
  input[type="number"],
  input[type="search"],
  input[type="text"] {
    font: inherit;
    font-size: 14px;
    color: inherit;
    height: 36px;
    padding: 0 10px;
    border-radius: 10px;
    border: 1px solid var(--mx-line);
    background: rgba(255, 255, 255, 0.08);
    min-width: 0;
    color-scheme: dark;
  }
  input[type="number"] {
    width: 84px;
  }
  input[type="text"] {
    flex: 1;
  }
  select option {
    background: #1b1b22;
    color: #fff;
  }
  .segmented {
    display: inline-flex;
    padding: 3px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid var(--mx-line);
  }
  .segmented button {
    min-height: 30px;
    padding: 0 14px;
    border-radius: 999px;
    font-size: 13.5px;
    font-weight: 600;
  }
  .segmented button.on {
    background: var(--mx-accent);
    color: var(--mx-on-accent);
  }
  .switch {
    flex: none;
    width: 44px;
    height: 26px;
    border-radius: 13px;
    background: rgba(255, 255, 255, 0.2);
    position: relative;
    transition: background-color 0.2s;
  }
  .switch::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: #fff;
    transition: transform 0.2s;
  }
  .switch.on {
    background: var(--mx-accent);
  }
  .switch.on::after {
    transform: translateX(18px);
  }
  details > summary {
    list-style: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
  }
  details > summary::-webkit-details-marker {
    display: none;
  }
  details > summary .ic {
    width: 20px;
    height: 20px;
    color: var(--mx-sub);
    transition: transform 0.2s;
  }
  details[open] > summary .ic {
    transform: rotate(180deg);
  }
  details > .body {
    display: grid;
    gap: 12px;
    padding-top: 12px;
  }
`;
