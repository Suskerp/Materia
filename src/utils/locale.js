/** Number and time formats from the user's Home Assistant profile. */
import { t } from "./i18n.js";

const NUMBER_LOCALES = {
  comma_decimal: ["en-US", "en"], // 1,234,567.89
  decimal_comma: ["de", "es", "it"], // 1.234.567,89
  space_comma: ["fr", "sv", "cs"], // 1 234 567,89
  quote_decimal: ["de-CH"], // 1'234'567.89
  none: ["en-US-u-nu-latn"], // 1234567.89, see formatNumber
};

const language = (hass) => hass?.locale?.language || hass?.language || globalThis.navigator?.language || "en";

/** `n` in the number format of the profile. `options` are those of Intl.NumberFormat. */
export function formatNumber(n, hass, options = {}) {
  const format = hass?.locale?.number_format;
  const locale = format === "system" ? undefined : NUMBER_LOCALES[format] ?? language(hass);
  return n.toLocaleString(locale, format === "none" ? { ...options, useGrouping: false } : options);
}

/** `options` of Intl.DateTimeFormat with the 12 or 24-hour clock of the profile. */
export function clockOptions(hass, options) {
  const format = hass?.locale?.time_format;
  if (format === "12") return { ...options, hour12: true };
  if (format === "24") return { ...options, hourCycle: "h23" };
  return options;
}

/** "5 minutes ago" in the language of the profile. */
export function timeAgo(date, hass, now = Date.now()) {
  const minutes = Math.floor((now - new Date(date)) / 60_000);
  if (Number.isNaN(minutes)) return "";
  if (minutes < 1) return t("just_now", hass);
  const format = new Intl.RelativeTimeFormat(language(hass), { numeric: "always" });
  if (minutes < 60) return format.format(-minutes, "minute");
  if (minutes < 1440) return format.format(-Math.floor(minutes / 60), "hour");
  return format.format(-Math.floor(minutes / 1440), "day");
}
