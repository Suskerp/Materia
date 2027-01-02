import { css } from "lit";
import { pressable, hostStyles, haCardReset, rowName, rowSecond, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    :host {
      display: block;
      height: 100%;
    }

    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      display: block;
      height: 100%;
    }

    .glance {
      container-type: inline-size;
      width: 100%;
      height: 100%;
      min-height: 88px; /* same height as the materia-card family */
      box-sizing: border-box;
      display: flex;
      align-items: center;
      background: var(--wg-bg, var(--ha-card-background, var(--card-background-color)));
      color: var(--wg-fg, var(--md-sys-color-on-surface, var(--primary-text-color)));
      border-radius: 28px; /* match the materia-card family, not a full pill */
      padding: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      transition:
        background-color var(--md-sys-motion-default-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial);
      position: relative;
      overflow: hidden;
    }

    ${pressable(".glance")}

    /* The icon and text columns of the materia-card family: the middle of the
       icon at 28 px, the text at 56 px. */
    .glyph {
      width: 36px;
      height: 36px;
      margin-inline: 10px;
      flex-shrink: 0;
    }

    .mid {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      margin-inline-end: 16px;
    }

    .line1 {
      display: flex;
      align-items: center;
      gap: 7px;
      font-weight: 500;
      ${rowName}
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .line1 ha-icon {
      --mdc-icon-size: 16px;
      flex-shrink: 0;
    }

    .line2 {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: normal;
      ${rowSecond}
      color: var(--wg-fg, var(--md-sys-color-on-surface-variant, inherit));
      white-space: nowrap;
      overflow: hidden;
    }

    .m {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .m ha-icon {
      --mdc-icon-size: 14px;
      opacity: 0.85;
    }

    /* Quieter numerals — the pill should sit at the same visual volume as
       the materia-card rows around it. */
    /* Big-but-medium: the numeral earns presence through SIZE alone — bold
       at this scale wins on too many contrast axes at once and shouts. */
    .now {
      font-family: var(--materia-font-display, inherit);
      font-size: 26px;
      font-weight: 500;
      margin-inline-end: 16px;
      flex-shrink: 0;
      font-variant-numeric: tabular-nums;
    }

    /* Match the materia-card chevron exactly. */
    .chev {
      --mdc-icon-size: 24px;
      opacity: 0.7;
      flex-shrink: 0;
      margin-inline-end: 16px;
    }
  
    /* An active weather warning (alerts_entity): a tonal pill leading line 2,
       mixed from the level colour so the text stays readable in both themes. */
    .warn {
      --tone: var(--materia-alert-yellow, var(--md-sys-cust-color-weather-sun, #f2b500));
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
      padding: 2px 8px 2px 6px;
      border-radius: 999px;
      background: color-mix(in srgb, var(--tone) 28%, transparent);
      font-weight: 600;
    }
    .warn.orange {
      --tone: var(--materia-alert-orange, var(--md-sys-cust-color-scale-orange, #d9713c));
    }
    .warn.red {
      --tone: var(--materia-alert-red, var(--md-sys-color-error, #e5484d));
    }
    .warn ha-icon {
      --mdc-icon-size: 14px;
      color: color-mix(in srgb, var(--tone) 70%, currentColor);
    }
  `,
];
