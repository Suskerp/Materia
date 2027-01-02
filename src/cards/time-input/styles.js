import { css } from "lit";
import { corners, rowName } from "../../styles/card-styles.js";

export const styles = css`
  .field {
    position: relative;
    box-sizing: border-box;
    height: var(--materia-fill, auto);
    min-height: 64px;
    width: 100%;
    padding: 10px 16px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 16px;
    row-gap: 2px;
    border-radius: ${corners(20)};
    background: var(--md-sys-color-surface-container-high, var(--ha-card-background));
    color: var(--md-sys-color-on-surface, var(--primary-text-color));
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--md-sys-motion-fast-effects),
      border-radius var(--md-sys-motion-expressive-fast-spatial);
  }

  .field:hover {
    background: var(--md-sys-color-surface-container-highest, var(--ha-card-background));
  }

  /* Pressed: a 10% state layer and slightly tighter corners. */
  .field::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--md-sys-motion-fast-effects);
  }

  .field:focus-visible:active::after,
  .field[data-pressed]::after {
    opacity: 0.1;
  }

  .field:focus-visible:active,
  .field[data-pressed] {
    border-radius: 12px;
  }

  /* The label keeps its one line; when label and value don't fit side by
     side, the value wraps under it instead of being drawn over it. */
  .field > span {
    flex: 1 0 auto;
    max-width: 100%;
    font-weight: 500;
    ${rowName}
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* The value looks like a button: M3 tonal, size S (40 px, full corners). Its
     text is label-large, the size of the name. */
  .value,
  .field > .unset {
    box-sizing: border-box;
    flex: 0 1 auto;
    min-width: 0;
    max-width: 100%;
    height: 40px;
    margin-inline-start: auto;
    padding-inline: 16px;
    display: flex;
    align-items: center;
    column-gap: 8px;
    border-radius: 20px;
    background: var(--md-sys-color-secondary-container, var(--secondary-background-color));
    color: var(--md-sys-color-on-secondary-container, var(--primary-text-color));
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    letter-spacing: 0.1px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    --mdc-icon-size: 20px;
  }

  input {
    /* Android draws date inputs as its own outlined box with an arrow and a
       wide fixed width: no native look, and only as wide as the value. */
    -webkit-appearance: none;
    appearance: none;
    field-sizing: content;
    flex: 0 1 auto;
    max-width: 100%;
    min-width: 5ch;
    min-height: 0;
    padding: 0;
    border: 0;
    outline: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    letter-spacing: inherit;
    text-align: center;
    color-scheme: light dark;
    cursor: pointer;
  }

  input.datetime,
  input.date {
    min-width: 0;
  }

  /* A passed date-time: "Not set" in its place; the input stays (invisible)
     so a tap still opens the picker. */
  .clear {
    /* Above the invisible input that covers the row. */
    position: relative;
    z-index: 1;
    flex: none;
    width: 40px;
    height: 40px;
    margin-inline-end: -16px;
    border: 0;
    border-radius: 20px;
    background: transparent;
    color: inherit;
    display: grid;
    place-items: center;
    cursor: pointer;
    --mdc-icon-size: 20px;
    transition:
      background-color var(--md-sys-motion-fast-effects),
      border-radius var(--md-sys-motion-expressive-fast-spatial);
  }
  .clear:hover {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  .clear:focus-visible:active,
  .clear[data-pressed] {
    background: color-mix(in srgb, currentColor 10%, transparent);
    border-radius: 12px;
  }

  /* Not set: the (invisible) input covers the whole row, so a tap lands on the
     real field and every browser, Safari included, opens its own picker. */
  input.hidden {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    min-width: 0;
    opacity: 0;
    cursor: pointer;
  }

  .field:has(input:focus-visible) :is(.value, .unset) {
    outline: 3px solid var(--md-sys-color-secondary, var(--primary-color));
    outline-offset: 2px;
  }

  input::selection {
    background: var(--md-sys-color-primary, var(--primary-color));
    color: var(--md-sys-color-on-primary, #fff);
  }

  input::-webkit-calendar-picker-indicator,
  input::-webkit-inner-spin-button,
  input::-webkit-clear-button {
    display: none;
    -webkit-appearance: none;
  }

  .unavailable {
    opacity: 0.38;
    cursor: default;
  }
`;
