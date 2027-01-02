import { BRAND_FIELD, USE_CARD_FIELD, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../../utils/vacuum/fields.js";
import { followsVacuumCard } from "../../utils/vacuum/status.js";
import { html } from "lit";
import { choiceField } from "../../utils/choice-field.js";
import "../../utils/card-list-editor.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { weatherDefaults, weatherSections } from "./weather/fields.js";
import { buttonFields, buttonSource, cardDefaults, colorFields, sliderFields, textFields } from "./fields.js";

export class MateriaCardEditor extends SmartEditorBase {
  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("light.")) || "light.example";
    return { entity };
  }

  /** A vacuum with the options of its vacuum card. */
  get _followsVacuum() {
    return !!this._config?.entity?.startsWith("vacuum.") && followsVacuumCard(this._config, this.hass, this);
  }

  _formData() {
    const energy = this._config?.variant === "energy" ? { max: 5000 } : {};
    if (this._config?.variant === "weather") return { ...weatherDefaults(this._config), ...this._config };
    const vacuum = this._config?.entity?.startsWith("vacuum.") ? { ...vacuumDefaults(this._config), use_vacuum_card: this._followsVacuum } : {};
    return { variant: "default", ...(this._config?.cards?.length ? { columns: 2 } : {}), ...energy, ...vacuum, button_source: buttonSource(this._config), ...cardDefaults(this._config, this.hass) };
  }

  get _sections() {
    const domain = this._config?.entity?.split(".")[0];
    const variant = {
      name: "variant", top: true, required: true,
      selector: { select: { mode: "dropdown", options: [
        { value: "default", label: "e_default" },
        { value: "energy", label: "e_energy" },
        { value: "weather", label: "e_weather" },
      ] } },
    };
    if (this._config?.variant === "energy") return this._energySections(variant);
    if (this._config?.variant === "weather") return weatherSections(this, variant);

    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          variant,
          { name: "entity", selector: { entity: {} } },
          ...(domain === "vacuum"
            ? [USE_CARD_FIELD, ...(this._followsVacuum ? [] : [BRAND_FIELD])]
            : []),
          { name: "name", template: true, selector: { text: {} } },
          ...textFields(this),
          ...sliderFields(this),
          ...buttonFields(this),
        ],
      },
      ...(domain === "vacuum" && !this._followsVacuum ? [vacuumEntitySection({ status: true }), vacuumStateSection({ status: true })] : []),
      {
        title: "e_cards_below",
        icon: "mdi:view-grid-outline",
        fields: [
          { name: "cards", render: (cards) => this._cardList(cards) },
          ...(this._config?.cards?.length
            ? [choiceField(this, { name: "columns", label: "e_room_columns", options: [[1, "1"], [2, "2"]], write: (value) => this._setField("columns", value) })]
            : []),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          { name: "icon_color", label: "ed_mn_icon_color", color: true, template: true, selector: { text: {} } },
          { name: "image", label: "e_picture", template: true, selector: { text: {} } },
          ...(this._config?.image || this._config?.fallback_image
            ? [{ name: "fallback_image", label: "e_picture_missing", sub: true, selector: { text: {} } }]
            : []),
          ...colorFields(this),
        ],
      },
      {
        title: "e_custom_styles",
        icon: "mdi:code-braces",
        fields: [
          { name: "styles", label: "e_custom_styles_css", helper: "e_custom_styles_help", selector: { template: {} } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
        ],
      },
    ];
  }

  _cardList(cards) {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${cards}
      @value-changed=${(e) => {
        e.stopPropagation();
        const { cards: _old, ...rest } = this._config;
        const next = e.detail.value;
        if (!next?.length) delete rest.columns;
        this._commit(next?.length ? { ...rest, cards: next } : rest);
      }}
    ></materia-card-list-editor>`;
  }

  /** The energy variant makes its own content. */
  _energySections(variant) {
    const power = { entity: { filter: { domain: "sensor", device_class: "power" } } };
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          variant,
          { name: "grid_entity", label: "e_energy_grid", helper: "e_energy_grid_help", required: true, selector: power },
          { name: "grid_export_entity", label: "e_energy_export", helper: "e_energy_export_help", selector: power },
          { name: "solar_entity", label: "e_energy_solar", selector: power },
          { name: "battery_entity", label: "e_energy_battery", helper: "e_energy_battery_help", selector: power },
          { name: "car_entity", label: "e_energy_car", selector: power },
          { name: "max", label: "e_energy_max", selector: { number: { min: 100, step: 100, mode: "box", unit_of_measurement: "W" } } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "name", template: true, selector: { text: {} } },
          { name: "subtitle", template: true, selector: { text: {} } },
          { name: "icon", template: true, selector: { icon: {} } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [{ name: "tap_action", selector: { ui_action: {} } }],
      },
    ];
  }

  _setField(name, value) {
    super._setField(name, vacuumValue(name, value));
  }

}

customElements.define("materia-card-editor", MateriaCardEditor);
