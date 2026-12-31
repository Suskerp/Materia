import test from "node:test";
import assert from "node:assert/strict";
import { formatNumber, clockOptions, timeAgo } from "../src/utils/locale.js";

const hass = (locale) => ({ locale: { language: "en", ...locale } });

test("numbers follow the number format of the profile", () => {
  assert.equal(formatNumber(1234.5, hass({ number_format: "language" })), "1,234.5");
  assert.equal(formatNumber(1234.5, hass({ number_format: "decimal_comma" })), "1.234,5");
  assert.equal(formatNumber(1234.5, hass({ number_format: "none" })), "1234.5");
  assert.equal(formatNumber(1234.5, hass({ language: "nl", number_format: "language" })), "1.234,5");
  assert.equal(formatNumber(2, undefined, { minimumFractionDigits: 1 }).length, 3);
});

test("times follow the 12 or 24-hour clock of the profile", () => {
  const at = new Date(2026, 0, 1, 21, 5);
  const show = (time_format) => at.toLocaleTimeString("en-US", clockOptions(hass({ time_format }), { hour: "2-digit", minute: "2-digit" }));
  assert.equal(show("24"), "21:05");
  assert.match(show("12"), /09:05\sPM/);
  assert.match(show("language"), /09:05\sPM/);
  assert.equal(new Date(2026, 0, 1, 0, 5).toLocaleTimeString("en-US", clockOptions(hass({ time_format: "24" }), { hour: "2-digit", minute: "2-digit" })), "00:05");
});

test("a past time is text in the language of the profile", () => {
  const now = Date.parse("2026-01-10T12:00:00Z");
  const ago = (minutes, language = "en") => timeAgo(new Date(now - minutes * 60_000).toISOString(), hass({ language }), now);
  assert.equal(ago(0), "just now");
  assert.equal(ago(1), "1 minute ago");
  assert.equal(ago(125), "2 hours ago");
  assert.equal(ago(1440), "1 day ago");
  assert.equal(ago(5, "nl"), "5 minuten geleden");
  assert.equal(timeAgo("x", hass()), "");
});
