import { css, unsafeCSS } from "lit";
import { styles as switchStyles } from "../switch/styles.js";
import { unfoldStyles } from "../../primitives/unfold.js";
import { WAVE_DEGREES } from "../../utils/progress-ring.js";

/* Deliberately BUILT ON materia-switch's stylesheet rather than a copy of it.
   An expander is a switch row that happens to open, so a column mixing the two
   has to align to the pixel — same 12/14 padding, same 22px icon, same 14/600
   name over a 12px subtitle, same M3 SwitchTokens track. Anything
   duplicated here would drift the moment one of them was tuned. */
export const styles = [
  ...switchStyles,
  unfoldStyles,
  css`
    /* The row, the arrow and the cards below are segments of one list, so the
       card itself has no surface. No switch, no on/off: the plain card color
       (when nested, a quiet tone). */
    ha-card.row.exp {
      --unfold-outer: 16px;
      --unfold-bg: var(--row-bg);
      flex-direction: column;
      align-items: stretch;
      gap: 0;
      padding: 0;
      background: none;
    }

    ha-card.row.plain {
      --row-bg: var(--ha-card-background, var(--card-background-color));
    }

    ha-card.row.flat.plain {
      --row-bg: color-mix(in srgb, var(--md-sys-color-on-surface, #444) 3%, transparent);
    }

    .head {
      display: flex;
      align-items: center;
      min-height: 48px;
      background: var(--unfold-bg);
    }

    .disclosure {
      display: flex;
      align-items: center;
      gap: 12px;
      align-self: stretch;
      flex: 1;
      min-width: 0;
      padding: 12px 14px;
      -webkit-tap-highlight-color: transparent;
    }

    .disclosure.tappable {
      cursor: pointer;
    }

    /* 12 + the 2px inside the 48px target = 14px to the card edge, the same as
       a materia-switch row, so stacked rows line their switches up. */
    .switch-target {
      margin: 0;
      margin-inline-end: 12px;
    }

    /* M3 expressive shape morph: an open or colored row has larger corners and
       no dimming. */
    ha-card.row.exp:is(.open, .colored) {
      --unfold-outer: 20px;
      opacity: 1;
    }

    /* size: large: the metrics of a materia-card row, open or closed. */
    ha-card.row.exp.large {
      --unfold-outer: 28px;
    }

    .large .head {
      min-height: 88px;
    }

    .large .disclosure {
      gap: 19px;
      padding: 12px 12px 12px 17px;
    }

    .large .r-icon {
      --mdc-icon-size: 24px;
      width: 24px;
      height: 24px;
    }

    /* The ring lies around the icon without taking room, so a row does not
       shift when something starts or ends. */
    .lead {
      position: relative;
      display: grid;
      place-items: center;
      flex: none;
      width: 22px;
      height: 22px;
    }

    .large .lead {
      width: 24px;
      height: 24px;
    }

    .ring {
      position: absolute;
      inset: 50% auto auto 50%;
      width: 36px;
      height: 36px;
      translate: -50% -50%;
      overflow: visible;
      fill: none;
      stroke-width: 5.33; /* 4px at this size, like 4.36 below */
      stroke-linecap: round;
      pointer-events: none;
    }

    .large .ring {
      /* The spec size is 48. 44 keeps the icon in the column of the cards
         around it, with room to the edge and to the text. */
      width: 44px;
      height: 44px;
      stroke-width: 4.36;
    }

    .has-progress .r-icon {
      /* The icon is smaller than its box here: keep it in the middle. */
      display: flex;
      align-items: center;
      justify-content: center;
      --mdc-icon-size: 16px;
    }

    .large.has-progress .r-icon {
      --mdc-icon-size: 20px;
    }

    .ring-track {
      stroke: color-mix(in srgb, var(--exp-progress, var(--md-sys-color-primary, var(--primary-color))) 30%, transparent);
    }

    .ring-active {
      stroke: var(--exp-progress, var(--md-sys-color-primary, var(--primary-color)));
      transform-origin: 24px 24px;
    }

    .ring-active,
    .ring-track {
      --exp-ring-motion: var(--exp-glide, var(--md-sys-motion-standard-default-spatial));
      transition:
        stroke-dasharray var(--exp-ring-motion),
        stroke-dashoffset var(--exp-ring-motion),
        d var(--exp-ring-motion);
    }

    .ring-active.waving {
      animation: exp-wave 1.6s linear infinite;
    }

    @keyframes exp-wave {
      to {
        transform: rotate(${unsafeCSS(WAVE_DEGREES)}deg);
        stroke-dashoffset: ${unsafeCSS(WAVE_DEGREES)};
      }
    }

    /* Expand/collapse: 0fr -> 1fr animates the height without measuring
       (room's pattern), on the standard spring so it does not overshoot,
       with the content fading on the fast effects spring. */
    .fold {
      display: grid;
      grid-template-rows: 0fr;
      opacity: 0;
      transition:
        grid-template-rows var(--md-sys-motion-standard-default-spatial),
        opacity var(--md-sys-motion-fast-effects);
    }

    .fold.open {
      grid-template-rows: 1fr;
      opacity: 1;
    }

    .fold-inner {
      min-height: 0;
      overflow: hidden;
    }

    /* A card without a surface gets one: the color of the row. */
    .unfold-plain {
      padding: 8px 12px;
    }

    .unfold-plain,
    .unfold-clear {
      border-radius: 4px 4px var(--unfold-stop) var(--unfold-start);
      background: var(--unfold-bg);
    }

    /* Rows without a surface line up with the large header: icon under icon,
       text under text. */
    .large .unfold-body {
      --materia-row-inset: 8px;
      --materia-row-gap: 22px;
    }

    @media (prefers-reduced-motion: reduce) {
      ha-card.row.exp,
      .ring-active,
      .ring-track,
      .fold {
        transition: none;
      }

      .ring-active.waving {
        animation: none;
      }
    }
    .m3-switch:not(.on):active i,
    .m3-switch:not(.on)[data-pressed] i {
      left: 2px;
    }
    .m3-switch.on:active i,
    .m3-switch.on[data-pressed] i {
      left: 16px;
    }
  `,
];
