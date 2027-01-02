import { css } from "lit";
import { hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  motionTokens,
  css`
    /* Match materia-button's host layout (flex, not inline-block) so the split
       button aligns vertically with regular buttons in a row. */
    :host {
      font-family: "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
      display: inline-flex;
      align-items: center;
    }

    /* "wide" grows the split button to fill the row; the leading button (also
       passed wide) flexes while the trailing stays a fixed icon-button width. */
    :host([wide]) {
      flex: 1;
      /* A flex item defaults to min-width:auto, which refuses to shrink below
         its content — so the label's ellipsis never engaged and a long label
         pushed the whole row past the viewport on a phone. */
      min-width: 0;
      width: 100%;
    }
    :host([wide]) .wrap,
    :host([wide]) .split {
      width: 100%;
    }

    /* Little space, as beside three other buttons on a phone: a short text
       needs the width more than the icon. */
    :host([wide]) .split {
      container-type: inline-size;
    }
    @container (max-width: 180px) {
      .labeled .leading {
        --materia-button-icon-display: none;
        --materia-button-padding: 8px;
      }
    }

    .wrap {
      position: relative;
      display: inline-flex;
      min-width: 0;
    }

    .split {
      display: inline-flex;
      align-items: stretch;
      min-width: 0;
      gap: 2px; /* M3: the inner space is always 2dp */
      min-height: max(48px, var(--sb-h, 40px));
    }

    /* The leading materia-button colors and sizes itself from its own config. */
    .leading {
      display: flex;
      /* takes the slack and gives it back: the trailing chevron keeps its
         fixed icon width while this half absorbs and truncates. */
      flex: 1;
      min-width: 0;
    }

    .trailing {
      border: none;
      cursor: pointer;
      width: max(48px, var(--sb-h, 40px));
      height: max(48px, var(--sb-h, 40px));
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0;
      position: relative;
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
      background: transparent;
      color: inherit;
    }

    .trailing-surface {
      width: var(--sb-h, 40px);
      height: var(--sb-h, 40px);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      position: relative;
      overflow: hidden;
      box-sizing: border-box;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
      /* Inner corner small, outer corner fully round (mirrors connected-trailing) */
      border-radius: var(--sb-inner, 8px) calc(var(--sb-h) / 2) calc(var(--sb-h) / 2) var(--sb-inner, 8px);
    }
    /* Selected: trailing inner corners morph fully round (M3 selected = 50%) */
    .trailing.open .trailing-surface {
      border-radius: calc(var(--sb-h) / 2);
    }

    /* M3 state layer */
    .trailing-surface::before {
      content: "";
      position: absolute;
      inset: 0;
      background: currentColor;
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--md-sys-motion-fast-effects);
    }
    .trailing:hover .trailing-surface::before { opacity: 0.08; }
    .trailing:focus-visible:active .trailing-surface::before,
    .trailing[data-pressed] .trailing-surface::before { opacity: 0.12; }
    .trailing:focus-visible { outline: 2px solid var(--md-sys-color-primary, #6750a4); outline-offset: 2px; }

    .trailing-surface ha-icon {
      --mdc-icon-size: var(--sb-ticon, 20px);
      display: flex;
    }

    /* The menu icon rotates 180° inwards when open (standard motion scheme) */
    .chev {
      transition: transform var(--md-sys-motion-standard-fast-spatial);
    }
    .trailing.open .chev {
      transform: rotate(180deg);
    }

    /* ---- Trailing color per variant (matches the leading button) ---- */
    .filled .trailing-surface {
      background: var(--sb-bg, var(--md-sys-color-primary));
      color: var(--sb-fg, var(--md-sys-color-on-primary));
    }
    .tonal .trailing-surface,
    .filled-tonal .trailing-surface {
      background: var(--sb-bg, var(--md-sys-color-secondary-container, var(--ha-card-background)));
      color: var(--sb-fg, var(--md-sys-color-on-secondary-container, var(--primary-text-color)));
    }
    .elevated .trailing-surface {
      background: var(--sb-bg, var(--md-sys-color-surface-container-low, var(--card-background-color)));
      color: var(--sb-fg, var(--md-sys-color-primary, var(--primary-text-color)));
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15);
    }
    .outlined .trailing-surface,
    .text .trailing-surface {
      background: var(--sb-bg, transparent);
      /* Expressive OutlinedButton/TextButtonTokens: neutral on-surface-variant
         label with an outline-variant border — not primary/outline. */
      color: var(--sb-fg, var(--md-sys-color-on-surface-variant, var(--primary-text-color)));
      box-shadow: inset 0 0 0 1px var(--md-sys-color-outline-variant, var(--md-sys-color-outline, rgba(127, 127, 127, 0.4)));
    }

    /* ---- Menu ---- */
    .menu {
      position: absolute;
      min-width: max(180px, 100%);
      box-sizing: border-box;
      padding: 8px;
      border-radius: 16px;
      z-index: 20;
      color: var(--primary-text-color);
      /* Opaque even when the theme's surface token carries alpha (stack the
         same color over itself). */
      --_surf: var(--md-sys-color-surface-container-high, var(--card-background-color, var(--ha-card-background, #1c1c1c)));
      background:
        linear-gradient(var(--_surf), var(--_surf)),
        linear-gradient(var(--_surf), var(--_surf)),
        linear-gradient(var(--_surf), var(--_surf)),
        linear-gradient(var(--_surf), var(--_surf)),
        linear-gradient(var(--_surf), var(--_surf)),
        linear-gradient(var(--_surf), var(--_surf)),
        var(--_surf);
      box-shadow: 0px 1px 2px 0px rgba(0, 0, 0, 0.3), 0px 2px 6px 2px rgba(0, 0, 0, 0.15);
      opacity: 0;
      pointer-events: none;
      /* Exit: quicker, no overshoot. */
      transition:
        opacity var(--md-sys-motion-fast-effects),
        transform var(--md-sys-motion-standard-fast-spatial);
    }
    /* Enter: the expressive spring. */
    .menu.open {
      opacity: 1;
      transform: none;
      pointer-events: auto;
      transition:
        opacity var(--md-sys-motion-fast-effects),
        transform var(--md-sys-motion-expressive-fast-spatial);
    }

    /* Menu alignment: opens below or above, anchored to the left or right edge
       (M3 split-button menu placement). */
    .menu.dir-bottom-right {
      top: calc(100% + 4px);
      right: 0;
      transform-origin: top right;
      transform: scaleY(0.9);
    }
    .menu.dir-bottom-left {
      top: calc(100% + 4px);
      left: 0;
      transform-origin: top left;
      transform: scaleY(0.9);
    }
    .menu.dir-top-right {
      bottom: calc(100% + 4px);
      right: 0;
      transform-origin: bottom right;
      transform: scaleY(0.9);
    }
    .menu.dir-top-left {
      bottom: calc(100% + 4px);
      left: 0;
      transform-origin: bottom left;
      transform: scaleY(0.9);
    }

    /* Auto-clamp: flip the horizontal anchor when the menu would overflow the
       viewport (keeps it on-screen near an edge). */
    .menu.clamp-left {
      left: 0;
      right: auto;
    }
    .menu.clamp-right {
      right: 0;
      left: auto;
    }

    .menu-item {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 48px;
      padding: 0 16px;
      border-radius: 12px;
      cursor: pointer;
      font-size: 14px;
      line-height: 20px;
      font-weight: 500;
      letter-spacing: 0.1px;
      position: relative;
      overflow: hidden;
      white-space: nowrap;
      width: 100%;
      border: 0;
      background: transparent;
      color: inherit;
      font-family: inherit;
      text-align: start;
    }
    .menu-item ha-icon {
      --mdc-icon-size: 22px;
      flex-shrink: 0;
    }
    .menu-item::before {
      content: "";
      position: absolute;
      inset: 0;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--md-sys-motion-fast-effects);
      pointer-events: none;
    }
    .menu-item:hover::before { opacity: 0.08; }
    .menu-item:focus-visible:active::before,
    .menu-item[data-pressed]::before { opacity: 0.12; }
    .menu-item:focus-visible {
      outline: 3px solid var(--md-sys-color-primary, currentColor);
      outline-offset: -3px;
    }

    /* Selected preset: M3 uses a container fill for the selected menu item,
       plus a trailing check. The text block pushes the check to the edge. */
    .menu-item .item-text { flex: 1; }

    .menu-item.selected {
      background: var(--md-sys-color-secondary-container);
      color: var(--md-sys-color-on-secondary-container);
    }

    .menu-item .item-check {
      --mdc-icon-size: 20px;
      opacity: 0.9;
    }

    @media (prefers-reduced-motion: reduce) {
      .trailing,
      .trailing-surface,
      .trailing-surface::before,
      .chev,
      .menu,
      .menu.open,
      .menu-item::before {
        transition: none;
      }
    }
  `,
];
