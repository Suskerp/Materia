/**
 * Material You color palette for the editors' friendly color picker.
 *
 * Each option stores:
 *   value  — what gets written to config: a CSS custom property reference with
 *            the light-mode hex as a fallback, so the card also has its colour
 *            on a theme that does not define the token
 *   swatch — what the preview circle renders; the SAME reference. This guarantees the swatch shows
 *            exactly what the card will show (even if you customise
 *            custom_colors.json), while still rendering a sensible color when
 *            the material-you-utilities theme hasn't injected the token yet.
 *
 * The hex fallbacks mirror the light-mode defaults in custom_colors.json.
 */

const token = (name, hex) => (hex ? `var(${name}, ${hex})` : `var(${name})`);

/** Dark text for a full color. Each color that the palette pairs with this text
 *  has a contrast of 4.5:1 or more, in light and in dark mode (test/palette.test.js). */
export const INK = token("--md-sys-cust-color-on-scale", "#1F1A12");
/** How older configs have this color. */
const OLD_INK = "#1F1A12";
/** `on`: the ink that belongs on this colour, written along with it when the
 *  field has a text twin. `ink: true` marks an option that is itself an ink. */
const cust = (key, label, hex, extra) => ({
  value: token(`--md-sys-cust-color-${key}`, hex),
  swatch: token(`--md-sys-cust-color-${key}`, hex),
  label,
  ...extra,
});
const sys = (key, label, extra) => ({
  value: token(`--md-sys-color-${key}`),
  swatch: token(`--md-sys-color-${key}`),
  label,
  ...extra,
});
const on = (key, hex) => ({ on: token(`--md-sys-cust-color-${key}`, hex) });
const sysOn = (key) => ({ on: token(`--md-sys-color-on-${key}`) });
const ink = { ink: true };
const full = { on: INK };

