import { SmartEditorBase } from "../../utils/smart-editor.js";
import { sensorIds } from "../../utils/sensor-average.js";

class MateriaClimateEditor extends SmartEditorBase {
  _formData() {
    // The sensor pickers take several: a single one saved earlier shows as a list of one.
    const sensors = Object.fromEntries(["temperature_entity", "humidity_entity"]
      .filter((k) => this._config?.[k] != null)
      .map((k) => [k, sensorIds(this._config[k])]));
    return { ...this._config, ...sensors };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "climate" } } },
          { name: "name", template: true, selector: { text: {} } },
        ],
      },
      {
        title: "e_sensors",
        icon: "mdi:thermometer",
        fields: [
          { name: "temperature_entity", label: "e_temper_sensors", helper: "e_average_help", selector: { entity: { multiple: true, filter: [{ domain: "sensor", device_class: "temperature" }] } } },
          { name: "humidity_entity", label: "e_humidi_sensors", helper: "e_average_help", selector: { entity: { multiple: true, filter: [{ domain: "sensor", device_class: "humidity" }] } } },
          { name: "outdoor_temp_entity", label: "e_outdoo_temper_sensor", selector: { entity: { domain: "sensor" } } },
        ],
      },
      {
        title: "e_advanced",
        icon: "mdi:tune",
        fields: [
          { name: "step", default: 0.5, selector: { number: { min: 0.5, max: 5, step: 0.5, mode: "box" } } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [{ name: "tap_action", selector: { ui_action: { default_action: "more-info" } } }],
      },
    ];
  }
}

customElements.define("materia-climate-editor", MateriaClimateEditor);
