import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles, dataStateStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { hourlyRowStyles } from "../forecast-hourly/styles.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  dataStateStyles,
  motionTokens,
  hourlyRowStyles,
  css`
    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
    }

    .row {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      /* Room for the focus ring above and below. The margin gives the space back. */
      padding: 5px 2px;
      margin: -3px 0;
      scrollbar-width: none;
      -webkit-overflow-scrolling: touch;
      cursor: grab;
      user-select: none;
    }

    /* And at the sides, only while a ring shows: the row has the width of the card. */
    .row:has(:focus-visible) {
      padding-inline: 5px;
      margin-inline: -3px;
    }

    .row:active {
      cursor: grabbing;
    }

    .row::-webkit-scrollbar {
      display: none;
    }

    .pill {
      flex: 0 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      min-width: 64px;
      padding: 12px 10px;
      border: none;
      border-radius: 999px;
      background: var(--ha-card-background, var(--card-background-color));
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      font-family: inherit;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects),
        transform var(--md-sys-motion-expressive-fast-spatial);
    }

    .pill:focus-visible:active,
    .pill[data-pressed] {
      transform: scale(0.96);
    }

    .pill.static {
      cursor: default;
    }

    .pill.static:focus-visible:active,
    .pill.static[data-pressed] {
      transform: none;
    }

    .pill:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    /* The selected pair for one choice per card. In a light theme,
       secondary-container is almost the color of a filled card. */
    .pill.selected {
      background: var(--md-sys-color-primary, var(--primary-color));
      color: var(--md-sys-color-on-primary, var(--text-primary-color));
    }

    /* title-medium */
    .hi {
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
    }

    /* title-small */
    .lo {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    .lo,
    .precip,
    .day {
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    }

    .pill.selected :is(.lo, .precip, .day) {
      color: inherit;
    }

    .glyph {
      width: 34px;
      height: 34px;
      margin: 4px 0;
    }

    /* label-medium */
    .precip {
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      letter-spacing: 0.5px;
      min-height: 16px;
    }

    .precip.empty {
      visibility: hidden;
    }

    /* label-large */
    .day {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    /* Expanding hourly detail — the 0fr→1fr grid-row trick animates height
       without measuring, on the standard spring: a fold should not overshoot. */
    .detail {
      display: grid;
      grid-template-rows: 0fr;
      transition: grid-template-rows var(--md-sys-motion-standard-default-spatial);
    }

    .detail.open {
      grid-template-rows: 1fr;
    }

    .detail-inner {
      overflow: hidden;
      min-height: 0;
    }

    .detail-inner .hours {
      margin-top: 8px;
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: 24px;
      padding: 8px 10px;
    }
  `,
];
