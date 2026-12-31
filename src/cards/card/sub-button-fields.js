import { choiceField } from "../../utils/choice-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { secondsData, secondsField } from "../../utils/seconds-field.js";
import { CYCLE_DELAY } from "../../utils/cycle.js";
import { t } from "../../utils/i18n.js";

/** The page of one sub-button. The card and the room card have the same sub-buttons. */

const text = { text: {} };
const ACTION = { name: "tap_action", label: "sched_action", selector: { ui_action: {} } };
const LABEL = { name: "label", label: "e_sub_label", selector: text };

/** The values that the card uses when the sub-button does not have them. */
export function subButtonForm(btn) {
  const look = { group: "tonal", cycle: "filled" }[btn.type] ?? (btn.label ? "text" : undefined);
  return { type: "button", ...(look && { variant: look }), ...btn, ...secondsData(btn, { delay: CYCLE_DELAY }) };
}

/** A list inside the sub-button. */
const list = (page, name, addLabel, addText, itemName, schema) => ({
  name,
  render: (value) =>
    itemListField(page, name, value, {
      addLabel,
      addText,
      schema,
      itemLabel: (item, i) => item.label || item.icon || t(itemName, page.hass, { n: i + 1 }),
      newItem: () => ({}),
    }),
});

export const subButtonFields = (editor) => (form, page) => {
  const entity = form.entity || editor._config?.entity;
  const choice = (name, label, options, write) => choiceField(editor, { name, label, options, wrap: true, write });
  // Without a type, the button is a small icon.
  const type = choice("type", "e_sub_type", ["button", "toggle", "cycle", "group"].map((kind) => [kind, `e_sub_type_${kind}`]), (kind) => page._setField("type", kind === "button" ? undefined : kind));
  const variant = choice("variant", "e_sub_variant", ["text", "tonal", "filled", "outlined"].map((look) => [look, `e_${look}`]), (look) => page._setField("variant", look));
  const icon = { name: "icon", label: "e_icon", template: true, selector: { icon: {} } };
  const own = { name: "entity", label: "e_sub_entity", helper: "e_sub_entity_help", selector: { entity: {} } };

  if (form.type === "group") {
    return [type, list(page, "buttons", "e_group_buttons", "ed_add_button", "e_button_n", [{ name: "icon", label: "e_icon", selector: { icon: {} } }, LABEL, ACTION]), variant];
  }
  if (form.type === "cycle") {
    return [
      type,
      own,
      { name: "attribute", label: "e_cycle_attribute", helper: "e_cycle_attribute_help", selector: entity ? { attribute: { entity_id: entity } } : text },
      list(page, "options", "e_cycle_options", "e_add_option", "e_option_n", [
        LABEL,
        { name: "icon", label: "e_icon", selector: { icon: {} } },
        { name: "value", label: "e_cycle_value", selector: stateSelector(entity, { attribute: form.attribute }) },
        ACTION,
      ]),
      secondsField("delay", "e_cycle_delay", 0, 5, { step: 0.1 }),
      variant,
    ];
  }
  if (form.type === "toggle") return [type, icon, LABEL, own, ACTION];
  return [type, icon, LABEL, { name: "name", label: "e_label_option", selector: text }, variant, ACTION];
};
