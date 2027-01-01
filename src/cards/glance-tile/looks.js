import { svg } from "lit";
import { findForecast } from "./model.js";

/** The looks of the glance tile (`variant`), in the order of the editor. */
export const LOOKS = [
  { title: "ed_gt_now", looks: ["percent", "battery", "temperature", "power", "energy", "binary", "vacuum", "plain"] },
  { title: "ed_gt_on_scale", looks: ["bar", "ring", "scale", "zones", "fill", "ladder"] },
  { title: "ed_gt_over_time", looks: ["spark", "sparkline", "weekbars", "events", "forecast"] },
  { title: "ed_gt_summary", looks: ["detail", "progress_summary"] },
];

const num = (value) => (value == null || value === "" || !Number.isFinite(Number(value)) ? null : Number(value));

/** What the entity measures. */
function readingOf(stateObj) {
  const { unit_of_measurement: unit, device_class: kind, state_class: series, max } = stateObj?.attributes ?? {};
  return {
    domain: String(stateObj?.entity_id ?? "").split(".")[0],
    number: num(stateObj?.state) != null || unit != null || series != null,
    percent: unit === "%",
    battery: kind === "battery",
    temperature: kind === "temperature" || unit === "°C" || unit === "°F",
    power: kind === "power" || unit === "W" || unit === "kW",
    energy: kind === "energy" || ["Wh", "kWh", "MWh"].includes(unit),
    limited: unit === "%" || num(max) != null,
  };
}

/** The looks that can show this entity. Without an entity: all looks. */
export function looksFor(stateObj) {
  const all = LOOKS.flatMap((group) => group.looks);
  if (!stateObj) return all;
  const r = readingOf(stateObj);
  const fits = {
    percent: r.percent,
    battery: r.battery,
    temperature: r.temperature,
    power: r.power,
    energy: r.energy,
    binary: !r.number && r.domain !== "vacuum",
    vacuum: r.domain === "vacuum",
    plain: true,
    fill: r.limited,
    ladder: r.number && !r.temperature,
    progress_summary: r.number && !r.temperature,
    forecast: r.domain === "weather" || findForecast(stateObj.attributes).length > 0,
  };
  return all.filter((look) => fits[look] ?? r.number);
}

/** The ends of the scale that the tile uses without `min` and `max`. Null: none. */
export function automaticRange(variant, stateObj, unit = stateObj?.attributes?.unit_of_measurement) {
  if (variant === "temperature") return unit === "°F" ? { min: 50, max: 86 } : { min: 10, max: 30 };
  const { min, max } = stateObj?.attributes ?? {};
  return { min: num(min) ?? 0, max: num(max) ?? (variant === "power" ? 3000 : unit === "%" ? 100 : null) };
}

/** The option with the text below the value. Null: this look has no such text. */
export function textOption(variant, config) {
  if (["scale", "zones", "detail", "forecast", "vacuum"].includes(variant)) return null;
  if (variant === "progress_summary") return "caption";
  if (["fill", "bar", "ladder", "ring", "power"].includes(variant)) return config?.label ? "label" : "caption";
  if (["spark", "sparkline", "weekbars", "events"].includes(variant)) return !config?.caption && config?.label ? "label" : "caption";
  return "label";
}

/** True when the look draws something in the color `accent`. */
export function usesAccent(variant, stateObj) {
  if (variant === "percent") return !["battery", "humidity", "moisture"].includes(stateObj?.attributes?.device_class);
  return !["battery", "temperature", "plain", "scale"].includes(variant);
}

/** The looks that show a number or a unit only in the texts of the user. */
const ONLY_IN_TEXT = {
  events: { texts: ["caption"], precision: ["value", "min", "max", "summary_delta", "summary_delta_signed", "summary_delta_pct"] },
  progress_summary: { texts: ["headline", "caption", "footer"], precision: ["value", "min", "max"] },
};

/** True when the look uses `precision` or `unit`. */
export function usesNumberOption(option, config) {
  const look = ONLY_IN_TEXT[config?.variant];
  if (!look) return true;
  const names = option === "unit" ? ["unit"] : look.precision;
  return look.texts.some((text) => names.some((name) => String(config[text] ?? "").includes(`{${name}}`)));
}

/* ---- the small pictures ---- */

