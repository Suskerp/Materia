import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import "../../utils/card-list-editor.js";

/** `grow` is a 0-based card index; the editor shows card numbers from 1. */
class MateriaStackEditor extends SmartEditorBase {
  _formData() {
    const c = { direction: "column", gap: 16, joined: false, columns: 1, ...this._config };
    if (Number.isInteger(c.grow)) c.grow += 1;
    return c;
  }

  _setField(name, value) {
    if (name === "grow" && typeof value === "number") value = Math.max(0, Math.round(value) - 1);
    super._setField(name, value);
  }

  get _joined() {
    return this._config?.joined === true;
  }

  get _sections() {
    return [
      {
        title: "ed_layout",
        icon: "mdi:view-split-horizontal",
        fields: [
          choiceField(this, {
            name: "direction",
            label: "ed_ly_cards",
            options: [["column", "ed_ly_below"], ["row", "ed_ly_beside"]],
            write: (value) => this._setField("direction", value),
          }),
          { name: "joined", label: "ed_ly_joined", selector: { boolean: {} } },
          ...(this._joined && this._config?.direction !== "row"
            ? [{ name: "columns", label: "ed_ly_columns", sub: true, selector: { number: { min: 1, max: 4, mode: "box" } } }]
            : []),
          ...(this._joined ? [] : [{ name: "gap", label: "ed_ph_gap", selector: { number: { min: 0, max: 64, mode: "box", unit_of_measurement: "px" } } }]),
          ...(this._config?.direction === "row" || this._joined
            ? []
            : [{ name: "grow", label: "ed_ly_grow", helper: "ed_ly_grow_help", selector: { number: { min: 1, max: 20, mode: "box" } } }]),
        ],
      },
    ];
  }

  _renderExtra() {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${Array.isArray(this._config.cards) ? this._config.cards : []}
      .label=${t("ed_cards", this.hass)}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit({ ...this._config, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-stack-editor", MateriaStackEditor);
