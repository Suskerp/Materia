import { css } from "lit";
import { corners, hostStyles, haCardReset, rowName, rowSecond, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [hostStyles, haCardReset, unavailableStyles, motionTokens, css`
  :host {
    position: relative;
    z-index: 1;
  }

  ha-card {
    overflow: visible !important;
  }

  .trigger {
    position: relative;
    width: 100%;
    height: var(--materia-fill, auto);
    min-height: 56px;
    background-color: var(--ha-card-background, var(--card-background-color));
    /* extra-large, as the cards around it. A joined materia-stack sets other corners. */
    border-radius: ${corners(28)};
    display: flex;
    align-items: center;
    box-sizing: border-box;
    cursor: pointer;
    z-index: 1;
    -webkit-tap-highlight-color: transparent;
    outline: none;
  }

  .trigger:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary, currentColor);
    outline-offset: 2px;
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
    margin: 6px 3px 6px 7px;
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

  .label {
    ${rowName}
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .value {
    ${rowSecond}
    white-space: nowrap;
    display: flex;
    align-items: baseline;
    gap: 4px;
    overflow: hidden;
  }

  .value-main {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .value-sep {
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

  /* The menu is in a layer of its own below the body, so no card cuts it off. index.js sets
     its place, and its animation from the MOTION table.
     Some themes have a surface that is not opaque. Several layers of the same color give an
     opaque one, so the cards below do not show through. */
  .portal-panel {
    --_surf: var(--md-sys-color-tertiary-container, #ffd8e4);
    box-sizing: border-box;
    min-width: 112px;
    max-height: min(600px, var(--menu-height, 70vh));
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: 4px;
    border-radius: 16px;
    transform-origin: top right;
    background:
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      linear-gradient(var(--_surf), var(--_surf)),
      var(--_surf);
    color: var(--md-sys-color-on-tertiary-container, #31111d);
    /* Elevation level 3 of M3. */
    box-shadow:
      0 4px 8px 3px rgba(0, 0, 0, 0.15),
      0 1px 3px rgba(0, 0, 0, 0.3);
    --menu-selected-bg: var(--md-sys-color-tertiary, #7d5260);
    --menu-selected-fg: var(--md-sys-color-on-tertiary, #fff);
  }

  .portal-panel.standard {
    --_surf: var(--md-sys-color-surface-container-low, var(--card-background-color, #1c1c1c));
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
    --menu-selected-bg: var(--md-sys-color-tertiary-container);
    --menu-selected-fg: var(--md-sys-color-on-tertiary-container);
  }

  .portal-panel.above {
    transform-origin: bottom right;
  }

  .portal-panel.closing {
    pointer-events: none;
  }

  .menu-item {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    min-height: 48px;
    padding: 4px 16px;
    border: 0;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 12px;
    background: none;
    color: inherit;
    font: 500 14px / 20px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
    text-align: start;
    cursor: pointer;
    outline: none;
    -webkit-tap-highlight-color: transparent;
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

  @media (hover: hover) {
    .menu-item:hover::before {
      opacity: 0.08;
    }
  }

  .menu-item:focus-visible {
    outline: 3px solid currentColor;
    outline-offset: -3px;
  }

  .menu-item:active::before {
    opacity: 0.1;
  }

  .menu-item.selected {
    background: var(--menu-selected-bg);
    color: var(--menu-selected-fg);
  }

  .menu-item ha-icon {
    --mdc-icon-size: 24px;
    flex: none;
  }

  .item-text {
    flex: 1;
    min-width: 0;
  }

  .item-sub {
    display: block;
    font-size: 12px;
    line-height: 16px;
    font-weight: 400;
  }

  @media (prefers-reduced-motion: reduce) {
    .menu-item::before {
      transition: none;
    }
  }
`];