const HEIGHTS = [16, 15, 14, 17, 23, 30, 36];
const LINE = "0,30 9,32 18,33 27,30 36,24 45,17 54,12 63,15 72,21 81,18 96,24";
const rect = (x, y, width, height, r, name) => svg`<rect class=${name} x=${x} y=${y} width=${width} height=${height} rx=${r} />`;
const days = () => HEIGHTS.map((h, i) => rect(i * 14, 44 - h, 10, h, 2, i === HEIGHTS.length - 1 ? "on" : "soft"));
const ring = () => svg`<circle class="track" cx="48" cy="24" r="18" /><circle class="arc" cx="48" cy="24" r="18" pathLength="100" stroke-dasharray="60 100" transform="rotate(-90 48 24)" />`;
const steps = (heights) => heights.map((h, i) => rect(i * 19 + 2, 42 - h, 16, h, 3, i < 3 ? "on" : "off"));

const ART = {
  percent: () => svg`<circle class="off" cx="48" cy="24" r="21" /><path class="on" d="M27 24a21 21 0 0 0 42 0Q58 19 48 24T27 24" />`,
  battery: () => [rect(38, 2, 20, 44, 8, "off"), rect(38, 18, 20, 28, 8, "on")],
  temperature: () => [rect(43, 2, 10, 34, 5, "off"), rect(43, 18, 10, 20, 5, "on"), svg`<circle class="on" cx="48" cy="38" r="9" />`],
  power: () => steps([18, 22, 27, 31, 36]),
  energy: () => svg`<path class="on" d="M52 2 32 28h13l-3 18 22-27H50z" />`,
  binary: () => svg`<path class="on" d="M48 3l6 9 11-2-2 11 9 6-9 6 2 11-11-2-6 6-6-6-11 2 2-11-9-6 9-6-2-11 11 2z" />`,
  vacuum: () => svg`<circle class="on" cx="48" cy="24" r="20" /><circle class="hole" cx="48" cy="18" r="6" />`,
  plain: () => svg`<text class="on" x="48" y="34" text-anchor="middle" font-size="28" font-weight="500">21</text>`,
  fill: () => [rect(4, 4, 88, 40, 12, "off"), rect(4, 4, 54, 40, 12, "on")],
  bar: () => [rect(0, 19, 96, 10, 5, "off"), rect(0, 19, 58, 10, 5, "on")],
  ladder: () => steps([8, 15, 22, 30, 38]),
  ring,
  scale: () => [rect(0, 19, 96, 10, 5, "off"), rect(40, 14, 3, 20, 1.5, "soft"), rect(60, 10, 6, 28, 3, "on")],
  zones: () => [rect(0, 16, 28, 16, 5, "on"), rect(31, 16, 30, 16, 3, "on"), rect(64, 16, 32, 16, 5, "off")],
  spark: () => svg`<polygon class="soft" points="0,46 ${LINE} 96,46" /><polyline class="line" points=${LINE} />`,
  sparkline: () => svg`<polyline class="line" points=${LINE} />`,
  weekbars: days,
  events: () => [6, 12, 26, 6, 18, 6, 30].map((h, i) => rect(i * 14, 40 - h, 10, h, 2, h > 6 ? "on" : "off")),
  forecast: () => [4, 12, 22, 31, 37, 40, 40, 37, 31, 22, 12, 4].map((h, i) => rect(i * 8, 44 - h, 6, h, 2, i < 6 ? "on" : "soft")),
  detail: () => [svg`<text class="on" x="0" y="20" font-size="18" font-weight="500">21</text>`, ...HEIGHTS.map((h, i) => rect(40 + i * 8, 28 - h * 0.7, 6, h * 0.7, 1.5, i === 6 ? "on" : "soft")), rect(0, 38, 26, 6, 3, "off"), rect(35, 38, 26, 6, 3, "off"), rect(70, 38, 26, 6, 3, "off")],
  progress_summary: () => svg`<circle class="track" cx="22" cy="24" r="17" /><circle class="arc" cx="22" cy="24" r="17" pathLength="100" stroke-dasharray="60 100" transform="rotate(-90 22 24)" />${rect(50, 14, 46, 7, 3.5, "on")}${rect(50, 27, 32, 6, 3, "off")}`,
};

export const lookPicture = (look) => svg`${ART[look]?.() ?? ""}`;
