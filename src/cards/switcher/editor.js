import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { groupSize, option } from "../../elements/button/fields.js";
import { t } from "../../utils/i18n.js";
import "../../utils/media-editors.js";
import "../../utils/card-list-editor.js";

/** An item form result; empty name / value are dropped, the card and other keys kept. */
const itemFromForm = (old, value) => {
  const next = { ...old, ...value };
  for (const k of ["name", "value"]) if (next[k] === "" || next[k] == null) delete next[k];
  return next;
};

/** The connected bar does not show the value. */
const NAME = { name: "name", helper: "ed_sw_template_help", selector: { text: {} } };
const SCHEMA = [NAME, { name: "value", label: "ed_sw_value", helper: "ed_sw_template_help", selector: { text: {} } }];
const CONNECTED_SCHEMA = [NAME];

class MateriaSwitcherEditor extends SmartEditorBase {
  _formData() {
    return { bar: "tabs", size: "s", ...this._config };
  }

  get _sections() {
    const { bar, remember } = this._config ?? {};
    return [
      {
        title: "e_behavior",
        icon: "mdi:history",
        fields: [
          { name: "remember", label: "ed_sw_remember", selector: { boolean: {} } },
          ...(remember ? [{ name: "key", label: "ed_sw_key", helper: "ed_sw_key_help", required: true, sub: true, selector: { text: {} } }] : []),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          option(this, "bar", "ed_switcher_bar", [["tabs", "ed_switcher_tabs"], ["connected", "ed_sw_buttons"]]),
          ...(bar === "connected" ? [{ ...groupSize(this), sub: true }] : []),
        ],
      },
      { title: "e_advanced", fields: [{ name: "name", label: "ed_btn_reader", selector: { text: {} } }] },
    ];
  }

  _renderExtra() {
    const h = this.hass;
    return html`<materia-item-list-editor
      min="1"
      .hass=${h}
      .items=${Array.isArray(this._config.items) ? this._config.items : []}
      .schema=${this._config.bar === "connected" ? CONNECTED_SCHEMA : SCHEMA}
      .itemLabel=${(item) => item?.name}
      .fromForm=${itemFromForm}
      .newItem=${() => ({ name: "" })}
      .itemExtra=${(item, update) => html`<materia-card-slot-editor
        .hass=${h}
        .lovelace=${this.lovelace}
        .card=${item?.card}
        @value-changed=${(e) => {
          e.stopPropagation();
          const next = { ...item };
          if (e.detail.value) next.card = e.detail.value;
          else delete next.card;
          update(next);
        }}
      ></materia-card-slot-editor>`}
      addLabel=${t("ed_items", h)}
      addText="ed_add_item"
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit({ ...this._config, items: e.detail.value });
      }}
    ></materia-item-list-editor>`;
  }
}

customElements.define("materia-switcher-editor", MateriaSwitcherEditor);
