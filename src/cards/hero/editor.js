import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { activeStates } from "../../elements/button/fields.js";
import { DOMAIN_ACTIVE } from "./active.js";
import { alertsField } from "./editor-fields.js";
import { choiceField } from "../../utils/choice-field.js";
import { BRAND_FIELD, VACUUM_LIMIT_FIELDS, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../../utils/vacuum/fields.js";
import "../../utils/card-list-editor.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { rulesField } from "../../utils/rules-editor.js";

const text = { text: {} };

class MateriaHeroEditor extends SmartEditorBase {
  /* Switches must be seeded with the card's own defaults. An option that
     defaults to TRUE but is absent from config renders as `undefined`, which
     ha-form draws as OFF — so the toggle claims the feature is disabled when it
     is actually on, and merely opening the editor and saving would turn it off
     for real. Config still wins, so an explicit false is preserved. */
  _formData() {
    return { ...(this._isVacuum ? { ...vacuumDefaults(this._config), show_controls: true } : {}), size: "compact", variant: "tonal", ...this._config };
  }

  get _isVacuum() {
    return String(this._config?.entity ?? "").startsWith("vacuum.");
  }

  /** The limit that the card uses for a battery. */
  get _lowDefault() {
    const battery = this._isVacuum || this.hass?.states?.[this._config?.level_entity]?.attributes?.device_class === "battery";
    return battery ? "20" : undefined;
  }

  _setField(name, value) {
    super._setField(name, vacuumValue(name, value));
  }

  get _sections() {
    const entity = this._config?.entity ?? "";
    const vacuum = this._isVacuum;
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: text },
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          ...(vacuum ? [BRAND_FIELD] : []),
          { name: "title", helper: "ed_he_title_help", template: true, selector: text },
          { name: "value", label: "ed_he_number", helper: "ed_he_number_help", template: true, selector: text },
          // The value that the card takes from a vacuum has its own unit.
          ...(vacuum && !this._config.value ? [] : [{ name: "unit", helper: "ed_he_unit_help", template: true, selector: text }]),
          { name: "secondary", label: "e_extra_text", template: true, selector: text },
          ...(vacuum
            ? [{ name: "show_controls", label: "ed_he_controls", selector: { boolean: {} } }]
            : [{ name: "progress_entity", label: "ed_he_progress", helper: "ed_he_progress_help", selector: { entity: {} } }]),
          ...(vacuum ? [] : [{ name: "level_entity", label: "ed_he_level", helper: "ed_he_level_help", selector: { entity: {} } }]),
          ...(vacuum || this._config?.level_entity ? [{ name: "level_low", label: "ed_he_level_low", placeholder: this._lowDefault, selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } }, sub: !vacuum }] : []),
          ...(vacuum ? [] : [{ name: "countdown", label: "ed_he_countdown", helper: "ed_he_countdown_help", selector: { number: { min: 0, max: 600, mode: "box", unit_of_measurement: "s" } } }]),
        ],
      },
      ...(entity
        ? [
            {
              title: "e_when_on",
              icon: "mdi:toggle-switch-outline",
              fields: [
                ...(vacuum ? [] : [{ name: "active_state", render: () => activeStates(this, DOMAIN_ACTIVE) }]),
                ...(entity.startsWith("lock.") ? [{ name: "locked_state", label: "e_hero_locked_state", placeholder: "locked", selector: stateSelector(entity) }] : []),
                { name: "active_color", label: "e_background", color: true, template: true, selector: text },
                { name: "active_color_on", label: "e_text_color", color: true, template: true, selector: text },
              ],
            },
          ]
        : []),
      // The card finds these on the device of the vacuum.
      ...(vacuum ? [vacuumEntitySection(), vacuumStateSection()] : []),
      {
        title: "e_appearance",
        fields: [
          choiceField(this, {
            name: "variant",
            label: "e_style",
            options: [["tonal", "e_tonal"], ["plain", "ed_he_plain"]],
            write: (value) => this._setField("variant", value),
          }),
          ...(this._config?.variant === "plain" ? [] : [choiceField(this, {
            name: "size",
            label: "f_size",
            options: [["compact", "e_small"], ["large", "e_large"]],
            write: (value) => this._setField("size", value),
          })]),
          { name: "color", label: "e_background", color: true, template: true, selector: text },
          { name: "color_on", label: "e_text_color", color: true, template: true, selector: text },
          rulesField(this),
        ],
      },
      {
        title: "e_actions",
        fields: [{ name: "tap_action", selector: { ui_action: { default_action: "more-info" } } }],
      },
      {
        title: "e_alerts",
        icon: "mdi:alert-circle-outline",
        fields: [...(vacuum ? [...VACUUM_LIMIT_FIELDS, { heading: "ed_vh_own_alerts" }] : []), alertsField(this, true)],
      },
    ];
  }

  /** Cards inside the hero: the shared nested-card list (HA's own card
   *  picker and editors), as the expander and the stack use it. */
  _renderExtra() {
    const cards = Array.isArray(this._config?.cards) ? this._config.cards : [];
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${cards}
      .label=${"e_inside_hero"}
      .hint=${"e_inside_hero_hint"}
      conditions
      @value-changed=${(e) => {
        e.stopPropagation();
        const next = { ...this._config };
        if (e.detail.value?.length) next.cards = e.detail.value;
        else delete next.cards;
        this._commit(next);
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-hero-editor", MateriaHeroEditor);
