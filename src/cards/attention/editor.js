import { html } from "lit";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemFields } from "../../utils/item-fields.js";
import { itemListField } from "../../utils/item-list.js";
import { toneField } from "../../utils/tone-field.js";
import { t } from "../../utils/i18n.js";
import { WHEN, needsValue, readWhen, writeWhen } from "./when.js";
import { RULES, PREVIEW_EVENT } from "./index.js";
import { followsVacuumCard } from "../../utils/vacuum/status.js";
import { BRAND_FIELD, USE_CARD_FIELD, VACUUM_ALERT_FIELDS } from "../../utils/vacuum/fields.js";
import "../../utils/card-list-editor.js";

const BATTERY_FILTER = [{ domain: "sensor", device_class: "battery" }, { domain: "binary_sensor", device_class: "battery" }];
const text = { text: {} };
const number = (min, max, unit) => ({ number: { min, max, step: 1, mode: "box", unit_of_measurement: unit } });

const KINDS = [["rule", "ed_att_kind_rule"], ["battery", "ed_att_kind_battery"], ["vacuum", "ed_att_kind_vacuum"]];
const LEVELS = [
  ["urgent", "ed_att_level_urgent", "var(--md-sys-color-error, #b3261e)"],
  ["warning", "ed_att_level_warning", "var(--md-sys-cust-color-warning, #d9a000)"],
  ["info", "ed_att_level_info", "var(--md-sys-color-surface-container-highest, #e6e0e9)"],
];

/** The page of an alert, with:
 *  - what to watch
 *  - when it shows
 *  - its texts
 *  - its buttons */
function itemPage(editor, form, page) {
  const kind = choiceField(editor, { name: "type", label: "ed_att_kind", wrap: true, options: KINDS, write: (value) => page._setField("type", value) });
  const level = toneField(editor, { name: "level", label: "ed_att_level", options: LEVELS, write: (value) => page._setField("level", value) });
  const forMinutes = { name: "for_minutes", label: "ed_att_for", helper: "ed_att_for_help", selector: number(1, 1440, "min") };
  const later = [
    { name: "later", label: "ed_att_later", helper: "ed_att_later_help", selector: { boolean: {} } },
    ...(form.later ? [{ name: "later_hours", label: "ed_att_later_hours", sub: true, placeholder: `${editor._config.later_hours ?? 24}`, selector: number(1, 168, "h") }] : []),
  ];

  if (form.type === "battery") {
    return [
      kind,
      { name: "all", label: "ed_att_bat_all", selector: { boolean: {} } },
      form.all
        ? { name: "exclude", label: "ed_att_bat_exclude", sub: true, selector: { entity: { multiple: true, filter: BATTERY_FILTER } } }
        : { name: "entities", label: "ed_att_bat_entities", sub: true, selector: { entity: { multiple: true, filter: BATTERY_FILTER } } },
      { name: "below", label: "ed_att_bat_below", selector: number(1, 100, "%") },
      forMinutes,
      level,
      { name: "icon", selector: { icon: {} } },
      ...later,
      { name: "custom", render: (value) => ownBatteries(editor, page, value) },
    ];
  }

  if (form.type === "vacuum") {
    const follows = form.use_vacuum_card;
    return [
      kind,
      { name: "entity", label: "ed_att_vacuum", required: true, selector: { entity: { domain: "vacuum" } } },
      USE_CARD_FIELD,
      ...(follows ? [] : [BRAND_FIELD]),
      { name: "errors_only", label: "ed_att_errors_only", helper: "ed_att_errors_only_help", selector: { boolean: {} } },
      ...later,
      ...(follows ? [] : [{ heading: "e_entity_overri" }, ...VACUUM_ALERT_FIELDS]),
    ];
  }

  const when = form.when;
  const watched = editor.hass.states?.[form.entity]?.attributes?.friendly_name;
  const none = { ui_action: { default_action: "none" } };
  return [
    kind,
    { name: "entity", label: "ed_att_entity", helper: "ed_att_entity_help", required: true, selector: { entity: {} } },
    { name: "when", label: "ed_att_when", selector: { select: { mode: "dropdown", options: WHEN.map((value) => ({ value, label: `ed_att_when_${value}` })) } } },
    ...(needsValue(when)
      ? [{ name: "value", label: "ed_att_value", sub: true, selector: when === "below" || when === "above" ? { number: { mode: "box", step: "any" } } : { state: { entity_id: form.entity } } }]
      : []),
    when === "custom"
      ? { name: "conditions", label: "ed_att_conditions", helper: "ed_att_conditions_help", conditions: true, sub: true }
      : forMinutes,
    level,
    { name: "name", label: "e_text", helper: "ed_att_name_help", template: true, ...(watched && { placeholder: watched }), selector: text },
    { name: "secondary", label: "e_extra_text", helper: "ed_att_secondary_help", template: true, selector: text },
    { name: "icon", selector: { icon: {} } },
    { heading: "e_buttons" },
    { name: "action", label: "ed_att_action", selector: none },
    ...(form.action ? [{ name: "action_label", label: "ed_att_action_label", placeholder: t("attention_do", editor.hass), sub: true, selector: text }] : []),
    ...(form.action || form.action2 ? [{ name: "action2", label: "ed_att_action2", selector: none }] : []),
    ...(form.action2 ? [{ name: "action2_label", label: "ed_att_action2_label", placeholder: t("attention_do", editor.hass), sub: true, selector: text }] : []),
    ...later,
  ];
}

