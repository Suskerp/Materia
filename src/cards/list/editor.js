import { html } from "lit";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import "../../utils/item-list.js";
import { isTextRow, listRows, withRows } from "./rows.js";
import "./row-editor.js";

class MateriaListEditor extends SmartEditorBase {
  /* `color` and `color_on` have no default here: without them the card follows the theme. */
  _formData() {
    return { variant: "surface", ...this._config };
  }

  get _sections() {
    const { title, variant } = this._config ?? {};
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "title", top: true, label: "e_title", template: true, selector: { text: {} } },
          // The card shows this icon beside the title.
          ...(title ? [{ name: "icon", top: true, sub: true, label: "ed_li_title_icon", template: true, selector: { icon: {} } }] : []),
          { name: "rows", render: () => this._rowList() },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          choiceField(this, {
            name: "variant",
            label: "e_background",
            options: [["surface", "ed_li_plain"], ["tonal", "ed_li_colored"]],
            write: (value) => this._setField("variant", value),
          }),
          ...(variant === "tonal"
            ? [
                { name: "color", label: "e_color", sub: true, color: true, selector: { text: {} } },
                { name: "color_on", label: "e_text_color", sub: true, color: true, selector: { text: {} } },
              ]
            : []),
        ],
      },
    ];
  }

  _rowList() {
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${listRows(this._config)}
      .itemLabel=${(row, i) => this._rowName(row, i)}
      .itemText=${(row) => (isTextRow(row) ? t("e_text", this.hass) : row.name ? row.entity : "")}
      .itemBody=${(row, update) => html`<materia-list-row-editor
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .row=${row}
        @config-changed=${(e) => {
          e.stopPropagation();
          update(e.detail.config);
        }}
      ></materia-list-row-editor>`}
      .newItem=${() => ({ entity: "" })}
      .moreAdds=${[{ text: "ed_li_add_text", icon: "mdi:plus", item: () => ({ text: "" }) }]}
      .min=${1}
      .addLabel=${"ed_list_rows"}
      .addText=${"ed_li_add_entity"}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit(withRows(this._config, e.detail.value));
      }}
    ></materia-item-list-editor>`;
  }

  _rowName(row, i) {
    const own = isTextRow(row) ? row.text : row.name;
    if (own && !isTemplate(own)) return own;
    return (!isTextRow(row) && (this.hass.states[row.entity]?.attributes.friendly_name || row.entity)) || t("ed_cp_row_n", this.hass, { n: i + 1 });
  }
}

customElements.define("materia-list-editor", MateriaListEditor);
