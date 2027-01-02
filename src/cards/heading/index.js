import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";
import { pressKey } from "../../utils/press-key.js";

/**
 * Section heading (materia-heading) — the native heading card in the family's
 * own voice. HA's heading renders Roboto at its own scale, which is the one
 * line of foreign typography left on an otherwise Materia page; this is the
 * same slot in the display face the mocks actually draw section titles in.
 *
 * `secondary` is a templatable right-aligned meta line — the mocks use that
 * corner for live summaries ("2 rooms · ~24 min"), which the native card has
 * no slot for.
 */
class MateriaHeading extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".row.tappable");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedSecondary: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-heading-editor");
  }

  static getStubConfig(hass) {
    return { heading: t("stub_heading", hass) };
  }

  setConfig(config) {
    this.config = { ...config };
  }

  updated(changed) {
    if (changed.has("hass") && this.hass) {
      this._resolveField("secondary", "_resolvedSecondary");
    }
  }

  get _secondary() {
    const raw = this.config.secondary;
    if (raw == null) return null;
    if (this._templatePending("secondary", "_resolvedSecondary")) return BLANK;
    const v = this._isTemplate(raw) ? this._resolvedSecondary : raw;
    const t = v == null ? "" : String(v).trim();
    return t.length ? t : null;
  }

  render() {
    if (!this.config) return html``;
    const sub = this.config.heading_style === "subtitle";
    const secondary = this._secondary;
    const tappable = !!this.config.tap_action;
    // Less wide than the section: another card, such as a button, can be beside it.
    const beside = this.config.grid_options?.columns < 12;

    const open = tappable ? () => this._handleAction(this.config.tap_action) : undefined;
    return html`
      <ha-card>
        <div
          class="row ${beside ? "beside" : ""} ${sub ? "subtitle" : ""} ${tappable ? "tappable" : ""}"
          role=${tappable ? "button" : nothing}
          tabindex=${tappable ? "0" : nothing}
          @click=${open}
          @keydown=${open && pressKey(open)}
        >
          ${this.config.icon ? html`<ha-icon .icon=${this.config.icon}></ha-icon>` : nothing}
          <span class="title">${this.config.heading ?? ""}</span>
          <span class="spacer"></span>
          ${secondary ? html`<span class="secondary">${secondary}</span>` : nothing}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-heading", MateriaHeading);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-heading",
  name: "Materia Heading",
  description: "Section heading in the family's display voice, with a templatable right-aligned meta line.",
  preview: true,
});
