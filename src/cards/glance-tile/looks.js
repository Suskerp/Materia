import { svg } from "lit";
import { findForecast } from "./model.js";
import { isChart, isParts, measuredKind } from "./chart-model.js";

/** The looks of the glance tile (`variant`), in the order of the editor. */
export const LOOKS = [
  { title: "ed_gt_value_state", looks: ["plain", "binary", "vacuum"] },
  { title: "ed_gt_on_scale", looks: ["upright", "ladder", "bar", "ring", "percent", "fill", "scale", "zones"] },
  { title: "ed_gt_over_time", looks: ["spark", "weekbars", "lines", "columns", "timeline", "forecast"] },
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
    temperature: kind === "temperature" || unit === "°C" || unit === "°F",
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
    binary: !r.number && r.domain !== "vacuum",
    vacuum: r.domain === "vacuum",
    plain: true,
    timeline: !r.number,
    fill: r.limited,
    ladder: r.number && !r.temperature,
    progress_summary: r.number && !r.temperature,
    forecast: r.domain === "weather" || findForecast(stateObj.attributes).length > 0,
  };
  return all.filter((look) => fits[look] ?? r.number);
}

/** The ends of the scale that the tile uses without `min` and `max`. Null: none. */
export function automaticRange(variant, stateObj, unit = stateObj?.attributes?.unit_of_measurement) {
  if (variant === "upright" && measuredKind(stateObj) === "temperature") return unit === "°F" ? { min: 50, max: 86 } : { min: 10, max: 30 };
  const { min, max } = stateObj?.attributes ?? {};
  return { min: num(min) ?? 0, max: num(max) ?? (variant === "power" || (variant === "ladder" && unit === "W") ? 3000 : variant === "ladder" && unit === "kW" ? 3 : unit === "%" ? 100 : null) };
}

/** The older look `power` as a `ladder` that draws the same. The limits of `power` are in W, and those
 *  of `ladder` in the unit of the entity. */
export function powerAsLadder(config, stateObj) {
  const next = { auto_unit: true, ...config, variant: "ladder" };
  if (stateObj?.attributes?.unit_of_measurement !== "kW") return next;
  for (const name of ["min", "max"]) if (num(next[name]) != null) next[name] = num(next[name]) / 1000;
  return next;
}

/** The option with the text below the value. Null: this look has no such text. */
export function textOption(variant, config) {
  if (isChart(variant) || isParts(config) || ["scale", "zones", "detail", "forecast", "timeline", "vacuum"].includes(variant)) return null;
  if (variant === "progress_summary") return "caption";
  if (["fill", "bar", "ladder", "ring", "power"].includes(variant)) return config?.label ? "label" : "caption";
  if (["spark", "weekbars"].includes(variant)) return !config?.caption && config?.label ? "label" : "caption";
  return "label";
}

/** True when the look draws something in the color `accent`, without a choice of colors. */
export const usesAccent = (variant) => ["binary", "vacuum", "zones", "forecast", "detail"].includes(variant);

/** True when the value can have its own color: one color, a ready set or the steps of `ramp`. */
export function usesColors(variant, stateObj) {
  if (variant === "percent") return !["humidity", "moisture"].includes(stateObj?.attributes?.device_class);
  return ["upright", "power", "ladder", "bar", "ring", "fill", "spark", "weekbars", "progress_summary"].includes(variant);
}

/** The looks that show a number or a unit only in the texts of the user. */
const ONLY_IN_TEXT = {
  weekbars: { texts: ["caption"], precision: ["value", "min", "max", "summary_delta", "summary_delta_signed", "summary_delta_pct"] },
  progress_summary: { texts: ["headline", "caption", "footer"], precision: ["value", "min", "max"] },
};

/** True when the look uses `precision` or `unit`. */
export function usesNumberOption(option, config) {
  const look = config?.variant === "weekbars" && config.show_value !== false ? null : ONLY_IN_TEXT[config?.variant];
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

const axes = () => svg`<path class="axis" d="M1 0V46H96" />`;

const ART = {
  percent: () => svg`<circle class="off" cx="48" cy="24" r="21" /><path class="on" d="M27 24a21 21 0 0 0 42 0Q58 19 48 24T27 24" />`,
  upright: () => [rect(38, 2, 20, 44, 8, "off"), rect(38, 18, 20, 28, 8, "on")],
  binary: () => svg`<path class="on" d="M48 3l6 9 11-2-2 11 9 6-9 6 2 11-11-2-6 6-6-6-11 2 2-11-9-6 9-6-2-11 11 2z" />`,
  vacuum: () => svg`<circle class="on" cx="48" cy="24" r="20" /><circle class="hole" cx="48" cy="18" r="6" />`,
  plain: () => svg`<text class="on" x="48" y="34" text-anchor="middle" font-size="28" font-weight="500">21</text>`,
  fill: () => [rect(4, 4, 88, 40, 12, "off"), rect(4, 4, 54, 40, 12, "on")],
  bar: () => [rect(0, 19, 96, 10, 5, "off"), rect(0, 19, 58, 10, 5, "on")],
  ladder: () => steps([8, 15, 22, 30, 38]),
  ring,
  scale: () => [rect(0, 19, 96, 10, 5, "off"), rect(40, 14, 3, 20, 1.5, "soft"), rect(60, 10, 6, 28, 3, "on")],
  zones: () => [rect(0, 16, 28, 16, 5, "on"), rect(31, 16, 30, 16, 3, "on"), rect(64, 16, 32, 16, 5, "off")],
  lines: () => [
    axes(),
    svg`<path class="line" d="M8 42C20 42 24 8 40 8S62 36 90 40" />`,
    svg`<path class="line soft-line" d="M8 42C34 40 44 14 60 14S78 40 90 42" />`,
  ],
  columns: () => [axes(), ...[[30, 8], [36, 20], [24, 32], [10, 24]].flatMap(([a, b], i) => [rect(8 + i * 23, 44 - a, 8, a, 2, "on"), rect(17 + i * 23, 44 - b, 8, b, 2, "soft")])],
  spark: () => svg`<polygon class="soft" points="0,46 ${LINE} 96,46" /><polyline class="line" points=${LINE} />`,
  weekbars: days,
  timeline: () => [[10, 26], [0, 0], [40, 18]].flatMap(([x, w], i) => [rect(0, 5 + i * 14, 96, 9, 4.5, "off"), ...(w ? [rect(x, 5 + i * 14, w, 9, 3, "on")] : [rect(58, 19, 30, 9, 3, "on")])]),
  forecast: () => [4, 12, 22, 31, 37, 40, 40, 37, 31, 22, 12, 4].map((h, i) => rect(i * 8, 44 - h, 6, h, 2, i < 6 ? "on" : "soft")),
  detail: () => [svg`<text class="on" x="0" y="20" font-size="18" font-weight="500">21</text>`, ...HEIGHTS.map((h, i) => rect(40 + i * 8, 28 - h * 0.7, 6, h * 0.7, 1.5, i === 6 ? "on" : "soft")), rect(0, 38, 26, 6, 3, "off"), rect(35, 38, 26, 6, 3, "off"), rect(70, 38, 26, 6, 3, "off")],
  progress_summary: () => svg`<circle class="track" cx="22" cy="24" r="17" /><circle class="arc" cx="22" cy="24" r="17" pathLength="100" stroke-dasharray="60 100" transform="rotate(-90 22 24)" />${rect(50, 14, 46, 7, 3.5, "on")}${rect(50, 27, 32, 6, 3, "off")}`,
};

export const lookPicture = (look) => svg`${ART[look]?.() ?? ""}`;
