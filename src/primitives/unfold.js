import { css, html } from "lit";
import { t } from "../utils/i18n.js";

/* The sign that a materia-card with cards opens: the trailing segment of an M3 split button.
   Open, the cards below are separate cards. */

/** The segment with the arrow. `name` is the name of the row. */
export const unfoldButton = ({ open, name, hass, onClick }) => html`<button
  type="button"
  class="unfold ${open ? "open" : ""}"
  aria-expanded=${open ? "true" : "false"}
  aria-label="${name}: ${t(open ? "expander_collapse" : "expander_expand", hass)}"
  @click=${onClick}
><ha-icon icon="mdi:chevron-down"></ha-icon></button>`;

/* The rows of Materia that read their corners (see `corners` in card-styles.js). */
const ROWS = new Set(["card", "switch", "expander"].map((name) => `custom:materia-${name}`));

/** What a card in a joined list is:
 *  - `row`: a row of Materia, a part of the list itself. `clear`: it has no surface of its own
 *  - `surface`: a card of Home Assistant or another maker, with the corners of its place
 *  - `plain`: all others. It has no surface of its own, or a shape of its own. */
export function attachedKind({ type = "", flat, color, text_only: text } = {}) {
  if (ROWS.has(type)) return flat || color === "transparent" ? "row clear" : "row";
  return type.startsWith("custom:materia-") || type === "heading" || text ? "plain" : "surface";
}

/** The host sets `--unfold-outer` (the corners of the row) and `--unfold-bg` (its color). */
export const unfoldStyles = css`
  /* A row inside another list takes the corners of its place there. */
  .unfold-head {
    --unfold-top: var(--materia-corner-top, var(--unfold-outer));
    --unfold-end: var(--materia-corner-bottom, var(--unfold-outer));
    --unfold-end-left: var(--materia-corner-start, var(--unfold-end));
    --unfold-end-right: var(--materia-corner-end, var(--unfold-end));
  }

  .unfold-head {
    display: flex;
    gap: 2px;
  }

  /* Separate cards, each with its own corners. */
  .unfold-body {
    display: grid;
    gap: 8px;
    padding: 8px 0 4px;
  }

  .unfold-body > * {
    min-width: 0;
    --materia-corner-top: initial;
    --materia-corner-bottom: initial;
    --materia-corner-start: initial;
    --materia-corner-end: initial;
  }

  .unfold-main {
    flex: 1;
    min-width: 0;
    border-radius: var(--materia-corner-start, var(--unfold-top)) var(--materia-corner-end, var(--unfold-top)) var(--unfold-end-right) var(--unfold-end-left);
    transition: border-radius var(--md-sys-motion-expressive-fast-spatial);
  }

  .unfold-main:not(:last-child) {
    border-start-end-radius: 4px;
    border-end-end-radius: 4px;
  }

  .unfold {
    position: relative;
    flex: none;
    width: 48px;
    padding: 0;
    border: 0;
    border-radius: 4px;
    border-start-end-radius: var(--materia-corner-end, var(--unfold-top));
    border-end-end-radius: var(--unfold-end-right);
    background: var(--unfold-bg);
    color: inherit;
    display: grid;
    place-items: center;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition:
      border-radius var(--md-sys-motion-expressive-fast-spatial),
      background-color var(--md-sys-motion-fast-effects),
      color var(--md-sys-motion-fast-effects);
  }

  .unfold:is(:where(:focus-visible):active, [data-pressed]) {
    border-start-start-radius: 12px;
    border-end-start-radius: 12px;
  }

  /* Open: fully round, half the width. */
  .unfold.open {
    border-radius: 24px;
    background: var(--md-sys-color-secondary-container);
    color: var(--md-sys-color-on-secondary-container);
  }

  .unfold::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: currentColor;
    opacity: 0;
    transition: opacity var(--md-sys-motion-fast-effects);
  }

  @media (hover: hover) {
    .unfold:hover::before {
      opacity: 0.08;
    }
  }

  .unfold:is(:where(:focus-visible):active, [data-pressed])::before {
    opacity: 0.1;
  }

  .unfold:focus-visible {
    outline: 3px solid var(--md-sys-color-secondary, currentColor);
    outline-offset: 2px;
    z-index: 1;
  }

  .unfold ha-icon {
    --mdc-icon-size: 26px;
    display: flex;
    transition: transform var(--md-sys-motion-standard-fast-spatial);
  }

  .unfold.open ha-icon {
    transform: rotate(180deg);
  }

  @media (prefers-reduced-motion: reduce) {
    .unfold-main,
    .unfold,
    .unfold::before,
    .unfold ha-icon {
      transition: none;
    }
  }
`;
