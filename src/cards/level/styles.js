import { css } from "lit";
import { corners, hostStyles, haCardReset, rowName, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  // The unavailable treatment is keyed on ha-card.unavailable, which is why
  // the class goes on the card rather than the tile inside it.
  unavailableStyles,
  motionTokens,
  css`
    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      container-type: inline-size;
    }

    .tile {
      height: var(--materia-fill, auto);
      background: var(--ha-card-background, var(--card-background-color));
      border-radius: ${corners(20)};
      /* The handle is 44px high: with 14px it stays clear of the corners. */
      padding: 14px 16px;
      display: flex;
      flex-direction: column;
      /* The handle stays clear of the icon. */
      gap: 4px;
      box-sizing: border-box;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      transition: background-color var(--md-sys-motion-default-effects),
        color var(--md-sys-motion-default-effects);
    }

    .level-row.with-control {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 56px;
      align-items: center;
      gap: 12px;
    }

    .control {
      width: 56px;
      height: 56px;
      padding: 0;
      border: 0;
      border-radius: 50%;
      display: grid;
      place-items: center;
      color: var(--md-sys-color-on-secondary-container);
      background: var(--md-sys-color-secondary-container);
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    .control.on {
      border-radius: 18px;
      color: var(--md-sys-color-on-primary);
      background: var(--md-sys-color-primary);
    }

    .control ha-icon {
      --mdc-icon-size: 24px;
    }

    /* Flat is for composed mixer/control surfaces where the parent supplies
       the card surface. It keeps the level row's typography and touch target
       without nesting another rounded container inside it. */
    .tile.flat {
      background: transparent;
      border-radius: 0;
      gap: 0;
      padding: 4px 0;
    }

    .head {
      display: flex;
      align-items: baseline;
      /* The text starts at the same place as in materia-card. */
      gap: 16px;
      min-width: 0;
    }

    .head ha-icon {
      --mdc-icon-size: 24px;
      flex: none;
      /* Baseline alignment would hang a glyph off the text baseline. */
      align-self: center;
      opacity: 0.9;
    }

    /* The name and the value have the size of the name of other rows. The value has
       the accent. */

    .label {
      flex: 1;
      min-width: 0;
      font-weight: 500;
      ${rowName}
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* M3 title-medium: 16sp / 500 / 24sp line / +0.15px tracking. Accent
       coloured so the number and the track it belongs to read as one thing. */
    .value {
      flex: none;
      font-family: inherit;
      font-weight: 500;
      ${rowName}
      color: var(--ml-accent);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }

    /* M3 label-medium: 12sp / 500 / 16sp line / +0.5px tracking. */
    .unit {
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.5px;
      margin-left: 0.15em;
    }

    /* The names and the values of the two handles, at the two ends. */
    .ends {
      display: flex;
      justify-content: space-between;
      gap: 16px;
    }

    .ends > div {
      display: grid;
      min-width: 0;
      /* M3 body-small */
      font-size: 12px;
      line-height: 16px;
      letter-spacing: 0.4px;
    }

    .ends .value {
      color: inherit;
    }

    .ends > div:last-child {
      text-align: end;
    }

    .ends > div > span:first-child {
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    materia-slider {
      display: block;
      width: 100%;
    }
  `,
];
