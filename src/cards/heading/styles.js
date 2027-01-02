import { css } from "lit";
import { hostStyles, haCardReset } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  motionTokens,
  css`
    .row.tappable:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      container-type: inline-size;
    }

    .row {
      display: flex;
      align-items: baseline;
      gap: 10px;
      padding: 14px 6px 2px;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }

    .row.subtitle {
      padding-top: 8px;
      padding-inline-start: var(--materia-row-inset, 6px);
    }

    /* As high as a button beside it, so their texts are on one line. */
    .row.beside {
      align-items: center;
      height: 48px;
      box-sizing: border-box;
      padding-block: 0;
    }

    .row.tappable {
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      border-radius: 12px;
      transition:
        background-color var(--md-sys-motion-fast-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial);
    }

    /* Pressed: a 10% state layer and slightly tighter corners. */
    .row.tappable:focus-visible:active,
    .row.tappable[data-pressed] {
      background: color-mix(in srgb, currentColor 10%, transparent);
      border-radius: 8px;
    }

    ha-icon {
      --mdc-icon-size: 22px;
      align-self: center;
      flex: none;
      opacity: 0.9;
    }

    /* The display voice at a FIXED size. This
       used to scale with the card's container width (cqi), which made the
       same "Rooms" heading render smaller in a narrow column than a wide one.
       A section title is a landmark: it must hold rank everywhere on the
       page, so it holds one size: M3's title-large, emphasized. */
    .title {
      font-family: var(--materia-font-display, inherit);
      font-size: 22px;
      font-weight: 500;
      line-height: 28px;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* title-small, as the heading of a list */
    .row.subtitle {
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    .row.subtitle .title {
      font-family: inherit;
      font-size: 14px;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    .row.subtitle ha-icon {
      --mdc-icon-size: 18px;
      margin-inline-end: calc(var(--materia-row-gap, 10px) - 10px);
    }

    .spacer {
      flex: 1;
    }

    .secondary {
      font-size: 14px;
      font-weight: 500;
      opacity: 0.8;
      white-space: nowrap;
    }
  `,
];
