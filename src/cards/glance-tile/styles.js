import { css } from "lit";
import { corners, rowName, rowSecond, hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  unavailableStyles,
  motionTokens,
  css`
    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      container-type: inline-size;
    }

    .header {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      font-size: clamp(12px, 6cqi, 15px);
      font-weight: 600;
      opacity: 0.92;
      max-width: 100%;
    }

    .header span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .header ha-icon {
      --mdc-icon-size: clamp(14px, 7cqi, 18px);
      flex-shrink: 0;
      transition: color var(--md-sys-motion-default-effects);
    }

    .level-fill {
      fill: var(--level);
      transition: d var(--md-sys-motion-standard-default-spatial);
    }

    /* Ambient "working" rotation — the small corner glyph carries a livelier
       pace than the old full-size star did (one lobe-step ≈ 5.6s). */
    .spin {
      transform-box: fill-box;
      transform-origin: center;
      animation: ms-spin 45s linear infinite;
    }

    @keyframes ms-spin {
      to {
        transform: rotate(360deg);
      }
    }

    /* Liquid drift: slide by exactly one wave period (50 units) to loop.
       Slow enough to read as water settling, not a marquee. */
    .level-fill.drift {
      animation: ms-drift 7s linear infinite;
    }

    @keyframes ms-drift {
      to {
        transform: translateX(50px);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .spin,
      .level-fill.drift {
        animation: none;
      }
    }

    .overlay {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1cqi;
      color: var(--ms-color-on, var(--md-sys-color-on-surface, var(--primary-text-color)));
      text-align: center;
      max-width: 78%;
    }

    /* Binary: the name as on a percent tile, a large word and a star in the
       corner. The star turns while the entity is active. */
    .rect-tile.left.binary {
      justify-content: flex-start;
      gap: 8px;
      padding: var(--materia-tile-pad, 16px) 16px;
    }

    /* title-large, emphasized */
    .binary .big {
      max-width: 100%;
      padding: 0;
      font-size: 22px;
      font-weight: 500;
      line-height: 28px;
      letter-spacing: 0;
      overflow-wrap: break-word;
    }

    .binary-bottom {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      min-height: 0;
      margin-top: auto;
      gap: 8px;
    }

    /* label-medium, as the last line of a percent tile */
    .binary-bottom .sub {
      min-width: 0;
      ${rowSecond}
      letter-spacing: 0.5px;
      opacity: 1;
    }

    .binary-star {
      width: 28px;
      max-height: 28px;
      margin-inline: auto -4px; /* 12px from the edge */
      flex: none;
    }

    .binary-star path {
      fill: color-mix(in srgb, currentColor 14%, transparent);
      transition: fill var(--md-sys-motion-default-effects);
    }

    .binary-star.on path {
      fill: var(--ms-accent, currentColor);
    }

    /* Active: the device pair, as materia-card uses for switches, fans and
       vacuums. The device color is a pale surface in a light theme, so words
       and glyph take its on-color: a wash of it on itself is invisible. */
    .rect-tile.active {
      background: var(--md-sys-cust-color-device, var(--md-sys-color-primary-container, #eaddff));
      color: var(--md-sys-cust-color-on-device, var(--md-sys-color-on-primary-container, #21005d));
      transition: background-color var(--md-sys-motion-default-effects), color var(--md-sys-motion-default-effects);
    }

    /* Configured colors win: an accent washes over the tile's own color. */
    .rect-tile.active.tinted {
      background: color-mix(in srgb, var(--ms-accent, var(--md-sys-cust-color-device, var(--md-sys-color-primary, #6750a4))) 30%, var(--ms-color, var(--ha-card-background, var(--card-background-color))));
      color: var(--ms-color-on, var(--md-sys-color-on-surface, var(--primary-text-color)));
    }

    .big {
      font-family: inherit;
      font-size: clamp(28px, 24cqi, 52px);
      font-weight: 700;
      /* 1.05 clipped the tops of tall digits of a bold font — the
         line box computed from font-size × line-height came in shorter than
         the glyph's actual ink extent. Padding is the belt to line-height's
         suspenders: guarantees headroom regardless of how the browser
         computes this variable font's line box. */
      line-height: 1.3;
      padding-top: 0.08em;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }

    .big.small-big {
      font-size: clamp(18px, 11cqi, 30px);
      line-height: 1.2;
    }

    .big .unit {
      font-size: 0.42em;
      font-weight: 600;
      opacity: 0.85;
    }

    .sub {
      font-size: clamp(12px, 5.5cqi, 15px);
      font-weight: 500;
      opacity: 0.85;
    }

    .sub.hint {
      opacity: 0.8;
      max-width: 85%;
      line-height: 1.4;
    }

    /* ---- rect tiles (temperature / power / energy / plain) ---- */
    .rect-tile {
      container-type: inline-size;
      position: relative;
      background: var(--ms-color, var(--ha-card-background, var(--card-background-color)));
      border-radius: ${corners(28)};
      padding: var(--materia-tile-pad, clamp(12px, 7cqi, 20px)) clamp(12px, 7cqi, 20px);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: clamp(6px, 4cqi, 14px);
      color: var(--ms-color-on, var(--md-sys-color-on-surface, var(--primary-text-color)));
      /* A joined materia-stack sets --materia-tile-*: two rows high, not square. */
      aspect-ratio: var(--materia-tile-ratio, 1);
      min-height: var(--materia-tile-height, 0);
      height: var(--materia-fill, auto);
      justify-content: center;
      text-align: center;
      box-sizing: border-box;
      max-width: var(--materia-fill, var(--ms-size, 200px));
      margin-inline: auto;
      width: 100%;
    }

    .fill-bg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }

    .rect-tile .overlay {
      max-width: 100%;
    }

    /* ---- percent: the text on the left, and a glass with the level on the
       right. The water never runs through a word. */
    .rect-tile.glass-tile {
      flex-direction: row-reverse;
      align-items: stretch;
      justify-content: space-between;
      gap: 8px;
      padding: var(--materia-tile-pad, 16px) 16px;
      text-align: start;
    }

    .glass {
      position: relative;
      flex: none;
      width: 36px;
      border-radius: 18px; /* half the width */
      overflow: hidden;
      /* The level, and a tint of its color, as the ring of the climate panel. */
      --level: var(--ms-accent, var(--md-sys-color-primary, #6750a4));
      background: color-mix(in srgb, var(--level) 20%, transparent);
    }

    .gone .glass {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }

    .glass-tile .overlay {
      flex: 1;
      min-width: 0;
      align-items: flex-start;
      gap: 0;
      text-align: start;
    }

    /* title-small */
    :is(.glass-tile, .binary) .header {
      font-weight: 500;
      ${rowName}
      opacity: 1;
    }

    :is(.glass-tile, .binary) .header ha-icon {
      --mdc-icon-size: 18px;
    }

    .gone .header ha-icon {
      opacity: 0.38;
    }

    /* display-small, emphasized */
    .glass-tile .big {
      margin-top: 4px;
      padding: 0;
      font-size: 36px;
      font-weight: 500;
      line-height: 44px;
      letter-spacing: 0;
    }

    /* title-medium */
    .glass-tile .big .unit {
      margin-inline-start: 2px;
      font-size: 16px;
      font-weight: 500;
      opacity: 1;
    }

    /* label-medium, at the bottom. The number is at the same height with or without it. */
    .glass-tile .sub {
      display: flex;
      gap: 4px;
      max-width: 100%;
      margin-top: auto;
      font-weight: 500;
      ${rowSecond}
      letter-spacing: 0.5px;
      opacity: 1;
    }

    .glass-tile .sub span {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    .state {
      display: flex;
      gap: 4px;
      line-height: 16px;
    }

    .state ha-icon {
      --mdc-icon-size: 16px;
      flex: none;
    }

    .glass-tile .big .unit,
    .glass-tile .sub,
    .glass-tile .word {
      color: var(--ms-color-on, var(--md-sys-color-on-surface-variant, currentColor));
    }

    /* title-small, in the middle of the line of the number */
    .glass-tile .word {
      margin-top: 16px;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
    }

    /* A problem: the warning container pair, for the tile and all its text. */
    .rect-tile.problem {
      background: var(--md-sys-cust-color-warning-container, var(--md-sys-color-tertiary-container));
    }

    .rect-tile.problem,
    .problem .overlay,
    .problem :is(.big .unit, .sub) {
      color: var(--md-sys-cust-color-on-warning-container, var(--md-sys-color-on-tertiary-container));
    }

    /* Two tiles beside each other on a small phone, and in a narrow column. */
    @container (max-width: 140px) {
      .glass {
        width: 28px;
        border-radius: 14px;
      }

      :is(.glass-tile, .binary) .header ha-icon {
        display: none;
      }
    }

    /* Three tiles beside each other. The name is above the tube, so it has the
       full width, and two lines. */
    @container (max-width: 125px) {
      .rect-tile.glass-tile {
        display: grid;
        grid-template: auto auto 1fr / minmax(0, 1fr) auto;
        gap: 0 4px;
        padding: 12px;
      }

      .glass-tile .overlay {
        display: contents;
      }

      .glass {
        grid-area: 2 / 2 / 4 / 3;
        width: 20px;
        border-radius: 10px;
      }

      /* label-medium */
      :is(.glass-tile, .binary) .header {
        grid-area: 1 / 1 / 2 / 3;
        justify-content: flex-start;
        font-size: 12px;
        line-height: 16px;
        letter-spacing: 0.5px;
      }

      :is(.glass-tile, .binary) .header span {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 2;
        white-space: normal;
        overflow-wrap: normal; /* a long word ends in an ellipsis */
      }

      /* title-medium: "Not running" on one line */
      .rect-tile.left.binary {
        padding-inline: 12px;
      }

      .binary .big {
        font-size: 16px;
        line-height: 24px;
      }

      /* title-large, emphasized */
      .glass-tile .big {
        margin: 0;
        font-size: 22px;
        line-height: 28px;
      }

      .glass-tile .state {
        align-self: end;
      }

      /* No tube without a value: the word has the full width. */
      .gone .glass {
        display: none;
      }

      .glass-tile .word {
        grid-column: 1 / 3;
        margin-top: 4px;
        font-size: 12px;
        line-height: 16px;
      }

      /* The word shows only when it fits. If not, it goes to a second line,
         which the tile does not show. The icon of a problem always stays. */
      .state {
        flex-wrap: wrap;
        height: 16px;
        overflow: hidden;
      }

      .state::before {
        content: "";
        height: 16px;
        margin-inline-end: -4px;
      }

      .state span {
        flex: none;
        white-space: nowrap;
      }
    }

    @container (min-width: 200px) {
      .glass {
        width: 48px;
        border-radius: 24px;
      }

      /* display-medium, emphasized */
      .glass-tile .big {
        font-size: 45px;
        line-height: 52px;
      }
    }

    .rect-tile.left {
      align-items: flex-start;
      text-align: left;
      justify-content: space-between;
    }

    /* Vacuum: name (header) top, state right below it (same position as the
       binary variant's state word), room at the bottom, battery bar on the
       right. Same square canvas as every other variant. */
    .rect-tile.vacuum {
      align-items: flex-start;
      text-align: left;
    }

    .rect-tile.vacuum .header {
      justify-content: flex-start;
    }

    .rect-tile.vacuum.active .header ha-icon {
      color: var(--ms-accent, currentColor);
    }

    .vacuum-row {
      flex: 1;
      display: flex;
      gap: 10px;
      min-height: 0;
      width: 100%;
    }

    .vacuum-main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    /* Sits at its natural flow position right after the header — same
       vertical position as the binary variant's state word — not centered
       in the remaining space. */
    .vacuum-state {
      min-height: 0;
    }

    .rect-tile.left .header {
      justify-content: flex-start;
    }

    .split-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      gap: 10px;
      flex: 1;
      min-height: 0;
    }

    .split-main {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
      justify-content: flex-end;
    }

    /* Thermometer: a quiet vertical pill track; the fill height and color ARE
       the reading. */
    .thermo {
      position: relative;
      width: clamp(12px, 7cqi, 18px);
      height: 82%;
      min-height: 46px;
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 12%, transparent);
      overflow: hidden;
      flex-shrink: 0;
      align-self: center;
    }

    .thermo i {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      border-radius: 999px;
      transition: height var(--md-sys-motion-expressive-default-spatial), background-color var(--md-sys-motion-default-effects);
    }

    /* Power: ascending equalizer bars, lit count = load. */
    .bars {
      display: flex;
      align-items: flex-end;
      gap: clamp(3px, 1.6cqi, 5px);
      height: clamp(38px, 20cqi, 58px);
      flex-shrink: 0;
    }

    .bars i {
      width: clamp(7px, 3.6cqi, 11px);
      border-radius: 999px;
      background: color-mix(in srgb, currentColor 12%, transparent);
      transition: background-color var(--md-sys-motion-default-effects);
    }

    .bars i.lit {
      background: var(--ms-accent, var(--md-sys-color-primary, #6750a4));
    }

    /* A long number gets smaller, so the number and its unit stay on one line. */
    .fit {
      max-width: 100%;
      white-space: nowrap;
    }
    .fit .big {
      font-size: clamp(14px, min(24cqi, (100cqi - var(--unit) * 7px - 6px) / var(--chars) / 0.55), 52px);
    }
    .fit .unit {
      font-size: max(0.42em, 12px);
    }

    .corner {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      width: 100%;
      gap: 8px;
    }

    .corner .sub {
      max-width: 62%;
      line-height: 1.35;
    }

    .corner .glyph {
      --mdc-icon-size: clamp(30px, 14cqi, 44px);
      opacity: 0.6;
    }

    /* ================= the gauge family (19a) ==============================

       TYPOGRAPHY. Every size below is an M3 type-scale step used as the
       clamp's MAXIMUM, with a cqi term under it. The step is the design; the
       clamp is what lets one tile read at 6 grid columns and at 12 without
       two stylesheets. Steps used:
         display-small   36sp / 400 / 44sp
         headline-large  32sp / 400 / 40sp
         headline-medium 28sp / 400 / 36sp
         headline-small  24sp / 400 / 32sp
         title-small     14sp / 500 / 20sp / +0.1px
         label-medium    12sp / 500 / 16sp / +0.5px
         body-small      12sp / 400 / 16sp / +0.4px

       These deliberately do NOT touch .big / .sub, which the older variants
       share and which are tuned around the height of its digits.

       SHAPE. Radii are shape-scale tokens, not the concept's literal pixels:
       extra-large 28dp for tiles and the status row, full for tracks, bars,
       dots and the icon badge.

       COLOUR. Gauge accent is passed in as --g-accent (primary, or the
       battery ramp); every track is secondary-container. */

    .gauge-value {
      font-family: inherit;
      font-weight: 400;
      line-height: 1.22;
      letter-spacing: 0;
      font-variant-numeric: tabular-nums;
      /* Same headroom guard the .big rule documents: the ink of the digits
         runs taller than its computed line box. */
      padding-top: 0.06em;
    }

    /* display-small 36sp */
    .gauge-value.v-display {
      font-size: clamp(24px, 19cqi, 36px);
    }

    /* headline-large 32sp */
    .gauge-value.v-headline {
      font-size: clamp(21px, 16cqi, 32px);
    }

    /* headline-medium 28sp */
    .gauge-value.v-headline-sm {
      font-size: clamp(18px, 13cqi, 28px);
    }

    /* label-medium 12sp, riding the value's baseline */
    .gauge-value .gauge-unit {
      font-size: clamp(10px, 5cqi, 12px);
      font-weight: 500;
      letter-spacing: 0.5px;
      opacity: 0.8;
      margin-left: 0.2em;
    }

    /* body-small 12sp */
    .gauge-caption {
      font-size: clamp(10px, 5cqi, 12px);
      font-weight: 400;
      line-height: 1.33;
      letter-spacing: 0.4px;
      opacity: 0.8;
    }

    .rect-tile.gauge {
      justify-content: space-between;
    }

    .gauge-main {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: clamp(4px, 2.5cqi, 8px);
      width: 100%;
      min-width: 0;
    }

    /* ---- fill: the flood carries its own edge line ---------------------- */

    .flood {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      /* The bright 3dp line IS the flood's trailing edge, so the boundary can
         never drift from the value by a rounding error in a second element. */
      box-shadow: inset -3px 0 0 0 var(--g-accent);
      background: color-mix(in srgb, var(--g-accent) 22%, transparent);
      transition: width var(--md-sys-motion-expressive-default-spatial),
        background-color var(--md-sys-motion-default-effects);
    }

    /* Sits above the flood so the number is never washed out by it. */
    .gauge-body {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-start;
      height: 100%;
      width: 100%;
      gap: clamp(6px, 4cqi, 14px);
    }

    /* ---- bar: a 6dp track under the value ------------------------------- */

    .track {
      position: relative;
      width: 100%;
      height: 6px;
      border-radius: 999px;
      background: var(--md-sys-color-secondary-container, color-mix(in srgb, currentColor 12%, transparent));
      overflow: hidden;
    }

    .track i {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      border-radius: 999px;
      background: var(--g-accent);
      transition: width var(--md-sys-motion-expressive-default-spatial);
    }

    /* ---- ladder: N bars, ramping 32% -> 100% ---------------------------- */

    /* A band ACROSS the card, 52dp at full size, with the value line beneath
       it — see the note in _ladder. It was a 55%-wide right-hand column,
       which read as a cluster tucked bottom-right. */
    .ladder {
      display: flex;
      align-items: flex-end;
      /* space-between rather than a fixed gap: with the cap below, five bars
         would otherwise bunch at the left of a full-width row. The gap is the
         floor and this distributes whatever is left over. */
      justify-content: space-between;
      gap: clamp(1.5px, 1.6cqi, 5px);
      height: clamp(36px, 26cqi, 52px);
      width: 100%;
      flex-shrink: 0;
    }

    .ladder i {
      flex: 1 1 auto;
      min-width: 2px;
      /* Raised from 11px now that the row is full width: at five bars an 11px
         cap left them huddled in the first third. 24dp keeps sixteen bars at
         their natural ~11dp while letting five spread across the card. */
      max-width: 24px;
      border-radius: 999px;
      background: var(--md-sys-color-secondary-container, color-mix(in srgb, currentColor 12%, transparent));
      transition: background-color var(--md-sys-motion-default-effects);
    }

    .ladder i.lit {
      background: var(--g-accent);
    }

    /* ---- ring: progress beside the value, never behind it --------------- */

    .ring {
      width: clamp(40px, 22cqi, 60px);
      height: clamp(40px, 22cqi, 60px);
      flex-shrink: 0;
      align-self: center;
      /* Start the arc at twelve o'clock — a circle's path begins at 3. */
      transform: rotate(-90deg);
    }

    .ring circle {
      fill: none;
      stroke-width: 6;
    }

    .ring-track {
      stroke: var(--md-sys-color-secondary-container, color-mix(in srgb, currentColor 12%, transparent));
    }

    .ring-arc {
      stroke: var(--g-accent);
      stroke-linecap: round;
      transition: stroke-dasharray var(--md-sys-motion-expressive-default-spatial);
    }

    /* ================= the history family (19b) ============================

       Geometry is the concept's, verbatim; colour is tokens. The alphas (14%
       area, 32% past bar, 18% idle stub) are GRAMMAR — a tonal wash of the
       accent — so they survive the swap from the doc's hexes to
       --md-sys-color-* intact.

       Card heights are NOT the concept's fixed 172 / 148 / 118px. A fixed
       height reserves room for a chart that an empty recorder never sends, and
       an empty reservation is exactly the hole the brief said to avoid. These
       are min-heights, so the tile is as tall as it has content for. */

    /* .rect-tile.left carries justify-content: space-between, which is two
       classes and therefore outranked a bare .spark-tile — the value and the
       delta pill were pushed to the bottom of the tile and landed ON TOP of
       the bled chart. Three classes to win it back: this stack reads
       header -> value -> caption from the top, with the chart underneath. */
    .rect-tile.left.spark-tile {
      /* The hero is a landscape card, not one of the squares. */
      aspect-ratio: auto;
      justify-content: flex-start;
      gap: clamp(4px, 2.5cqi, 10px);
    }

    /* The AREA hero fills its column, like the two other row-shaped
       presentations and unlike the squares — a 200px cap on a landscape card
       hinted at twelve columns just wastes the row. The square rule the rest
       of the card follows is untouched: the bare-line variant is one of the
       2-up tiles and stays capped. */
    .rect-tile.left.spark-tile.spark-bleed {
      max-width: var(--ms-size-row, none);
    }

    /* THE HEIGHTS ARE CONDITIONAL, and that is the point. The concept's 148 /
       172px assume a chart is there; applying them unconditionally left a
       no-history tile 172px tall with 76px of nothing in it — a reserved hole
       for a chart that is never coming, which is precisely what an empty
       recorder must not produce. So the room is only claimed once there is
       something to put in it. */
    .spark-tile.has-spark {
      min-height: 148px;
    }

    /* The area spark bleeds to the bottom edge, so the tile clips and the
       padding stops short there — the concept's 18px 20px 0. Also conditional:
       with no chart there is nothing to bleed and no reason to drop the
       tile's bottom padding. */
    .spark-tile.spark-bleed.has-spark {
      overflow: hidden;
      padding-bottom: 0;
      min-height: 172px;
    }

    /* Without the number the chart needs less room under the name. */
    .spark-tile.bare.has-spark {
      min-height: 132px;
    }

    /* Shared by every variant that leads with a number and may carry a pill.
       flex-end rather than baseline: the pill is a fixed-height box, and
       baseline-aligning it against a 36sp numeral hangs it off the digits'
       baseline instead of sitting it on their optical bottom. */
    .value-row {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      min-width: 0;
    }

    /* The word in place of a value, as high as the number that stands here. */
    .value-row.past {
      font-size: 14px;
      font-weight: 500;
      line-height: calc(clamp(24px, 19cqi, 36px) * 1.28);
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    /* The history delta belongs to the heading, as in the 19b hero: title on
       the left, comparison window on the right. Keeping it out of the numeral
       row also means a short value and a long localized delta never fight for
       the same baseline. */
    .spark-head {
      position: relative;
      z-index: 1;
      width: 100%;
      min-width: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }

    .spark-head .header {
      min-width: 0;
    }

    .spark {
      display: block;
      width: 100%;
      overflow: visible;
    }

    /* Absolutely placed and stretched, which is what lets a 340x60 viewBox
       meet the card's real width at any column count. */
    .spark-area {
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 76px;
      pointer-events: none;
    }

    .spark-line {
      height: 26px;
    }

    .spark-fill {
      fill: color-mix(in srgb, var(--g-accent) 14%, transparent);
      stroke: none;
    }

    .spark-stroke {
      fill: none;
      stroke: var(--g-accent);
      stroke-linecap: round;
      stroke-linejoin: round;
      /* The viewBox is stretched non-uniformly, so a plain stroke-width would
         be stretched with it — this keeps 2.5dp meaning 2.5dp. */
      vector-effect: non-scaling-stroke;
      stroke-width: 2.5;
    }

    .spark-line .spark-stroke {
      stroke-width: 2;
    }

    /* ---- the delta pill ------------------------------------------------
       THE CONTAINER PAIR, not an accent role at partial alpha. M3 has two
       different mechanisms and they are not interchangeable: a *-container /
       on-*-container pair is a filled surface guaranteed to be a legible
       pair, while a percentage of an accent over whatever is behind it is a
       STATE LAYER. Using the second as the first is how this shipped as a
       flat grey pill with barely-legible text on a harmonised theme — the
       hand-mixed alpha has no contrast guarantee, and my reasoning that "the
       text and its wash are the same hue" only holds if the wash lands on a
       surface that happens to cooperate. Every other filled surface in this
       library (the lock and alarm) uses the pair. */
    .delta-pill {
      flex: none;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      height: 30px;
      padding: 0 12px;
      /* Half of 30: the concept's 15px is corner-full for this height. */
      border-radius: 15px;
      background: var(--md-sys-color-tertiary-container, #ffd8e4);
      color: var(--md-sys-color-on-tertiary-container, #31111d);
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
    }

    .delta-pill ha-icon {
      --mdc-icon-size: 17px;
    }

    /* ---- scale: a ramp, the value on it, and reference marks ------------
       translateX(-50%) keeps a mark on its value, whatever its width is. */

    .ramp {
      position: relative;
      width: 100%;
      height: 12px;
      border-radius: 6px;
      /* The neutral track when the author has named no direction and no stops:
         position without judgement. */
      background: var(--md-sys-color-secondary-container, color-mix(in srgb, currentColor 12%, transparent));
    }

    /* The value. Taller than the ramp and overhanging it top and bottom, so it
       reads as a position ON the scale rather than a segment of it. */
    .ramp .here {
      position: absolute;
      top: -5px;
      width: 5px;
      height: 22px;
      border-radius: 3px;
      transform: translateX(-50%);
      background: var(--md-sys-color-on-surface, var(--primary-text-color));
      box-shadow: 0 0 0 2px var(--ms-color, var(--ha-card-background, var(--card-background-color)));
      transition: left var(--md-sys-motion-expressive-default-spatial);
    }

    /* A reference mark: quieter than the value, and translucent so a ramp
       colour still reads through it. */
    .ramp .ref {
      position: absolute;
      top: -3px;
      width: 2px;
      height: 18px;
      border-radius: 1px;
      transform: translateX(-50%);
      background: color-mix(
        in srgb,
        var(--ref-color, var(--md-sys-color-on-surface, currentColor)) 45%,
        transparent
      );
    }

    /* One band in color on a quiet track. */
    .ramp.banded {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }

    .ramp .band {
      position: absolute;
      inset-block: 0;
      border-radius: 2px;
    }

    .ramp .band.first {
      border-start-start-radius: 6px;
      border-end-start-radius: 6px;
    }

    .ramp .band.last {
      border-start-end-radius: 6px;
      border-end-end-radius: 6px;
    }

    .scale-labels {
      position: relative;
      display: flex;
      justify-content: space-between;
      height: 16px;
      width: 100%;
      /* label-medium */
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      letter-spacing: 0.5px;
      color: var(--ms-color-on, var(--md-sys-color-on-surface-variant, currentColor));
    }

    /* Centred under its mark by the same mechanism, not by guessing at half a
       label's width. */
    .scale-labels .ref-label {
      position: absolute;
      transform: translateX(-50%);
      white-space: nowrap;
    }

    .rect-tile.scale-tile {
      aspect-ratio: auto;
      justify-content: flex-start;
      gap: 8px;
    }

    /* What the value means comes first, in headline-small. The value is
       title-medium, on the same line. */
    .value-row.level {
      align-items: baseline;
    }

    .level-text {
      flex: 1;
      min-width: 0;
      font-family: inherit;
      font-size: 24px;
      font-weight: 500;
      line-height: 32px;
    }

    .level-value {
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      font-variant-numeric: tabular-nums;
      color: var(--ms-color-on, var(--md-sys-color-on-surface-variant, currentColor));
    }

    /* The name of the value, above it: body-medium. In a narrow tile, the name of
       the tile becomes shorter. */
    .header .value-name {
      flex: none;
      margin-inline-start: auto;
      padding-inline-start: 8px;
      font-size: 14px;
      font-weight: 400;
      line-height: 20px;
      color: var(--ms-color-on, var(--md-sys-color-on-surface-variant, currentColor));
    }

    /* The name and the number, as on the other cards of a page. */
    .rect-tile.scale-tile .header {
      width: 100%;
      justify-content: flex-start;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      opacity: 1;
    }

    .rect-tile.scale-tile .gauge-value {
      font-weight: 500;
    }

    .rect-tile.scale-tile .gauge-unit {
      font-size: 16px; /* title-medium */
      letter-spacing: 0;
    }

    /* The labels need the width, so the tile fills its column. */
    .rect-tile.left.scale-tile {
      padding: 16px;
      max-width: var(--ms-size-row, none);
    }

    /* No reading: the name and the word stay readable, the rest is quiet. */
    .rect-tile.gone .word {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      color: var(--md-sys-color-on-surface-variant, var(--primary-text-color));
    }

    /* As high as the number that stands here. */
    .rect-tile.scale-tile.gone .word {
      line-height: calc(clamp(24px, 19cqi, 36px) * 1.28);
    }

    .rect-tile.scale-tile.gone .named {
      line-height: 32px;
    }

    .rect-tile.gone .header ha-icon {
      opacity: 0.38;
    }

    .rect-tile.gone .ramp {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }

    /* A number of rows in the grid: the tile has that height and is not square. */
    :host([fixed-height]),
    :host([fixed-height]) ha-card {
      height: 100%;
    }

    :host([fixed-height]) .rect-tile {
      aspect-ratio: auto;
      height: 100%;
      padding-block: 12px;
    }

    /* ---- zones and forecast: full-width tiles with a head row ----------- */
    .rect-tile.left.row-tile {
      aspect-ratio: auto;
      justify-content: flex-start;
      align-items: stretch;
      gap: 12px;
      padding: 16px;
      max-width: var(--ms-size-row, none);
    }

    .row-head {
      display: flex;
      align-items: center;
      gap: 8px;
      min-height: 24px;
    }

    /* title-medium */
    .row-head .header {
      flex: 1;
      min-width: 0;
      justify-content: flex-start;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      opacity: 1;
    }

    .row-head .header ha-icon {
      --mdc-icon-size: 20px;
    }

    /* title-large */
    .row-reading {
      flex: none;
      font-family: inherit;
      font-size: 22px;
      line-height: 28px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* label-medium */
    .row-reading span:not(.amount) {
      margin-left: 0.25em;
      font-size: 12px;
      font-weight: 500;
      letter-spacing: 0.5px;
      opacity: 0.8;
    }

    /* The same height with one size in the reading, with two sizes, and without a reading. */
    .hourly .row-head {
      height: 28px;
    }

    .row-chevron {
      flex: none;
      --mdc-icon-size: 24px;
      opacity: 0.7;
    }

    /* Half a phone wide, the name needs the room more than the glyph does. */
    @container (max-width: 260px) {
      .row-head .header ha-icon {
        display: none;
      }

      .row-reading {
        font-size: 16px;
        line-height: 24px;
      }

      /* Room for the first and the last hour. */
      .axis-labels:not(.values, .each) span:not(:first-child, :last-child) {
        display: none;
      }
      /* Below a bar, the other labels keep their place. */
      .axis-labels.each span:not(:first-child, :last-child) {
        visibility: hidden;
      }
    }

    /* The connected-group shape: 2px seams, small inner corners (4), medium
       outer ones (12). */
    .zones {
      display: flex;
      gap: 2px;
      height: 36px;
    }

    .zones i {
      flex: 1 1 0;
      min-width: 2px;
      overflow: hidden;
      border-radius: 4px;
      background: var(--md-sys-color-secondary-container, color-mix(in srgb, currentColor 12%, transparent));
    }

    .zones i:first-child {
      border-start-start-radius: 12px;
      border-end-start-radius: 12px;
    }

    .zones i:last-child {
      border-start-end-radius: 12px;
      border-end-end-radius: 12px;
    }

    .zones i.closed {
      background: repeating-linear-gradient(
        -45deg,
        var(--md-sys-color-secondary-container, transparent) 0 5px,
        color-mix(in srgb, var(--md-sys-color-outline-variant, currentColor) 55%, transparent) 5px 10px
      );
    }

    .zones b {
      display: block;
      height: 100%;
      border-start-end-radius: 4px;
      border-end-end-radius: 4px;
      background: var(--zone-color);
      transition: width var(--md-sys-motion-default-effects);
    }

    .plot {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
    }

    .hours {
      grid-column: 1;
      display: flex;
      align-items: flex-end;
      height: 72px;
      user-select: none;
      -webkit-user-select: none;
      -webkit-touch-callout: none;
    }

    /* No data: the word is at the place of the bars. body-medium */
    .hours .empty {
      margin: auto;
      font-size: 14px;
      line-height: 20px;
      color: var(--md-sys-color-on-surface-variant, inherit);
    }

    /* The whole column is the target, seams included, however low its bar is. */
    .hours :is(button, .slot) {
      flex: 1 1 0;
      min-width: 0;
      height: 100%;
      display: flex;
      align-items: flex-end;
      margin: 0;
      padding: 0 1.5px;
      border: 0;
      border-radius: 4px;
      background: none;
      color: inherit;
      -webkit-tap-highlight-color: transparent;
      transition: opacity var(--md-sys-motion-default-effects);
    }
    .hours :is(button, .slot):first-child {
      padding-inline-start: 0;
    }
    .hours :is(button, .slot):last-child {
      padding-inline-end: 0;
    }
    .hours button {
      cursor: pointer;
    }
    .hours button:focus-visible {
      outline: 2px solid var(--g-accent);
      outline-offset: 2px;
    }
    .hours.picking button[aria-pressed="false"] {
      opacity: 0.45;
    }

    .hours i {
      flex: 1;
      min-width: 0;
      min-height: 4px;
      display: flex;
      align-items: flex-end;
      overflow: hidden;
      border-radius: 4px;
      background: color-mix(in srgb, var(--g-accent) 32%, transparent);
    }

    .hours b {
      width: 100%;
      background: var(--g-accent);
      transition: height var(--md-sys-motion-default-effects);
    }

    /* The part above the forecast leans to the color of the text, after a narrow gap. A light
       accent on a dark tile needs more of that color before the eye sees a difference. */
    .hours .beaten {
      mask: linear-gradient(to top, #000 calc(var(--at) - 1px), transparent 0 calc(var(--at) + 1px), #000 0);
    }
    .hours .beaten b {
      background: linear-gradient(to top, var(--g-accent) var(--at), color-mix(in srgb, var(--g-accent) var(--lean, 74%), currentColor) 0);
    }
    :is(.hours, .shades).on-dark {
      --lean: 35%;
    }

    /* The names of the shades. label-medium */
    .shades {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      letter-spacing: 0.5px;
    }
    .shades span {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .shades small {
      font-size: inherit;
      opacity: 0.8;
    }
    .shades i {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--g-accent);
    }
    .shades .forecast {
      background: color-mix(in srgb, var(--g-accent) 32%, transparent);
    }
    .shades .above {
      background: color-mix(in srgb, var(--g-accent) var(--lean, 74%), currentColor);
    }

    /* ---- chart: sensors with axes ------------------------------------------ */
    .chart-tile .hours {
      position: relative;
      height: 96px;
    }

    .chart-tile .hours button {
      position: relative;
      align-items: stretch;
      gap: 1px;
    }

    /* The tapped hour. In a chart with bars, the other hours also get paler. */
    .chart-tile .hours button[aria-pressed="true"] {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }
    .chart-tile .hours.picking button[aria-pressed="false"] {
      opacity: 0.45;
    }

    /* The moment that the user reads on the lines, with a dot on each line. */
    .hours:has(.mark) button[aria-pressed="true"] {
      background: none;
    }
    .hours .mark {
      position: absolute;
      inset-block: 0;
      width: 2px;
      margin-left: -1px;
      border-radius: 1px;
      background: currentColor;
      pointer-events: none;
    }
    .hours .mark.dot {
      top: auto;
      width: 10px;
      height: 10px;
      margin: 0 0 -5px -5px;
      border-radius: 50%;
      box-shadow: 0 0 0 2px var(--ms-color, var(--ha-card-background, var(--card-background-color)));
    }

    .hours s {
      position: absolute;
      inset-inline: 0;
      height: 1px;
      background: var(--md-sys-color-outline-variant, currentColor);
      opacity: 0.5;
      pointer-events: none;
    }

    .hours svg {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
    }

    :is(.hours, .small-lines) .area {
      opacity: 0.16;
    }

    :is(.hours, .small-lines) .line {
      fill: none;
      stroke-width: 2.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
    }

    .hours u {
      position: relative;
      flex: 1;
      min-width: 0;
    }

    .hours em {
      position: absolute;
      inset-inline: 0;
      min-height: 2px;
      border-radius: 4px;
    }

    .hours .stack em {
      min-height: 1px;
    }

    /* The third and the fourth line: color is not the only sign. */
    .stroke-2 {
      stroke-dasharray: 7 6;
    }
    .stroke-3 {
      stroke-dasharray: 0.1 5;
    }

    /* body-medium. Each name keeps its place when the values change. */
    .legend {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(130px, 100%), 1fr));
      gap: 4px 16px;
    }
    /* An entity that does not exist has a long text, so it gets its own row. */
    .legend .missing {
      grid-column: 1 / -1;
    }
    .part-names {
      display: flex;
      flex-wrap: wrap;
      gap: 4px 16px;
      min-width: 0;
    }

    :is(.legend, .part-names) {
      font-size: 14px;
      line-height: 20px;
      letter-spacing: 0.25px;
    }

    :is(.legend, .part-names) span {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }

    :is(.legend, .part-names) i {
      flex: none;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      background: var(--sign);
    }
    :is(.legend, .part-names) i[class^="stroke"] {
      width: 16px;
      height: 0;
      border-radius: 0;
      background: none;
      border-top: 3px dashed var(--sign);
    }
    :is(.legend, .part-names) i.stroke-3 {
      border-top-style: dotted;
    }

    :is(.legend, .part-names) em {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-style: normal;
    }

    :is(.legend, .part-names) b {
      flex: none;
      min-height: 20px;
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* ---- spark and weekbars with more than one sensor ----------------------- */
    .chart-tile {
      overflow: hidden;
    }

    .small-lines {
      position: relative;
      height: 76px;
    }
    .small-lines svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }
    /* With the fill, the graph goes to the edges of the tile. */
    .small-lines.bleed {
      margin: 0 -16px -16px;
    }

    .weekbars span {
      flex: 1;
      display: flex;
      align-items: flex-end;
      gap: 1px;
      min-width: 0;
      max-width: 96px;
    }
    .weekbars i.none {
      background: none;
    }

    /* A name with its value opens its own entity. The area for a tap goes up to the next row. */
    .opens {
      position: relative;
      cursor: pointer;
    }
    .opens:not(.thermo) {
      border-radius: 4px;
    }
    :is(.legend, .part-names) .opens::after {
      content: "";
      position: absolute;
      inset: -4px 0;
    }
    .opens:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }

    /* ---- timeline: a strip for each entity ---------------------------------- */
    .timeline {
      display: grid;
      gap: 12px;
      font-size: 14px;
      line-height: 20px;
      letter-spacing: 0.25px;
    }
    .timeline .axis-labels {
      margin-top: 0;
    }

    .lane {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 4px 8px;
      align-items: center;
    }
    .lane span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .lane b {
      font-weight: 500;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .strip-side {
      grid-column: 1 / -1;
      display: grid;
      gap: 4px;
      min-width: 0;
    }
    .strip-keys {
      display: flex;
      flex-wrap: wrap;
      gap: 0 16px;
      font-size: 12px;
      line-height: 16px;
      letter-spacing: 0.4px;
    }
    .strip-keys em {
      font-style: normal;
    }
    .strip-keys em::before {
      content: "";
      display: inline-block;
      width: 8px;
      height: 8px;
      margin-inline-end: 6px;
      border-radius: 50%;
      background: var(--sign);
    }

    .strip {
      position: relative;
      height: 12px;
    }
    .strip s {
      position: absolute;
      inset-block: 0;
      inset-inline-start: 0;
      border-radius: 6px;
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    .strip i {
      position: absolute;
      inset-block: 0;
      min-width: 2px;
      border-radius: 4px;
    }

    .timeline.beside {
      grid-template-columns: fit-content(40%) minmax(0, 1fr);
      align-items: start;
    }
    .timeline.beside.timed {
      grid-template-columns: fit-content(35%) minmax(0, 1fr) auto;
    }
    .beside .lane {
      display: contents;
    }
    .beside .strip-side {
      grid-column: 2;
    }
    /* The strip is in the middle of the first line of the name. */
    .beside .strip {
      margin-top: 4px;
    }
    .beside .strip:only-child {
      margin-bottom: 4px;
    }
    .beside b {
      grid-column: 3;
      order: 1;
    }
    .beside .axis-labels {
      grid-column: 2;
      order: 2;
    }

    /* ---- parts of a whole ------------------------------------------------------- */
    .part-row {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .part-row .part-names {
      flex: 1;
      display: grid;
      gap: 8px;
    }
    .part-row em {
      flex: 1;
    }
    /* A long name takes a second line. */
    .part-names em {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow-wrap: anywhere;
      white-space: normal;
    }
    .bare .part-row {
      justify-content: center;
    }

    .part-ring {
      position: relative;
      flex: none;
      width: 116px;
      height: 116px;
    }
    .part-ring svg {
      display: block;
      width: 100%;
      height: 100%;
      transform: rotate(-90deg);
    }
    .part-ring circle {
      fill: none;
      stroke-width: 9;
      stroke-linecap: round;
    }

    .part-center {
      position: absolute;
      inset: 16px;
      display: grid;
      align-content: center;
      justify-items: center;
      text-align: center;
    }
    /* headline-small, smaller for a long number */
    .part-center b {
      font-family: inherit;
      font-size: 24px;
      font-weight: 500;
      line-height: 32px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    /* body-small */
    .part-center small {
      max-width: 100%;
      font-size: 12px;
      line-height: 16px;
      letter-spacing: 0.4px;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--md-sys-color-on-surface-variant, inherit);
    }

    .part-track {
      display: flex;
      gap: 3px;
      height: 16px;
    }
    .part-track :is(i, s) {
      flex: 1 1 0;
      min-width: 4px;
      border-radius: 8px;
    }
    .part-track s {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }

    /* A narrow tile has the names below the ring. */
    @container (max-width: 260px) {
      .part-row {
        flex-direction: column;
        align-items: stretch;
      }
      .part-ring {
        align-self: center;
      }
    }

    /* In half the width of a phone, the amount stands below the name. */
    @container (max-width: 200px) {
      .parts .row-head {
        flex-wrap: wrap;
      }
      .parts .row-head .header {
        flex-basis: 100%;
      }
      .legend,
      .part-names,
      .part-row .part-names {
        display: grid;
        gap: 8px;
      }
      :is(.legend, .part-names) span {
        display: grid;
        grid-template-columns: 12px minmax(0, 1fr);
        gap: 0 8px;
      }
      :is(.legend, .part-names) b {
        grid-column: 2;
      }
    }

    /* label-large */
    .chart-when {
      flex: none;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
      opacity: 0.8;
    }

    /* title-medium */
    .chart-total {
      flex: none;
      min-height: 24px;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    /* body-small */
    .axis-labels {
      grid-column: 1;
      display: flex;
      justify-content: space-between;
      margin-top: 4px;
      font-size: 12px;
      line-height: 16px;
      letter-spacing: 0.4px;
      font-variant-numeric: tabular-nums;
      opacity: 0.8;
    }
    /* Half a line past both ends, so each value is centred on its height. */
    .axis-labels.values {
      grid-area: 1 / 2;
      flex-direction: column;
      margin: -8px 0;
      padding-inline-start: 8px;
      text-align: end;
    }
    /* A scale with limits of the user: its ends have no value. 96px: the height of the chart. */
    .axis-labels.placed {
      display: grid;
      justify-content: end;
    }
    .axis-labels.placed span {
      grid-area: 1 / 1;
      align-self: start;
      position: relative;
      top: calc((1 - var(--at)) * 96px);
    }
    /* A few wide bars: each has its time below it. */
    .axis-labels.each span {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-align: center;
      white-space: nowrap;
    }

    .facts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(72px, 1fr));
      gap: 8px;
    }

    .fact {
      min-width: 0;
    }

    /* The touch area is 48 px high. It does not change the layout. */
    .fact.interactive {
      position: relative;
      cursor: pointer;
    }
    .fact.interactive::before {
      content: "";
      position: absolute;
      inset: -4px;
      border-radius: 8px;
      background: currentColor;
      opacity: 0;
      transition: opacity var(--md-sys-motion-fast-effects);
    }
    .fact.interactive:hover::before {
      opacity: 0.08;
    }
    .fact.interactive:focus-visible:active::before,
    .fact.interactive[data-pressed]::before {
      opacity: 0.1;
    }
    .fact.interactive:focus-visible {
      border-radius: 4px;
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 4px;
    }

    /* Limits stand under the ends they belong to: the last one, the top of the
       range, ends where the bar ends. In a column of its own it stood halfway,
       under the end of the fill, and seemed to name that. */
    .facts.limits {
      display: flex;
      justify-content: space-between;
    }
    .facts.limits .fact:last-child:not(:first-child) {
      text-align: end;
    }

    /* label-medium */
    .fact span {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
      font-weight: 500;
      line-height: 16px;
      letter-spacing: 0.5px;
      opacity: 0.8;
    }

    .fact .dot {
      flex: none;
      width: 8px;
      height: 8px;
      border-radius: 4px;
    }

    /* title-medium */
    .fact strong {
      display: block;
      font-family: inherit;
      font-size: 16px;
      font-weight: 500;
      line-height: 24px;
      letter-spacing: 0.15px;
      font-variant-numeric: tabular-nums;
    }

    @media (prefers-reduced-motion: reduce) {
      .zones b,
      .hours b,
      .hours button,
      .fact.interactive::before {
        transition: none;
      }
    }

    /* ---- week bars ------------------------------------------------------ */
    .weekbars {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      height: 34px;
      width: 100%;
    }

    .weekbars i {
      flex: 1;
      min-width: 0;
      /* Capped so a short window does not turn seven ticks' worth of language
         into two slabs: at the concept's seven buckets these land near 40px
         anyway, and with two buckets they stay bars rather than blocks. */
      max-width: 48px;
      border-radius: 3px 3px 2px 2px;
      background: color-mix(in srgb, var(--g-accent) 32%, transparent);
      transition: height var(--md-sys-motion-expressive-default-spatial);
    }

    .weekbars i.current {
      background: var(--g-accent);
    }

    /* ---- event ticks ---------------------------------------------------- */
    .ticks {
      display: flex;
      align-items: flex-end;
      gap: 3px;
      height: 32px;
      width: 100%;
    }

    .ticks i {
      flex: 1;
      min-width: 0;
      /* Same reason as the week bars, tighter because a tick is a tick: the
         concept's fourteen sit near 20px wide. */
      max-width: 20px;
      border-radius: 2px;
      background: var(--g-accent);
      transition: height var(--md-sys-motion-expressive-default-spatial);
    }

    /* A day that happened and did nothing, as against a day with no data at
       all — which is not drawn. */
    .ticks i.stub {
      background: color-mix(in srgb, var(--g-accent) 18%, transparent);
    }

    /* A bucket row is bottom-aligned inside a fixed-height box, so a short bar
       leaves its air ABOVE it and none below: the flex gap is the only
       clearance, and a hard full-width edge lands straight on the caption.
       bar does not need this because its 6dp track fills its own box, so the
       space reads on both sides of it.

       The added value is .gauge-main's own gap again, doubling the clearance to
       the 16dp the concept puts between a value row and a chart — its number
       for "a chart needs room", as against the 8dp it uses for a chart's own
       labels. Adjacent-sibling, so an uncaptioned tile gains no dead space.

       WEEKBARS ONLY, and that is a measured decision rather than a guess. The
       four captioned charts sat at: bar 4px, weekbars 4px, sparkline 10px,
       events 10px. bar is the one that reads correctly at 4px because its
       track fills its box; weekbars at the same 4px is the one that reads
       cramped. The sparkline and the tonal event row were already at 10px —
       two and a half times bar's clearance — so neither needed touching, and
       widening them would have been fixing a number nobody was looking at. */
    .weekbars + .gauge-caption {
      margin-top: clamp(4px, 2.5cqi, 8px);
    }

    /* ---- detail summary ------------------------------------------------ */
    .detail-card,
    .progress-summary {
      container-type: inline-size;
      box-sizing: border-box;
      width: 100%;
      max-width: var(--ms-size-row, none);
      border-radius: 28px;
      padding: clamp(18px, 4cqi, 28px);
      background: var(--ms-color, var(--ha-card-background, var(--card-background-color)));
      color: var(--ms-color-on, var(--primary-text-color));
    }

    .detail-top {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 20px;
    }

    .detail-primary {
      display: flex;
      min-width: 0;
      flex-direction: column;
      gap: 12px;
    }

    .detail-primary .header {
      justify-content: flex-start;
    }

    /* A long number has a smaller font. The line keeps the height of the largest font. */
    .detail-primary .gauge-value {
      box-sizing: border-box;
      min-height: calc(clamp(24px, 19cqi, 36px) * 1.28);
      align-content: end;
      /* One line, so the card keeps its height when a tapped bar adds its day. */
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .detail-bars {
      display: flex;
      align-items: flex-end;
      justify-content: flex-end;
      gap: clamp(4px, 1.4cqi, 8px);
      height: 52px;
      /* Only the width of the bars, so the text beside them has the rest. */
      flex: 0 1 auto;
      max-width: 42%;
    }

    .detail-bars i {
      width: clamp(8px, 3.2cqi, 20px);
      max-width: 20px;
      border-radius: 6px 6px 3px 3px;
      background: color-mix(in srgb, var(--g-accent) 34%, transparent);
      transition: height var(--md-sys-motion-expressive-default-spatial);
    }

    /* Each bar is a button; its hit area is the full column, not the bar. */
    .detail-bars i {
      position: relative;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .detail-bars i::before {
      content: "";
      position: absolute;
      left: -4px;
      right: -4px;
      bottom: 0;
      height: 52px;
    }
    .detail-bars i:focus-visible {
      outline: 2px solid var(--g-accent);
      outline-offset: 2px;
    }

    .detail-bars i.current {
      background: var(--g-accent);
    }

    /* A day without readings: a stub, so the week keeps its seven places. */
    .detail-bars s {
      width: clamp(8px, 3.2cqi, 20px);
      height: 4px;
      border-radius: 2px;
      background: var(--md-sys-color-outline-variant, currentColor);
    }

    /* Two tiles side by side: the bars get the full width under the number. */
    @container (max-width: 320px) {
      .detail-top {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;
      }
      .detail-bars {
        flex: none;
        max-width: none;
        gap: 4px;
      }
      .detail-bars i,
      .detail-bars s {
        flex: 1 1 0;
        max-width: none;
      }
    }

    .detail-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
      gap: 8px;
      margin-top: 20px;
    }

    .detail-metric {
      min-width: 0;
      padding: 12px;
      border-radius: 16px;
      background: color-mix(in srgb, currentColor 6%, transparent);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .detail-metric.interactive {
      cursor: pointer;
      transition:
        background var(--md-sys-motion-fast-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial);
    }

    .detail-metric.interactive:hover {
      background: color-mix(in srgb, currentColor 10%, transparent);
    }

    .detail-metric.interactive:focus-visible:active,
    .detail-metric.interactive[data-pressed] {
      border-radius: 10px;
      transform: scale(0.98);
    }

    .detail-metric.interactive:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    .detail-metric span {
      font-size: 11px;
      line-height: 16px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      opacity: 0.8;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .detail-metric strong {
      font-family: inherit;
      font-size: clamp(17px, 5cqi, 24px);
      line-height: 1.15;
      font-weight: 650;
      overflow-wrap: anywhere;
    }

    /* ---- progress summary --------------------------------------------- */
    .progress-summary-main {
      display: flex;
      align-items: center;
      gap: clamp(18px, 5cqi, 32px);
    }

    .progress-ring {
      width: clamp(82px, 25cqi, 120px);
      height: clamp(82px, 25cqi, 120px);
      flex: 0 0 auto;
    }

    .progress-summary-copy {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    /* The copy column is a reading block, not a standalone centered tile.
       Keep its heading on the same left edge as the headline and caption. */
    .progress-summary-copy .header {
      justify-content: flex-start;
    }

    .progress-headline {
      font-family: inherit;
      font-size: clamp(26px, 8cqi, 42px);
      line-height: 1.08;
      font-weight: 650;
      overflow-wrap: anywhere;
    }

    .progress-caption,
    .progress-footer {
      font-size: clamp(12px, 3.8cqi, 16px);
      line-height: 1.35;
      opacity: 0.8;
    }

    .progress-footer {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 20px;
      font-weight: 600;
    }

    .progress-footer ha-icon {
      --mdc-icon-size: 20px;
      flex: 0 0 auto;
    }

    @container (max-width: 300px) {
      .progress-summary-main {
        align-items: flex-start;
      }

      .progress-ring {
        width: 72px;
        height: 72px;
      }
    }

    /* ---- the tonal session row ------------------------------------------ */
    .event-row {
      container-type: inline-size;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      gap: 10px;
      /* extra-large 28dp */
      border-radius: 28px;
      padding: clamp(14px, 3.5cqi, 20px);
      background: var(--ms-color, var(--md-sys-color-primary-container, #d7e3ff));
      color: var(--ms-color-on, var(--md-sys-color-on-primary-container, #001b3f));
      max-width: var(--ms-size-row, none);
    }

    /* M3 title-small 14sp */
    .event-title {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      letter-spacing: 0.1px;
      opacity: 0.9;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  `,
];
