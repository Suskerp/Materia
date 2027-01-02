import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { highestSource, withHighestSource } from "./highest.js";
import { rulesField } from "../../utils/rules-editor.js";

class MateriaLevelEditor extends SmartEditorBase {
  static properties = {
    _source: { state: true },
  };

  _formData() {
    return { variant: "filled", slider_size: "xs", ...this._config, highest: this._highest };
  }

  /** The source in the config, or else the one that the user chose. */
  get _highest() {
    return highestSource(this._config) ?? this._source ?? "number";
  }

  _chooseHighest(source) {
    const { config, kept } = withHighestSource(this._config, source, this._kept);
    this._kept = kept;
    this._source = source;
    if (JSON.stringify(config) !== JSON.stringify(this._config)) this._commit(config);
  }

  /** The highest value: only the fields of the chosen source. */
  get _highestFields() {
    const source = choiceField(this, {
      name: "highest",
      label: "e_maximu_entity_units",
      options: [["number", "e_highest_number"], ["entity", "e_highest_entity"]],
      write: (value) => this._chooseHighest(value),
    });
    if (this._highest === "number") {
      return [source, { name: "max", label: "e_value", sub: true, selector: { number: { mode: "box", step: "any" } } }];
    }
    return [
      source,
      { name: "max_entity", label: "e_maximu_from_helper", sub: true, selector: { entity: { domain: ["number", "input_number", "sensor"] } } },
      ...(this._config?.max_entity
        ? [{ name: "max_entity_factor", label: "e_maximu_helper_scale", helper: "e_for_exampl_0", default: 1, sub: true, selector: { number: { mode: "box", step: "any" } } }]
        : []),
    ];
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "label", label: "e_label", template: true, selector: { text: {} } },
          {
            name: "attribute",
            label: "e_attrib_holdin_level",
            helper:
              "e_defaul_per_domain",
            selector: { attribute: {} },
            context: { filter_entity: "entity" },
          },
          { name: "icon", label: "e_icon", template: true, selector: { icon: {} } },
          { name: "high_entity", label: "e_high_entity", helper: "e_high_entity_help", selector: { entity: { domain: ["number", "input_number"] } } },
          ...(this._config?.high_entity
            ? [
                { name: "low_label", label: "e_low_label", sub: true, selector: { text: {} } },
                { name: "high_label", label: "e_high_label", sub: true, selector: { text: {} } },
              ]
            : []),
          {
            name: "control_entity",
            label: "e_traili_contro_entity",
            helper: "e_adds_aligne_circul",
            selector: { entity: {} },
          },
          ...(this._config?.control_entity
            ? [
                { name: "control_icon", label: "e_traili_contro_icon", sub: true, selector: { icon: {} } },
                { name: "control_label", label: "e_traili_contro_access", sub: true, selector: { text: {} } },
                { name: "control_action", label: "e_traili_contro_action", sub: true, selector: { ui_action: { default_action: "toggle" } } },
              ]
            : []),
        ],
      },
      {
        title: "e_range",
        icon: "mdi:ruler",
        secondary: "e_left_empty_these",
        fields: [
          {
            name: "min",
            label: "e_minimu_entity_units",
            selector: { number: { mode: "box", step: "any" } },
          },
          ...this._highestFields,
          {
            name: "step",
            label: "e_step_entity_units",
            selector: { number: { mode: "box", step: "any" } },
          },
          {
            name: "unit",
            label: "e_unit_shown_after",
            helper: "e_defaul_entity_s",
            selector: { text: {} },
          },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          choiceField(this, {
            name: "variant",
            label: "e_background",
            options: [["filled", "e_filled"], ["flat", "level_none"]],
            write: (value) => this._setField("variant", value),
          }),
          choiceField(this, {
            name: "slider_size",
            label: "e_slider_size",
            options: [["xs", "e_small"], ["s", "e_medium"], ["m", "e_large"]],
            write: (value) => this._setField("slider_size", value),
          }),
          { name: "color", label: "e_tile_backgr", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_icon_color", color: true, template: true, selector: { text: {} } },
          rulesField(this),
          { name: "slider_color", label: "e_active_track_handle", color: true, template: true, selector: { text: {} } },
          { name: "slider_track_color", label: "e_inacti_track", color: true, template: true, selector: { text: {} } },
          {
            name: "hide_stops",
            label: "e_hide_stop_indica",
            selector: { boolean: {} },
          },
        ],
      },
      {
        title: "e_advanced",
        icon: "mdi:tune",
        fields: [
          { name: "service", label: "e_overri_servic_domain", helper: "e_own_action_help", selector: { text: {} } },
          { name: "service_key", label: "e_overri_servic_data", selector: { text: {} } },
        ],
      },
      {
        title: "e_disabled",
        icon: "mdi:cancel",
        fields: [DISABLED_FIELD],
      },
    ];
  }
}

customElements.define("materia-level-editor", MateriaLevelEditor);
