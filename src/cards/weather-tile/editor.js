import { SmartEditorBase } from "../../utils/smart-editor.js";

/** The words an older config can hold. */
const TILT_WORDS = { right: -45, left: 45, none: 0 };

class MateriaWeatherTileEditor extends SmartEditorBase {
  /* Switches and sliders must be seeded with the card's own defaults, or a key
     absent from config arrives as `undefined`, ha-form draws it as off/0, and
     merely opening the editor and saving writes that wrong value for real. */
  _formData() {
    // show_minmax is a plain truthy check in the card, so a card without the
    // key hides the range — even though getStubConfig hands new cards `true`.
    const data = { show_minmax: false, size: 10, mirror: false, tilt: -45, ...this._config };
    if (typeof data.tilt !== "number") data.tilt = TILT_WORDS[data.tilt] ?? -45;
    return data;
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "weather" } } },
          { name: "moon_entity", label: "e_moon_phase_sensor", selector: { entity: { domain: "sensor" } } },
          { name: "temperature_entity", label: "e_temper_sensor_option", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          {
            name: "icon",
            label: "e_custom_icon_overri",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
        ],
      },
      {
        title: "e_min_max",
        icon: "mdi:thermometer-lines",
        fields: [
          { name: "show_minmax", label: "e_show_min_max", selector: { boolean: {} } },
          { name: "high_entity", label: "e_high_sensor_option", selector: { entity: { domain: "sensor" } } },
          { name: "low_entity", label: "e_low_sensor_option", selector: { entity: { domain: "sensor" } } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "size", label: "e_size_10_fill", selector: { number: { min: 1, max: 10, step: 1, mode: "slider" } } },
          { name: "tilt", label: "e_tilt", selector: { number: { min: -45, max: 45, step: 5, mode: "slider", unit_of_measurement: "°" } } },
          { name: "mirror", label: "e_mirror_tilt", selector: { boolean: {} } },
          { name: "color", label: "e_background", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_temper", color: true, template: true, selector: { text: {} } },
          { name: "minmax_color", label: "e_min_max_color", color: true, template: true, selector: { text: {} } },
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

customElements.define("materia-weather-tile-editor", MateriaWeatherTileEditor);
