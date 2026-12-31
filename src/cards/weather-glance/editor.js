import { html } from "lit";
import { computeHelper, computeLabel } from "../../utils/editor-helpers.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { localize, t, tr } from "../../utils/i18n.js";

const METRIC_OPTIONS = [
  { value: "minmax", label: "e_high_low" },
  { value: "wind", label: "wm_wind" },
  { value: "humidity", label: "wm_humidity" },
  { value: "uv", label: "wm_uv_index" },
  { value: "precipitation", label: "wm_precipitation" },
  { value: "pressure", label: "wm_pressure" },
  { value: "pollen", label: "e_pollen_worst_specie" },
  { value: "aqi", label: "wm_air_quality" },
];

class MateriaWeatherGlanceEditor extends SmartEditorBase {
  _formData() {
    return { metrics: ["minmax"], hide_quiet: true, show_chevron: this._config?.tap_action?.action === "navigate", ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "weather" } } },
          { name: "moon_entity", label: "e_moon_phase_sensor", selector: { entity: { domain: "sensor" } } },
          { name: "temperature_entity", label: "e_real_temper_sensor", selector: { entity: { domain: "sensor", device_class: "temperature" } } },
          { name: "metrics", label: "e_subtit_metric_condit", selector: { select: { multiple: true, mode: "list", options: METRIC_OPTIONS } } },
          { name: "sort_by_severity", label: "e_sort_metric_worst", selector: { boolean: {} } },
          { name: "max_metrics", label: "e_max_metric_on", selector: { number: { min: 1, max: 8, step: 1, mode: "box" } } },
          { name: "show_metric_icons", label: "e_show_metric_icons", selector: { boolean: {} } },
          { name: "pollen_entities", label: "e_pollen_sensor_for", selector: { entity: { domain: "sensor", multiple: true } } },
          { name: "aqi_entity", label: "e_aqi_sensor_for", selector: { entity: { domain: "sensor" } } },
          { name: "hide_quiet", label: "ed_glance_hide_quiet", selector: { boolean: {} } },
          { name: "alerts_entity", label: "ed_glance_alerts_entity", selector: { entity: { domain: ["binary_sensor", "sensor"] } } },
          { name: "alert", label: "e_alert_text_templa", template: true, selector: { text: {} } },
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
          { name: "show_chevron", label: "e_wg_chevron", selector: { boolean: {} } },
        ],
      },
    ];
  }

  /* ---- Tie-break priority: drag-to-sort list ---------------------------- */

  get _priority() {
    return this._config?.priority ?? ["precipitation", "pollen", "aqi"];
  }

  _renderExtra() {
    const prio = this._priority;
    const remaining = METRIC_OPTIONS.filter((o) => !prio.includes(o.value));
    return html`
      ${itemListField(this, "priority", prio, {
        itemLabel: (value) => tr(METRIC_OPTIONS.find((o) => o.value === value)?.label, this.hass) ?? value,
        flat: true,
        noAdd: true,
        keepEmpty: true,
        addLabel: "e_tiebreak",
      })}
      ${remaining.length
        ? html`<ha-form
            .hass=${this.hass}
            .data=${{}}
            .schema=${localize([{ name: "add", label: "e_add_metric_priori", selector: { select: { mode: "dropdown", options: remaining } } }], this.hass)}
            .computeLabel=${computeLabel}
            .computeHelper=${computeHelper}
            @value-changed=${(e) => {
              const v = e.detail.value?.add;
              if (v) this._commit({ ...this._config, priority: [...prio, v] });
            }}
          ></ha-form>`
        : ""}
    `;
  }
}

customElements.define("materia-weather-glance-editor", MateriaWeatherGlanceEditor);
