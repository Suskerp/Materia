import { SmartEditorBase } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { rulesField } from "../../utils/rules-editor.js";

const RANGE_SCHEMA = [
  { name: "label", label: "e_text", selector: { text: {} } },
  { name: "max", label: "e_range_up_to", helper: "ed_range_help", selector: { number: { mode: "box", step: "any" } } },
];

class MateriaPillEditor extends SmartEditorBase {
  // The card shows the background unless explicitly disabled, so reflect that
  // default in the toggle (otherwise an unset value reads as "off").
  _formData() {
    return { background: true, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: { text: {} } },
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          { name: "state_display", ...(this._config?.ranges?.length ? { helper: "e_replaces_ranges" } : {}), template: true, selector: { text: {} } },
        ],
      },
      {
        title: "e_ranges",
        icon: "mdi:format-list-numbered",
        fields: [
          {
            name: "ranges",
            render: (value) =>
              itemListField(this, "ranges", value, {
                schema: RANGE_SCHEMA,
                itemLabel: (r) => [r.label, r.max != null ? `≤ ${r.max}` : ""].filter(Boolean).join(" "),
                addLabel: "e_ranges", addText: "ed_add_range",
              }),
          },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "color", label: "e_color", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_icon_color", color: true, template: true, selector: { text: {} } },
          rulesField(this),
          { name: "background", selector: { boolean: {} } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
        ],
      },
    ];
  }
}

customElements.define("materia-pill-editor", MateriaPillEditor);
