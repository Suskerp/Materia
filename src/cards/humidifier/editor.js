import { SmartEditorBase } from "../../utils/smart-editor.js";
import { humidifierRange } from "./model.js";

class MateriaHumidifierEditor extends SmartEditorBase {
  _formData() {
    const { step } = humidifierRange(this.hass?.states[this._config?.entity]?.attributes);
    return { show_modes: true, step, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:air-humidifier",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "humidifier" } } },
          { name: "name", label: "e_name", template: true, selector: { text: {} } },
          { name: "humidity_entity", label: "e_extern_humidi_sensor", selector: { entity: { domain: "sensor" } } },
        ],
      },
      {
        title: "e_behavior",
        icon: "mdi:tune",
        fields: [
          { name: "step", selector: { number: { min: 1, max: 20, step: 1, mode: "box", unit_of_measurement: "%" } } },
          { name: "show_modes", label: "e_show_device_modes", selector: { boolean: {} } },
          { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
        ],
      },
    ];
  }
}

customElements.define("materia-humidifier-editor", MateriaHumidifierEditor);
