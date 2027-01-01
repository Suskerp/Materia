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

    /* The device: its name, its dial and its modes on one surface. */
    .stack > .seg.hero {
      position: relative;
      container-type: inline-size;
      padding: 16px;
    }

    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 24px;
    }

    /* What the device does now: body-medium, below the name, in the corner that the
       ring leaves empty. So the card keeps its height. */
    .doing {
      position: absolute;
      inset-inline-start: 16px;
      top: 16px;
      font-size: 14px;
      line-height: 20px;
      color: var(--md-sys-color-on-surface-variant);
    }

    .head + .doing {
      top: 40px;
    }

    /* The top 8 px of the drawing of the dial are empty, so they are behind the
       name. The steppers start below it. */
    .tucked {
      --th-head: 16px;
    }

    .tucked materia-climate-dial {
      margin-top: -8px;
    }

    .press {
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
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
        opacity: 0.08;
      }
    }

    .press:active,
    .press[data-pressed] {
      border-radius: 4px;
    }

    .press:active::after,
    .press[data-pressed]::after {
      opacity: 0.1;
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

    .emptied:active,
    .emptied[data-pressed] {
      border-radius: 8px;
    }

    .tank.full .emptied {
      background: var(--md-sys-color-error);
      color: var(--md-sys-color-on-error);
    }

    /* M3 title-medium */
    .name {
      flex: 1;
      min-width: 0;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .modes {
      margin-top: 16px;
    }

    .modes.even {
      --bg-flex: 1 1 0;
    }

    /* M3 button, size S: 40 px in a target of 48 px. A wide card has size M. */
    .modes.auto {
      margin-block: 12px -4px;
      --bg-icon: 20px;
    }

    @container (min-width: 420px) {
      .modes.auto {
        margin-block: 16px 0;
        --bg-height: 56px;
        --bg-icon: 24px;
        --bg-label: 500 16px / 24px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
      }
    }

    /* The names stand below the icons: an M3 connected group has them beside
       the icon, but four or more names do not fit there. */
    .modes.below {
      --bg-direction: column;
      --bg-gap: 2px;
      --bg-inset: 2px;
      --bg-flex: 1 1 0;
      --bg-icon: 20px;
      --bg-label: 500 12px / 16px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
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

    .power:is(:active, [data-pressed]),
    .mode:is(:active, [data-pressed]) {
      border-radius: 12px;
    }

    .modes.menu button[disabled] {
      opacity: 0.38;
      pointer-events: none;
    }

    @container (max-width: 300px) {
      .modes:not(.below) {
        --bg-inset: 8px;
      }
    }

    @container (max-width: 280px) {
      .tucked materia-climate-dial {
        --th-head: 0px;
        margin-top: 16px;
      }

      /* No room for four names: the dial names the chosen mode. */
      .modes.below {
        --bg-label-display: none;
      }
    }

    @container (max-width: 240px) {
      .modes:not(.below, .menu) {
        margin-block: 16px 0;
        --bg-height: 56px;
        --bg-direction: column;
        --bg-gap: 2px;
        --bg-inset: 4px;
        --bg-flex: 1 1 auto;
        --bg-icon: 20px;
        --bg-label: 500 12px / 16px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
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
      color: var(--ms-track, var(--md-sys-color-primary));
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
    /* M3 small outlined button: 40dp, 1dp outline, label large, 16dp sides. */
    .mini.hold-resume {
      flex: none;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 40px;
      padding: 0 16px;
      border: 1px solid var(--md-sys-color-outline-variant, rgba(0, 0, 0, 0.2));
      color: var(--md-sys-color-on-surface-variant, inherit);
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0.1px;
    }

    .seg materia-button-group {
      display: block;
    }

    materia-climate-dial {
      display: block;
      /* The segment around it has the padding. */
      --th-padding: 0;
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
    .stack > .seg.link:active,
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

    .mini:active,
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
