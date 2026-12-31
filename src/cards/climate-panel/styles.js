import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    ha-card.panel {
      display: flex;
      flex-direction: column;
      gap: 4px; /* hero sits close to its stack — one tight menu-style gap */
    }

    /* ---- connected stack: 2px seams, 8px inner corners, 24px outers ------- */
    .stack {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .stack > .seg {
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: 8px;
      padding: 10px 14px;
      box-sizing: border-box;
    }

    .stack > .seg:first-child {
      border-radius: 24px 24px 8px 8px;
    }

    .stack > .seg:last-child {
      border-radius: 8px 8px 24px 24px;
    }

    .stack > .seg:only-child {
      border-radius: 24px;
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
      /* Trim the embedded dial's padding — halved top edge, the panel's own
         gap is the hero/stack separation; stacking both read as a hole. */
      --th-padding: clamp(4px, 2cqi, 9px) clamp(12px, 5cqi, 24px) 2px;
    }

    materia-climate-dial.large {
      --th-padding: 9px 8px 2px;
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
      padding: 0 16px 0 17px;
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
    .link-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      line-height: 18px;
      margin-inline: 17px;
    }
    .link-text > span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .link-title {
      font-size: 13px;
      font-weight: 600;
    }
    .link-sub {
      font-size: 12px;
      opacity: 0.7;
    }

    /* buttons style: the same row, with its options below or (compact) beside. */
    .stack > .seg.btn-seg {
      padding: 0 12px 8px;
    }
    .btn-row {
      display: flex;
      align-items: center;
      height: 56px;
      padding-inline-start: 5px; /* + the seg's 12 = the rows' icon column */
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
       The sections keep the group silhouette (2px seams, positional 8/24px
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
    }
  `,
];
