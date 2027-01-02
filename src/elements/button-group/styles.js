import { css } from "lit";
import { hostStyles, haCardReset } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const PRESETS = {
  primary:        { active: "var(--md-sys-color-primary)",                          onActive: "var(--md-sys-color-on-primary)" },
  secondary:      { active: "var(--md-sys-color-secondary)",                        onActive: "var(--md-sys-color-on-secondary)" },
  tertiary:       { active: "var(--md-sys-color-tertiary)",                         onActive: "var(--md-sys-color-on-tertiary)" },
  "climate-heat": { active: "var(--md-sys-cust-color-climate-heat-container)",      onActive: "var(--md-sys-cust-color-on-climate-heat)" },
  "climate-cool": { active: "var(--md-sys-cust-color-climate-cool-container)",      onActive: "var(--md-sys-cust-color-on-climate-cool)" },
  "climate-auto": { active: "var(--md-sys-cust-color-climate-auto-container)",      onActive: "var(--md-sys-cust-color-on-climate-auto)" },
  light:          { active: "var(--md-sys-cust-color-light)",                       onActive: "var(--md-sys-cust-color-on-light)" },
  device:         { active: "var(--md-sys-cust-color-device)",                      onActive: "var(--md-sys-cust-color-on-device)" },
};

/* Heights are the M3 button size scale (32/40/56/96/136dp). A connected group
   is BUILT from buttons, so it must use the same ladder as materia-button —
   the old 32/36/40/48/56 scale here was invented and made the same `size`
   token mean two different heights depending on the group configuration.
   innerCorner is the connected seam radius and is left as-is. */
export const SIZES = {
  xs: { height: 32,  innerCorner: 4,  pressedCorner: 8 },
  s:  { height: 40,  innerCorner: 8,  pressedCorner: 8 },
  m:  { height: 56,  innerCorner: 8,  pressedCorner: 12 },
  l:  { height: 96,  innerCorner: 16, pressedCorner: 16 },
  xl: { height: 136, innerCorner: 20, pressedCorner: 16 },
};

