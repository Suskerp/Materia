import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField, textItem } from "../../utils/item-list.js";

const chipSchema = ({ entity, attribute, multi_select: several } = {}, chip) => [
  { name: "label", label: "e_label", template: true, selector: { text: {} } },
  ...(chip?.entity ? [] : [{ name: "value", label: "e_value", selector: several ? { text: {} } : stateSelector(entity, { attribute }) }]),
  { name: "entity", label: "ed_chip_entity", helper: "ed_chip_entity_help", selector: { entity: { domain: ["switch", "input_boolean", "light", "fan", "automation"] } } },
  { name: "icon", label: "e_icon", selector: { icon: {} } },
  { name: "tap_action", selector: { ui_action: { default_action: chip?.entity ? "toggle" : "none" } } },
];

class MateriaChipsEditor extends SmartEditorBase {
  /* Switches must be seeded with the card's own defaults. An option that
     defaults to TRUE but is absent from config renders as `undefined`, which
     ha-form draws as OFF — so the toggle claims the feature is disabled when it
     is actually on, and merely opening the editor and saving would turn it off
     for real. Config still wins, so an explicit false is preserved. */
  _formData() {
    return { show_check: true, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", label: "e_entity_holdin_select2", selector: { entity: {} } },
          ...(this._config?.entity
            ? [
                { name: "attribute", label: "e_attrib_instea_state", top: true, sub: true, selector: { attribute: { entity_id: this._config.entity } } },
                { name: "multi_select", label: "e_multi_select_state", top: true, sub: true, selector: { boolean: {} } },
              ]
            : []),
          {
            name: "chips",
            render: (value) =>
              itemListField(this, "chips", value, {
                schema: (chip) => chipSchema(this._config, chip),
                itemLabel: (chip) => (typeof chip === "string" ? chip : chip?.label || chip?.value || this.hass?.states[chip?.entity]?.attributes?.friendly_name || chip?.entity || ""),
                ...textItem,
                min: 1,
                addLabel: "e_chips", addText: "ed_add_chip",
              }),
          },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "show_check", label: "e_show_check_on", selector: { boolean: {} } },
          { name: "color", label: "e_select_chip_color", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_select_chip_text", color: true, template: true, selector: { text: {} } },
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

customElements.define("materia-chips-editor", MateriaChipsEditor);
