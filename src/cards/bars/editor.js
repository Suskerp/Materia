import { html } from "lit";
import { isTemplate, SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { rampField } from "../../utils/ramp-editor.js";

class MateriaBarsEditor extends SmartEditorBase {
  static styles = [
    SmartEditorBase.styles,
  ];

  /* No booleans and one number on this card, but the rule stands: anything
     with a card-side default is seeded here, or opening and saving the editor
     writes ha-form's idea of empty instead. `max` and `precision` are
     deliberately NOT seeded — both are "unset means derive it", and seeding
     them would turn an automatic scale into a hardcoded one on first save. */
  _formData() {
    return { ...this._config };
  }

  _sectionsSignature() {
    return [
      (this._config?.rows || []).length,
      this._config?.status ? "s" : "",
      this._config?.status_icon ? "i" : "",
      this._config?.max != null ? "m" : "",
      this._config?.footnote ? "f" : "",
    ].join("|");
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:text-long",
        fields: [
          {
            name: "eyebrow",
            label: "e_block_label_option",
            template: true,
            selector: { text: {} },
          },
          {
            name: "meta",
            label: "e_freshn_note_option",
            helper:
              "e_top_right_quiete",
            template: true,
            selector: { text: {} },
          },
          {
            name: "status",
            label: "e_status_line",
            helper:
              "e_senten_page_opened",
            template: true,
            selector: { text: {} },
          },
          ...(this._config?.status
            ? [
                { name: "status_icon", label: "e_status_icon", sub: true, template: true, selector: { icon: {} } },
                ...(this._config.status_icon ? [{ name: "status_color", label: "e_status_icon_colour", sub: true, color: true, template: true, selector: { text: {} } }] : []),
              ]
            : []),
          {
            name: "footnote",
            label: "e_footno_option",
            helper: "e_quiete_than_status",
            template: true,
            selector: { text: {} },
          },
        ],
      },
      {
        title: "e_scale",
        icon: "mdi:ruler",
        fields: [
          {
            name: "max",
            template: true,
            label: "e_full_scale_value",
            helper:
              "e_all_bars_share",
            selector: { number: { min: 0, step: "any", mode: "box" } },
          },
          {
            name: "precision",
            label: "e_decima_places_option",
            helper: "e_leave_empty_choose",
            selector: { number: { min: 0, max: 4, step: 1, mode: "box" } },
          },
          { name: "auto_unit", label: "e_auto_unit", helper: "e_auto_unit_hint", selector: { boolean: {} } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "ramp", render: () => this._renderRamp() },
          { name: "background", label: "e_card_backgr", color: true, selector: { text: {} } },
          { name: "background_on", label: "e_card_text", color: true, selector: { text: {} } },
        ],
      },
      {
        title: "e_disabled",
        icon: "mdi:cancel",
        fields: [DISABLED_FIELD],
      },
    ];
  }

  get _headingSchema() {
    return [{ name: "heading", label: "e_heading", selector: { template: {} } }];
  }

  _isHeading(row) {
    return !row.entity && row.heading != null;
  }

  get _rowSchema() {
    return [
      { name: "entity", label: "e_entity", selector: { entity: {} } },
      {
        name: "attribute",
        label: "e_attrib_option",
        helper: "e_read_attrib_instea",
        selector: { attribute: {} },
        context: { filter_entity: "entity" },
      },
      { name: "label", label: "e_label_option_defaul", template: true, selector: { text: {} } },
      { name: "unit", label: "e_unit_option_defaul", selector: { text: {} } },
    ];
  }

  _setRamp(steps) {
    const next = { ...this._config };
    if (steps.length) next.ramp = steps;
    else {
      delete next.ramp;
      delete next.ramp_unit;
    }
    this._commit(next);
  }

  _setRampUnit(unit) {
    const next = { ...this._config };
    if (unit === "value") next.ramp_unit = unit;
    else delete next.ramp_unit;
    this._commit(next);
  }

  /** A solid color per bar, by how full it is or by its reading. */
  _renderRamp() {
    const byValue = this._config?.ramp_unit === "value";
    return rampField(this, {
      ramp: this._config?.ramp,
      commit: (steps) => this._setRamp(steps),
      byValue,
      title: byValue ? "e_ramp_by_value" : "e_ramp",
      extra: choiceField(this, {
        name: "ramp_unit",
        label: "e_ramp_unit",
        options: [["percent", "e_ramp_unit_percent"], ["value", "e_ramp_unit_value"]],
        write: (unit) => this._setRampUnit(unit),
      }).render(byValue ? "value" : "percent"),
    });
  }

  _rowTitle(row, i) {
    if (this._isHeading(row)) return !row.heading || isTemplate(row.heading) ? t("e_heading", this.hass) : row.heading;
    if (row.label && !isTemplate(row.label)) return row.label;
    const st = row.entity ? this.hass?.states[row.entity] : null;
    return st?.attributes?.friendly_name || row.entity || t("e_row_n", this.hass, { n: i + 1 });
  }

  _renderExtra() {
    return itemListField(this, "rows", this._config?.rows, {
      schema: (row) => (this._isHeading(row) ? this._headingSchema : this._rowSchema),
      itemLabel: (row, i) => this._rowTitle(row, i),
      itemText: (row) => (this._isHeading(row) ? t("e_heading", this.hass) : ""),
      newItem: () => ({ entity: "" }),
      // An empty heading stays: without it, the row becomes a bar.
      fromForm: (row, form) => ({ ...row, ...form, ...(this._isHeading(row) ? { heading: form.heading ?? "" } : {}) }),
      itemExtra: (row, update) =>
        this._isHeading(row)
          ? ""
          : html`<materia-color-picker
              .hass=${this.hass}
              .label=${t("e_bar_colour", this.hass)}
              .value=${row.color || ""}
              @value-changed=${(e) => {
                e.stopPropagation();
                const { color, ...rest } = row;
                update(e.detail.value ? { ...rest, color: e.detail.value } : rest);
              }}
            ></materia-color-picker>`,
      addLabel: "e_bars",
      addText: "e_bars_add_bar",
      moreAdds: [{ text: "e_bars_add_heading", icon: "mdi:format-title", item: () => ({ heading: t("e_heading", this.hass) }) }],
    });
  }
}

customElements.define("materia-bars-editor", MateriaBarsEditor);