/** Batteries with their own name or text. */
const ownBatteries = (editor, page, value) => html`<materia-item-list-editor
  .hass=${editor.hass}
  .items=${Array.isArray(value) ? value : []}
  .schema=${[
    { name: "entity", label: "ed_att_bat_custom_entity", required: true, selector: { entity: { filter: BATTERY_FILTER } } },
    { name: "name", label: "e_name", selector: text },
    { name: "secondary", label: "e_extra_text", helper: "ed_att_bat_custom_detail", selector: text },
  ]}
  .itemLabel=${(item, i) => item.name || editor.hass.states?.[item.entity]?.attributes?.friendly_name || item.entity || t("ed_att_battery_n", editor.hass, { n: i + 1 })}
  addLabel="ed_att_bat_custom"
  addText="ed_att_add_battery"
  @value-changed=${(e) => {
    e.stopPropagation();
    page._setField("custom", e.detail.value);
  }}
></materia-item-list-editor>`;

const kindOf = (item) => (item?.type === "vacuum" || item?.type === "battery" ? item.type : "rule");
/* `page` keeps the chosen test while its value is still missing, and the choice
   of own conditions when these are also one simple test. */
const toForm = (item, follows, page) => ({
  level: "warning",
  ...(kindOf(item) === "vacuum" ? { use_vacuum_card: follows, ...(follows ? {} : { brand: "roborock" }) } : {}),
  ...(kindOf(item) === "battery" ? { all: true, below: 20 } : {}),
  ...item,
  type: kindOf(item),
  ...(kindOf(item) === "rule" ? testOf(item, page) : {}),
});
const testOf = (item, page) => {
  const saved = readWhen(item);
  if (!page?.chosenTest || page.chosenTest === saved.when) return saved;
  return { when: page.chosenTest };
};
/** What only one kind uses. An item keeps only the options of its own kind. */
const RULE_ONLY = ["conditions", "name", "secondary", "action", "action_label", "action2", "action2_label"];
const VACUUM_ONLY = ["use_vacuum_card", "brand", "errors_only", ...VACUUM_ALERT_FIELDS.map((field) => field.name)];
const BATTERY_ONLY = ["all", "below", "entities", "exclude", "custom"];
/** What stays the same when the user changes the kind. */
const SHARED = ["level", "for_minutes", "icon", "later", "later_hours"];
const without = (item, keys) => Object.fromEntries(Object.entries(item).filter(([key]) => !keys.includes(key)));

/** The page keeps the item of each kind, so it returns when the user changes the kind back. */
function keptItem(item, type, page) {
  if (!page || kindOf(item) === type) return null;
  page.kept = { ...page.kept, [kindOf(item)]: item };
  const kept = page.kept[type];
  return kept ? { ...without(kept, SHARED), ...Object.fromEntries(Object.entries(item).filter(([key]) => SHARED.includes(key))) } : null;
}

const fromForm = (item, value, follows, page) => {
  const kept = keptItem(item, value.type, page);
  if (kept) return kept;
  const { when, value: v, ...rest } = value;
  if (page) page.chosenTest = when;
  const next = { ...item, ...rest };
  if (next.type === "battery") {
    for (const k of [...RULE_ONLY, ...VACUUM_ONLY, "entity"]) delete next[k];
    // A new Batteries item starts with a list you pick, not with every battery.
    if (item?.type !== "battery") next.all = false;
    // Stored only when it differs from the default (every battery, below 20 %).
    if (next.all === false) delete next.exclude;
    else {
      delete next.all;
      delete next.entities;
    }
    for (const k of ["entities", "exclude", "custom"]) if (!next[k]?.length) delete next[k];
    if (Number(next.below) === 20) delete next.below;
  } else if (next.type === "vacuum") {
    for (const k of [...RULE_ONLY, ...BATTERY_ONLY]) delete next[k];
  } else {
    delete next.type;
    for (const k of [...VACUUM_ONLY, ...BATTERY_ONLY]) delete next[k];
    // A simple test is written as the conditions the card reads; "custom" keeps them as built.
    if (when && when !== "custom") {
      const conditions = writeWhen(next.entity, when, v);
      if (conditions) next.conditions = conditions;
      else delete next.conditions;
    }
  }
  // The form shows this choice for each vacuum. Store it only when the user changes it.
  if (item?.use_vacuum_card == null && next.use_vacuum_card === follows) delete next.use_vacuum_card;
  // The values that the form shows but the config does not have.
  for (const [k, shown] of [["level", "warning"], ["brand", "roborock"]]) if (item?.[k] == null && next[k] === shown) delete next[k];
  for (const k of Object.keys(next)) if (next[k] === "" || next[k] == null || (k === "consumable_entities" && !next[k].length)) delete next[k];
  if (next.action?.action === "none") delete next.action;
  if (next.action2?.action === "none") delete next.action2;
  return next;
};

