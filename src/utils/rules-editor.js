import { html } from "lit";
import { t, tr } from "./i18n.js";
import "./i18n-editor.js";
import { itemListField } from "./item-list.js";
import { findColor } from "./palette.js";
import { ruleKind } from "./rules.js";

const ICON = { icon: {} };
const NUMBER = { number: { mode: "box", step: "any" } };

/** The name of a color, or the color itself when the palette does not have it. */
export const colorName = (color, hass) => (color ? tr(findColor(color)?.label ?? color, hass) : "");

/** The field for the color of an item in a list. */
export const colorControl = (editor, item, update, { name = "color", label = "e_color", ink = false } = {}) => html`
  <materia-color-picker
    .hass=${editor.hass}
    .label=${t(label, editor.hass)}
    .value=${item[name] || ""}
    .ink=${ink}
    @value-changed=${(e) => {
      e.stopPropagation();
      const next = { ...item, [name]: e.detail.value };
      if (!next[name]) delete next[name];
      update(next);
    }}
  ></materia-color-picker>
`;

/** The rule with another kind of test. It keeps the values that both kinds use. */
export function changeKind(rule, kind, state) {
  const { below, above, state: is, template, ...rest } = rule;
  const now = Number(state);
  const limit = below ?? above ?? (state !== "" && state != null && Number.isFinite(now) ? Math.round(now) : null);
  if (kind === "custom") return { ...rest, template: template ?? "" };
  if (kind === "is") return { ...rest, state: is ?? state ?? "" };
  if (kind === "between") return { ...rest, above: above ?? limit, below: below ?? limit };
  return { ...rest, [kind]: limit };
}

const isNumber = (state) => !!state && (state.attributes.unit_of_measurement != null || (state.state !== "" && Number.isFinite(Number(state.state))));

function ruleSchema(rule, state) {
  const kind = ruleKind(rule);
  const unit = state?.attributes.unit_of_measurement;
  const limit = unit ? { number: { ...NUMBER.number, unit_of_measurement: unit } } : NUMBER;
  // Without an entity, only a template rule can fit.
  const kinds = state || kind !== "custom" ? ["is", "below", "above", "between", "custom"] : ["custom"];
  return [
    { name: "kind", label: "ed_rule_when", required: true, selector: { select: { mode: "dropdown", options: kinds.map((value) => ({ value, label: `ed_rule_${value}` })) } } },
    ...(kind === "is" ? [{ name: "state", label: "ed_rule_state", selector: { state: { entity_id: state?.entity_id } } }] : []),
    ...(kind === "above" || kind === "between" ? [{ name: "above", label: kind === "between" ? "ed_rule_from" : "ed_rule_limit", selector: limit }] : []),
    ...(kind === "below" || kind === "between" ? [{ name: "below", label: kind === "between" ? "ed_rule_to" : "ed_rule_limit", selector: limit }] : []),
    ...(kind === "custom" ? [{ name: "template", label: "ed_rule_template", selector: { template: {} } }] : []),
  ];
}

/** The name of a rule in the list, for example "Below 18 °C". */
export function ruleName(rule, hass, state) {
  const kind = ruleKind(rule);
  const value = (n) => [n ?? "…", state?.attributes.unit_of_measurement].filter(Boolean).join(" ");
  if (kind === "is") return (state && rule.state && hass.formatEntityState?.(state, rule.state)) || rule.state || t("ed_rule_is", hass);
  if (kind === "between") return t("ed_rule_name_between", hass, { from: rule.above ?? "…", to: value(rule.below) });
  if (kind === "above" || kind === "below") return `${t(`ed_rule_${kind}`, hass)} ${value(rule[kind])}`;
  return t("ed_rule_custom", hass);
}

/** The field for `rules`: a color and an icon for a state. `subtitle`: also a second line. */
export const rulesField = (editor, { subtitle = false } = {}) => ({
  name: "rules",
  render: (value) => {
    const state = editor.hass?.states?.[editor._config?.entity];
    const now = state?.state;
    return itemListField(editor, "rules", value, {
      addLabel: "ed_rules",
      addText: "ed_rule_add",
      schema: (rule) => [...ruleSchema(rule, state), ...(subtitle ? [{ name: "subtitle", label: "e_subtitle", selector: { text: {} } }] : [])],
      toForm: (rule) => ({ ...rule, kind: ruleKind(rule) }),
      fromForm: (rule, { kind, icon, color, ...form }) => {
        if (kind !== ruleKind(rule)) return changeKind(rule, kind, now);
        // An empty field stays in the rule: it says what the rule tests.
        const next = { ...rule };
        for (const name of ["state", "above", "below", "template"]) if (name in rule) next[name] = form[name] ?? null;
        if (subtitle) next.subtitle = form.subtitle || undefined;
        return next;
      },
      newItem: () => changeKind({}, !state ? "custom" : isNumber(state) ? "below" : "is", now),
      itemLabel: (rule) => ruleName(rule, editor.hass, state),
      itemText: (rule) => colorName(rule.color, editor.hass),
      itemColor: (rule) => rule.color,
      itemExtra: (rule, update) => html`
        ${colorControl(editor, rule, update)}
        <ha-selector
          .hass=${editor.hass}
          .selector=${ICON}
          .label=${t("e_icon", editor.hass)}
          .value=${rule.icon ?? ""}
          .required=${false}
          @value-changed=${(e) => {
            e.stopPropagation();
            const next = { ...rule, icon: e.detail.value };
            if (!next.icon) delete next.icon;
            update(next);
          }}
        ></ha-selector>
      `,
    });
  },
});
