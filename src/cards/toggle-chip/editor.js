import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { chipVariant } from "./model.js";

class MateriaToggleChipEditor extends SmartEditorBase {
  _formData() {
    return { variant: "chip", ...this._config };
  }

  get _sections() {
    // The switch shows only the name, not a text for on and off.
    const chip = chipVariant(this._config) === "chip";
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: ["switch", "input_boolean"] } } },
          { name: "name", label: "e_name", template: true, selector: { text: {} } },
          { name: "icon", selector: { icon: {} }, context: { icon_entity: "entity" } },
          ...(chip
            ? [
                { name: "label_on", label: "e_text_when_on", template: true, selector: { text: {} } },
                { name: "label_off", label: "e_text_when_off", template: true, selector: { text: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          choiceField(this, {
            name: "variant",
            label: "e_style",
            options: [["chip", "e_chip"], ["switch", "e_label_switch"]],
            write: (value) => this._setField("variant", value),
          }),
        ],
      },
    ];
  }
}

customElements.define("materia-toggle-chip-editor", MateriaToggleChipEditor);
