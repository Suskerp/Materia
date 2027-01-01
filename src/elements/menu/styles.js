import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [hostStyles, haCardReset, unavailableStyles, motionTokens, css`
  :host {
    position: relative;
    z-index: 1;
  }

  ha-card {
    container-type: inline-size;
    overflow: visible !important;
    height: auto;
  }

  .trigger {
    position: relative;
    width: 100%;
    min-height: 56px;
    background-color: var(--ha-card-background, var(--card-background-color));
    /* extra-large, as the cards around it. A joined materia-stack sets other corners. */
    border-radius: var(--materia-corner-top, 28px) var(--materia-corner-top, 28px) var(--materia-corner-bottom, 28px) var(--materia-corner-bottom, 28px);
    display: flex;
    align-items: center;
    box-sizing: border-box;
    cursor: pointer;
    z-index: 1;
    transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
  }

  .trigger.open-below {
    border-radius: var(--materia-corner-top, 28px) var(--materia-corner-top, 28px) 8px 8px;
  }

  .trigger.open-above {
    border-radius: 8px 8px var(--materia-corner-bottom, 28px) var(--materia-corner-bottom, 28px);
  }

  /* Unavailable: the icons dim. The name and the word that says so do not. */
  .trigger.unavailable {
    cursor: default;
  }

  .trigger.unavailable :is(.icon-container, .chevron-btn) {
    opacity: 0.38;
  }

  .icon-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    min-height: 42px;
    margin: 6px 4px 6px 8px;
    border-radius: 50%;
    background-color: transparent;
    flex-shrink: 0;
  }

  .icon-container ha-icon {
    --mdc-icon-size: 24px;
    display: flex;
  }

  .text-container {
    flex: 1;
    display: flex;
    flex-direction: column;
    line-height: 18px;
    margin: 0 16px 0 4px;
    overflow: hidden;
  }

  /* title-small and body-small. With room: title-medium and body-medium. */
  .label {
    font-size: 14px;
    line-height: 20px;
    letter-spacing: 0.1px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .value {
    font-size: 12px;
    opacity: 0.8;
    white-space: nowrap;
    display: flex;
    align-items: baseline;
    gap: 4px;
    overflow: hidden;
  }

  @container (min-width: 220px) {
    .label {
      font-size: 16px;
      line-height: 24px;
      letter-spacing: 0.15px;
    }

    .value {
      font-size: 14px;
      line-height: 20px;
    }
  }

  .value-main {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .value-sep {
    opacity: 0.55;
    flex-shrink: 0;
  }

  .value-sub {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .chevron-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    margin-right: 4px;
    flex-shrink: 0;
    cursor: pointer;
    border-radius: 50%;
  }

  .chevron {
    --mdc-icon-size: 20px;
    pointer-events: none;
  }

  /* The dropdown is rendered into a body-level portal so it escapes any
     ancestor stacking/overflow context. The panel animates in/out with the
     Web Animations API from the MOTION table (index.js); positioning
     (left/top/width) is set imperatively on the portal host. */
  .portal-panel {
    max-height: min(600px, 70vh);
    overflow-y: auto;
    transform-origin: top center;
  }

  .portal-panel.above {
    transform-origin: bottom center;
  }

  .portal-panel.closing {
    pointer-events: none;
  }

  .dropdown {
    /* Opaque menu surface. Some themes define the surface token with alpha
       (glassy look); stacking the SAME color over itself composites its alpha
       up to fully opaque while keeping the exact hue — and needs no
       relative-color syntax (some webviews drop it). Without this, when the open
       dropdown overlaps a card below it, that card's text bleeds through. */
    --_surf: var(--md-sys-color-surface-container-high, var(--card-background-color, var(--ha-card-background, #1c1c1c)));
    background:
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      var(--_surf);
    color: var(--primary-text-color);
    padding: 8px;
  }

  .below .dropdown {
    border-radius: 8px 8px 16px 16px;
  }

  .above .dropdown {
    border-radius: 16px 16px 8px 8px;
  }

  /* M3 expressive menu: container-toned panel, 28px corners all around,
     roomy medium-weight rows with trailing icons. Colors override via
     menu_color / menu_color_on. */
  /* Vibrant mapping per the M3E menu spec: tertiary-container panel,
     on-tertiary-container items, selected = solid tertiary/on-tertiary. */
  .dropdown.expressive {
    --_surf: var(--md-sys-color-tertiary-container, #ffd8e4);
    color: var(--md-sys-color-on-tertiary-container, var(--primary-text-color));
    --menu-selected-bg: var(--md-sys-color-tertiary, #7d5260);
    --menu-selected-fg: var(--md-sys-color-on-tertiary, #fff);
    padding: 10px 8px;
    min-width: 200px;
  }

  /* Elevation lives on the PANEL, not the dropdown — the panel is the scroll
     container (overflow-y: auto) and would clip a child's shadow to a rect. */
  .portal-panel.exp {
    border-radius: 28px;
    box-shadow:
      0 4px 8px 3px rgba(0, 0, 0, 0.15),
      0 1px 3px rgba(0, 0, 0, 0.3);
  }

  .below .dropdown.expressive,
  .above .dropdown.expressive {
    border-radius: 28px;
  }

  .dropdown.expressive .menu-item {
    min-height: 60px;
    padding: 0 20px;
    font-size: 15px;
    font-weight: 500;
    gap: 16px;
  }

  .dropdown.expressive .menu-item ha-icon {
    --mdc-icon-size: 22px;
    opacity: 0.9;
  }

  .dropdown.expressive .menu-item.selected {
    border-radius: 20px;
  }

  .menu-item {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 56px;
    padding: 0 16px;
    cursor: pointer;
    font-size: 14px;
    font-weight: 400;
    color: inherit;
    position: relative;
    overflow: hidden;
    border-radius: 16px;
  }

  .menu-item::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--md-sys-motion-fast-effects);
  }

  .menu-item:hover::before {
    opacity: 0.08;
  }

  .menu-item:active::before {
    opacity: 0.12;
  }

  .menu-item.selected {
    background: var(--menu-selected-bg, var(--md-sys-color-tertiary, var(--md-sys-color-secondary)));
    color: var(--menu-selected-fg, var(--md-sys-color-on-tertiary, var(--md-sys-color-on-secondary)));
    font-weight: 500;
    border-radius: 12px;
  }

  .menu-item ha-icon {
    --mdc-icon-size: 24px;
    flex-shrink: 0;
  }

  .menu-item .item-text {
    flex: 1;
  }

  .item-sub {
    display: block;
    font-size: 12px;
    line-height: 16px;
    font-weight: 400;
    opacity: 0.8;
  }

  .divider {
    height: 1px;
    background: var(--md-sys-color-outline-variant, var(--divider-color, rgba(0, 0, 0, 0.08)));
    margin: 8px 16px;
  }

  @media (prefers-reduced-motion: reduce) {
    .trigger,
    .menu-item::before {
      transition: none;
    }
  }
`];
