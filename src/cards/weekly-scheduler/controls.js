/**
 * What a period does to one device, drawn from the settings schema of that device (targets.js).
 * Each kind of setting has one control, also for a light, a thermostat or a script:
 *
 * - a number with a small range: a row with a field between minus and plus
 * - a share, such as brightness: a slider
 * - a state or a mode: a connected button group
 * - anything else: the selector of Home Assistant
 */
import { html, nothing } from "lit";
import { settingsSchema } from "./targets.js";
import { formatNumber } from "../../utils/locale.js";

const SLIDERS = new Set(["brightness_pct", "percentage", "color_temp_kelvin"]);
const STEPPED = new Set(["temperature", "target_temp_low", "target_temp_high", "humidity", "value"]);

const round = (value, step) => {
  const decimals = String(step).split(".")[1]?.length || 0;
  return Number((Math.round(value / step) * step).toFixed(decimals));
};

/** Quick picks for a temperature: four common targets in the range of the device. */
export function quickTemperatures(member, min, max, unit) {
  const list = Array.isArray(member.quick) && member.quick.length ? member.quick : unit === "°F" ? [61, 64, 68, 72] : [16, 18, 20, 22];
  return list.map(Number).filter((v) => Number.isFinite(v) && v >= min && v <= max);
}

/** A connected M3 button group for a choice that the editor owns. */
export function choiceGroup(host, options, selected, change, { label = "" } = {}) {
  return html`<materia-button-group
    .hass=${host.hass}
    .value=${String(selected ?? "")}
    .config=${{ group: "connected", size: "s", preset: "secondary", variant: "filled", aria_label: label, options: options.map((o) => ({ ...o, active: o.value === selected })) }}
    @option-selected=${(e) => {
      e.stopPropagation();
      change(e.detail.option.value);
    }}
  ></materia-button-group>`;
}

/** A row with a name, and a field between minus and plus. All times and numbers use it. */
export function stepRow({ label, second, less, more, lessName, moreName, lessOff, moreOff, field, error, below }) {
  return html`<div class="row ${error ? "wrong" : ""}">
    <div class="line">
      <span class="label">${label}${second ? html`<small>${second}</small>` : nothing}</span>
      <span class="steps">
        <button class="step" aria-label=${lessName} ?disabled=${lessOff} @click=${less}><ha-icon icon="mdi:minus"></ha-icon></button>
        ${field}
        <button class="step" aria-label=${moreName} ?disabled=${moreOff} @click=${more}><ha-icon icon="mdi:plus"></ha-icon></button>
      </span>
    </div>
    ${error ?? nothing}${below ?? nothing}
  </div>`;
}

function numberRow(host, field, value, set, below) {
  const { min = 0, max = 100, step = 1, unit_of_measurement: unit = "" } = field.selector.number;
  const n = Number.isFinite(Number(value)) ? Number(value) : min;
  // The unit is a part of the text, so that both stand in the center of the field.
  const shown = (v) => [formatNumber(v, host.hass), unit].filter(Boolean).join("\u00a0");
  const go = (delta) => set(round(Math.min(max, Math.max(min, n + delta)), step));
  return stepRow({
    label: field.label,
    lessName: `${host._label("lower")} ${field.label}`, moreName: `${host._label("raise")} ${field.label}`,
    lessOff: n <= min, moreOff: n >= max, less: () => go(-step), more: () => go(step), below,
    field: html`<label class="field"><input type="text" inputmode="decimal" aria-label=${field.label} size="4" .value=${shown(n)}
      @focus=${(e) => e.target.select()}
      @change=${(e) => {
        const typed = Number(e.target.value.replace(",", ".").replace(/[^\d.-]/g, ""));
        if (e.target.value.trim() && Number.isFinite(typed)) set(Math.min(max, Math.max(min, typed)));
        e.target.value = shown(Number.isFinite(typed) ? Math.min(max, Math.max(min, typed)) : n);
      }}></label>`,
  });
}

function sliderRow(host, field, value, set) {
  const { min = 0, max = 100, step = 1, unit_of_measurement: unit = "" } = field.selector.number;
  const n = Number.isFinite(Number(value)) ? Number(value) : min;
  const share = (v) => `${((v - min) / (max - min || 1)) * 100}%`;
  const text = (v) => `${formatNumber(v, host.hass)}\u00a0${unit}`;
  return html`<label class="row slider">
    <span class="line"><span class="label">${field.label}</span><output>${text(n)}</output></span>
    <input type="range" min=${min} max=${max} step=${step} .value=${String(n)} style="--share:${share(n)}" aria-label=${field.label} aria-valuetext=${text(n)}
      @input=${(e) => {
        const v = Number(e.target.value);
        e.target.style.setProperty("--share", share(v));
        e.target.previousElementSibling.querySelector("output").textContent = text(v);
      }}
      @change=${(e) => set(Number(e.target.value))}>
  </label>`;
}

/**
 * The controls for one device at one moment. `settings` is the data of that moment, and
 * `change(next)` gets all of it with the new value.
 */
export function renderSettings(host, member, settings, change) {
  const schema = settingsSchema(member, host.hass, settings, (key) => host._label(key));
  const set = (name, value) => change({ ...settings, [name]: value });
  return schema.map((field) => {
    const value = settings[field.name];
    const choices = field.selector.select?.options;
    if (choices?.length <= 4) {
      // On and Off need no name.
      return html`<div class="row choice">${field.name === "state" ? nothing : html`<div class="line"><span class="label">${field.label}</span></div>`}${choiceGroup(host, choices, value, (v) => set(field.name, v), { label: field.label })}</div>`;
    }
    if (field.selector.number && SLIDERS.has(field.name)) return sliderRow(host, field, value, (v) => set(field.name, v));
    if (field.selector.number && STEPPED.has(field.name)) {
      const { min = 5, max = 35, unit_of_measurement: unit } = field.selector.number;
      const quick = field.name === "temperature" && member.entity?.startsWith("climate.") ? quickTemperatures(member, min, max, unit) : [];
      return numberRow(host, field, value, (v) => set(field.name, v), quick.length
        ? choiceGroup(host, quick.map((q) => ({ label: `${formatNumber(q, host.hass)}°`, aria_label: `${formatNumber(q, host.hass)} ${unit}`, value: q })), Number(value), (v) => set(field.name, v), { label: field.label })
        : nothing);
    }
    return html`<div class="row choice"><ha-selector .hass=${host.hass} .selector=${field.selector} .value=${value} .label=${field.label} @value-changed=${(e) => { e.stopPropagation(); set(field.name, e.detail.value); }}></ha-selector></div>`;
  });
}
