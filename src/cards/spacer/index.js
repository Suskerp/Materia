import { LitElement, html, css } from "lit";
import { loadEditors } from "../../utils/load-editors.js";
import { DEFAULT_HEIGHT, ownHeight, spacerHeight } from "./size.js";

/**
 * Empty space of an exact height (materia-spacer).
 *
 * In a section it is simply that tall. In a sections view's header (the text
 * slot above the badges) Home Assistant gives the slot a minimum height and
 * adds padding and a gap around it, so a small card there changes nothing.
 * There the spacer lifts that minimum and counts the padding and gap in:
 * `height` is the whole empty space above the badges.
 *
 * The header slot is Home Assistant's internal markup (.heading inside
 * hui-view-header). If it ever changes, the spacer is just a block again.
 */
class MateriaSpacer extends LitElement {
  static properties = {
    hass: { attribute: false },
    preview: { type: Boolean, reflect: true },
    config: { state: true },
  };

  static styles = css`
    :host {
      display: block;
      box-sizing: border-box;
    }
    :host([preview]) {
      min-height: 24px;
      border: 1px dashed var(--md-sys-color-outline-variant, var(--divider-color));
      border-radius: 8px;
    }
  `;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-spacer-editor");
  }

  static getStubConfig() {
    return { height: DEFAULT_HEIGHT };
  }

  setConfig(config) {
    this.config = { ...config };
  }

  // hass arrives on every state change; an empty block has nothing to redraw.
  shouldUpdate(changed) {
    return changed.has("config") || changed.has("preview");
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.hasUpdated) this._size();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._releaseSlot();
  }

  updated() {
    this._size();
  }

  /** The view header's text slot this card sits in, or null anywhere else. */
  _headerSlot() {
    for (let node = this.parentNode; node; node = node.parentNode ?? node.host) {
      if (node.classList?.contains("heading") && node.getRootNode().host?.localName === "hui-view-header") return node;
    }
    return null;
  }

  _releaseSlot() {
    this._resize?.disconnect();
    this._resize = null;
    this._slotEl?.style.removeProperty("min-height");
    this._slotEl = null;
  }

  _size() {
    if (!this.config) return;
    const slot = this.preview ? null : this._headerSlot();
    if (slot !== this._slotEl) this._releaseSlot();
    if (slot && !this._slotEl) {
      this._slotEl = slot;
      slot.style.minHeight = "0";
      // On a fresh page load the header's padding and gap settle after the
      // card is in place; measuring once would keep the early values.
      this._resize = new ResizeObserver(() => this._measure());
      this._resize.observe(slot.getRootNode().host, { box: "border-box" });
      if (slot.parentElement) this._resize.observe(slot.parentElement, { box: "border-box" });
    }
    this._measure();
  }

  _measure() {
    let surrounding = 0;
    if (this._slotEl) {
      const layout = this._slotEl.parentElement;
      const px = (value) => parseFloat(value) || 0;
      surrounding = px(getComputedStyle(this._slotEl.getRootNode().host).paddingTop);
      if (layout?.classList.contains("has-badges")) surrounding += px(getComputedStyle(layout).rowGap);
    }
    const height = `${ownHeight(spacerHeight(this.config.height), surrounding)}px`;
    if (this.style.height !== height) this.style.height = height;
  }

  render() {
    return html``;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return Math.max(1, Math.ceil(spacerHeight(this.config?.height) / 50));
  }
}

customElements.define("materia-spacer", MateriaSpacer);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-spacer",
  name: "Materia Spacer",
  description: "Empty space of an exact height, in a section or above the badges.",
  preview: false,
});
