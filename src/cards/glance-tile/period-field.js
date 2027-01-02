import { html } from "lit";
import { t } from "../../utils/i18n.js";
import { stable } from "../../utils/editor-helpers.js";
import { automaticBar, readSpan, spanLength, UNITS, writeSpan } from "../../utils/period.js";
import { lookPeriod, usualBar } from "./chart-model.js";

const BARS = ["5 minutes", "10 minutes", "15 minutes", "30 minutes", "1 hour", "2 hours", "3 hours", "6 hours", "12 hours", "1 day", "1 week", "1 month"];
const AUTO = "auto";

/** "1 hour" as "hour", and "30 minutes" in the language of the user. */
function spanName(span, hass) {
  const { count, unit } = readSpan(span);
  return count === 1 ? t(`ed_gt_one_${unit}`, hass) : t(`ed_gt_many_${unit}`, hass, { n: count });
}

const select = (options) => stable({ select: { mode: "dropdown", options } });

/**
 * The fields of a period: when it starts, when it ends, whole days, and the time of one bar.
 * @param bar the label of the field for one bar. Without it, there is no such field.
 * @param sensors the number of bars beside each other
 */
export function periodFields(editor, { bar, sensors = 1 } = {}) {
  const now = () => lookPeriod(editor._config);
  const { from, whole } = now();
  const write = (changes) => {
    const { hours, days, ...config } = editor._config;
    const period = now();
    const next = { ...config, from: writeSpan(period.from), whole: period.whole, ...changes };
    // Without a number, the period is the usual one of the look.
    if (!next.from) {
      delete next.from;
      delete next.whole;
    } else if (["minute", "hour"].includes(readSpan(next.from).unit) || !next.whole) delete next.whole;
    for (const name of ["until", "bar"]) if (next[name] === undefined) delete next[name];
    editor._commit(next);
  };
  // The editor draws its fields again when one of these settings changes.
  const control = (name, label, selector, value, change, more = {}) => ({
    name,
    drawn: [selector, label, more],
    render: () => html`<ha-selector
      class="field-control"
      .hass=${editor.hass}
      .selector=${selector}
      .label=${t(label, editor.hass)}
      .value=${editor._emptied === name ? undefined : value()}
      .placeholder=${more.placeholder && t(more.placeholder, editor.hass)}
      .helper=${more.helper && t(more.helper, editor.hass)}
      .required=${false}
      @value-changed=${(e) => {
        e.stopPropagation();
        // An empty number waits until the user leaves the field. Without this,
        // the unit disappears too, and the default number returns while the user types.
        if (selector.number && e.detail.value == null) {
          editor._emptied = name;
          return;
        }
        editor._emptied = undefined;
        if (e.detail.value !== value()) change(e.detail.value);
      }}
      @focusout=${() => {
        if (editor._emptied !== name) return;
        editor._emptied = undefined;
        change(undefined);
      }}
    ></ha-selector>`,
  });
  const number = stable({ number: { min: whole ? 0 : 1, max: 1000, mode: "box" } });
  const untilNumber = stable({ number: { min: 0, max: 1000, mode: "box" } });
  const ago = select(UNITS.map((unit) => ({ value: unit, label: t(`ed_gt_ago_${unit}`, editor.hass) })));
  const until = () => readSpan(editor._config.until);
  const days = !["minute", "hour"].includes(from.unit);

  const length = () => {
    const period = now();
    return period.end - period.start;
  };
  const chosen = () => {
    const span = readSpan(editor._config.bar);
    return span && writeSpan(span);
  };
  const own = chosen();
  // A bar that is longer than the period, or too many bars, is no choice.
  const fits = (span) => {
    const count = length() / spanLength(readSpan(span));
    return count >= 1 && count <= 200;
  };
  const usual = readSpan(usualBar(editor._config, now()) ?? writeSpan(automaticBar(length(), sensors)));
  const bars = [
    { value: AUTO, label: t("ed_gt_bar_auto", editor.hass, { bar: spanName(writeSpan(usual), editor.hass) }) },
    ...[...new Set([...BARS.filter(fits), ...(own ? [own] : [])])].map((value) => ({ value, label: spanName(value, editor.hass) })),
  ];

  return [
    { heading: "ed_gt_from" },
    {
      pair: [
        control("from", "ed_gt_number", number, () => (now().whole ? now().from.count : Math.max(1, now().from.count)), (count) => write({ from: count == null ? undefined : writeSpan({ count, unit: now().from.unit }) }), whole ? { helper: `ed_gt_zero_${from.unit}` } : {}),
        control("from_unit", "ed_gt_unit", ago, () => now().from.unit, (unit) => {
          if (!unit) return;
          // The usual period is not a number that the user typed, so it keeps its length: 24 hours is 1 day.
          const { from, hours, days } = editor._config;
          const typed = [from, hours, days].some((value) => value !== undefined);
          const count = typed ? now().from.count : Math.max(1, Math.round(spanLength(now().from) / spanLength({ count: 1, unit })));
          write({ from: writeSpan({ count, unit }) });
        }),
      ],
    },
    { heading: "ed_gt_until" },
    {
      pair: [
        control("until", "ed_gt_number", untilNumber, () => until()?.count, (count) => write({ until: count == null ? undefined : writeSpan({ count, unit: until()?.unit ?? editor._untilUnit ?? now().from.unit }) }), { placeholder: "ed_gt_now" }),
        control("until_unit", "ed_gt_unit", ago, () => until()?.unit ?? editor._untilUnit ?? now().from.unit, (unit) => {
          if (!unit) return;
          editor._untilUnit = unit;
          if (until()) write({ until: writeSpan({ count: until().count, unit }) });
          else editor.requestUpdate();
        }),
      ],
    },
    ...(days ? [control("whole", `ed_gt_whole_${from.unit}`, stable({ boolean: {} }), () => now().whole, (on) => write({ whole: on }))] : []),
    ...(bar ? [control("bar", bar, select(bars), () => chosen() ?? AUTO, (value) => write({ bar: !value || value === AUTO ? undefined : value }))] : []),
  ];
}
