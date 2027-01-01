import { attachedKind } from "../../primitives/unfold.js";
import { corners } from "../../styles/card-styles.js";
import { LitElement, html, css, nothing } from "lit";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { conditionsMet } from "../../utils/conditions.js";
import { loadEditors } from "../../utils/load-editors.js";

/**
 * materia-stack — cards in a row or a column that FILL the space they get.
 * HA's own stacks size to their content; inside a panel or a mixer that leaves
 * a vertical slider at its minimum. Here the children stretch:
 *
 *   direction: row      — equal columns, each as tall as the stack (a mixer)
 *   direction: column   — stacked; `grow` (index, default the last card) takes
 *                         the remaining height
 *   gap: 16             — px between cards
 *   joined: true        — one connected group: 2 px between the cards, 4 px
 *                         corners inside and 28 px outside. Each card gets the
 *                         corners of its place as --materia-corner-top, -bottom,
 *                         -start and -end. A joined stack inside a joined stack
 *                         keeps the corners of its own place.
 *   columns: 2          — for a joined column: cards beside each other. The
 *                         cards of a last row that is not full share the width.
 *
 * A card with `visibility` shows only while its conditions are true. A card
 * that is not visible has no place in the group.
 */

/** Whether a card shows now. */
const visible = (card, hass) => !card?.visibility?.length || conditionsMet(card.visibility, hass);

/** Whether a joined stack, or a joined stack inside it, has cards beside each other. */
function hasPairs(config, hass) {
  if (config?.type !== "custom:materia-stack" || config.joined !== true) return false;
  const cards = (config.cards ?? []).filter((card) => visible(card, hass));
  return (cards.length > 1 && (config.direction === "row" || columnsOf(config) > 1)) || cards.some((card) => hasPairs(card, hass));
}

const columnsOf = (config) => Math.max(1, Math.round(Number(config.columns)) || 1);

const INSIDE = "4px";
const SIDES = ["top", "bottom", "start", "end"];

/** For each of `n` cards in `columns`: the corners of its place, and its width in `tracks`.
 *  A side on the outside of the group has no value here. */
export function places(n, columns) {
  const rest = n % columns;
  const tracks = n < columns ? n : columns * (rest || 1);
  const full = n - (rest || Math.min(columns, n));
  return {
    tracks,
    cards: Array.from({ length: n }, (_, i) => {
      const last = i >= full;
      const inRow = last ? n - full : columns;
      const col = last ? i - full : i % columns;
      return {
        span: tracks / inRow,
        top: i < columns ? undefined : INSIDE,
        bottom: last ? undefined : INSIDE,
        start: col ? INSIDE : undefined,
        end: col < inRow - 1 ? INSIDE : undefined,
      };
    }),
  };
}

