import { css } from "lit";
import { hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { mediaTokens } from "../../styles/media-styles.js";

/**
 * The volume panel's card shell (knob/arc, tap, tap column), shared by
 * materia-volume and the materia-volume-knob panel that composes it.
 */
export const volumePanelShell = css`
    ha-card.panel {
      display: flex;
      flex-direction: column;
      gap: 16px;
      /* In a narrow card, the space at the sides gets smaller, so that three
         buttons of 48 px fit. */
      padding: 20px clamp(4px, 50% - 76px, 20px);
      border: none;
      border-radius: 28px;
      box-shadow: var(--ha-card-box-shadow, none);
      background: var(--ha-card-background, var(--mx-s1));
      color: var(--mx-on);
    }

    /* ---- tap style: calm, finger-tap first (tablets) ---- */
    ha-card.panel.tap {
      gap: 18px;
      padding: 24px clamp(4px, 50% - 76px, 24px);
      border-radius: 32px;
      height: 100%;
      box-sizing: border-box;
    }
`;

/**
 * One zone's volume control: the dial (knob and arc), the vertical tap bar,
 * the readouts, the limit label and the feet. Embedded (inside
 * materia-volume-knob's card) the host and its wrapper are display: contents,
 * so these parts lay out in the enclosing card exactly as its own children.
 */
export const volumeControlStyles = css`
    .readout {
      text-align: center;
      line-height: 1;
    }

    .readout b {
      font-family: var(--materia-font-display);
      font-size: 57px;
      font-weight: 400;
      font-variant-numeric: tabular-nums;
    }

    .dial {
      width: min(300px, 74vw, 100%);
      aspect-ratio: 1;
      align-self: center;
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }

    .dial svg {
      width: 100%;
      height: 100%;
      display: block;
      cursor: grab;
      outline: none;
      overflow: visible;
    }

    .dial svg.drag {
      cursor: grabbing;
    }

    .tick {
      stroke: var(--mx-ov);
      stroke-width: 2;
      stroke-linecap: round;
    }

    .tick.major {
      stroke-width: 3;
      stroke: var(--mx-onv);
      opacity: 0.7;
    }

    .tick.t-on {
      stroke: var(--mx-p);
      opacity: 1;
    }


    .trk,
    .lvl {
      fill: none;
      stroke-width: 16;
      stroke-linecap: round;
    }

    .trk {
      stroke: var(--mx-s3);
    }

    .lvl {
      stroke: var(--mx-p);
    }


    .knob {
      fill: var(--mx-s2);
      stroke: var(--mx-ov);
      stroke-width: 2;
    }

    .dot {
      fill: var(--mx-p);
    }

    .knobshadow {
      fill: none;
      stroke: var(--mx-s3);
      stroke-width: 38;
    }

    .bigknob {
      fill: none;
      stroke: var(--mx-p);
      stroke-width: 30;
      transition: stroke var(--md-sys-motion-slow-effects);
    }

    .knurl {
      stroke: var(--mx-op);
      stroke-width: 1.5;
      stroke-linecap: round;
      opacity: 0.35;
    }

    .knurl.major {
      opacity: 0.6;
      stroke-width: 2;
    }

    .actual {
      fill: none;
      stroke: var(--mx-p);
      stroke-width: 3;
      stroke-linecap: round;
      transition: stroke-dasharray var(--md-sys-motion-standard-default-spatial), stroke var(--md-sys-motion-slow-effects);
    }


    #knobg {
      transform-origin: 150px 150px;
    }

    #knobg.settle {
      transition: transform var(--md-sys-motion-standard-fast-spatial);
    }

    .limlabel {
      text-align: center;
      font-size: 13px;
      min-height: 0;
      color: var(--mx-err);
      margin-top: -8px;
    }

    .limlabel:empty {
      display: none;
    }

    .pfoot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
    }

    .round {
      flex: 0 1 56px;
      min-width: 0;
      aspect-ratio: 1;
      border-radius: 50%;
      display: grid;
      place-items: center;
      background: var(--mx-s3);
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    .round.on {
      background: var(--mx-sc);
      color: var(--mx-osc);
      border-radius: 16px;
    }

    /* Shrinks faster than the mute button: all three reach 48 px together. */
    .pm {
      flex: 0 1.7 132px;
      min-width: 0;
      display: flex;
      gap: 4px;
    }

    .pm button {
      flex: 1 1 0;
      min-width: 0;
      height: 56px;
      display: grid;
      place-items: center;
      background: var(--mx-sc);
      color: var(--mx-osc);
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
    }

    .pm button:first-child {
      border-radius: 28px 8px 8px 28px;
    }

    .pm button:last-child {
      border-radius: 8px 28px 28px 8px;
    }

    .pm button:focus-visible:active,
    .pm button[data-pressed] {
      border-radius: 16px;
    }

    .off .dial,
    .off .readout b {
      opacity: 0.4;
    }

    .tbody {
      flex: 1;
      min-height: 160px;
      display: flex;
      gap: clamp(8px, 100% - 140px, 24px);
      align-items: stretch;
      /* The handle is 8 px wider than the bar on each side. */
      padding: 8px 0 8px clamp(0px, 160px - 100%, 8px);
    }

    /* M3 Expressive slider, vertical: active track (bottom) | 6 px gap |
       4 px handle, a little wider than the track | 6 px gap | inactive track
       with a stop dot at its end. Outer corners round, inner corners 4 px.
       --p (0 … 1) is set from JS; the parts transition on its result. */
    .tbar {
      --p: 0;
      --gap: 6px;
      --hw: 4px;
      width: 64px;
      flex: none;
      position: relative;
      display: block;
      background: none;
      overflow: visible;
      /* Vertical drags belong to the slider, not to page scrolling. */
      touch-action: none;
    }

    .tfill,
    .tin,
    .thandle {
      position: absolute;
      /* Not scaleY: the parts' rounded ends would stretch with the scale. */
      transition:
        height var(--md-sys-motion-standard-fast-spatial),
        bottom var(--md-sys-motion-standard-fast-spatial);
    }

    /* While dragging the parts follow the finger without easing. */
    .tbar.dragging .tfill,
    .tbar.dragging .tin,
    .tbar.dragging .thandle {
      transition: none;
    }

    .tfill {
      left: 0;
      right: 0;
      bottom: 0;
      height: max(0px, calc(var(--p) * 100% - var(--gap) - var(--hw) / 2));
      border-radius: 4px 4px 22px 22px;
      background: var(--mx-p);
    }

    .tin {
      left: 0;
      right: 0;
      top: 0;
      bottom: min(100%, calc(var(--p) * 100% + var(--gap) + var(--hw) / 2));
      border-radius: 22px 22px 4px 4px;
      background: var(--mx-s3);
    }

    /* Stop indicator at the end of the inactive track. */
    .tin::after {
      content: "";
      position: absolute;
      top: 10px;
      left: 50%;
      width: 4px;
      height: 4px;
      margin-left: -2px;
      border-radius: 2px;
      background: var(--mx-p);
    }

    .thandle {
      left: -8px;
      right: -8px;
      height: var(--hw);
      bottom: calc(var(--p) * 100% - var(--hw) / 2);
      border-radius: 2px;
      background: var(--mx-p);
    }

    .muted .tfill,
    .muted .thandle {
      background: var(--md-sys-color-outline, var(--mx-onv));
    }


    /* A zone that is off: its slider and −/+ stay visible but rest. */
    .tap.off .tbody,
    .tap.off .tfoot {
      opacity: 0.38;
      pointer-events: none;
    }

    ha-card.panel.tap.col {
      height: 100%;
      padding: 0;
      gap: 12px;
      border-radius: 0;
      background: none;
    }

    .col .colhead {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      min-width: 0;
    }

    .col .colhead .zn {
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: 13px;
      font-weight: 500;
      color: var(--mx-onv);
    }

    .col .colhead .num {
      font-family: var(--materia-font-display);
      font-size: 40px;
      line-height: 44px;
      font-variant-numeric: tabular-nums;
    }

    .col .tbody {
      justify-content: center;
      min-height: 120px;
      padding: 8px 0;
    }

    .col .tbar {
      width: 56px;
    }

    .col .limlabel {
      text-align: center;
      font-size: 13px;
    }

    .col .limlabel:empty {
      display: none;
    }

    .col .tfoot {
      height: 56px;
      gap: 3px;
    }

    .col .tfoot .step {
      flex: 1;
    }

    .col .tfoot .mute {
      flex: 0 1 44px;
      min-width: 0;
    }

    .treadout {
      flex: 1;
      min-width: 0;
      line-height: 1;
    }

    .treadout .num {
      font-family: var(--materia-font-display);
      font-size: 64px;
      font-weight: 400;
      font-variant-numeric: tabular-nums;
    }

    .treadout .limlabel {
      text-align: start;
      font-size: 15px;
      margin-top: 10px;
    }

    .tfoot {
      display: flex;
      gap: 4px;
      height: 64px;
    }

    .tfoot button {
      display: grid;
      place-items: center;
      touch-action: manipulation;
      user-select: none;
      -webkit-user-select: none;
      transition:
        border-radius var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects);
    }

    .tfoot .step {
      flex: 1 1 48px;
      min-width: 0;
      background: var(--mx-sc);
      color: var(--mx-osc);
    }

    .tfoot .step.first {
      border-radius: 32px 10px 10px 32px;
    }

    .tfoot .step.last {
      border-radius: 10px 32px 32px 10px;
    }

    .tfoot .step:focus-visible:active,
    .tfoot .step[data-pressed] {
      border-radius: 16px;
    }

    .tfoot .mute {
      flex: 0 1000 72px;
      min-width: min(48px, 30%);
      border-radius: 10px;
      background: var(--mx-s3);
      color: var(--mx-on);
    }

    .tfoot .mute.on {
      border-radius: 20px;
      background: var(--mx-p);
      color: var(--mx-op);
    }

    @media (prefers-reduced-motion: reduce) {
      .bigknob,
      .actual,
      #knobg.settle,
      .round,
      .pm button,
      .tfill,
      .tin,
      .thandle,
      .tfoot button {
        transition: none;
      }
    }
`;

export const styles = [
  hostStyles,
  motionTokens,
  mediaTokens,
  volumePanelShell,
  volumeControlStyles,
  css`
    :host([embedded]),
    .body {
      display: contents;
    }
  `,
];
