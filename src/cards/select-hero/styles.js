import { overflowStyles } from "../../utils/overflow.js";
import { css } from "lit";
import { heroShellStyles } from "./shell.js";

/* Only what a SELECT hero adds to the shared hero anatomy (shell.js): the
 * route glyph, the consequence line, and the option pills. Container, tiers,
 * eyebrow, title, burst and alert strip all come from the shell — which is
 * why this card gains the family's fixes for free instead of drifting from
 * them, as its own copy of the shell used to. */
export const styles = [
  heroShellStyles,
  overflowStyles,
  css`
    /* The head row: the glyph and the decision, side by side. */
    .head {
      display: flex;
      align-items: flex-start;
      gap: 14px;
    }

    /* The route glyph: a per-option stroke path on the design's 48x34 grid,
       drawn in currentColor so it always sits on the block legibly.
       pathLength normalises EVERY route to 100 user units, which is what lets
       one draw-on duration read the same whether the glyph is a single line
       (Fast) or eight crossing strokes (Ultra) — see _drawRoute in index.js. */
    .route {
      width: clamp(52px, 16cqi, 68px);
      height: clamp(36px, 11cqi, 48px);
      flex: none;
      fill: none;
      stroke: currentColor;
      stroke-width: 3;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .route path {
      stroke-dasharray: 100;
    }

    .gicon {
      --mdc-icon-size: clamp(32px, 10cqi, 44px);
      flex: none;
    }

    :host([variant="sidekick"]) .route {
      width: clamp(38px, 11cqi, 46px);
      height: clamp(26px, 8cqi, 32px);
    }

    :host([variant="sidekick"]) .gicon {
      --mdc-icon-size: clamp(26px, 8cqi, 32px);
    }

    .text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    /* The shell's .title carries a top margin for the eyebrow above it; here
       the eyebrow sits in the head row, so the title starts flush. */
    .head .title {
      margin-top: 0;
      font-size: clamp(22px, 6.8cqi, 28px);
      letter-spacing: -0.02em;
      line-height: 1.1;
    }

    :host([variant="sidekick"]) .head .title {
      font-size: clamp(18px, 5.5cqi, 22px);
    }

    /* body-small. The card draws it when an option has a text. It keeps the
       height of two lines for every option, so a choice never moves the page. */
    .blurb {
      font-size: 12px;
      line-height: 16px;
      letter-spacing: 0.4px;
      text-wrap: pretty;
      min-height: 32px;
    }

    .eyebrow {
      opacity: 1;
    }

    .eyebrow + .head {
      margin-top: 4px;
    }

    :host([variant="sidekick"]) :is(.eyebrow, .blurb) {
      color: var(--md-sys-color-on-surface-variant);
    }

    /* The small card without texts: the name and the buttons. title-medium. */
    .name {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      color: var(--md-sys-color-on-surface);
    }

    .name span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .name .off {
      flex: none;
      font-weight: 400;
      color: var(--md-sys-color-on-surface-variant);
    }

    /* No option has a text: the name is in the middle of its glyph. */
    .head.plain {
      align-items: center;
    }

    /* The option pills live INSIDE the block: choosing is part of the same
       object as the explanation. */
    .pills {
      display: flex;
      gap: 2px;
      /* Room for the focus ring and for the touch area of 48px. The margin gives
         the space back: the buttons are 8px below the text. */
      padding: 5px;
      margin: 3px -5px -5px;
    }

    /* Only the options are choices. The button of the menu is beside them. */
    .options {
      display: contents;
    }

    /* M3 connected button group, size M, and size S for the sidekick: the outer
       corners are full, the inner corners are 8px, and the selected button is a
       full pill. The full radius is half the height. A larger value makes the
       browser scale the small corners too. */
    .pill {
      --h: 56px;
      --full: calc(var(--h) / 2);
      --inner: 8px;
      position: relative;
      flex: 1 1 auto;
      min-width: max-content;
      height: var(--h);
      /* The smallest space. The buttons share the rest of the row. */
      padding: 0 8px;
      display: grid;
      place-items: center;
      font: inherit;
      /* label-large */
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
      border: none;
      cursor: pointer;
      color: inherit;
      background: color-mix(in srgb, currentColor 12%, transparent);
      border-radius: var(--corners, var(--inner));
      white-space: nowrap;
      -webkit-tap-highlight-color: transparent;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    :host([variant="sidekick"]) .pill {
      --h: 40px;
    }

    /* Touch area */
    .pill::before {
      content: "";
      position: absolute;
      inset: min(0px, (var(--h) - 48px) / 2) 0;
    }

    /* The button of the menu with the other options: an icon only. */
    .more.more {
      flex: none;
      box-sizing: border-box;
      width: max(48px, var(--h));
      min-width: 0;
      padding: 0;
    }

    .more ha-icon {
      --mdc-icon-size: 24px;
      display: flex;
    }

    :host([variant="sidekick"]) .more ha-icon {
      --mdc-icon-size: 20px;
    }

    /* Two options and the menu do not fit: the texts end in an ellipsis. */
    .tight .pill {
      flex-shrink: 1;
      min-width: 0;
    }

    .pill span {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* State layer */
    .pill::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--md-sys-motion-fast-effects);
    }

    @media (hover: hover) {
      .pill:hover::after {
        opacity: 0.08;
      }
    }

    .pill:is(:where(:focus-visible):active, [data-pressed], [aria-expanded="true"]) {
      --inner: 4px;
    }

    .pill:is(:where(:focus-visible):active, [data-pressed], [aria-expanded="true"])::after {
      opacity: 0.1;
    }

    /* Selected inverts against the hero's coloured container — the pair can
       never disagree with the theme, because both come from the block. */
    .pill.on {
      background: var(--mh-fg);
      color: var(--mh-bg);
      border-radius: var(--full);
    }

    /* On the SIDEKICK's neutral surface an ink-inverse fill would be a content
       role used as a container (a black blob in light mode). These pills are a
       single-select toggle set, so TonalButtonTokens' toggle pair applies:
       selected = SOLID secondary, unselected = secondary-container. Selection
       must be the emphatic step of the family — stopping at the container tone
       for both made the chosen option read as the faded one. */
    :host([variant="sidekick"]) .pill {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }

    :host([variant="sidekick"]) .pill.on {
      background: var(--md-sys-color-secondary);
      color: var(--md-sys-color-on-secondary);
    }

    .pill:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
      z-index: 1;
    }
  `,
];
