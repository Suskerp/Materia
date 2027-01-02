import { css } from "lit";
import { corners, hostStyles, haCardReset, unavailableStyles, dataStateStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

/** Styles for the hour strip — shared by the standalone card and the daily
 *  card's expanded detail (both render the same .hour markup). */
export const hourlyRowStyles = css`
  .hours {
    display: flex;
    gap: 4px;
    overflow-x: auto;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
    cursor: grab;
    user-select: none;
  }

  .hours::-webkit-scrollbar {
    display: none;
  }

  .hours:active {
    cursor: grabbing;
  }

  .hour {
    flex: 0 0 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 52px;
    padding: 8px 4px;
  }

  /* title-small */
  .h-temp {
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    letter-spacing: 0.1px;
  }

  .h-glyph {
    width: 26px;
    height: 26px;
  }

  /* label-medium */
  .h-precip,
  .h-time {
    font-size: 12px;
    font-weight: 500;
    line-height: 16px;
    letter-spacing: 0.5px;
    color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
  }

  .h-precip {
    min-height: 16px;
  }

  .h-precip.empty {
    visibility: hidden;
  }
`;

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  dataStateStyles,
  motionTokens,
  hourlyRowStyles,
  css`
    ha-card {
      border-radius: ${corners(28)};
      padding: 12px 14px;
      /* haCardReset clears the background — restore the surface so the strip
         reads as a card like its neighbors, not floating glyphs. */
      background: var(--ha-card-background, var(--card-background-color));
    }

    .header {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 600;
      padding: 2px 4px 6px;
      opacity: 0.9;
    }

    .header ha-icon {
      --mdc-icon-size: 18px;
    }
  `,
];
