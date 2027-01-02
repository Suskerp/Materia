import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    /* ---- connected stack: 2px seams, 4px inner corners, 28px outers ------- */
    .stack {
      /* The buttons on this card use a color with more contrast, not a state layer. With a
         state layer in the content color, they get almost the color of the card. */
      --bg-layer: 0;
      --bg-pressed: var(--md-sys-color-surface-container-low, var(--primary-background-color));
      --bg-hover: color-mix(in srgb, var(--bg-pressed) 50%, var(--md-sys-color-surface-container, var(--card-background-color)));
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stack > .seg {
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: 4px;
      padding: 10px 14px;
      box-sizing: border-box;
    }

    /* In a joined materia-stack, the stack sets the corners of the card. */
    .stack > .seg:first-child {
      border-start-start-radius: var(--materia-corner-top, 28px);
      border-start-end-radius: var(--materia-corner-top, 28px);
    }

    .stack > .seg:last-child {
      border-end-start-radius: var(--materia-corner-bottom, 28px);
      border-end-end-radius: var(--materia-corner-bottom, 28px);
    }

    ha-card.panel {
      container-type: inline-size;
    }

    /* The device: its name, its target and its modes on one surface. */
    .stack > .seg.hero {
      position: relative;
      container-type: inline-size;
      padding: 16px;
    }

    .press {
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    /* A target of 48 px. */
    .press::before {
      content: "";
      position: absolute;
      inset: -4px 0;
    }

    .press::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--md-sys-motion-fast-effects);
    }

    @media (hover: hover) {
      .press:hover::after {
        opacity: var(--layer, 0.08);
      }
    }

    .press:focus-visible:active,
    .press[data-pressed] {
      border-radius: 4px;
    }

    .press:focus-visible:active::after,
    .press[data-pressed]::after {
      opacity: var(--layer, 0.1);
    }

    .press:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    /* The water tank: a row like the other rows. When the tank is full, only the colors
       change, so nothing moves. */
    .stack > .seg.tank {
      display: flex;
      align-items: center;
      height: 56px;
      padding: 0 12px 0 16px;
      transition: background-color var(--md-sys-motion-default-effects);
    }

    .stack > .seg.tank.full {
      background: var(--md-sys-color-error-container);
      color: var(--md-sys-color-on-error-container);
    }

    .tank.full .link-sub {
      color: inherit;
    }

    .tank .link-text {
      margin-inline-end: 8px;
    }

    /* M3 filled button, size S: 40 px high, full corners, label-large. Until the tank is
       full, it has the color of a mode that is not chosen. */
    .emptied {
      position: relative;
      flex: none;
      height: 40px;
      padding: 0 16px;
      border: 0;
      border-radius: 20px;
      background: var(--md-sys-color-surface-container, var(--card-background-color));
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
      font: 500 14px / 20px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
      letter-spacing: 0.1px;
    }

    .emptied:focus-visible:active,
    .emptied[data-pressed] {
      border-radius: 8px;
    }

    .emptied,
    .power:not(.on),
    .mode {
      --layer: var(--bg-layer);
    }

    @media (hover: hover) {
      :is(.emptied, .power:not(.on), .mode):hover {
        background: var(--bg-hover);
      }
    }

    :is(.emptied, .power:not(.on), .mode):is(:where(:focus-visible):active, [data-pressed], [aria-expanded="true"]) {
      background: var(--bg-pressed);
    }

    .stack .tank.full .emptied {
      --layer: initial;
      background: var(--md-sys-color-error);
      color: var(--md-sys-color-on-error);
    }

    .modes {
      max-width: 400px;
      margin: 10px auto 0;
      --bg-flex: 1 1 0;
      --bg-min: max-content;
    }

    /* M3 button, size S: 40 px in a target of 48 px. */
    .modes.s:not(.menu) {
      margin-block: 6px -4px;
      --bg-icon: 20px;
    }

    /* Many modes: a toggle button and a button with a menu, as high as the group. */
    .modes.menu {
      display: flex;
      gap: 8px;
    }

    .power,
    .mode {
      position: relative;
      box-sizing: border-box;
      height: var(--bg-height, var(--mode-height));
      border: 0;
      border-radius: calc(var(--bg-height, var(--mode-height)) / 2);
      background: var(--md-sys-color-surface-container, var(--ha-card-background, var(--card-background-color)));
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
      --mdc-icon-size: 24px;
    }

    .power {
      flex: none;
      width: max(48px, var(--bg-height, var(--mode-height)));
      padding: 0;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-default-effects);
    }

    /* M3: a toggle button that is on is square. */
    .power.on {
      border-radius: 16px;
      background: var(--mode-on);
      color: var(--mode-on-text);
    }

    .pick {
      flex: 1;
      min-width: 0;
    }

    .mode {
      width: 100%;
      padding: 0 16px 0 24px;
      display: flex;
      align-items: center;
      gap: 8px;
      font: 500 16px / 24px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
      letter-spacing: 0.15px;
      text-align: start;
    }

    .mode span {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .mode ha-icon {
      flex: none;
    }

    .power:is(:where(:focus-visible):active, [data-pressed]),
    .mode:is(:where(:focus-visible):active, [data-pressed]) {
      border-radius: 12px;
    }

    .modes.menu button[disabled] {
      opacity: 0.38;
      pointer-events: none;
    }

    .modes.menu.s {
      --mdc-icon-size: 20px;
    }

    .s .mode {
      padding: 0 12px 0 16px;
      font-size: 14px;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    .s :is(.power, .mode) {
      --mdc-icon-size: 20px;
    }

    /* M3, size S: 12 px when on, and 8 px while pressed. */
    .s .power.on {
      border-radius: 12px;
    }

    .s :is(.power, .mode):is(:where(:focus-visible):active, [data-pressed]) {
      border-radius: 8px;
    }

    @container (max-width: 300px) {
      .modes {
        --bg-inset: 8px;
      }
    }

    /* RoomMind hold: what is held, until when, and how long to hold it. */
    .stack > .seg.hold {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 12px 12px 12px 16px;
    }
    .hold-head {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .hold-head > ha-icon {
      color: var(--md-sys-color-on-surface);
      --mdc-icon-size: 22px;
      flex: none;
    }
    .hold-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }
    .hold-title {
      font: 500 var(--md-sys-typescale-title-small-size, 14px) / 20px var(--md-sys-typescale-body-font, inherit);
      color: var(--md-sys-color-on-surface);
    }
    .hold-sub {
      font-size: var(--md-sys-typescale-body-small-size, 12px);
      line-height: 16px;
      color: var(--md-sys-color-on-surface-variant);
    }
    /* M3 small tonal button: 40dp, label large, 16dp sides. */
    .mini.hold-resume {
      flex: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 40px;
      padding: 0 16px;
      border: none;
      background: var(--md-sys-color-secondary-container, rgba(0, 0, 0, 0.08));
      color: var(--md-sys-color-on-secondary-container, inherit);
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.1px;
    }
    .mini.hold-resume:is([data-pressed], :where(:focus-visible):active) {
      background: color-mix(in srgb, currentColor 10%, var(--md-sys-color-secondary-container, rgba(0, 0, 0, 0.08)));
    }

    .seg materia-button-group {
      display: block;
      width: 100%;
      max-width: 400px;
      margin-inline: auto;
    }

    /* Menu-style section: the seg provides the group silhouette, the embedded
       materia-menu goes transparent inside it. NO extra padding — the
       trigger's own 18px inset already matches the accordion bars. */
    .stack > .seg.menu-seg {
      padding: 0;
    }

    .seg.menu-seg materia-menu {
      --ha-card-background: transparent;
      display: block;
    }

    /* Link mode: a two-line row, laid out like the menu rows beside it. The
       height is fixed, so a pending or empty line never moves the page. */
    .stack > .seg.link {
      display: flex;
      align-items: center;
      width: 100%;
      height: 56px;
      padding: 0 16px;
      border: 0;
      color: inherit;
      font: inherit;
      text-align: start;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--md-sys-motion-fast-effects);
    }
    @media (hover: hover) {
      .stack > .seg.link:hover {
        background: color-mix(in srgb, currentColor 8%, var(--ha-card-background, var(--card-background-color)));
      }
    }
    .stack > .seg.link:focus-visible:active,
    .stack > .seg.link[data-pressed] {
      background: color-mix(in srgb, currentColor 10%, var(--ha-card-background, var(--card-background-color)));
    }
    .stack > .seg.link:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: -3px;
    }
    .link-icon,
    .link-chev {
      --mdc-icon-size: 24px;
      width: 24px;
      height: 24px;
      flex: none;
    }
    .link-chev {
      opacity: 0.7;
    }
    .gone :is(.link-icon, .link-chev) {
      opacity: 0.38;
    }
    .link-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 18px;
      margin-inline: 16px;
    }
    .link-text > span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* title-small and body-small, as the rows of other cards. */
    .link-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
    }
    .link-sub {
      font-size: 12px;
      line-height: 16px;
      color: var(--md-sys-color-on-surface-variant, inherit);
    }
    /* buttons style: the same row, with its options below or (compact) beside. */
    .stack > .seg.btn-seg {
      padding: 0 12px 8px;
    }
    .btn-row {
      display: flex;
      align-items: center;
      height: 56px;
      padding-inline-start: 4px; /* + the seg's 12 = the rows' icon column */
    }
    .stack > .seg.btn-seg.compact {
      display: flex;
      align-items: center;
      padding: 0 8px 0 12px;
    }
    .compact > .btn-row {
      flex: 1;
      min-width: 0;
    }
    .compact .link-text {
      margin-inline-end: 8px;
    }
    .compact > materia-button-group {
      flex: none;
      width: calc(var(--n) * 50px - 2px); /* 48 each, 2 between */
    }

    /* reserve_height: the stack gets a JS-measured min-height (tallest
       section); the open section absorbs the reserved space. */
    .stack.reserve > .seg.acc-sec.open {
      flex: 1 0 auto;
    }

    /* ---- wallet accordion INSIDE the connected stack ------------------------
       The sections keep the group silhouette (2px seams, positional 8/28px
       corners from the .seg first/last rules). Wallet cues: closed bars are
       compact and slightly muted; the open one grows tall on the standard
       spring and carries the full card tone. */
    .stack > .seg.acc-sec {
      padding: 0;
      overflow: hidden;
      background: color-mix(in srgb, var(--ha-card-background, var(--card-background-color)) 78%, var(--md-sys-color-surface, var(--ha-card-background)));
      transition: background-color var(--md-sys-motion-default-effects);
    }

    .stack > .seg.acc-sec.open {
      background: var(--ha-card-background, var(--card-background-color));
    }

    .acc-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 14px 18px;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    /* Open: the bar hands its bottom padding to the body so header and
       content sit on the group's seam rhythm, not a double gap. */
    .acc-sec.open .acc-bar {
      padding-bottom: 8px;
    }

    .acc-icon {
      --mdc-icon-size: 20px;
      opacity: 0.9;
      flex-shrink: 0;
    }

    .acc-title {
      font-family: var(--materia-font-display, inherit);
      font-size: 14px;
      font-weight: 600;
      flex: 1;
      /* C-morph: weight rides the open spring with the size. */
      transition:
        font-size var(--md-sys-motion-standard-default-spatial),
        font-weight var(--md-sys-motion-standard-default-spatial);
    }

    .acc-sec.open .acc-title {
      font-size: 16px;
      font-weight: 700;
    }

    .acc-info {
      font-size: 12px;
      font-weight: 500;
      opacity: 0.7;
      white-space: nowrap;
    }

    .acc-chev {
      --mdc-icon-size: 22px;
      opacity: 0.55;
      flex-shrink: 0;
    }

    .acc-body {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows var(--md-sys-motion-standard-default-spatial);
    }

    .acc-sec.open .acc-body {
      grid-template-rows: 1fr;
    }

    .acc-inner {
      overflow: hidden;
      min-height: 0;
    }

    /* All off/on — right side of the OPEN bar, no orphan band. */
    .acc-actions {
      display: flex;
      gap: 6px;
      flex-shrink: 0;
    }

    .mini {
      border: 1.5px solid var(--md-sys-color-outline-variant, rgba(0, 0, 0, 0.2));
      background: transparent;
      color: inherit;
      font-family: inherit;
      font-size: 13px;
      font-weight: 600;
      padding: 7px 14px;
      border-radius: 999px;
      cursor: pointer;
      transition: background-color var(--md-sys-motion-fast-effects);
    }

    .mini:focus-visible:active,
    .mini[data-pressed] {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    .acc-cards {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 0 12px 8px; /* halved bottom edge of the open section */
      --materia-corner-top: initial;
      --materia-corner-bottom: initial;
    }
  `,
];
