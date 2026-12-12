import { css } from "lit";

export const styles = css`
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

  .sub-buttons {
    display: flex;
    align-items: center;
    gap: 2px;
    margin-right: 8px;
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

  .sub-btn {
    width: 36px;
    height: 36px;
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

  .sub-btn:active,
  .sub-btn[data-pressed] {
    background: color-mix(in srgb, currentColor 14%, transparent);
  }
`;
