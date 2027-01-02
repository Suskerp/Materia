import { css } from "lit";
import { hostStyles, haCardReset, pressable, corners } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  haCardReset,
  motionTokens,
  css`
    .words:focus {
      outline: none;
    }

    .body:has(.words:focus-visible) {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
    }

    ha-card {
      background: transparent;
      box-shadow: none;
      border: none;
      /* Everything below scales off the card's own width, so the card works at
         4 columns and at 12 without a breakpoint. */
      container-type: inline-size;
    }

    /* The layout of materia-hero, so the two cards look the same on a page. */
    .body {
      position: relative;
      box-sizing: border-box;
      height: 100%;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 16px;
      padding: 16px;
      border-radius: ${corners(28)};
      background: var(--ml-bg);
      color: var(--ml-fg);
      transition: background-color var(--md-sys-motion-default-effects),
        color var(--md-sys-motion-default-effects),
        border-radius var(--md-sys-motion-expressive-fast-spatial);
    }

    .body.tap {
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }

    ${pressable(".body.tap")}

    /* The layer of a press is below the controls. */
    .body.tap::after {
      z-index: 0;
    }

    .top {
      display: flex;
      align-items: center;
      gap: 16px;
      min-width: 0;
    }

    .words {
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

    .secondary {
      font-size: 14px;
      line-height: 20px;
      min-height: 20px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .controls {
      position: relative;
      z-index: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
      cursor: default;
    }

    .large {
      padding: 20px 16px 16px;
      gap: 24px;
    }

    .large .title {
      font-size: 28px;
      line-height: 36px;
    }

    /* ---- the shape ---- */

    /* The OPEN button's tap receipt — a quick single turn of the SHAPE
       only, never the glyph, exactly like the continuous in-flight spin
       already never touches it. Animates the standalone rotate property,
       not transform, so it composes with whatever the pose is doing
       rather than fighting it. Always exactly one turn: no easing toward
       an aligned stop, since nothing ongoing is being tracked here.

       Vector shapes (cookie9, the default) already keep the icon as a
       SIBLING of the silhouette, not a child of it — spinning only
       .silhouette leaves the icon untouched for free, same guarantee the
       continuous spin relies on. The CSS-box squircle has no separate
       silhouette layer: the icon lives INSIDE the box that's turning, so
       it needs an equal, opposite spin of its own to cancel the box's
       rotation and stay upright. */
    .shape.vector.spin-once .silhouette {
      animation: ml-open-spin var(--md-sys-motion-expressive-slow-spatial-duration) var(--md-sys-motion-expressive-slow-spatial-easing);
    }

    .shape:not(.vector).spin-once {
      animation: ml-open-spin var(--md-sys-motion-expressive-slow-spatial-duration) var(--md-sys-motion-expressive-slow-spatial-easing);
    }

    .shape:not(.vector).spin-once ha-icon {
      animation: ml-open-spin-counter var(--md-sys-motion-expressive-slow-spatial-duration) var(--md-sys-motion-expressive-slow-spatial-easing);
    }

    @keyframes ml-open-spin {
      from {
        rotate: 0deg;
      }
      to {
        rotate: 360deg;
      }
    }

    @keyframes ml-open-spin-counter {
      from {
        rotate: 0deg;
      }
      to {
        rotate: -360deg;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .shape.spin-once,
      .shape.spin-once .silhouette,
      .shape.spin-once ha-icon,
      .shape.vector.spin-once .silhouette,
      .shape:not(.vector).spin-once,
      .shape:not(.vector).spin-once ha-icon {
        animation: none;
      }
    }

    .shape {
      flex: none;
      width: 72px;
      --mdc-icon-size: 32px;
      aspect-ratio: 1;
      display: grid;
      place-items: center;
      background: var(--ml-shape-bg);
      color: var(--ml-shape-fg);
      /* LOCKED: 30%. Two independent sources agree on that ratio — this repo's
         own M3 Expressive large-button square corner (28px on a 96px rung =
         29.2%, src/elements/button/styles.js) and the design doc's 72px on 236px
         = 30.5%. UNLOCKED: 50%, a circle.
         Expressed as a percentage, not px, so the morph tracks the container.
         The percentage also matters for correctness: a px radius at or above
         half the box renders identically to any larger value, so a px morph
         that overshoots its endpoint would sit visually still for most of its
         duration and then snap. */
      border-radius: 30%;
      /* The turn is what makes the change legible. A circle rotating is
         invisible; a cornered shape rotating is unmistakable, so the rotation
         and the corner change reveal each other. The angle is not a magic 45 —
         it is HALF each shape's rotational-symmetry period (see --ml-rot in
         index.js), which is the largest turn that still reads as movement
         before the silhouette repeats itself. */
      transform: rotate(0deg);
      transition: border-radius var(--md-sys-motion-expressive-default-spatial),
        transform var(--md-sys-motion-expressive-default-spatial),
        background-color var(--md-sys-motion-default-effects),
        color var(--md-sys-motion-default-effects);
    }

    .large .shape {
      width: min(208px, 100%);
      align-self: center;
      --mdc-icon-size: 80px;
    }

    /* A very narrow card keeps the room for its words. */
    @container (max-width: 300px) {
      .body:not(.large) .shape {
        width: 48px;
        --mdc-icon-size: 24px;
      }

      .body:not(.large) .top {
        gap: 12px;
      }
    }

    .shape.unlocked {
      border-radius: 50%;
      transform: rotate(var(--ml-rot, 45deg));
    }

    /* A MaterialShapes silhouette replaces the CSS box: the container goes
       transparent and an SVG path carries the fill, so the shape can be one of
       the real catalogue entries rather than whatever border-radius can
       describe. */
    .shape.vector {
      background: none;
      border-radius: 0;
      position: relative;
    }

    .shape .silhouette {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      fill: var(--ml-shape-bg);
      transition: fill var(--md-sys-motion-default-effects);
      pointer-events: none;
      /* In-flight spin, driven per-frame from index.js. The standalone rotate
         property, so it composes with the path's own state rotation without
         touching it — and the GLYPH never spins, because only the silhouette
         carries this. Deliberately no transition here: the JS owns every frame,
         including the graceful stop. */
      rotate: var(--ml-spin, 0deg);
    }

    /* The glyph sits above the silhouette and, unlike the CSS box, does NOT
       need counter-rotating — the vector container itself never turns, only the
       path inside it does. */
    .shape .silhouette path {
      transform-box: fill-box;
      transform-origin: center;
      transform: rotate(0deg);
      transition: transform var(--md-sys-motion-expressive-default-spatial);
    }

    .shape.unlocked .silhouette path {
      transform: rotate(var(--ml-rot, 45deg));
    }

    /* While the spin owns the rotation, the path's own state turn stands down:
       two rotation systems landing in the same moment read as a sudden
       speed-up right as the bolt lands. The pose change is applied INSTANTLY
       here and simultaneously cancelled out of the spin variable by
       _compensatePoseTurn() in index.js — rotations of the same shape compose
       additively, so the total stays continuous and the state lands inside one
       unbroken deceleration. (The earlier claim that a bare 20-degree snap is
       imperceptible on a spinning shape was wrong: 20 degrees is HALF the
       cookie's symmetry period, the most visible jump it can make.) The
       transition comes back when the wind-down ends, so ordinary instant
       toggles keep their turn. */
    .shape.spinning .silhouette path {
      transition: none;
    }

    .shape.vector ha-icon {
      position: relative;
    }

    /* In vector mode the PATH turns, so the container must not — otherwise the
       rotation is applied twice and the glyph's counter-rotation cancels the
       wrong one. */
    .shape.vector.unlocked {
      transform: none;
    }

    .shape.vector.unlocked ha-icon {
      transform: none;
    }

    /* Counter-rotation keeps the glyph upright while its container turns. */
    .shape ha-icon {
      transform: rotate(0deg);
      transition: transform var(--md-sys-motion-expressive-default-spatial);
    }

    .shape.unlocked ha-icon {
      transform: rotate(-45deg);
    }

    @media (prefers-reduced-motion: reduce) {
      .shape,
      .shape ha-icon {
        transition: background-color var(--md-sys-motion-default-effects),
          color var(--md-sys-motion-default-effects);
      }
    }

    /* THE MACHINE IS WORKING. materia-hero's rule — motion means the machine is
       doing something — applies here too: a frozen card during a 3-second bolt
       drive reads as hung. Shapes with a SHORT symmetry period (the cookie, 40
       degrees) SPIN while in flight — see the spinner in index.js, which also
       owns the graceful stop. Shapes that repeat only every 90 or 180 degrees
       cannot land from a slow spin in reasonable time, so they breathe instead:
       this class is only applied to them. The standalone scale property, NOT
       transform: the squircle carries its state rotation in transform. */
    .shape.working {
      animation: ml-breathe 2s ease-in-out infinite alternate;
    }

    @keyframes ml-breathe {
      to {
        scale: 1.035;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .shape.working {
        animation: none;
      }
    }

    /* JAMMED: a fault, not a resting position — a short shake reads as
       "the mechanism tried and failed", distinct from working's steady
       breathe. Runs once (not looping): a jam that lingers on screen for
       minutes doesn't need to keep shaking at you. */
    .shape.jammed {
      animation: ml-jam-shake var(--md-sys-motion-standard-default-spatial) 1;
    }

    @keyframes ml-jam-shake {
      0%, 100% { transform: rotate(0deg) translateX(0); }
      20% { transform: rotate(-4deg) translateX(-3px); }
      40% { transform: rotate(3deg) translateX(3px); }
      60% { transform: rotate(-2deg) translateX(-2px); }
      80% { transform: rotate(1deg) translateX(1px); }
    }

    @media (prefers-reduced-motion: reduce) {
      .shape.jammed {
        animation: none;
      }
    }

    /* ---- the gesture ---- */

    materia-drag-confirm {
      width: 100%;
      --mdc-h: 72px;
      --mdc-r: 36px;
      --mdc-inset: 4px;
      --mdc-icon: 28px;
      /* Not currentColor: see the note in index.js. */
      --mdc-track: color-mix(in srgb, var(--ml-fg) 12%, transparent);
      --mdc-ink: var(--ml-fg);
      --mdc-handle: var(--ml-handle-bg);
      --mdc-handle-ink: var(--ml-handle-fg);
    }

    /* The lock does not answer: an empty track, as high as the gesture, in the disabled
       container color of M3. */
    .gone {
      height: 72px;
      border-radius: 36px;
      background: color-mix(in srgb, var(--ml-fg) 12%, transparent);
    }

    /* ---- the open button ---- */

    /* One step from the color of the card, whatever that color is. */
    .open-btn {
      align-self: stretch;
      flex: none;
      --materia-button-container: color-mix(in srgb, var(--ml-fg) 12%, var(--ml-bg));
      --materia-button-on-container: var(--ml-fg);
    }

    /* A narrow card: the text of the button has two lines, without the icon. */
    @container (max-width: 220px) {
      .open-btn {
        --materia-button-icon-display: none;
        --materia-button-padding: 8px;
        --materia-button-wrap: normal;
      }
    }
  `,
];
