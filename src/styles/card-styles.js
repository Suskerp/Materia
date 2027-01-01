import { css, unsafeCSS } from "lit";

/** The corners of a card: `px` by itself. In a joined materia-stack, the stack
 *  sets the two corners at the top, at the bottom, at the start or at the end. */
export const corners = (px) =>
  unsafeCSS(["start,top", "end,top", "end,bottom", "start,bottom"].map((corner) => corner.split(",").reduceRight((rest, side) => `var(--materia-corner-${side},${rest})`, `${px}px`)).join(" "));

/** The text sizes of a row. `step` is the size outside a joined materia-stack:
 *  1 (title-medium, body-medium) with room, 0 (title-small, body-small) without,
 *  -1 (label-medium) in a narrow tile. In a joined stack, --materia-row-step gives
 *  all cards the same size. */
export const rowName = (step) => unsafeCSS(`font-size: calc(14px + 2px * var(--materia-row-step, ${step}));
    line-height: calc(20px + 4px * var(--materia-row-step, ${step}));
    letter-spacing: ${step < 0 ? "0.5px" : step ? "0.15px" : "0.1px"};`);
export const rowSecond = (step) => unsafeCSS(`font-size: calc(12px + 2px * var(--materia-row-step, ${step}));
    line-height: calc(16px + 4px * var(--materia-row-step, ${step}));`);

export const haCardReset = css`
  ha-card {
    /* A joined materia-stack: 100%, so cards beside each other are as high as the highest. */
    height: var(--materia-fill, auto);
    background: none;
    box-shadow: none;
    border: none;
    overflow: visible;
  }
`;

export const unavailableStyles = css`
  .container.unavailable,
  ha-card.unavailable,
  .title-row.unavailable,
  .group.unavailable,
  /* .tile was missing, so materia-bar-select's unavailable branch — which puts
     the class on a .tile div — matched NOTHING: no dimming, no grayscale, and
     no pointer-events:none, leaving an unavailable ladder fully interactive. */
  .tile.unavailable {
    /* 0.38 is the M3 disabled-content opacity the rest of the library uses;
       the grayscale is a DELIBERATE extra beyond M3 so unavailability never
       reads as just a dimmer state of the same colour. */
    opacity: 0.38;
    pointer-events: none;
    filter: grayscale(80%);
  }
`;

/** Stable, human-readable loading/empty/error placeholder for data cards. */
export const dataStateStyles = css`
  .data-state {
    min-height: 88px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 18px;
    border-radius: 24px;
    background: var(--ha-card-background, var(--card-background-color));
    color: var(--secondary-text-color, var(--md-sys-color-on-surface-variant));
    font-size: 14px;
    font-weight: 500;
    text-align: center;
  }

  .data-state ha-icon { --mdc-icon-size: 20px; flex: 0 0 auto; }
`;

export const hostStyles = css`
  :host {
    display: block;
    font-family: "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
    /* The DISPLAY voice — hero numerals & titles only, one shout per card. */
    --materia-font-display: "Outfit", "Figtree", var(--ha-font-family, "Roboto"), sans-serif;
    --materia-font-accent: "Fraunces", "Georgia", serif;
  }
`;

export const rowCardStyles = css`
  /* A joined materia-stack sets the corners, and the height of a row. */
  .container {
    position: relative;
    width: 100%;
    height: var(--materia-fill, auto);
    min-height: var(--materia-row-height, 88px);
    background-color: var(--ha-card-background, var(--card-background-color));
    border-radius: ${corners(28)};
    overflow: hidden;
    display: flex;
    align-items: center;
    box-sizing: border-box;
    transition: background-color var(--md-sys-motion-default-effects), color var(--md-sys-motion-default-effects);
    cursor: pointer;
  }

  /* The text starts at the same place as in the rows of a menu and the climate panel. */
  .icon-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    min-height: 42px;
    margin: 6px 3px 6px 7px;
    border-radius: 50%;
    background-color: transparent;
    flex-shrink: 0;
    position: relative;
    z-index: 1;
  }

  .icon-container ha-icon {
    --mdc-icon-size: 24px;
    display: flex;
  }

  .name-container {
    display: flex;
    flex-direction: column;
    justify-content: center;
    flex-grow: 1;
    margin: 0 16px 0 4px;
    overflow: hidden;
    position: relative;
    z-index: 1;
  }

  .name {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .state,
  .subtitle {
    font-weight: normal;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  /* A row without a color of its own: the quiet text color of M3. On a color,
     the second line keeps the full text color: with less, it is hard to read. */
  .neutral :is(.subtitle, .state) {
    color: var(--md-sys-color-on-surface-variant, inherit);
  }

  ha-card {
    container-type: inline-size;
  }

  /* One row of the grid: 56px, as the rows of a menu and the climate panel. */
  .container.one-row {
    min-height: 56px;
  }

  .name {
    font-weight: 500;
    ${rowName(0)}
  }

  .state,
  .subtitle {
    ${rowSecond(0)}
  }

  @container (min-width: 220px) {
    .container:not(:has(.sub-buttons, .bar)) .name {
      ${rowName(1)}
    }

    .container:not(:has(.sub-buttons, .bar)) :is(.state, .subtitle) {
      ${rowSecond(1)}
    }
  }

  /* Unavailable: the icon dims. The name and the word that says so do not. */
  .container.unavailable {
    opacity: 1;
    filter: none;
  }

  /* A row that opens a page or a pop-up still opens it. */
  .container.unavailable.opens {
    pointer-events: auto;
  }

  .container.unavailable :is(.icon-container, .chevron) {
    opacity: 0.38;
  }

  .container.unavailable .state {
    opacity: 1;
    color: var(--md-sys-color-on-surface-variant, inherit);
  }

  /* M3 list trailing icon: 24 px, 16 px from the edge. */
  .chevron {
    --mdc-icon-size: 24px;
    opacity: 0.7;
    margin-inline-end: 16px;
    flex-shrink: 0;
    position: relative;
    z-index: 1;
  }
`;

export const fillBarStyles = css`
  .fill {
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    transition: width var(--md-sys-motion-standard-default-spatial);
    z-index: 0;
  }
`;

export const pillContainerStyles = css`
  .container {
    position: relative;
    width: 100%;
    min-height: 50px;
    background: transparent;
    border-radius: 28px;
    display: flex;
    align-items: center;
    box-sizing: border-box;
  }

  .icon-container {
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 42px;
    min-height: 42px;
    margin: 6px;
    margin-left: 8px;
    border-radius: 50%;
    background-color: var(--ha-card-background, var(--card-background-color));
    flex-shrink: 0;
  }

  .icon-container ha-icon {
    --mdc-icon-size: 24px;
    display: flex;
  }

  .name-container {
    display: flex;
    line-height: 18px;
    flex-direction: column;
    justify-content: center;
    flex-grow: 1;
    margin: 0 16px 0 4px;
    overflow: hidden;
  }

  .name {
    font-size: 13px;
    font-weight: 600;
    white-space: nowrap;
  }

  .state {
    font-size: 12px;
    font-weight: normal;
    opacity: 0.7;
    white-space: nowrap;
  }
`;

export const m3StateLayer = css`
  button {
    position: relative;
    overflow: hidden;
  }

  button::before {
    content: "";
    position: absolute;
    inset: 0;
    background: currentColor;
    opacity: 0;
    pointer-events: none;
    transition: opacity var(--md-sys-motion-fast-effects);
  }

  button:hover::before {
    opacity: 0.08;
  }

  button:active::before,
  button[data-pressed]::before {
    opacity: 0.12;
  }
`;
