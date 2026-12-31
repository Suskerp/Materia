import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";

class MateriaAlertsEditor extends SmartEditorBase {
  _formData() {
    return { show: "all", ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:alert-outline",
        fields: [
          { name: "entity", required: true, label: "ed_alerts_entity", selector: { entity: { domain: ["binary_sensor", "sensor"] } } },
          choiceField(this, {
            name: "show",
            label: "ed_alerts_show",
            options: [["all", "ed_alerts_show_all"], ["active", "ed_alerts_show_active"]],
            write: (value) => this._setField("show", value),
          }),
          { name: "max", label: "ed_alerts_max", selector: { number: { min: 1, max: 10, step: 1, mode: "box" } } },
          { name: "expanded", label: "ed_alerts_expanded", selector: { boolean: {} } },
        ],
      },
    ];
  }
}

customElements.define("materia-alerts-editor", MateriaAlertsEditor);