export const styles = [
  hostStyles,
  haCardReset,
  motionTokens,
  css`
    .group {
      display: flex;
      gap: 2px;
      width: 100%;
      /* NO container radius/clip: every button computes its own corners
         (outer stadium ends, inner seams, and the M3E active-square morph).
         A 999px clip here silently erased the morph on outer corners — a
         single-option group could never show it at all. */
      background: transparent;
      box-sizing: border-box;
    }

    .note {
      padding: 16px;
      font-size: 12px;
      line-height: 16px;
      font-weight: 600;
      opacity: 0.7;
      text-align: center;
    }

    button {
      /* Content-sized, then grows to share leftover width — and never shrinks.
         A zero flex-basis divided the row equally regardless of label length,
         so the longest label was hard-clipped. M3 sizes connected buttons to
         their content. */
      flex: var(--bg-flex, 1 0 auto);
      min-width: 0;
      border: none;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      background: transparent;
      color: inherit;
      font-family: inherit;
      white-space: nowrap;
      position: relative;
      -webkit-tap-highlight-color: transparent;
    }

    /* A card that builds the group can give its buttons the same width. */
    .group:not(.tight) > button {
      min-width: var(--bg-min, 0);
    }

    .button-surface {
      width: 100%;
      height: var(--visual-height);
      padding: 0 var(--bg-inset, 16px);
      box-sizing: border-box;
      display: flex;
      /* The --bg-* variables are set by a card that builds the group and puts
         the names below the icons. */
      flex-direction: var(--bg-direction, row);
      align-items: center;
      justify-content: center;
      gap: var(--bg-gap, 8px);
      position: relative;
      overflow: hidden;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects);
    }

    /* Safety net if the row is genuinely too cramped: ellipsis beats a cut. */
    .button-surface > span {
      min-width: 0;
      max-width: 100%;
      display: var(--bg-label-display, inline);
      font: var(--bg-label, inherit);
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Opt-in for dense equal-width pickers such as all seven weekdays.
       Compact horizontal insets leave labels legible within each calendar
       column while keeping the normal button size and 48px touch height. */
    .group.equal-width > button { flex: 1 1 0; }
    .group.equal-width .button-surface { padding-inline: 4px; }

    .button-surface::before {
      content: "";
      position: absolute;
      inset: 0;
      background: currentColor;
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--md-sys-motion-fast-effects);
    }

    /* M3 state layers: hover 8 %, pressed 10 %. Hover only where a pointer
       can hover, or a tapped button keeps its hover tint on a touch screen. */
    @media (hover: hover) {
      button:hover .button-surface::before {
        opacity: 0.08;
      }
    }

    button:is([data-pressed], :where(:focus-visible):active) .button-surface::before {
      opacity: 0.1;
    }

    /* M3 focus indicator: 3dp, secondary, 2dp outside the shape. It follows
       the button's own corners because the ring sits on the surface. */
    button:focus-visible {
      outline: none;
      z-index: 1;
    }
    button:focus-visible .button-surface {
      overflow: visible;
    }
    button:focus-visible .button-surface::after {
      content: "";
      position: absolute;
      inset: -5px;
      border: 3px solid var(--md-sys-color-secondary, currentColor);
      border-radius: inherit;
      pointer-events: none;
    }

    /* M3 toggle buttons share one pressed shape regardless of whether their
       resting shape is round or square. The release then visibly morphs to the
       newly selected resting shape through the spatial spring above.
       Not :active alone: after a tap, the browser keeps it for 150 ms, and the shape then
       starts after the color. With the keyboard there is no data-pressed. */
    .group button:is([data-pressed], :where(:focus-visible):active) .button-surface {
      border-radius: var(--pressed-radius) !important;
    }

    /* Unselected toggle pair per FilledButtonTokens: SurfaceContainer /
       OnSurfaceVariant. This half of the pair had drifted to HA theme vars
       while the selected half was already correct. */
    .button-surface.inactive.filled {
      background: var(--md-sys-color-surface-container, var(--ha-card-background, var(--card-background-color)));
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    /* On a filled card, a state layer gives this button almost the color of the card. A card
       that builds the group can set a color with more contrast, in place of the layer. */
    @media (hover: hover) {
      button:hover .button-surface.inactive.filled {
        background: var(--bg-hover, var(--md-sys-color-surface-container, var(--card-background-color)));
      }
      button:hover .button-surface.inactive.filled::before {
        opacity: var(--bg-layer, 0.08);
      }
    }
    button:is([data-pressed], :where(:focus-visible):active, [aria-expanded="true"]) .button-surface.inactive.filled {
      background: var(--bg-pressed, var(--md-sys-color-surface-container, var(--card-background-color)));
    }
    button:is([data-pressed], :where(:focus-visible):active, [aria-expanded="true"]) .button-surface.inactive.filled::before {
      opacity: var(--bg-layer, 0.1);
    }

    .button-surface.inactive.tonal {
      background: var(--md-sys-color-secondary-container, var(--ha-card-background));
      color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
    }

    /* Standard group: a spaced row of independent buttons. */
    .row {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .row.start {
      justify-content: flex-start;
    }
    /* M3 floating toolbar, standard colors: as wide as its buttons. */
    .row.bar {
      box-sizing: border-box;
      width: fit-content;
      max-width: 100%;
      margin-inline: auto;
      padding-inline: 8px;
      border-radius: 80px;
      background: var(--md-sys-color-surface-container, var(--secondary-background-color));
    }
    .row.bar:has(> [wide]) {
      width: auto;
    }
    .row.bar.start {
      margin-inline: 0;
    }

    /* M3 standard group: the pressed button widens and its neighbours give
       way. Only buttons that already share the row's width (wide) can. */
    .row > [wide] {
      transition: flex-grow var(--md-sys-motion-expressive-fast-spatial);
    }
    .row > [wide][data-pressed] {
      flex-grow: 1.3;
    }
    .row:has(> [wide][data-pressed]) > [wide]:not([data-pressed]) {
      flex-grow: 0.85;
    }

    @media (prefers-reduced-motion: reduce) {
      .row > [wide] {
        transition: none;
      }
    }

    .sizer .button-surface {
      width: auto;
      white-space: nowrap;
      font-size: 14px;
      font-weight: 500;
    }

    /* The button of the menu with the other options: an icon only. */
    .more.more {
      flex: none;
      width: max(48px, var(--visual-height));
    }

    .more .button-surface {
      padding: 0;
    }

    .more[aria-expanded="true"] .button-surface {
      border-radius: var(--pressed-radius) !important;
    }

    .more[aria-expanded="true"] .button-surface::before {
      opacity: 0.1;
    }

    /* Two options and the menu do not fit: the texts end in an ellipsis. */
    .tight > button,
    .tight > .more.more {
      flex-shrink: 1;
    }

    .tight .button-surface {
      padding-inline: 8px;
    }

    .group.multi {
      flex-wrap: wrap;
      gap: 4px;
      height: auto !important;
      border-radius: 0;
    }

    .group.multi button {
      flex: 1 0 calc(100% / var(--btn-columns, 4) - 4px);
      height: var(--btn-height);
    }

    /* Connected groups do not size-morph. Material's connected-group style
       explicitly clears buttonSizeChange; selection is expressed by shape
       and colour, both using the fast spatial/effects motion tokens above. */

    .button-surface :is(ha-icon, ha-state-icon) {
      --mdc-icon-size: var(--bg-icon, 18px);
      flex-shrink: 0;
    }

    @media (prefers-reduced-motion: reduce) {
      button,
      .button-surface,
      .button-surface::before,
      .group.multi button {
        transition: none;
      }
    }
  `,
];
