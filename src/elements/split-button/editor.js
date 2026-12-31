import { html } from "lit";
import { SmartEditorBase, isTemplate, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { ActionMapMixin } from "../../utils/action-map-editor.js";
import { t } from "../../utils/i18n.js";

class MateriaSplitButtonEditor extends ActionMapMixin(SmartEditorBase) {
  /** In a button group: the group sets the size. */
  inGroup = false;

  static styles = [
    SmartEditorBase.styles,
  ];

  _formData() {
    return { variant: "tonal", size: "s", menu_position: "bottom-right", ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_leadin_button",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "icon", template: true, selector: { icon: {} } },
          { name: "label", template: true, selector: { text: {} } },
          { name: "tap_action", label: "sched_action", selector: { ui_action: { default_action: "more-info" } } },
        ],
      },
      {
        title: "e_behavior",
        icon: "mdi:tune",
        fields: [
          { name: "entity", selector: { entity: {} } },
          { name: "active_state", label: "e_active_state", helper: "e_state_s_consid", selector: { text: {} } },
          { name: "morph_on_active", label: "e_morph_shape_when", selector: { boolean: {} } },
          { name: "preset_entity", label: "e_split_menu_entity", helper: "e_split_menu_entity_help", selector: { entity: {} } },
          this._config?.preset_entity
            ? { name: "preset_attribute", label: "e_split_attribute", selector: { attribute: { entity_id: this._config.preset_entity } } }
            : { name: "attribute", label: "e_split_attribute", selector: { attribute: { entity_id: this._config?.entity } } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          {
            name: "variant",
            selector: { select: { mode: "dropdown", options: [
              { value: "filled", label: "e_filled" },
              { value: "tonal", label: "e_tonal" },
              { value: "elevated", label: "e_elevated" },
              { value: "outlined", label: "e_outlined" },
            ] } },
          },
          ...(this.inGroup ? [] : [{
            name: "size",
            selector: { select: { mode: "dropdown", options: [
              { value: "xs", label: "e_extra_small" },
              { value: "s", label: "e_small" },
              { value: "m", label: "e_medium" },
              { value: "l", label: "e_large" },
              { value: "xl", label: "e_extra_large" },
            ] } },
          }]),
          {
            name: "menu_position",
            label: "e_menu_alignm",
            selector: { select: { mode: "dropdown", options: [
              { value: "bottom-right", label: "e_below_right_aligne" },
              { value: "bottom-left", label: "e_below_left_aligne" },
              { value: "top-right", label: "e_above_right_aligne" },
              { value: "top-left", label: "e_above_left_aligne" },
            ] } },
          },
          { name: "color", label: "e_background", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_icon", color: true, template: true, selector: { text: {} } },
          { name: "wide", selector: { boolean: {} } },
          { name: "flex", label: t("ed_flex", this.hass), selector: { number: { min: 0, max: 12, step: 0.5, mode: "box" } } },
        ],
      },
      {
        title: "e_disabled",
        icon: "mdi:cancel",
        expanded: false,
        fields: [DISABLED_FIELD],
      },
    ];
  }

  _optionSchema(opt) {
    return [
      isTemplate(opt?.icon)
        ? { name: "icon", selector: { template: {} } }
        : { name: "icon", selector: { icon: {} } },
      { name: "label", selector: { text: {} } },
      { name: "value", label: "e_value_state_active", selector: { text: {} } },
      { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
    ];
  }

  _renderExtra() {
    return html`${this._renderActionMap()}${this._renderOptions()}`;
  }

  _renderOptions() {
    return itemListField(this, "options", this._config.options, {
      schema: (opt) => this._optionSchema(opt),
      itemLabel: (opt, i) => opt.label || (!isTemplate(opt.icon) && opt.icon) || t("e_option_n", this.hass, { n: i + 1 }),
      newItem: () => ({ icon: "mdi:circle-outline" }),
      keepEmpty: true,
      addLabel: "e_menu_options",
      addText: "e_add_option",
    });
  }

}

customElements.define("materia-split-button-editor", MateriaSplitButtonEditor);
