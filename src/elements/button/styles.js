import { css } from "lit";
import { hostStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";

export const styles = [
  hostStyles,
  motionTokens,
  css`
    :host {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    /* "wide" buttons grow to fill the row (and stretch when standalone) */
    :host([wide]) {
      flex: 1;
      /* min-width:auto would refuse to shrink, so a long label overflows
         instead of ellipsizing. Every flex ancestor of .label needs this. */
      min-width: 0;
    }
    :host([wide]) .touch-target,
    :host([wide]) .btn {
      width: 100%;
    }

    /* M3 keeps XS/S visual containers at 32/40dp while the semantic pointer
       target remains at least 48dp. The outer native button owns interaction;
       .btn is the independently-sized visual surface. */
    .touch-target {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: max(48px, var(--mb-h, 56px));
      min-width: max(48px, var(--mb-h, 56px));
      padding: 0;
      border: 0;
      background: transparent;
      color: inherit;
      font: inherit;
      cursor: pointer;
      box-sizing: border-box;
      -webkit-tap-highlight-color: transparent;
    }

    .touch-target:focus-visible {
      outline: 3px solid var(--md-sys-color-secondary, currentColor);
      outline-offset: 2px;
      border-radius: calc(var(--mb-h, 56px) / 2);
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--mb-gap, 8px);
      height: var(--mb-h, 56px);
      min-width: var(--mb-h, 56px);
      padding: 0 var(--materia-button-padding, var(--mb-px, 24px));
      border: none;
      box-sizing: border-box;
      cursor: pointer;
      font-family: inherit;
      font-weight: 500;
      font-size: var(--mb-font, 16px);
      color: inherit;
      background: transparent;
      position: relative;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
      transition: border-radius var(--md-sys-motion-expressive-fast-spatial),
        transform var(--md-sys-motion-expressive-fast-spatial),
        background-color var(--md-sys-motion-fast-effects),
        color var(--md-sys-motion-fast-effects),
        box-shadow var(--md-sys-motion-fast-effects);
    }

    /* icon-only → square footprint (width tracks height) */
    .btn.icon-only {
      padding: 0;
    }

    .btn :is(ha-icon, ha-state-icon) {
      --mdc-icon-size: var(--mb-icon, 24px);
      display: var(--materia-button-icon-display, flex);
    }

    .text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      line-height: 1.2;
      min-width: 0;
    }

    /* Stacked: icon above the text block, everything centered — the tall
       "Clean / Vac + mop" shape. Text stays centered as a column. */
    .btn.stacked {
      flex-direction: column;
      gap: 2px;
    }

    .btn.stacked .text {
      align-items: center;
    }

    /* Truncates rather than growing. M3 buttons ellipsize a long label; nowrap
       on its own cannot shrink below its content, so one long label (a
       translated string is routinely half again the English) forced the whole
       button row wider than a phone. The .sub rule below already did this —
       .label was simply missed. */
    .label {
      white-space: var(--materia-button-wrap, nowrap);
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    /* Substate line: the selected preset on a split button, the mode on a
       tall action button. Deliberately quieter than the label. */
    .sub {
      white-space: nowrap;
      font-size: 0.72em;
      font-weight: 500;
      opacity: 0.75;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 100%;
    }

    /* ---- sizes (M3 expressive) ---- */
    .size-xs { --mb-h: 32px;  --mb-icon: 20px; --mb-font: 14px; --mb-px: 16px; --mb-rsq: 12px; --mb-rpress: 8px;  --mb-gap: 8px; }
    .size-s  { --mb-h: 40px;  --mb-icon: 20px; --mb-font: 14px; --mb-px: 16px; --mb-rsq: 12px; --mb-rpress: 8px;  --mb-gap: 8px; }
    .size-m  { --mb-h: 56px;  --mb-icon: 24px; --mb-font: 16px; --mb-px: 24px; --mb-rsq: 16px; --mb-rpress: 12px; --mb-gap: 8px; }
    .size-l  { --mb-h: 96px;  --mb-icon: 32px; --mb-font: 24px; --mb-px: 48px; --mb-rsq: 28px; --mb-rpress: 16px; --mb-gap: 12px; }
    .size-xl { --mb-h: 136px; --mb-icon: 40px; --mb-font: 32px; --mb-px: 64px; --mb-rsq: 28px; --mb-rpress: 16px; --mb-gap: 16px; }
    /* legacy sizes (materia-icon-button compatibility) */
    .size-default { --mb-h: 48px; --mb-icon: 24px; --mb-font: 14px; --mb-px: 16px; --mb-rsq: 14px; --mb-rpress: 10px; --mb-gap: 8px; }
    .size-large   { --mb-h: 56px; --mb-icon: 24px; --mb-font: 16px; --mb-px: 20px; --mb-rsq: 16px; --mb-rpress: 12px; --mb-gap: 8px; }

    /* ---- shapes ---- */
    .shape-round  { border-radius: calc(var(--mb-h) / 2); }
    .shape-square { border-radius: var(--mb-rsq, 16px); }

    /* M3 Expressive: round and square buttons converge on the same pressed
       shape for their size. The selected resting shape is handled separately
       in index.js, so releasing returns to the correct inverse shape. */
    .touch-target:focus-visible:active .btn,
    .touch-target[data-pressed] .btn,
    .btn.confirming.armed {
      border-radius: var(--mb-rpress, 12px);
    }

    /* A large soft shape with the icon above the text, for the one action of a page. */
    .size-xs, .size-s, .size-m, .size-l, .size-xl { --mb-cookie: 168px; }

    .btn.shape-cookie,
    .touch-target:is(:focus-visible:active, [data-pressed]) .btn.shape-cookie {
      width: var(--mb-cookie, 168px);
      max-width: 100%;
      height: auto;
      aspect-ratio: 1;
      padding: 0 16px;
      gap: 4px;
      border: 0;
      border-radius: 0;
      background: none;
      box-shadow: none;
      overflow: visible;
      --mb-icon: 40px;
      --mb-font: 16px;
      line-height: 24px;
    }

    .shape-cookie > :is(ha-icon, ha-state-icon, .text) {
      position: relative;
    }

    .shape-cookie .text {
      line-height: inherit;
      max-width: 100%;
    }

    .shape-cookie::before {
      display: none;
    }

    .blob {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      fill: var(--mb-surface);
      transition: fill var(--md-sys-motion-default-effects), scale var(--md-sys-motion-expressive-fast-spatial);
    }

    :is(.variant-outlined, .variant-text) .blob {
      fill: color-mix(in srgb, currentColor 12%, transparent);
    }

    /* The state layer, in the color of the text, and a press that moves the shape. */
    @media (hover: hover) {
      .shape-cookie:hover .blob {
        fill: color-mix(in srgb, currentColor 8%, var(--mb-surface));
      }
    }

    .touch-target:is(:focus-visible:active, [data-pressed]) .blob {
      fill: color-mix(in srgb, currentColor 10%, var(--mb-surface));
      scale: 0.94;
    }

    .blob.turn {
      animation: mb-turn 20s linear infinite;
    }

    @keyframes mb-turn {
      to {
        transform: rotate(360deg);
      }
    }

    .touch-target:has(.shape-cookie):focus-visible {
      border-radius: 50%;
    }

    .btn.shape-cookie .commit-fill {
      inset: 8%;
      border-radius: 50%;
    }

    /* ---- much room around the button, see roomy in index.js ---- */
    :host([roomy]) {
      flex-direction: column;
      gap: 24px;
    }

    :host([roomy]) .btn {
      --mb-h: 96px;
      --mb-font: 24px;
      --mb-icon: 32px;
      --mb-rpress: 16px;
      line-height: 32px;
    }

    :host([roomy]) .btn.shape-cookie {
      --mb-cookie: 248px;
      --mb-icon: 56px;
      --mb-font: 24px;
      line-height: 32px;
      gap: 8px;
    }

    .lifted {
      --mdc-icon-size: 56px;
    }

    .lifted + .touch-target :is(ha-icon, ha-state-icon) {
      display: none;
    }

    /* ---- connected (split-button): round outer edge, small inner edge ---- */
    .connected-leading {
      border-radius: calc(var(--mb-h) / 2) var(--mb-rsq, 16px) var(--mb-rsq, 16px) calc(var(--mb-h) / 2);
    }
    .connected-trailing {
      border-radius: var(--mb-rsq, 16px) calc(var(--mb-h) / 2) calc(var(--mb-h) / 2) var(--mb-rsq, 16px);
    }

    /* ---- color roles × variants ----
       Variant (emphasis) and color role (meaning) are independent axes, per the
       M3 expressive button spec. The base declarations below ARE the spec's
       per-variant defaults, straight from the androidx tokens (FilledButton /
       FilledTonalButton / OutlinedButton / TextButton / ElevatedButtonTokens):
       filled reads the ACCENT pair (primary), tonal the CONTAINER pair
       (secondary-container — note the spec's default families deliberately
       differ per variant), outlined/text a NEUTRAL label (on-surface-variant),
       elevated an accent label on surface-container-low. A role-* class then
       repoints all three channels at one family, so role: tertiary or
       role: error colors any variant coherently. */
    /* The --materia-button-* properties let a HOST recolour the default
       channels: a card that draws buttons on its own coloured surface points
       them at that surface's colours, where the theme's containers would
       clash (a grey-purple tonal button on a teal tile). */
    .btn {
      --mb-accent: var(--materia-button-accent, var(--md-sys-color-primary));
      --mb-on-accent: var(--materia-button-on-accent, var(--md-sys-color-on-primary));
      --mb-container: var(--materia-button-container, var(--md-sys-color-secondary-container));
      --mb-on-container: var(--materia-button-on-container, var(--md-sys-color-on-secondary-container));
      --mb-label: var(--materia-button-label, var(--md-sys-color-on-surface-variant, var(--primary-text-color)));
    }
    .role-primary {
      --mb-container: var(--md-sys-color-primary-container);
      --mb-on-container: var(--md-sys-color-on-primary-container);
      --mb-label: var(--md-sys-color-primary);
    }
    .role-secondary {
      --mb-accent: var(--md-sys-color-secondary);
      --mb-on-accent: var(--md-sys-color-on-secondary);
      --mb-label: var(--md-sys-color-secondary);
    }
    .role-tertiary {
      --mb-accent: var(--md-sys-color-tertiary);
      --mb-on-accent: var(--md-sys-color-on-tertiary);
      --mb-container: var(--md-sys-color-tertiary-container);
      --mb-on-container: var(--md-sys-color-on-tertiary-container);
      --mb-label: var(--md-sys-color-tertiary);
    }
    .role-error {
      --mb-accent: var(--md-sys-color-error);
      --mb-on-accent: var(--md-sys-color-on-error);
      --mb-container: var(--md-sys-color-error-container);
      --mb-on-container: var(--md-sys-color-on-error-container);
      --mb-label: var(--md-sys-color-error);
    }

    /* ---- variants ---- */
    /* --mb-ink and --mb-surface: the two colors that a confirm gesture swaps. */
    .variant-filled {
      --mb-ink: var(--mb-on-accent);
      --mb-surface: var(--mb-accent);
      background: var(--mb-accent);
      color: var(--mb-on-accent);
    }
    .variant-tonal {
      --mb-ink: var(--mb-on-container);
      --mb-surface: var(--materia-button-surface, var(--mb-container));
      background: var(--mb-container);
      color: var(--mb-on-container);
    }
    .variant-outlined,
    .variant-text {
      --mb-ink: var(--mb-label);
      --mb-surface: var(--materia-button-surface, var(--ha-card-background, var(--card-background-color)));
    }
    .variant-outlined {
      background: transparent;
      /* Expressive spec: outline-variant, not outline — the border is a shape
         cue, not a second ink. */
      border: 1px solid var(--materia-button-outline, var(--md-sys-color-outline-variant, var(--md-sys-color-outline)));
      color: var(--mb-label);
    }
    .variant-text {
      background: transparent;
      color: var(--mb-label);
    }
    .variant-elevated {
      --mb-ink: var(--mb-accent);
      --mb-surface: var(--md-sys-color-surface-container-low, var(--ha-card-background, var(--card-background-color)));
      background: var(--md-sys-color-surface-container-low, var(--ha-card-background, var(--card-background-color)));
      /* ElevatedButtonTokens.LabelTextColor = Primary — the accent channel. */
      color: var(--mb-accent);
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15);
    }

    /* ---- state layer ---- */
    .btn::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: currentColor;
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--md-sys-motion-fast-effects);
    }
    .btn:hover::before { opacity: 0.08; }
    .touch-target:focus-visible:active .btn::before,
    .touch-target[data-pressed] .btn::before { opacity: 0.1; }

    /* ---- the confirm gesture ----
       The button's OWN surface is the track: a second face, in the swapped
       colors of the button and with the same content, comes in from the
       leading edge. So the label is readable on both parts. It sits inside the
       button's overflow, so it takes whatever corner the shape ladder gave it.

       No transition while ARMED — the face is following a finger, and easing a
       directly-manipulated element makes it feel like it lags the touch. Easing
       comes back only when the gesture is released and the face travels home on
       its own, and it is the standard spring rather than the expressive one:
       it stops at a hard edge inside a clipped box, where an overshoot has
       nowhere to go. Same reasoning materia-drag-confirm documents. */
    .btn .commit-fill {
      position: absolute;
      inset: 0;
      display: inherit;
      flex-direction: inherit;
      align-items: inherit;
      justify-content: inherit;
      gap: inherit;
      padding: inherit;
      box-sizing: border-box;
      background: var(--mb-ink);
      color: var(--mb-surface);
      clip-path: inset(0 calc(100% - var(--mb-p, 0) * 100%) 0 0);
      pointer-events: none;
    }

    .btn.settling .commit-fill {
      transition: clip-path var(--md-sys-motion-standard-fast-spatial);
    }

    .btn .commit-fill.fading {
      opacity: 0;
      transition: opacity var(--md-sys-motion-slow-effects);
    }

    /* A confirm button is never fired by a tap, so it must not advertise one:
       the press state layer would promise something the control does not do. */
    .touch-target:focus-visible:active .btn.confirming::before,
    .touch-target[data-pressed] .btn.confirming::before {
      opacity: 0.08;
    }

    @media (prefers-reduced-motion: reduce) {
      .btn,
      .btn::before,
      .touch-target,
      .btn.settling .commit-fill,
      .blob {
        transition: none;
        animation: none;
      }
    }

    .btn.disabled,
    .btn.unavailable {
      pointer-events: none;
      color: color-mix(in srgb, var(--md-sys-color-on-surface, currentColor) 38%, transparent);
      box-shadow: none;
    }

    .btn.disabled:is(.variant-filled, .variant-tonal, .variant-elevated),
    .btn.unavailable:is(.variant-filled, .variant-tonal, .variant-elevated) {
      background: color-mix(in srgb, var(--md-sys-color-on-surface, currentColor) 12%, transparent);
    }

    .btn.shape-cookie:is(.disabled, .unavailable) {
      background: none;
    }

    :is(.disabled, .unavailable) .blob {
      fill: color-mix(in srgb, var(--md-sys-color-on-surface, currentColor) 12%, transparent);
    }

    .btn.disabled.variant-outlined,
    .btn.unavailable.variant-outlined {
      border-color: color-mix(in srgb, var(--md-sys-color-on-surface, currentColor) 12%, transparent);
    }

    .btn.disabled::before,
    .btn.unavailable::before {
      opacity: 0;
    }
  `,
];
