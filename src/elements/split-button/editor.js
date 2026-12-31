import { SmartEditorBase, isTemplate, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { ActionMapMixin } from "../../utils/action-map-editor.js";
import { t } from "../../utils/i18n.js";
import { VARIANTS, activeFields, kindField, nameField, offField, option, sizeField, widthFields } from "../button/fields.js";

const text = { text: {} };

class MateriaSplitButtonEditor extends ActionMapMixin(SmartEditorBase) {
  /** In a button group: the group sets the size. */
  inGroup = false;

  /** In a button group: makes this split button a normal button. */
  changeKind = null;

  _formData() {
    // In a button group, a button without a variant is filled.
    return { variant: this.inGroup ? "filled" : "tonal", size: "s", menu_position: "bottom-right", ...this._config };
  }

  get _sections() {
    const { entity, preset_entity: menuEntity } = this._config ?? {};
    return [
      {
        title: "e_content",
        fields: [
          ...kindField(this, "split"),
          { name: "entity", selector: { entity: {} } },
          { name: "label", top: true, label: "ed_btn_text", template: true, selector: text },
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          { name: "subtitle", label: "e_cp_substate", template: true, selector: text },
        ],
      },
      {
        title: "e_menu",
        icon: "mdi:menu-down",
        fields: [
          { name: "options", render: (value) => this._optionList(value) },
          { name: "preset_entity", label: "e_split_menu_entity", helper: "e_split_menu_entity_help", selector: { entity: {} } },
          ...(menuEntity
            ? [{ name: "preset_attribute", label: "e_split_attribute", helper: "ed_btn_attribute_help", sub: true, selector: { attribute: { entity_id: menuEntity } } }]
            : entity
              ? [{ name: "attribute", label: "e_split_attribute", helper: "ed_btn_attribute_help", selector: { attribute: { entity_id: entity } } }]
              : []),
          {
            name: "menu_position",
            label: "ed_btn_menu_place",
            choices: [["bottom-right", "e_below_right_aligne"], ["bottom-left", "e_below_left_aligne"], ["top-right", "e_above_right_aligne"], ["top-left", "e_above_left_aligne"]],
          },
        ],
      },
      { title: "e_when_on", icon: "mdi:toggle-switch-outline", fields: activeFields(this) },
      {
        title: "e_appearance",
        fields: [
          option(this, "variant", "e_style", VARIANTS, { wrap: true }),
          { name: "color", label: "e_background", color: true, template: true, selector: text },
          { name: "color_on", label: "e_text_icon", color: true, template: true, selector: text },
          ...sizeField(this),
          ...widthFields,
        ],
      },
      {
        title: "e_actions",
        fields: [{ name: "tap_action", label: "ed_btn_tap", selector: { ui_action: {} } }, this._actionMapField],
      },
      { title: "e_advanced", fields: [nameField(this), offField(DISABLED_FIELD)] },
    ];
  }

  /** The values are states of the entity of the menu. */
  _optionSchema(opt) {
    const { entity, attribute, preset_entity: menuEntity, preset_attribute: menuAttribute } = this._config;
    return [
      { name: "label", label: "ed_btn_text", selector: text },
      isTemplate(opt?.icon)
        ? { name: "icon", selector: { template: {} } }
        : { name: "icon", selector: { icon: {} } },
      { name: "value", label: "ed_btn_active_value", selector: menuEntity ? stateSelector(menuEntity, { attribute: menuAttribute }) : stateSelector(entity, { attribute }) },
      { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
    ];
  }

  _optionList(options) {
    return itemListField(this, "options", options, {
      schema: (opt) => this._optionSchema(opt),
      itemLabel: (opt, i) => opt.label || opt.value || t("e_option_n", this.hass, { n: i + 1 }),
      newItem: () => ({}),
      // A button of a group without options is a normal button, except with `type: split`.
      keepEmpty: true,
      addText: "e_add_option",
    });
  }
}

customElements.define("materia-split-button-editor", MateriaSplitButtonEditor);
