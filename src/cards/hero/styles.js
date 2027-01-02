import { css } from "lit";
import { hostStyles, haCardReset, unavailableStyles, pressable, corners } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    .text:focus {
      outline: none;
    }

    .hero:has(.text:focus-visible) {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    ha-card {
      background: transparent;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      container-type: inline-size;
    }

    /* The card, and below it the row with a note. */
    .stack {
      display: flex;
      flex-direction: column;
      gap: 2px;
      height: 100%;
    }

    .hero {
      position: relative;
      flex: 1;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 16px;
      padding: 16px;
      border-radius: ${corners(28)};
      background: var(--mh-bg);
      color: var(--mh-fg);
      /* The colors of the page, for a pop-up that opens from a card inside. */
      --materia-outside-secondary-container: var(--md-sys-color-secondary-container);
      --materia-outside-on-secondary-container: var(--md-sys-color-on-secondary-container);
      transition: background-color var(--md-sys-motion-default-effects), color var(--md-sys-motion-default-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial);
    }

    ${pressable(".hero.tap")}

    /* The layer of a press is below the buttons. */
    .hero.tap::after {
      z-index: 0;
    }

    .hero.attached {
      border-bottom-left-radius: 4px;
      border-bottom-right-radius: 4px;
    }

    .top {
      display: flex;
      align-items: center;
      gap: 16px;
      min-width: 0;
    }

    .shape {
      position: relative;
      flex: none;
      width: 72px;
      aspect-ratio: 1;
      display: grid;
      place-items: center;
      --mdc-icon-size: 32px;
    }

    .shape svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      fill: color-mix(in srgb, currentColor 14%, transparent);
    }

    .shape :is(ha-icon, ha-state-icon) {
      position: relative;
    }

    .shape.turn :is(svg:not(.liquid), .tank) {
      animation: mh-turn 20s linear infinite;
    }

    .tank {
      --tint: 12%;
      --fill: color-mix(in srgb, currentColor 26%, transparent);
      position: absolute;
      inset: 0;
      overflow: hidden;
      background: color-mix(in srgb, currentColor var(--tint), transparent);
    }

    .tank.low {
      --fill: color-mix(in srgb, var(--md-sys-color-error) 60%, transparent);
    }

    /* The layer that turns back, so the surface stays level. */
    .tank .steady {
      position: absolute;
      inset: 0;
    }

    .shape.turn .steady {
      animation: mh-turn 20s linear infinite reverse;
    }

    .shape .liquid {
      overflow: visible;
      fill: var(--fill);
      transition: transform var(--md-sys-motion-default-effects);
    }

    @keyframes mh-turn {
      to {
        transform: rotate(360deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .shape.turn :is(svg, .tank, .steady) {
        animation: none;
      }

      .shape .liquid {
        transition: none;
      }
    }

    .text {
      flex: 1;
      min-width: 0;
    }

    .title {
      font-size: 24px;
      line-height: 32px;
      font-weight: 500;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* A long line, such as what to do about a fault, can take two lines. */
    .secondary {
      font-size: 14px;
      line-height: 20px;
      min-height: 20px;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
    }

    .extra {
      position: relative;
      z-index: 1;
      flex: none;
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 0;
      border: 0;
      background: none;
      color: inherit;
      font: inherit;
      font-weight: 500;
      white-space: nowrap;
      --mdc-icon-size: 20px;
    }

    button.extra {
      cursor: pointer;
    }

    /* The area for a finger: 48 px high. */
    button.extra::before {
      content: "";
      position: absolute;
      inset: 50% -8px auto;
      height: 48px;
      transform: translateY(-50%);
      border-radius: 24px;
    }

    button.extra:focus-visible {
      outline: 3px solid currentColor;
      outline-offset: 4px;
      border-radius: 8px;
    }

    .extra .value {
      font-size: 22px;
      line-height: 28px;
      font-variant-numeric: tabular-nums;
    }

    .extra .unit {
      font-size: 14px;
      line-height: 20px;
      align-self: last baseline;
    }

    .extra.level {
      font-size: 16px;
      line-height: 24px;
      font-variant-numeric: tabular-nums;
    }

    /* The card opens a page or a panel: the same arrow as on a glance tile. */
    .chevron {
      flex: none;
      --mdc-icon-size: 24px;
      opacity: 0.7;
    }

    .extra + .chevron {
      margin-inline-start: -12px;
    }

    .wave {
      position: relative;
      height: 10px;
      container-type: inline-size;
    }

    .wave svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    .wave path {
      fill: none;
      stroke: currentColor;
      stroke-width: 4;
      stroke-linecap: round;
      stroke-linejoin: round;
      stroke-dasharray: calc(var(--done) * var(--curve) * (100cqw - 4px)) 9999px;
      transition: stroke-dasharray var(--md-sys-motion-default-effects);
    }

    /* The part that is left starts 4 px after the wave. */
    .wave .rest {
      position: absolute;
      top: 3px;
      right: 0;
      left: min(calc(var(--done) * (100cqw - 4px) + min(var(--done) * 9999px, 8px)), 100cqw);
      height: 4px;
      border-radius: 2px;
      background: color-mix(in srgb, currentColor 24%, transparent);
      transition: left var(--md-sys-motion-default-effects);
    }

    .controls {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: flex-end;
      gap: 8px;
      cursor: default;
      /* The cards inside have no card of their own. */
      --ha-card-background: transparent;
      --ha-card-box-shadow: none;
      --ha-card-border-width: 0;
      /* A tonal part is one step from the color of this card, whatever that color is. */
      --md-sys-color-secondary-container: color-mix(in srgb, var(--mh-fg) 12%, var(--mh-bg));
      --md-sys-color-on-secondary-container: var(--mh-fg);
    }

    .fault .controls {
      --md-sys-color-primary: var(--mh-fg);
      --md-sys-color-on-primary: var(--mh-bg);
    }

    .slot {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    /* A very narrow card keeps the room for its words. */
    @container (max-width: 300px) {
      .hero:not(.large) .shape {
        width: 48px;
        --mdc-icon-size: 24px;
      }

      .hero:not(.large) .top {
        gap: 12px;
      }
    }

    /* ---- large: for a page of its own ---- */
    .large {
      padding: 20px 16px 16px;
      gap: 24px;
    }

    .large .top {
      align-items: flex-start;
    }

    .large .title {
      font-size: 28px;
      line-height: 36px;
    }

    .large :is(.extra, .chevron) {
      min-height: 36px;
    }

    .large .chevron {
      display: grid;
      place-items: center;
    }

    .large .shape {
      width: min(208px, 100%);
      align-self: center;
      --mdc-icon-size: 80px;
    }

    .large .shape.turn {
      color: var(--md-sys-color-on-primary);
    }

    .large .shape.turn svg:not(.liquid) {
      fill: var(--md-sys-color-primary);
    }

    /* The words on the strong color stay readable: the liquid is the strong part. */
    .large .shape.turn .tank {
      background: color-mix(in srgb, var(--md-sys-color-primary) 70%, var(--mh-bg));
      --fill: var(--md-sys-color-primary);
    }

    .large.fault .shape {
      color: var(--mh-bg);
    }

    .large.fault .shape svg:not(.liquid) {
      fill: var(--mh-fg);
    }

    .large.fault .shape .tank {
      background: color-mix(in srgb, var(--mh-fg) 70%, var(--mh-bg));
      --fill: var(--mh-fg);
    }

    /* ---- the level of a card without a shape ---- */
    .level-bar {
      --fill: var(--md-sys-color-primary);
      height: 16px;
      border-radius: 8px;
      overflow: hidden;
      background: var(--md-sys-color-secondary-container);
    }

    .level-bar.battery {
      --fill: var(--md-sys-cust-color-scale-green);
    }

    .level-bar.low {
      --fill: var(--md-sys-color-error);
    }

    .level-bar i {
      display: block;
      height: 100%;
      background: var(--fill);
      transition: width var(--md-sys-motion-default-effects);
    }

    /* title-large, as the value of a glance tile */
    .plain:not(.fault) .extra.level {
      font-size: 22px;
      line-height: 28px;
      color: inherit;
      gap: 2px;
    }

    .plain .extra.level small {
      align-self: end;
      font-size: 14px;
      font-weight: 500;
    }

    .level-bar + .secondary {
      margin-top: -4px;
    }

    /* ---- the line of a countdown ---- */
    .bar {
      position: relative;
      height: 4px;
      --bar: var(--md-sys-color-primary);
    }

    .bar i {
      position: absolute;
      inset: 0;
      border-radius: 2px;
      transition: left 1s linear, right 1s linear;
    }

    .bar .left {
      right: calc((1 - var(--done)) * 100%);
      background: var(--bar);
    }

    .bar .gone {
      left: min(calc(var(--done) * 100% + min(var(--done) * 9999px, 4px)), 100%);
      background: color-mix(in srgb, var(--bar) 25%, transparent);
    }

    /* The end of the line (the stop indicator of M3). */
    .bar::after {
      content: "";
      position: absolute;
      inset: 0 0 0 auto;
      width: 4px;
      border-radius: 2px;
      background: var(--bar);
    }

    @media (prefers-reduced-motion: reduce) {
      .bar i {
        transition: none;
      }
    }

    /* ---- plain: the color of a card, and a part for each control ---- */
    .plain {
      --inset: 8px;
      padding: 16px 8px 8px;
    }

    .plain > :is(.top, .bar, .wave, .level-bar, .secondary) {
      margin-inline: var(--inset);
    }

    .plain > .bar {
      margin-top: -4px;
    }

    .plain .icon {
      flex: none;
      display: grid;
      --mdc-icon-size: 24px;
    }

    .plain .title {
      font-size: 16px;
      line-height: 24px;
    }

    .plain:not(.fault) :is(.secondary, .extra) {
      color: var(--md-sys-color-on-surface-variant, var(--secondary-text-color));
    }

    .plain .extra {
      font-weight: 400;
    }

    .plain .extra :is(.value, .unit) {
      font-size: 16px;
      line-height: 24px;
    }

    .plain:not(.fault) .controls {
      --md-sys-color-secondary-container: var(--materia-outside-secondary-container);
      --md-sys-color-on-secondary-container: var(--materia-outside-on-secondary-container);
    }

    .plain .slot {
      gap: 2px;
    }

    .part {
      flex: 1;
      min-width: 0;
      box-sizing: border-box;
      display: grid;
      align-content: center;
      padding: 16px;
      border-radius: 4px;
      /* Between the card and the page. The color of the page itself looks like a hole. */
      background: color-mix(in srgb, var(--mh-bg) 50%, var(--md-sys-color-surface, var(--primary-background-color)));
      color: var(--primary-text-color);
    }

    /* One part needs no frame of its own. */
    .plain .part:only-child {
      padding: 0 8px 8px;
      background: none;
    }

    .part:first-child {
      border-top-left-radius: 20px;
      border-top-right-radius: 20px;
    }

    .part:last-child {
      border-bottom-left-radius: 20px;
      border-bottom-right-radius: 20px;
    }

    /* A wall tablet. The same width as WIDE in index.js. */
    @container (min-width: 560px) {
      .plain {
        --inset: 12px;
        padding: 24px 12px 12px;
        gap: 24px;
      }

      .plain > .bar {
        margin-top: -8px;
      }

      .plain .top {
        gap: 20px;
      }

      .plain .icon {
        --mdc-icon-size: 36px;
      }

      .plain .title {
        font-size: 28px;
        line-height: 36px;
      }

      .plain .secondary {
        font-size: 16px;
        line-height: 24px;
      }

      .plain .extra :is(.value, .unit) {
        font-size: 24px;
        line-height: 32px;
      }

      .plain .slot {
        flex-direction: row;
      }

      .part {
        padding: 32px 24px;
      }

      .part:first-child {
        border-radius: 20px 4px 4px 20px;
      }

      .part:last-child {
        border-radius: 4px 20px 20px 4px;
      }

      .part:only-child {
        border-radius: 20px;
      }
    }

    /* ---- the row with a note ---- */
    .note {
      position: relative;
      box-sizing: border-box;
      min-height: 60px;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 10px 16px;
      border-radius: ${corners(28)};
      border-top-left-radius: 4px;
      border-top-right-radius: 4px;
      background: var(--mh-note-bg, var(--ha-card-background, var(--card-background-color)));
      color: var(--mh-note-fg, var(--primary-text-color));
      --mdc-icon-size: 24px;
    }

    ${pressable(".note")}

    .note:is([data-pressed], :focus-visible:active) {
      border-top-left-radius: 4px;
      border-top-right-radius: 4px;
    }

    .note > ha-icon {
      flex: none;
    }

    .note-text {
      flex: 1;
      min-width: 0;
      font-size: 16px;
      line-height: 24px;
      font-weight: 500;
    }

    .note materia-button {
      position: relative;
      z-index: 3;
      flex: none;
    }
  `,
];
