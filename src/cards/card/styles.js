import { css } from "lit";
import { corners, pressable } from "../../styles/card-styles.js";

export const styles = css`
  ${pressable(".container.tap")}
  /* The mouse is on a button in the card, and that button shows its own response. */
  .container.tap:has(.sub-btn:hover)::after {
    opacity: 0;
  }

  /* Artwork in the icon slot. Sized to fill .icon-container's own 42px
     footprint exactly (see rowCardStyles) so a row that switches between icon
     and thumbnail never changes height — it's a same-box swap, not a layout
     change. The surface-tint background-color is the same "nothing decoded
     yet" placeholder materia-media uses for its art tile. */
  .thumb {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background-color: transparent;
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: 1;
  }

  .thumb-wrap {
    position: relative;
    width: 42px;
    height: 42px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    background-color: var(--md-sys-color-surface-container-highest, var(--md-sys-color-surface-variant, rgba(127, 127, 127, 0.2)));
  }

  .thumb-wrap .thumb-fallback {
    position: relative;
    z-index: 0;
  }

  .container.slider-active {
    touch-action: pan-y pinch-zoom;
    overscroll-behavior: contain;
    -webkit-user-select: none;
    user-select: none;
  }

  .container.is-dragging {
    touch-action: none;
  }

  .container.is-dragging .fill {
    transition: none !important;
  }

  .name-line {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }

  .value {
    font-size: 12px;
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .bar {
    display: grid;
    gap: 2px;
    height: 8px;
    margin: 6px 0 2px;
    grid-template: 8px / 1fr 4px 1fr;
    /* M3 uses secondary-container. In a light theme that is almost the color of
       a filled card. The track takes a tint of the active color instead. */
    --bar-track: color-mix(in srgb, var(--md-sys-color-primary, currentColor) 22%, transparent);
    --bar-fill: var(--md-sys-color-primary, var(--primary-color));
  }

  .bar.unknown {
    border-radius: 4px;
    background: var(--md-sys-color-outline-variant, color-mix(in srgb, currentColor 18%, transparent));
  }

  .bar-half {
    display: flex;
    gap: 2px;
    min-width: 0;
  }

  .bar-half.from {
    flex-direction: row-reverse;
  }

  .bar-half.from .bar-fill {
    background: var(--md-sys-color-tertiary, var(--accent-color));
  }

  /* The ends that face each other are almost straight, as on M3's slider. */
  .bar-fill,
  .bar-track {
    min-width: 8px;
    border-radius: 2px;
  }

  .bar-half.from > :last-child {
    border-radius: 4px 2px 2px 4px;
  }

  .bar-half.to > :last-child {
    border-radius: 2px 4px 4px 2px;
  }

  .bar-fill {
    flex: 0 1 0;
    background: var(--bar-fill);
    transition: flex-basis var(--md-sys-motion-default-effects);
  }

  .bar-track {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    flex: 1 1 0;
    background: var(--bar-track);
  }

  .bar-half.from .bar-track {
    justify-content: flex-start;
  }

  .bar-track::after {
    content: "";
    width: 4px;
    height: 4px;
    margin: 0 2px;
    border-radius: 2px;
    background: var(--bar-fill);
  }

  .bar-zero {
    height: 12px;
    margin-top: -2px;
    border-radius: 2px;
    background: currentColor;
  }

  @media (prefers-reduced-motion: reduce) {
    .bar-fill {
      transition: none;
    }
  }

  .sub-buttons {
    display: flex;
    align-items: center;
    margin-right: 2px;
    position: relative;
    z-index: 3;
  }

  /* Sub-buttons drawn with Materia's own button (label, toggle, cycle, group). */
  .sub-buttons.rich {
    gap: 8px;
    margin-right: 14px;
  }

  .sub-m3 {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  /* Buttons on the tile take the tile's own colours: tonal is a tint of its
     text colour, so it sits on any surface, coloured or neutral. */
  .sub-m3 materia-button {
    --materia-button-container: color-mix(in srgb, currentColor 14%, transparent);
    --materia-button-on-container: currentColor;
    --materia-button-label: currentColor;
    --materia-button-surface: var(--mx-tile-bg, var(--ha-card-background, var(--card-background-color)));
  }

  /* On an active (coloured) tile a filled button inverts the tile's pair
     instead of bringing in the theme's primary, which can clash with it. */
  .sub-m3.active materia-button {
    --materia-button-accent: var(--mx-tile-fg);
    --materia-button-on-accent: var(--mx-tile-bg);
  }

  /* A button group's buttons: each as wide as its touch target, 2 px apart. */
  .sub-m3 materia-button.joined {
    flex: none;
  }

  .sub-m3 materia-button.joined.icon {
    width: 48px;
  }

  /* The size of a touch target. It does not make the card higher. */
  .sub-btn {
    width: 48px;
    height: 48px;
    margin-block: -6px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: currentColor;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    transition: background-color var(--md-sys-motion-fast-effects);
  }

  .sub-btn ha-icon {
    --mdc-icon-size: 20px;
    display: flex;
  }

  .sub-btn:hover {
    background: color-mix(in srgb, currentColor 8%, transparent);
  }

  .sub-btn:focus-visible:active,
  .sub-btn[data-pressed] {
    background: color-mix(in srgb, currentColor 14%, transparent);
  }

  /* With cards below it. The row fills the height, and the cards keep theirs. */
  :host([unfolds]) {
    --unfold-outer: 28px;
    display: flex;
    flex-direction: column;
  }

  :host([unfolds]) ha-card {
    flex: 1 0 auto;
    height: auto;
  }

  /* The corners at the arrow stay small while the row is pressed. */
  :host([unfolds]) .container.tap:is([data-pressed], :where(:focus-visible):active) {
    border-start-end-radius: 4px;
    border-end-end-radius: 4px;
  }

  .collapsible {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--md-sys-motion-standard-default-spatial);
    overflow: hidden;
  }

  .collapsible.expanded {
    grid-template-rows: 1fr;
  }

  .collapsible-inner {
    overflow: hidden;
  }

  @media (prefers-reduced-motion: reduce) {
    .collapsible {
      transition: none;
    }
  }
`;
