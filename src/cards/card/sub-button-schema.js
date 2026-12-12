import { isTemplate } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";

/**
 * The form of one sub-button, by its kind (button, toggle, cycle, group).
 * Shared by the card and the room card, which draw the same sub-buttons.
 */
export function subButtonSchema(btn, hass) {
    const h = hass;
    const type = btn?.type || "button";
    const iconIsTemplate = isTemplate(btn?.icon);
    const icon = iconIsTemplate
      ? { name: "icon", selector: { template: {} } }
      : { name: "icon", selector: { icon: {} } };
    const variant = {
      name: "variant",
      label: "e_sub_variant",
      selector: { select: { mode: "dropdown", options: [
        { value: "text", label: t("e_text", h) },
        { value: "tonal", label: t("e_tonal", h) },
        { value: "filled", label: t("e_filled", h) },
        { value: "outlined", label: t("e_outlined", h) },
      ] } },
    };
    const typeField = {
      name: "type",
      label: "e_sub_type",
      selector: { select: { mode: "dropdown", options: [
        { value: "button", label: t("e_sub_type_button", h) },
        { value: "toggle", label: t("e_sub_type_toggle", h) },
        { value: "cycle", label: t("e_sub_type_cycle", h) },
        { value: "group", label: t("e_sub_type_group", h) },
      ] } },
    };
    /** A list of small objects, edited in Home Assistant's own list editor. */
    const list = (name, label, fields) => ({
      name,
      label,
      selector: { object: { multiple: true, label_field: "label", description_field: "icon", fields } },
    });
    const f = {
      label: { label: t("e_sub_label", h), selector: { text: {} } },
      icon: { label: t("e_icon", h), selector: { icon: {} } },
      value: { label: t("e_cycle_value", h), selector: { text: {} } },
      tap_action: { label: t("sched_action", h), selector: { ui_action: {} } },
    };
    if (type === "group") {
      return [
        typeField,
        list("buttons", "e_group_buttons", { icon: f.icon, label: f.label, tap_action: f.tap_action }),
        variant,
      ];
    }
    if (type === "cycle") {
      return [
        typeField,
        list("options", "e_cycle_options", { label: f.label, icon: f.icon, value: f.value, tap_action: f.tap_action }),
        { name: "entity", label: "e_sub_entity", helper: "e_sub_entity_help", selector: { entity: {} } },
        { name: "attribute", label: "e_cycle_attribute", helper: "e_cycle_attribute_help", selector: { text: {} } },
        { name: "delay", label: "e_cycle_delay", selector: { number: { min: 0, max: 5000, step: 100, mode: "box", unit_of_measurement: "ms" } } },
        variant,
      ];
    }
    if (type === "toggle") {
      return [
        typeField,
        icon,
        { name: "label", label: "e_sub_label", selector: { text: {} } },
        { name: "entity", label: "e_sub_entity", helper: "e_sub_entity_help", selector: { entity: {} } },
        { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
      ];
    }
    return [
      typeField,
      icon,
      { name: "label", label: "e_sub_label", selector: { text: {} } },
      { name: "name", label: "e_label_option", selector: { text: {} } },
      variant,
      { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
    ];
  }

/**
 * Tidy an edited sub-button before it is stored: "Button" is the default kind
 * and empty fields are dropped, so an untouched entry stays the plain icon
 * button it was.
 */
export function cleanSubButton(next) {
  const out = { ...next };
  if (out.type === "button") delete out.type;
  for (const key of ["label", "variant", "entity", "attribute", "name"]) {
    if (out[key] === "" || out[key] == null) delete out[key];
  }
  return out;
}
