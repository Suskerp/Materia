import { html } from "lit";
import { choiceField } from "../../../utils/choice-field.js";
import { itemListField } from "../../../utils/item-list.js";
import { t, tr } from "../../../utils/i18n.js";
import { VALUE_ICONS } from "./defaults.js";
import { freeTypes, listValues, typeOf, valueForm, valueFromForm, withValues } from "./values.js";

/** The values that the card uses when the config does not set these options. */
export const weatherDefaults = (config) => ({ hide_quiet: true, sort_by_severity: false, show_chevron: config.tap_action?.action === "navigate" });

const NAMES = {
  minmax: "ed_wg_high_low",
  precipitation: "wg_rain",
  wind: "wm_wind",
  uv: "wm_uv_index",
  humidity: "wm_humidity",
  pressure: "wm_pressure",
  pollen: "wm_pollen",
  aqi: "wm_air_quality",
  sensor: "ed_wg_sensor",
};

/** The values with a text before the value. */
const WITH_LABEL = ["precipitation", "pollen", "sensor"];

/** The sections of the editor for the variant `weather`. */
export function weatherSections(editor, variant) {
  const order = choiceField(editor, {
    name: "sort_by_severity",
    label: "ed_wg_order",
    options: [[false, "ed_wg_as_list"], [true, "ed_wg_worst"]],
    write: (value) => editor._commit(withValues(editor._config, listValues(editor._config), value)),
  });
  return [
    {
      title: "e_content",
      icon: "mdi:card-text-outline",
      fields: [
        variant,
        { name: "entity", label: "e_weathe_entity", required: true, selector: { entity: { domain: "weather" } } },
        { name: "metrics", render: () => valueList(editor) },
        {
          ...order,
          render: (value) => html`${order.render(!!value)}
            ${value ? html`<div class="field-helper" style="margin-top:6px">${t("ed_wg_same_level", editor.hass)}</div>` : ""}`,
        },
        { name: "max_metrics", label: "ed_wg_max", selector: { number: { min: 1, max: 8, step: 1, mode: "box" } } },
        { name: "hide_quiet", label: "ed_wg_hide_quiet", selector: { boolean: {} } },
        { name: "show_metric_icons", label: "ed_wg_icons", selector: { boolean: {} } },
        { heading: "ed_wg_warnings" },
        { name: "alerts_entity", label: "ed_wg_alerts_entity", selector: { entity: { domain: ["binary_sensor", "sensor"] } } },
        { name: "alert", label: "ed_wg_alert", template: true, selector: { text: {} } },
      ],
    },
    {
      title: "ed_wg_sensors",
      icon: "mdi:access-point",
      fields: [
        { name: "temperature_entity", label: "ed_wg_temperature", helper: "ed_wg_temperature_help", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
        { name: "moon_entity", label: "e_moon_phase_sensor", helper: "e_moon_help", selector: { entity: { domain: "sensor" } } },
      ],
    },
    {
      title: "e_appearance",
      icon: "mdi:palette-outline",
      fields: [
        { name: "color", label: "e_background", color: true, template: true, selector: { text: {} } },
        { name: "color_on", label: "e_text_color", color: true, template: true, selector: { text: {} } },
      ],
    },
    {
      title: "e_actions",
      icon: "mdi:gesture-tap",
      fields: [
        { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } },
        { name: "show_chevron", label: "ed_wg_chevron", selector: { boolean: {} } },
      ],
    },
  ];
}

/** An item of the list: { entry, icon, set }. See valueFromForm for `set`. */
function valueList(editor) {
  const entries = listValues(editor._config);
  const item = (entry, set) => ({ entry, icon: entry?.icon || VALUE_ICONS[typeOf(entry)], set });
  const writer = {
    hass: editor.hass,
    _commit: ({ metrics }) => {
      const config = withValues(editor._config, metrics.map((value) => value.entry));
      for (const [option, value] of metrics.flatMap((entry) => Object.entries(entry.set ?? {}))) {
        if (value === undefined) delete config[option];
        else config[option] = value;
      }
      editor._commit(config);
    },
  };
  return itemListField(writer, "metrics", entries.map((entry) => item(entry)), {
    addLabel: "ed_wg_values",
    addText: "ed_wg_add",
    keepEmpty: true,
    noCopy: true,
    itemLabel: ({ entry }) => valueName(editor, entry),
    itemText: ({ entry }) => sensorNames(editor, entry),
    newItem: () => item(freeTypes(listValues(editor._config))[0]),
    schema: ({ entry }) => valueSchema(editor, typeOf(entry), entry),
    toForm: ({ entry }) => valueForm(entry, editor._config),
    fromForm: (old, form) => {
      const { entry, set } = valueFromForm(old.entry, form, editor._config);
      return item(entry, set);
    },
  });
}

function valueSchema(editor, type, entry) {
  const options = freeTypes(listValues(editor._config), type).map((value) => ({ value, label: NAMES[value] ?? value }));
  const fields = [{ name: "type", label: "ed_wg_value", required: true, selector: { select: { mode: "dropdown", options } } }];
  if (type === "pollen") fields.push({ name: "entities", label: "e_pollen_sensor", selector: { entity: { domain: "sensor", multiple: true } } });
  if (type === "aqi") fields.push({ name: "entity", label: "ed_wg_aqi_sensor", selector: { entity: { domain: "sensor" } } });
  if (type === "sensor") fields.push({ name: "entity", label: "ed_wg_sensor", required: true, selector: { entity: {} } });
  if (WITH_LABEL.includes(type)) fields.push({ name: "label", label: "ed_wg_label", selector: { text: {} } });
  if (type === "sensor") fields.push({ name: "unit", label: "f_unit", helper: "e_unit_help", selector: { text: {} } });
  fields.push({ name: "icon", label: "e_icon", selector: { icon: { placeholder: VALUE_ICONS[type] } } });
  if (type === "sensor" || entry?.severity != null) {
    fields.push({ name: "severity", label: "ed_wg_level", helper: "ed_wg_level_help", selector: { number: { min: 0, max: 4, step: 1, mode: "box" } } });
  }
  return fields;
}

function entityName(editor, id) {
  return editor.hass.states[id]?.attributes.friendly_name || id;
}

function valueName(editor, entry) {
  const type = typeOf(entry);
  if (type === "sensor") return entry.label || (entry.entity && entityName(editor, entry.entity)) || t("ed_wg_sensor", editor.hass);
  return tr(NAMES[type], editor.hass) ?? type;
}

function sensorNames(editor, entry) {
  const { entities, entity } = valueForm(entry, editor._config);
  return [entities ?? entity ?? []].flat().map((id) => entityName(editor, id)).join(", ");
}
