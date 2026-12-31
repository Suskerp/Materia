import { SmartEditorBase } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { alertColorField, alertsField, burstField, sizeField } from "../hero/editor-fields.js";
import { BRAND_FIELD, VACUUM_LIMIT_FIELDS, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "./fields.js";

const text = { text: {} };

class MateriaVacuumHeroEditor extends SmartEditorBase {
  /* Switches must be seeded with the card's own defaults. An option that
     defaults to TRUE but is absent from config renders as `undefined`, which
     ha-form draws as OFF — so the toggle claims the feature is disabled when it
     is actually on, and merely opening the editor and saving would turn it off
     for real. Config still wins, so an explicit false is preserved. */
  _formData() {
    return {
      ...vacuumDefaults(this._config),
      burst: true,
      alert_tints_hero: true,
      variant: "hero",
      ...this._config,
    };
  }

  _setField(name, value) {
    super._setField(name, vacuumValue(name, value));
  }

  get _sections() {
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "vacuum" } } },
          { name: "name", selector: text },
          BRAND_FIELD,
          { name: "icon", selector: { icon: {} } },
          { name: "docked_label", label: "ed_vh_full", placeholder: t("vh_docked", this.hass), selector: text },
          { name: "drying_label", label: "ed_vh_drying", placeholder: t("vh_drying", this.hass), selector: text },
        ],
      },
      // The card finds these on the device of the vacuum.
      vacuumEntitySection(),
      vacuumStateSection(),
      {
        title: "e_alerts",
        icon: "mdi:alert-circle-outline",
        fields: [...VACUUM_LIMIT_FIELDS, { ...alertColorField, label: "e_error_colour_whole" }, { heading: "ed_vh_own_alerts" }, alertsField(this, true)],
      },
      {
        title: "e_appearance",
        fields: [
          sizeField(this),
          ...burstField(this),
          { name: "color", label: "e_background", color: true, selector: text },
          { name: "color_on", label: "e_text_color", color: true, selector: text },
          { heading: "ed_vh_while_working" },
          { name: "working_color", label: "ed_vh_work_background", color: true, selector: text },
          { name: "working_color_on", label: "ed_vh_work_text", color: true, selector: text },
        ],
      },
      {
        title: "e_actions",
        fields: [{ name: "tap_action", selector: { ui_action: { default_action: "more-info" } } }],
      },
    ];
  }
}

customElements.define("materia-vacuum-hero-editor", MateriaVacuumHeroEditor);
