import { html } from "lit";
import { choiceField } from "../../utils/choice-field.js";
import { itemFields, noteField } from "../../utils/item-fields.js";
import "../../utils/item-list.js";
import { alertForm, alertFromForm } from "../../utils/media-editor-model.js";
import { isTemplate } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";

/* The fields that all three hero cards have in common. */

const text = { text: {} };

export const sizeField = (editor) =>
  choiceField(editor, {
    name: "variant",
    label: "f_size",
    options: [["hero", "e_large"], ["sidekick", "e_small"]],
    write: (value) => editor._setField("variant", value),
  });

/** Only the large card has the shape. */
export const burstField = (editor) =>
  editor._config?.variant === "sidekick" ? [] : [{ name: "burst", label: "e_show_decora_shape", selector: { boolean: {} } }];

export const alertColorField = { name: "alert_tints_hero", label: "ed_alert_tints", selector: { boolean: {} } };

export const alertList = (config) => config?.alerts ?? (config?.alert ? [config.alert].flat() : []);

const alertFields = (editor, vacuum) => (form, page) => [
  { name: "text", label: "e_text", helper: form.entity && !vacuum ? "ed_alert_text_help" : "ed_alert_template_help", template: true, selector: text },
  // The vacuum card shows an alert as long as it has a text. Its entity is only for the tap.
  { name: "entity", ...(vacuum && { label: "ed_li_tap_entity" }), selector: { entity: {} } },
  ...(form.entity && !vacuum
    ? [{ name: "state", label: "ed_alert_state", helper: "ed_alert_state_help", sub: true, selector: { state: { entity_id: form.entity, multiple: true } } }]
    : []),
  { name: "icon", selector: { icon: {} } },
  ...(vacuum ? [severityField(editor, page)] : []),
  { name: "color", label: "e_background", color: true, selector: text },
  { name: "color_on", label: "e_text_color", color: true, selector: text },
  { name: "tap_action", label: "ed_alert_action", selector: { ui_action: { default_action: "more-info" } } },
];

/** Without a severity, the card shows an error. */
const severityField = (editor, page) => {
  const field = choiceField(editor, {
    name: "severity",
    label: "ed_alert_severity",
    options: ["error", "warning", "info"].map((value) => [value, `ed_alert_${value}`]),
    write: (value) => page._setField("severity", value),
  });
  return { ...field, render: (value) => field.render(value ?? "error") };
};

/** The list of alerts. `vacuum`: an alert has a severity, and only its text decides when it shows. */
export function alertsField(editor, vacuum = false) {
  // The editor keeps this field, so read `hass` at the moment of use.
  const name = (entity) => editor.hass.states?.[entity]?.attributes?.friendly_name || entity;
  return {
    name: "alerts",
    render: () => html`<materia-item-list-editor
      .hass=${editor.hass}
      .items=${alertList(editor._config)}
      .itemLabel=${(alert, i) => (alert.text && !isTemplate(alert.text) ? alert.text : name(alert.entity) || t("ed_alert_n", editor.hass, { n: i + 1 }))}
      .itemText=${(alert) => name(alert.entity) ?? ""}
      .itemBody=${itemFields(editor, { fields: alertFields(editor, vacuum), toForm: alertForm, fromForm: alertFromForm })}
      .newItem=${() => ({ text: "" })}
      addText="ed_add_alert"
      @value-changed=${(e) => {
        e.stopPropagation();
        // The list replaces the old option for one alert.
        const { alert, alerts, ...rest } = editor._config;
        editor._commit(e.detail.value.length ? { ...rest, alerts: e.detail.value } : rest);
      }}
    ></materia-item-list-editor>
    ${alertList(editor._config).length > 1 ? noteField(editor, "ed_alert_order").render() : ""}`,
  };
}
