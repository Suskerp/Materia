import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    ha-card {
      container-type: inline-size;
      border-radius: 28px;
      /* Overridable when embedded (climate panel tightens the bottom). */
      /* The panel gives its own padding and sets 0 here. */
      padding: var(--th-padding, clamp(12px, 5cqi, 24px));
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(4px, 2cqi, 12px);
    }

    .dial-wrap {
      --dial: min(100cqi, 340px);
      position: relative;
      width: var(--dial);
      aspect-ratio: 1;
      /* The ring is open at the bottom: nothing is drawn in the last 15%. */
      margin-bottom: calc(var(--dial) * -0.12);
      display: grid;
      place-items: center;
    }

    .dial {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      /* The svg itself is inert — only the hit-ring interacts, so swipes and
         scrolls starting over the card body pass through (swipe-card etc). */
      pointer-events: none;
    }

    .hit-ring {
      fill: none;
      stroke: transparent;
      stroke-width: 16;
      stroke-linecap: round;
      pointer-events: stroke;
      touch-action: none;
      cursor: pointer;
    }

    .track {
      fill: none;
      /* M3 uses secondary-container. In a light theme that is almost the color of
         a filled card. The track takes a tint of the active color instead. */
      stroke: color-mix(in srgb, var(--th-accent, currentColor) 20%, transparent);
      stroke-width: 5;
      stroke-linecap: round;
    }

    .sweep {
      fill: none;
      stroke: var(--th-accent);
      stroke-width: 5;
      stroke-linecap: round;
      stroke-linejoin: round;
      transition: stroke var(--md-sys-motion-default-effects);
    }

    .cap {
      fill: var(--th-accent);
      transition: fill var(--md-sys-motion-default-effects);
    }

    /* The full circle with the wave turns by one wave and starts again. Only the
       compositor works for it, so it stays smooth while the page is busy. */
    .wave {
      position: absolute;
      inset: 0;
      pointer-events: none;
    }

    .turn {
      display: block;
      width: 100%;
      height: 100%;
      will-change: transform;
      animation: turn 8.7s linear infinite;
    }

    .turn.calm {
      animation-duration: 13s;
    }

    .turn.back {
      animation-direction: reverse;
    }

    :host([paused]) .turn {
      animation-play-state: paused;
    }

    @keyframes turn {
      to {
        transform: rotate(45deg);
      }
    }

    /* At rest: a tone of the same color. The containers of the theme have a
       contrast of 1.1 with a filled card, so the line would disappear. */
    .resting .sweep {
      stroke: color-mix(in srgb, var(--th-accent) 45%, var(--ha-card-background));
    }

    .current-knob,
    .reached {
      fill: var(--md-sys-color-on-surface, currentColor);
    }

    .current-knob {
      stroke: var(--ha-card-background, var(--card-background-color));
      stroke-width: 1.4;
    }

    /* The target moves over the mark of the current value: a line keeps them apart. */
    .thumb {
      stroke: var(--ha-card-background, var(--card-background-color));
      stroke-width: 1.4;
      paint-order: stroke;
    }

    .thumb-cookie {
      fill: var(--ha-card-background, var(--card-background-color));
    }

    /* Off: the target is visible, and quiet. */
    .muted {
      fill: var(--md-sys-color-outline, #888);
    }

    /* In the middle of the visible ring, which is open at the bottom. */
    .center {
      position: relative;
      top: calc(var(--dial) * -0.03);
      display: flex;
      flex-direction: column;
      align-items: center;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    /* label-large: quieter than the number. */
    .mode-label,
    .current-label {
      font-size: 14px;
      line-height: 20px;
      font-weight: 500;
      white-space: nowrap;
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    /* The name of the mode, for a card whose mode buttons do not show it. */
    .mode-word.narrow {
      display: none;
    }

    @container (max-width: 280px) {
      .mode-word.narrow {
        display: inline;
      }

      /* No room for both words: the line below names the current value. */
      .mode-label .wide {
        display: none;
      }
    }

    /* display-large, emphasized. A smaller dial has display-medium or headline-large. */
    .target {
      font-family: var(--materia-font-display, inherit);
      font-size: 57px;
      font-weight: 500;
      line-height: 64px;
      display: flex;
      align-items: baseline;
      font-variant-numeric: tabular-nums;
    }

    /* Off: the target waits, so it is quiet. */
    .target.off {
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    /* title-large, and title-medium beside a smaller number */
    .target .deg {
      margin-inline-start: 2px;
      font-size: 22px;
      line-height: 28px;
      color: var(--md-sys-color-on-surface-variant, currentColor);
    }

    .nudge {
      display: flex;
      gap: 2px; /* connected-group spec seam */
    }

    /* Side layout: dial and a LARGE vertical +/- column side by side. On a wide card, the
       dial and its buttons keep the size of a phone. M3: a connected group has a maximum width. */
    .dial-row {
      max-width: 400px;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
    }

    /* The steppers end on the right edge of the modes. The dial is in the middle
       of the space that is left, with the same space on both sides. */
    .dial-row.side .dial-wrap {
      margin-inline: auto;
    }

    .dial-row.side .nudge.vertical {
      flex: none;
    }

    .dial-row.side .dial-wrap {
      --dial: min(72cqi, 250px);
    }

    /* dial_size: small: two devices fit on one phone screen. The ring is open at
       the bottom, and nothing is drawn in the last 26% of it. */
    .dial-row.small .dial-wrap {
      --dial: min(100cqi, 176px);
      margin-bottom: calc(var(--dial) * -0.26);
    }

    .dial-row.small .center {
      top: calc(var(--dial) * -0.07);
    }

    .dial-row.small.side .dial-wrap {
      --dial: min(100cqi - 60px, 176px);
    }

    .dial-row.small .target {
      font-size: 45px; /* display-medium */
      line-height: 52px;
      margin-block: -2px; /* digits leave this space empty */
    }

    .dial-row.small .deg {
      font-size: 16px;
      line-height: 24px;
    }

    /* The steppers end where the ring ends, and start below the name (--th-head). */
    .dial-row.small.side {
      align-items: stretch;
    }

    .dial-row.small .nudge.vertical {
      height: auto;
      min-height: 98px; /* two targets of 48 px and the seam */
      margin-top: var(--th-head, 0px);
    }

    /* A small dial between narrow edges: headline-large and label-medium. */
    @container (max-width: 280px) {
      .dial-row.side .target {
        font-size: 32px;
        line-height: 40px;
        margin-block: 0;
      }

      .dial-row.side .deg {
        font-size: 16px;
        line-height: 24px;
      }

      .dial-row.side :is(.mode-label, .current-label) {
        font-size: 12px;
        line-height: 16px;
      }
    }

    /* dial_size: large: the dial takes the width it is given, for a wall panel. */
    .dial-row.large .dial-wrap {
      --dial: 100cqi;
    }

    .dial-row.side.large .dial-wrap {
      --dial: 75cqi;
    }

    /* M3 connected button group, size M, as the mode buttons below it: 56 px,
       outer corners full, inner corners 8 px, and 4 px while pressed. */
    .nudge {
      --h: 56px;
      width: min(72%, 280px);
    }

    .nudge .seg {
      flex: 1 1 0;
      position: relative;
      height: var(--h);
      border: none;
      background: var(--md-sys-color-surface-container, var(--ha-card-background));
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
      display: grid;
      place-items: center;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      --inner: 8px;
      --mdc-icon-size: 24px;
      /* The standard spring has no bounce: a button that is tapped again and
         again stays calm. */
      transition: border-radius var(--md-sys-motion-standard-fast-spatial);
    }

    .nudge .seg.minus {
      border-radius: calc(var(--h) / 2) var(--inner) var(--inner) calc(var(--h) / 2);
    }

    .nudge .seg.plus {
      border-radius: var(--inner) calc(var(--h) / 2) calc(var(--h) / 2) var(--inner);
    }

    .nudge .seg:active,
    .nudge .seg[data-pressed] {
      --inner: 4px;
    }

    .nudge .seg::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--md-sys-motion-fast-effects);
    }

    @media (hover: hover) {
      .nudge .seg:hover::before {
        opacity: 0.08;
      }
    }

    .nudge .seg:active::before,
    .nudge .seg[data-pressed]::before {
      opacity: 0.1;
    }

    /* Beside the dial: plus above minus. */
    .nudge.vertical {
      flex-direction: column;
      width: var(--h);
      /* As high as the ring beside it. */
      height: clamp(154px, 54cqi, 222px);
    }

    .nudge.vertical .seg {
      height: auto;
    }

    .nudge.vertical .seg.plus {
      border-radius: calc(var(--h) / 2) calc(var(--h) / 2) var(--inner) var(--inner);
    }

    .nudge.vertical .seg.minus {
      border-radius: var(--inner) var(--inner) calc(var(--h) / 2) calc(var(--h) / 2);
    }

    /* Unavailable: the controls dim, the word that says so does not. */
    ha-card.gone .nudge {
      opacity: 0.38;
      filter: grayscale(80%);
      pointer-events: none;
    }

    ha-card.gone .hit-ring {
      pointer-events: none;
    }

    ha-card.gone .mode-label {
      font-size: 16px;
      line-height: 24px;
      opacity: 1;
    }

    ha-card.gone .track {
      stroke: color-mix(in srgb, var(--md-sys-color-on-surface, currentColor) 12%, transparent);
    }

    /* Inside the button: outside, the ring covers the button beside it. */
    .nudge .seg:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary);
      outline-offset: -3px;
    }
  `,
];