export const COLOR_GROUPS = [
  {
    title: "e_pal_colors",
    options: [
      cust("weather-sun", "e_pal_sun", "#F2B500", full),
      cust("scale-yellow", "e_pal_yellow", "#C7A128", full),
      cust("scale-orange", "e_pal_orange", "#D9713C", full),
      cust("scale-red", "e_pal_red", "#C94D42"),
      cust("scale-maroon", "e_pal_maroon", "#7A4040"),
      cust("scale-purple", "e_pal_purple", "#8A4DA3"),
      cust("weather-rain", "e_pal_blue", "#2E86E0", full),
      cust("scale-green", "e_pal_green", "#5E9E50", full),
      cust("weather-cloud", "e_pal_cloud", "#9FA9B7", full),
      cust("weather-cloud-dark", "e_pal_cloud_dark", "#6F7A8A"),
      cust("weather-snow", "e_pal_snow", "#AEB8C4", full),
      cust("weather-moon", "e_pal_moon", "#5961C2"),
      { value: INK, swatch: INK, label: "e_pal_dark_ink", ink: true },
    ],
  },
  {
    title: "e_pal_theme",
    options: [
      sys("primary", "e_pal_primary", sysOn("primary")),
      sys("primary-container", "e_pal_primary_soft", sysOn("primary-container")),
      sys("secondary", "e_pal_secondary", sysOn("secondary")),
      sys("secondary-container", "e_pal_secondary_soft", sysOn("secondary-container")),
      sys("tertiary", "e_pal_tertiary", sysOn("tertiary")),
      sys("tertiary-container", "e_pal_tertiary_soft", sysOn("tertiary-container")),
      sys("surface-container", "e_pal_surface", { on: token("--md-sys-color-on-surface") }),
      sys("on-surface", "e_pal_on_surface", ink),
    ],
  },
  {
    title: "e_pal_states",
    options: [
      cust("light", "e_pal_light", "#FEE082", on("on-light", "#745D00")),
      cust("light-container", "e_pal_light_soft", "#FEEFCA", on("on-light", "#745D00")),
      cust("on-light", "e_pal_light_ink", "#745D00", ink),
      cust("device", "e_pal_device", "#D9E2FE", on("on-device", "#0156CF")),
      cust("device-container", "e_pal_device_soft", "#EDF0FF", on("on-device", "#0156CF")),
      cust("on-device", "e_pal_device_ink", "#0156CF", ink),
      cust("warning", "e_pal_warning", "#D9A000", on("on-warning", "#4A3A00")),
      cust("warning-container", "e_pal_warning_soft", "#FEEFCA", on("on-warning-container", "#745D00")),
      cust("on-warning", "e_pal_warning_ink", "#4A3A00", ink),
      cust("on-warning-container", "e_pal_warning_soft_ink", "#745D00", ink),
      cust("error", "e_pal_error", "#B3261E", on("on-error", "#FFFFFF")),
      cust("error-container", "e_pal_error_soft", "#F9DEDC", on("on-error-container", "#410E0B")),
      cust("on-error", "e_pal_error_ink", "#FFFFFF", ink),
      cust("on-error-container", "e_pal_error_soft_ink", "#410E0B", ink),
      sys("error", "e_pal_theme_error", sysOn("error")),
      sys("error-container", "e_pal_theme_error_soft", sysOn("error-container")),
    ],
  },
  {
    title: "e_pal_climate",
    options: [
      cust("climate-heat", "e_pal_heat", "#FFDFD4", on("on-climate-heat", "#A14614")),
      cust("climate-heat-container", "e_pal_heat_soft", "#FFEEE9", on("on-climate-heat", "#A14614")),
      cust("climate-heat-accent", "e_pal_heat_accent", "#A14614"),
      cust("on-climate-heat", "e_pal_heat_ink", "#A14614", ink),
      cust("climate-cool", "e_pal_cool", "#D3E8FF", on("on-climate-cool", "#205F82")),
      cust("climate-cool-container", "e_pal_cool_soft", "#EAF3FF", on("on-climate-cool", "#205F82")),
      cust("climate-cool-accent", "e_pal_cool_accent", "#205F82"),
      cust("on-climate-cool", "e_pal_cool_ink", "#205F82", ink),
      cust("climate-auto", "e_pal_auto", "#D4EBDD", on("on-climate-auto", "#2E5E44")),
      cust("climate-auto-container", "e_pal_auto_soft", "#EAF6EE", on("on-climate-auto", "#2E5E44")),
      cust("climate-auto-accent", "e_pal_auto_accent", "#2E5E44"),
      cust("on-climate-auto", "e_pal_auto_ink", "#2E5E44", ink),
      cust("water-eco", "e_pal_eco", "#C8E6C9", on("on-water-eco", "#256029")),
      cust("water-eco-container", "e_pal_eco_soft", "#E6F4EA", on("on-water-eco", "#256029")),
      cust("on-water-eco", "e_pal_eco_ink", "#256029", ink),
      cust("water-performance", "e_pal_perf", "#FFD1B0", on("on-water-performance", "#9C3A00")),
      cust("water-performance-container", "e_pal_perf_soft", "#FFEDE0", on("on-water-performance", "#9C3A00")),
      cust("on-water-performance", "e_pal_perf_ink", "#9C3A00", ink),
    ],
  },
];

const OPTIONS = COLOR_GROUPS.flatMap((g) => g.options);

/** `var(--x)` and `var(--x, #hex)` name the same colour: configs written before
 *  the fallback was added must still be recognised. */
const tokenOf = (value) => /^\s*var\(\s*(--[\w-]+)\s*(?:,[^()]*)?\)\s*$/.exec(value)?.[1] ?? null;
const BY_TOKEN = new Map(OPTIONS.map((o) => [tokenOf(o.value) ?? o.value, o]));
BY_TOKEN.set(OLD_INK, BY_TOKEN.get(tokenOf(INK)));

/** The palette entry a config value stands for, or null for a custom colour. */
export function findColor(value) {
  if (typeof value !== "string") return null;
  return BY_TOKEN.get(tokenOf(value) ?? value) ?? null;
}

/** Same colour, written either way. */
export const sameColor = (a, b) => a === b || (!!findColor(a) && findColor(a) === findColor(b));

/**
 * `config` with colour `name` set to `value`, and its text twin `<name>_on`
 * along with it, so a background never ends up under an ink made for another.
 *
 * The twin only moves while it is unset or still the ink the previous
 * background brought. An ink the user chose, or a template, stays.
 */
export function withColor(config, name, value, hasTwin = true) {
  const next = { ...config };
  if (value) next[name] = value;
  else delete next[name];
  if (!hasTwin) return next;
  const twin = `${name}_on`;
  const brought = findColor(config?.[name])?.on;
  const free = !config?.[twin] || (!!brought && (config[twin] === brought || sameColor(config[twin], brought)));
  if (!free) return next;
  const inkValue = findColor(value)?.on;
  if (inkValue) next[twin] = inkValue;
  else delete next[twin];
  return next;
}
