import { LitElement, html, css, nothing } from "lit";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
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
 *                         corners inside and 28 px outside. The cards read the
 *                         corners from --materia-corner-top, -bottom, -start
 *                         and -end. A joined row in a joined column keeps the
 *                         corners of its place in that column.
 */
class MateriaStack extends LitElement {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _cards: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      height: 100%;
    }
    .stack {
      display: flex;
      height: 100%;
      min-height: 0;
      box-sizing: border-box;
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
    .stack > * {
      --materia-corner-start: initial;
      --materia-corner-end: initial;
    }
    .stack:not(.joined) > * {
      --materia-corner-top: initial;
      --materia-corner-bottom: initial;
      --materia-row-height: initial;
      --materia-row-step: initial;
    }
    .stack.joined > * {
      --materia-row-height: 56px;
      --materia-row-step: 1;
    }
    .stack.column.joined > * {
      height: auto;
    }
    .stack.column.joined > :not(:first-child) {
      --materia-corner-top: 4px;
    }
    .stack.column.joined > :not(:last-child) {
      --materia-corner-bottom: 4px;
    }
    .stack.column.joined > :first-child {
      --materia-corner-top: 28px;
    }
    .stack.column.joined > :last-child {
      --materia-corner-bottom: 28px;
    }
    .stack.row.joined > :not(:first-child) {
      --materia-corner-start: 4px;
    }
    .stack.row.joined > :not(:last-child) {
      --materia-corner-end: 4px;
    }
    .stack.column > .grow {
      flex: 1 1 auto;
      /* Never smaller than its content: the space around the stack scrolls. */
      min-height: auto;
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

  updated(changed) {
    if (changed.has("hass") && this.hass && this._cards) for (const el of this._cards) el.hass = this.hass;
  }

  render() {
    if (!this.config) return nothing;
    const row = this.config.direction === "row";
    const cards = this._cards ?? [];
    const joined = this.config.joined === true;
    const grow = joined ? -1 : Number.isInteger(this.config.grow) ? this.config.grow : cards.length - 1;
    if (!row) cards.forEach((el, i) => el.classList.toggle("grow", i === grow));
    return html`<div class="stack ${row ? "row" : "column"} ${joined ? "joined" : ""}" style="gap:${joined ? 2 : Number(this.config.gap)}px;">${cards}</div>`;
  }

  getCardSize() {
    const sizes = (this._cards ?? []).map((el) => el.getCardSize?.() ?? 1);
    if (!sizes.length) return 1;
    return this.config?.direction === "row" ? Math.max(...sizes) : sizes.reduce((a, b) => a + b, 0);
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