/** The one question the card asks first: how it shows. Stored as `mode`
 *  and `layout`; the held card stays in the config when you switch away from
 *  the frame, so switching back brings it back. */
const showAs = (c) =>
  c?.mode === "later" ? "later"
  : c?.layout === "frame" || (c?.card && c?.layout == null) ? "frame"
  : c?.layout === "vertical" ? "vertical"
  : "horizontal";

class MateriaAttentionEditor extends SmartEditorBase {
  _formData() {
    return { return_seconds: 10, later_hours: 24, ...this._config, show_as: showAs(this._config) };
  }

  _showAs(value) {
    const next = { ...this._config };
    delete next.mode;
    delete next.layout;
    if (value === "later") next.mode = "later";
    else if (value !== "horizontal") next.layout = value;
    this._commit(next);
  }

  get _sections() {
    const as = showAs(this._config);
    const later = as === "later";
    const frame = as === "frame";
    const own = !later && !this._config?.rules_from;
    const others = [...RULES.keys()].filter((k) => k !== this._config?.id);
    return [
      {
        title: "e_content",
        fields: [
          { ...choiceField(this, {
            name: "show_as",
            label: "ed_att_show_as",
            wrap: true,
            options: [["horizontal", "ed_att_layout_horizontal"], ["vertical", "ed_att_layout_vertical"], ["frame", "ed_att_layout_frame"], ["later", "ed_att_mode_later"]],
            write: (value) => this._showAs(value),
          }), top: true },
          {
            name: "heading",
            top: true,
            label: frame ? "ed_att_heading_frame" : "e_title",
            helper: frame ? undefined : "ed_att_heading_help",
            ...(frame && { placeholder: t("attention_title", this.hass) }),
            selector: text,
          },
          ...(frame
            ? [
                { name: "card", render: (value) => html`<materia-card-slot-editor
                    .hass=${this.hass}
                    .lovelace=${this.lovelace}
                    .card=${value}
                    .label=${"ed_att_frame_help"}
                    @value-changed=${(e) => {
                      e.stopPropagation();
                      this._setField("card", e.detail.value || undefined);
                    }}
                  ></materia-card-slot-editor>` },
              ]
            : []),
          ...(own ? [{ name: "items", render: (value) => this._itemsField(value) }] : []),
          ...(frame ? [{ name: "return_seconds", label: "ed_att_return", helper: "ed_att_return_help", selector: number(0, 600, "s") }] : []),
          {
            name: "rules_from",
            label: "ed_att_rules_from",
            helper: later ? "ed_att_rules_from_help" : "ed_att_rules_from_now_help",
            selector: { select: { mode: "dropdown", custom_value: true, options: others } },
          },
        ],
      },
      {
        title: "e_advanced",
        fields: [
          ...(later ? [] : [{ name: "later_hours", label: "ed_att_later_hours", helper: "ed_att_later_help", selector: number(1, 168, "h") }]),
          ...(own ? [{ name: "id", label: "ed_att_id", helper: "ed_att_id_help", selector: text }] : []),
        ],
      },
    ];
  }

  /** The preview shows the rule that is open in the editor, whether or not it holds right now. */
  _previewItem(index) {
    this._previewIndex = index;
    const rule = index == null ? null : (this._config?.items ?? [])[index] ?? null;
    window.dispatchEvent(new CustomEvent(PREVIEW_EVENT, { detail: { rule } }));
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    window.dispatchEvent(new CustomEvent(PREVIEW_EVENT, { detail: { rule: null } }));
  }

  /** Editing the open rule: the preview follows the edit. */
  updated(changed) {
    super.updated?.(changed);
    if (changed.has("_config") && this._previewIndex != null) this._previewItem(this._previewIndex);
  }

  _itemsField(value) {
    const h = this.hass;
    const follows = (item) => kindOf(item) === "vacuum" && !!followsVacuumCard(item, h, this);
    const name = (item) => h.states?.[item?.entity]?.attributes?.friendly_name;
    return itemListField(this, "items", value, {
      itemLabel: (item) => {
        const kind = kindOf(item);
        if (kind === "battery") return t("ed_att_kind_battery", h);
        return (kind === "rule" && item.name && !isTemplate(item.name) && item.name) || name(item) || t(`ed_att_kind_${kind}`, h);
      },
      itemBody: itemFields(this, {
        fields: (form, page) => itemPage(this, form, page),
        toForm: (item, page) => toForm(item, follows(item), page),
        fromForm: (item, form, page) => fromForm(item, form, follows(item), page),
      }),
      newItem: () => ({ level: "warning" }),
      onOpen: (index) => this._previewItem(index),
      keepEmpty: true,
      addLabel: "ed_att_items",
      addText: "ed_add_alert",
    });
  }
}

customElements.define("materia-attention-editor", MateriaAttentionEditor);