class MateriaStack extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    preview: { type: Boolean },
    _cards: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      height: 100%;
      --stack-step: var(--materia-row-step, 1);
    }
    :host([hidden]) {
      display: none;
    }
    .stack {
      display: flex;
      height: 100%;
      min-height: 0;
      box-sizing: border-box;
      /* The corners of the place of this stack in another joined stack. */
      --stack-top: var(--materia-corner-top, 28px);
      --stack-bottom: var(--materia-corner-bottom, 28px);
      --stack-start: var(--materia-corner-start);
      --stack-end: var(--materia-corner-end);
      --materia-row-height: initial;
      --materia-row-step: initial;
      --materia-fill: initial;
      --materia-tile-ratio: initial;
      --materia-tile-height: initial;
      --materia-tile-pad: initial;
    }
    .stack > .off {
      display: none;
    }
    .stack:not(.joined) > * {
      --materia-corner-top: initial;
      --materia-corner-bottom: initial;
      --materia-corner-start: initial;
      --materia-corner-end: initial;
    }
    .stack.column {
      flex-direction: column;
    }
    .stack.row > * {
      flex: 1 1 0;
      min-width: 0;
    }
    .stack.column > * {
      flex: none;
    }
    .stack.column > .grow {
      flex: 1 1 auto;
      /* Never smaller than its content: the space around the stack scrolls. */
      min-height: auto;
    }
    .stack.joined {
      display: grid;
      --materia-row-height: 56px;
      --materia-fill: 100%;
      /* A tile: as high as two rows of the grid. */
      --materia-tile-ratio: auto;
      --materia-tile-height: 120px;
      --materia-tile-pad: 12px;
    }
    .stack.column.joined {
      align-content: start;
    }
    .stack.joined > * {
      height: auto;
      min-width: 0;
    }
    /* A card of Home Assistant or another maker has no corners of its own to read. */
    .stack.joined > .surface {
      --ha-card-border-radius: ${corners(28)};
    }
  `;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-stack-editor");
  }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    const light = ids.find((e) => e.startsWith("light.")), sensor = ids.find((e) => e.startsWith("sensor."));
    return { cards: [light, sensor].filter(Boolean).map((entity) => ({ type: "tile", entity })) };
  }

  setConfig(config) {
    if (!Array.isArray(config.cards)) throw new Error("cards is required");
    this.config = { direction: "column", gap: 16, ...config };
    const sig = JSON.stringify(config.cards);
    if (sig !== this.__sig) {
      this.__sig = sig;
      this._build();
    }
  }

  _edited = new EditedCard(this, () => (this._cards ?? []).map((el, i) => [el, ["cards", i]]));

  _build() {
    const sig = this.__sig;
    updateCards(this, this._cards, this.config.cards, (els) => {
      if (sig === this.__sig) this._cards = els;
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("card-visibility-changed", this._onCardVisibility);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("card-visibility-changed", this._onCardVisibility);
  }

  /** A card inside hides or shows itself. */
  _onCardVisibility = (e) => {
    if (e.composedPath()[0] !== this) this.requestUpdate();
  };

  updated(changed) {
    if (changed.has("hass") && this.hass && this._cards) for (const el of this._cards) el.hass = this.hass;
    const empty = !!this._cards?.length && !this._shown.length;
    if (empty === this.hidden) return;
    this.hidden = empty;
    this.dispatchEvent(new Event("card-visibility-changed", { bubbles: true, composed: true }));
  }

  /** The cards that have a place now. The preview of the editor shows them all. */
  get _shown() {
    return (this._cards ?? []).filter((el, i) => {
      return this.preview || (!el.hidden && visible(this.config.cards[i], this.hass));
    });
  }

  /** Gives each card the corners and the width of its place. Returns the number of tracks. */
  _join(cards, columns) {
    const { tracks, cards: list } = places(cards.length, columns);
    cards.forEach((el, i) => {
      el.style.gridColumn = `span ${list[i].span}`;
      for (const side of SIDES) el.style.setProperty(`--materia-corner-${side}`, list[i][side] ?? `var(--stack-${side})`);
    });
    return tracks;
  }

  render() {
    if (!this.config) return nothing;
    const row = this.config.direction === "row";
    const cards = this._cards ?? [];
    const shown = this._shown;
    const joined = this.config.joined === true;
    const grow = joined || row ? null : Number.isInteger(this.config.grow) ? cards[this.config.grow] : shown.at(-1);
    cards.forEach((el, i) => {
      el.classList.toggle("off", !shown.includes(el));
      el.classList.toggle("grow", el === grow);
      el.classList.toggle("surface", joined && attachedKind(this.config.cards[i]) === "surface");
      if (!joined) for (const name of ["grid-column", ...SIDES.map((side) => `--materia-corner-${side}`)]) el.style.removeProperty(name);
    });
    // All names in a group have one size: the small one, when two cards are beside each other.
    const small = hasPairs({ ...this.config, type: "custom:materia-stack", cards: this.config.cards.filter((_, i) => shown.includes(cards[i])) }, this.hass);
    const tracks = joined && shown.length ? this._join(shown, row ? shown.length : columnsOf(this.config)) : 1;
    return html`<div
      class="stack ${row ? "row" : "column"} ${joined ? "joined" : ""}"
      style="gap:${joined ? 2 : Number(this.config.gap)}px;${joined ? `grid-template-columns:repeat(${tracks},minmax(0,1fr));--materia-row-step:${small ? 0 : "var(--stack-step)"};` : ""}"
    >${cards}</div>`;
  }

  getCardSize() {
    const sizes = (this._cards ? this._shown : []).map((el) => el.getCardSize?.() ?? 1);
    if (!sizes.length) return 1;
    if (this.config.direction === "row") return Math.max(...sizes);
    const columns = this.config.joined === true ? columnsOf(this.config) : 1;
    return sizes.reduce((sum, _, i) => (i % columns ? sum : sum + Math.max(...sizes.slice(i, i + columns))), 0);
  }

  getGridOptions() {
    return { columns: "full", rows: "auto" };
  }
}

customElements.define("materia-stack", MateriaStack);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-stack",
  name: "Materia Stack",
  description: "Cards in a row or column that fill the available space (mixers, panels).",
  preview: true,
});
