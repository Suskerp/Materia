import { css, unsafeCSS } from "lit";
import { motionTokens } from "../../utils/motion.js";

/** The color of a device that waits. */
export const idleColor = (accent, card = "var(--ha-card-background, var(--card-background-color))") => `color-mix(in srgb, ${accent} 55%, ${card})`;

/* The panel sets the colors of the mode:
   - --cc-accent
   - --cc-on-accent, for what is on the accent
   - --cc-on-idle, for what is on the softer color of a device that waits */
export const styles = [
  motionTokens,
  css`
    .head .text:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 4px;
    }

    :host {
      display: block;
    }

    .control {
      --card: var(--ha-card-background, var(--card-background-color));
      --accent: var(--cc-accent, var(--md-sys-color-primary));
      --on-accent: var(--cc-on-accent, var(--md-sys-color-on-primary));
      --active: var(--accent);
      --thickness: 24px;
      --corner: 8px;
      --bar: 44px;
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }

    /* M3 slider, size M: only this size has room for an icon. */
    .thick {
      --thickness: 40px;
      --corner: 12px;
      --bar: 52px;
    }

    .idle {
      --active: ${unsafeCSS(idleColor("var(--accent)", "var(--card)"))};
      --on-accent: var(--cc-on-idle, var(--cc-on-accent, var(--md-sys-color-on-primary)));
    }

    .off {
      --accent: var(--md-sys-color-outline, #79747e);
      --on-accent: var(--md-sys-color-surface, var(--card));
    }

    .head {
      display: flex;
      align-items: center;
      height: 44px;
    }

    .lead {
      flex: none;
      width: 24px;
      height: 24px;
      margin-inline-end: 16px;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
      --mdc-icon-size: 24px;
    }

    .text {
      flex: 1;
      min-width: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .name,
    .status {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* M3 title-medium */
    .name {
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }

    /* M3 body-medium */
    .status {
      font-size: 14px;
      line-height: 20px;
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    }

    .status b {
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }

    .window {
      flex: none;
      margin-inline: 12px -4px;
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
      --mdc-icon-size: 24px;
    }

    /* M3 headline-medium, emphasized */
    .target {
      flex: none;
      margin-inline-start: 12px;
      font-family: var(--materia-font-display, inherit);
      font-size: 28px;
      font-weight: 500;
      line-height: 36px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      color: var(--md-sys-color-on-surface, var(--primary-text-color));
    }

    .unit {
      margin-inline-start: 2px;
      font: 500 16px / 24px "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    }

    button {
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    .pick,
    .dash {
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    }

    .pick {
      position: relative;
      text-underline-offset: 5px;
    }

    .pick::before {
      content: "";
      position: absolute;
      inset: -6px;
    }

    .pick[aria-pressed="true"] {
      color: inherit;
      text-decoration: underline 3px var(--accent);
    }

    .row {
      display: flex;
      align-items: center;
      gap: 10px;
      /* Low is at the left in each language. */
      direction: ltr;
    }

    /* M3 icon button, size S */
    .step {
      position: relative;
      flex: none;
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: 20px;
      background: var(--md-sys-color-surface-container, var(--secondary-background-color));
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
      --mdc-icon-size: 24px;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    /* A touch target of 48 px. */
    .step::before {
      content: "";
      position: absolute;
      inset: -4px;
    }

    @media (hover: hover) {
      .step:hover {
        background: var(--bg-hover);
      }
    }

    .step:focus-visible:active,
    .step[data-pressed] {
      border-radius: 8px;
      background: var(--bg-pressed);
    }

    .step:focus-visible,
    .pick:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    .pick:focus-visible {
      border-radius: 4px;
    }

    .step:disabled {
      opacity: 0.38;
      pointer-events: none;
    }

    .track {
      position: relative;
      flex: 1;
      min-width: 0;
      height: var(--bar);
    }

    .part {
      position: absolute;
      top: calc((var(--bar) - var(--thickness)) / 2);
      height: var(--thickness);
      overflow: hidden;
      border-radius: 2px;
      background: color-mix(in srgb, var(--accent) 24%, var(--card));
      transition:
        left var(--md-sys-motion-default-effects),
        right var(--md-sys-motion-default-effects),
        background-color var(--md-sys-motion-default-effects);
    }

    .part.on {
      background: var(--active);
    }

    .part.first {
      border-start-start-radius: var(--corner);
      border-end-start-radius: var(--corner);
    }

    .part.last {
      border-start-end-radius: var(--corner);
      border-end-end-radius: var(--corner);
    }

    /* The dots and the icon are drawn once per part, each in the color for that part. */
    .inside {
      position: absolute;
      inset: 0;
      pointer-events: none;
      transition: clip-path var(--md-sys-motion-default-effects);
    }

    /* At the start of the track. An active part without room for the icon (8 + 24 + 8 px, and
       8 px to the handle) makes the second value of min() large: the icon is then behind
       the handle, on the inactive part. */
    .inside ha-icon {
      position: absolute;
      left: max(8px, min(var(--place) + 16px, (48px - var(--place)) * 9999));
      top: calc(50% - 12px);
      width: 24px;
      height: 24px;
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
      --mdc-icon-size: 24px;
    }

    .inside.on ha-icon {
      color: var(--on-accent);
    }

    .inside i {
      position: absolute;
      top: calc(50% - 2px);
      width: 4px;
      height: 4px;
      margin-left: -2px;
      border-radius: 2px;
      background: var(--accent);
    }

    .inside.on i {
      background: var(--on-accent);
    }

    /* The handle, in a touch target of 48 px. */
    .grip {
      position: absolute;
      top: calc(50% - max(24px, var(--bar) / 2));
      width: 48px;
      height: max(48px, var(--bar));
      margin-left: -24px;
      display: grid;
      place-items: center;
      outline: none;
      cursor: grab;
      touch-action: pan-y;
      -webkit-tap-highlight-color: transparent;
      transition: left var(--md-sys-motion-default-effects);
    }

    /* Two handles at the same place: the last one that was used is on top. */
    .grip.picked {
      z-index: 1;
    }

    .handle {
      width: 4px;
      height: var(--bar);
      border-radius: 2px;
      background: var(--active);
      transition:
        transform var(--md-sys-motion-fast-effects),
        background-color var(--md-sys-motion-default-effects);
    }

    .grip:is([data-pressed], :where(:focus-visible):active, :focus-visible) .handle {
      transform: scaleX(0.5);
    }

    .grip:focus-visible::after {
      content: "";
      position: absolute;
      inset: 0 16px;
      border: 3px solid var(--md-sys-color-secondary, currentColor);
      border-radius: 8px;
    }

    .dragging .grip {
      cursor: grabbing;
    }

    /* The handle stays below the finger. */
    .dragging :is(.part, .grip, .inside) {
      transition: none;
    }
  `,
];
