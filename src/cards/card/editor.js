import { html } from "lit";
import { BRAND_FIELD, USE_CARD_FIELD, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../vacuum-hero/fields.js";
import { followsVacuumCard } from "../../utils/vacuum-status.js";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { subButtonSchema, cleanSubButton } from "./sub-button-schema.js";
import { rulesField } from "../../utils/rules-editor.js";

const DOMAINS_WITH_SUB_BUTTONS = new Set(["cover"]);

/** Apply implicit defaults so the form reflects runtime behavior. */
export function applyCardFormDefaults(config) {
  if (!config?.entity) return { ...config };
  const domain = config.entity.split(".")[0];
  const defaults = { show_sub_buttons: false, show_stop: true, show_state: true, subtitle_inline: true };
  if (DOMAINS_WITH_SUB_BUTTONS.has(domain)) defaults.show_sub_buttons = true;
  // Mirror the runtime's auto-slider (dimmable light / cover) so the toggle
  // reflects what actually renders.
  if (domain === "light" || domain === "cover") defaults.show_slider = true;
  return { ...defaults, ...config };
}

/** The list of the buttons on the card, for this card and the room card. */
export function subButtonsField(editor) {
  return itemListField(editor, "sub_buttons", editor._config.sub_buttons, {
    schema: (btn) => subButtonSchema(btn, editor.hass),
    itemLabel: (btn, i) =>
      [btn.name, btn.label].find((text) => text && !isTemplate(text)) ||
      (btn.type && btn.type !== "button" ? t(`e_sub_type_${btn.type}`, editor.hass) : "") ||
      (!isTemplate(btn.icon) && btn.icon) ||
      t("e_button_n", editor.hass, { n: i + 1 }),
    fromForm: (btn, value) => cleanSubButton({ ...btn, ...value }),
    newItem: () => ({ icon: "mdi:star" }),
    addLabel: "e_custom_subbuttons",
    addText: "ed_add_button",
  });
}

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
    const vacuum = this._config?.entity?.startsWith("vacuum.") ? { ...vacuumDefaults(this._config), use_vacuum_card: this._followsVacuum } : {};
    return { variant: "default", ...energy, ...vacuum, ...applyCardFormDefaults(this._config) };
  }

  _sectionsSignature() {
    return `${this._config?.entity?.split(".")[0] || ""}|${this._config?.variant || ""}|${this._followsVacuum}`;
  }

  get _sections() {
    const domain = this._config?.entity?.split(".")[0];
    const isCover = domain === "cover";
    const isLight = domain === "light";
    const hasSlider = isLight || isCover;
    const variant = {
      name: "variant", top: true,
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "default", label: "e_default" },
            { value: "energy", label: "e_energy" },
          ],
        },
      },
    };
    if (this._config?.variant === "energy") return this._energySections(variant);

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
          { name: "subtitle", template: true, selector: { text: {} } },
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          { name: "image", label: "e_image_replac_icon", template: true, selector: { text: {} } },
          { name: "fallback_image", label: "e_fallba_image_shown", selector: { text: {} } },
        ],
      },
      ...(domain === "vacuum" && !this._followsVacuum ? [vacuumEntitySection({ status: true }), vacuumStateSection({ status: true })] : []),
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "active_state", label: "e_active_state", helper: "e_state_s_consid", selector: { text: {} } },
          { name: "color", label: "e_active_backgr", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_active_text_icon", color: true, template: true, selector: { text: {} } },
          rulesField(this),
          { name: "show_state", template: true, selector: { boolean: {} } },
          { name: "show_last_changed", label: "e_show_last_change", selector: { boolean: {} } },
          { name: "subtitle_inline", label: "e_subtit_inline_with", selector: { boolean: {} } },
          ...(hasSlider ? [{ name: "show_slider", selector: { boolean: {} } }] : []),
          ...(isLight ? [{ name: "slider_turn_off", label: "e_slider_can_turn", selector: { boolean: {} } }] : []),
          { name: "show_sub_buttons", selector: { boolean: {} } },
          ...(isCover ? [{ name: "show_stop", label: "e_show_stop", selector: { boolean: {} } }] : []),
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

  /* ---- Sub-buttons manager (appended after sections) ------------ */

  _renderExtra() {
    return this._config.variant === "energy" ? "" : subButtonsField(this);
  }

  _setField(name, value) {
    super._setField(name, name === "variant" && value === "default" ? undefined : vacuumValue(name, value));
  }

}

customElements.define("materia-card-editor", MateriaCardEditor);
