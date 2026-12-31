import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { WHEN, needsValue, readWhen, writeWhen } from "./when.js";
import { RULES, PREVIEW_EVENT } from "./index.js";
import { followsVacuumCard } from "../../utils/vacuum-status.js";
import { BRAND_FIELD, USE_CARD_FIELD, VACUUM_ALERT_FIELDS } from "../vacuum-hero/fields.js";
import "../../utils/card-list-editor.js";

/* One schema per (language, kind, test), so ha-form keeps its controls across renders.
   A rule reads top to bottom as a sentence: watch this entity, show when it
   is …, how urgent, what it says, what the button does. */
const schemas = {};
const BATTERY_FILTER = [{ domain: "sensor", device_class: "battery" }, { domain: "binary_sensor", device_class: "battery" }];
const itemSchema = (hass, kind, when, entity = "", later = false, all = true, follows = false) =>
  (schemas[`${hass?.locale?.language ?? ""}|${kind}|${when}|${needsValue(when) ? entity : ""}|${later}|${all}|${follows}`] ??= [
    { name: "type", label: t("ed_att_kind", hass), selector: { select: { mode: "dropdown", options: [
      { value: "rule", label: t("ed_att_kind_rule", hass) },
      { value: "vacuum", label: t("ed_att_kind_vacuum", hass) },
      { value: "battery", label: t("ed_att_kind_battery", hass) },
    ] } } },
    ...(kind === "battery"
      ? [
          { name: "all", label: t("ed_att_bat_all", hass), selector: { boolean: {} } },
          all
            ? { name: "exclude", label: t("ed_att_bat_exclude", hass), selector: { entity: { multiple: true, filter: BATTERY_FILTER } } }
            : { name: "entities", label: t("ed_att_bat_entities", hass), selector: { entity: { multiple: true, filter: BATTERY_FILTER } } },
          { name: "below", label: t("ed_att_bat_below", hass), selector: { number: { min: 1, max: 100, step: 1, mode: "box" } } },
          { name: "for_minutes", label: t("ed_att_for", hass), selector: { number: { min: 1, max: 1440, step: 1, mode: "box" } } },
          { name: "level", label: t("ed_att_level", hass), selector: { select: { mode: "dropdown", options: [
            { value: "urgent", label: t("ed_att_level_urgent", hass) },
            { value: "warning", label: t("ed_att_level_warning", hass) },
            { value: "info", label: t("ed_att_level_info", hass) },
          ] } } },
          { name: "icon", selector: { icon: {} } },
          { name: "later", label: t("ed_att_later", hass), selector: { boolean: {} } },
          ...(later ? [{ name: "later_hours", label: t("ed_att_later_hours_item", hass), selector: { number: { min: 1, max: 168, step: 1, mode: "box" } } }] : []),
          { name: "custom", label: t("ed_att_bat_custom", hass), selector: { object: { multiple: true, label_field: "name", description_field: "entity", fields: {
            entity: { label: t("ed_att_bat_custom_entity", hass), required: true, selector: { entity: { filter: BATTERY_FILTER } } },
            name: { label: t("ed_att_name", hass), selector: { text: {} } },
            secondary: { label: t("ed_att_bat_custom_detail", hass), selector: { text: {} } },
          } } } },
        ]
      : kind === "vacuum"
      ? [
          { name: "entity", label: t("ed_att_vacuum", hass), selector: { entity: { domain: "vacuum" } } },
          USE_CARD_FIELD,
          ...(follows ? [] : [{ ...BRAND_FIELD, label: t("ed_att_brand", hass) }]),
          { name: "errors_only", label: t("ed_att_errors_only", hass), selector: { boolean: {} } },
          { name: "later", label: t("ed_att_later", hass), selector: { boolean: {} } },
          ...(later ? [{ name: "later_hours", label: t("ed_att_later_hours_item", hass), selector: { number: { min: 1, max: 168, step: 1, mode: "box" } } }] : []),
          ...(follows ? [] : [{ type: "expandable", name: "", flatten: true, title: t("e_entity_overri", hass), icon: "mdi:link-variant", schema: VACUUM_ALERT_FIELDS }]),
        ]
      : [
          { name: "entity", label: t("ed_att_entity", hass), selector: { entity: {} } },
          { name: "when", label: t("ed_att_when", hass), selector: { select: { mode: "dropdown", options: WHEN.map((w) => ({ value: w, label: t(`ed_att_when_${w}`, hass) })) } } },
          ...(needsValue(when)
            ? [{ name: "value", label: t("ed_att_value", hass), selector: when === "below" || when === "above" ? { number: { mode: "box", step: "any" } } : { state: { entity_id: entity } } }]
            : []),
          ...(when !== "custom"
            ? [{ name: "for_minutes", label: t("ed_att_for", hass), selector: { number: { min: 1, max: 1440, step: 1, mode: "box" } } }]
            : []),
          { name: "level", label: t("ed_att_level", hass), selector: { select: { mode: "dropdown", options: [
            { value: "urgent", label: t("ed_att_level_urgent", hass) },
            { value: "warning", label: t("ed_att_level_warning", hass) },
            { value: "info", label: t("ed_att_level_info", hass) },
          ] } } },
          { name: "name", label: t("ed_att_name", hass), selector: { text: {} } },
          { name: "secondary", label: t("ed_att_secondary", hass), selector: { template: {} } },
          { name: "icon", selector: { icon: {} } },
          { name: "action_label", label: t("ed_att_action_label", hass), selector: { text: {} } },
          { name: "action", label: t("ed_att_action", hass), selector: { ui_action: { default_action: "none" } } },
          { name: "action2_label", label: t("ed_att_action2_label", hass), selector: { text: {} } },
          { name: "action2", label: t("ed_att_action2", hass), selector: { ui_action: { default_action: "none" } } },
          { name: "later", label: t("ed_att_later", hass), selector: { boolean: {} } },
          ...(later ? [{ name: "later_hours", label: t("ed_att_later_hours_item", hass), selector: { number: { min: 1, max: 168, step: 1, mode: "box" } } }] : []),
        ]),
  ]);

const kindOf = (item) => (item?.type === "vacuum" || item?.type === "battery" ? item.type : "rule");
const toForm = (item, follows) => ({
  level: "warning",
  ...(kindOf(item) === "vacuum" ? { use_vacuum_card: follows, ...(follows ? {} : { brand: "roborock" }) } : {}),
  ...(kindOf(item) === "battery" ? { all: true, below: 20 } : {}),
  ...item,
  type: kindOf(item),
  ...(kindOf(item) === "rule" ? readWhen(item) : {}),
});
/** What only one kind uses: switching kind must not leave the other's behind. */
const RULE_ONLY = ["conditions", "name", "secondary", "action", "action_label", "action2", "action2_label"];
const VACUUM_ONLY = ["use_vacuum_card", "brand", "errors_only", ...VACUUM_ALERT_FIELDS.map((field) => field.name)];
const fromForm = (item, value, follows) => {
  const { when, value: v, ...rest } = value;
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
    next.custom = (next.custom ?? []).filter((c) => c?.entity);
    for (const k of ["entities", "exclude", "custom"]) if (!next[k]?.length) delete next[k];
    if (Number(next.below) === 20) delete next.below;
  } else if (next.type !== "vacuum") {
    delete next.type;
    for (const k of VACUUM_ONLY) delete next[k];
    // A simple test is written as the conditions the card reads; "custom" keeps them as built.
    if (when && when !== "custom") {
      const conditions = writeWhen(next.entity, when, v);
      if (conditions) next.conditions = conditions;
      else delete next.conditions;
    }
  }
  // The form shows this choice for each vacuum. Store it only when the user changes it.
  if (item?.use_vacuum_card == null && next.use_vacuum_card === follows) delete next.use_vacuum_card;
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
    return { ...(showAs(this._config) === "frame" ? { return_seconds: 10 } : {}), ...this._config, show_as: showAs(this._config) };
  }

  _setField(name, value) {
    if (name !== "show_as") return super._setField(name, value);
    const next = { ...this._config };
    delete next.mode;
    delete next.layout;
    if (value === "later") next.mode = "later";
    else if (value && value !== "horizontal") next.layout = value;
    this._commit(next);
  }

  get _sections() {
    const as = showAs(this._config);
    const later = as === "later";
    const frame = as === "frame";
    const borrowed = !!this._config?.rules_from;
    const others = [...RULES.keys()].filter((k) => k !== this._config?.id);
    return [
      // 1. How it shows.
      {
        title: "ed_att_sec_show",
        icon: "mdi:view-carousel-outline",
        fields: [
          { name: "show_as", label: "ed_att_show_as", selector: { select: { mode: "dropdown", options: [
            { value: "horizontal", label: "ed_att_layout_horizontal" },
            { value: "vertical", label: "ed_att_layout_vertical" },
            { value: "frame", label: "ed_att_layout_frame" },
            { value: "later", label: "ed_att_mode_later" },
          ] } } },
          { name: "heading", label: frame ? "ed_att_heading_frame" : "ed_att_heading", helper: frame ? undefined : "ed_att_heading_help", selector: { text: {} } },
          ...(frame
            ? [
                { name: "card", render: (value) => html`<materia-card-slot-editor
                    .hass=${this.hass}
                    .lovelace=${this.lovelace}
                    .card=${value}
                    .label=${"ed_att_frame_help"}
                    @value-changed=${(e) => {
                      e.stopPropagation();
                      super._setField("card", e.detail.value || undefined);
                    }}
                  ></materia-card-slot-editor>` },
                { name: "return_seconds", label: "ed_att_return", selector: { number: { min: 0, max: 600, step: 1, mode: "box" } } },
              ]
            : []),
        ],
      },
      // 2. Which alerts.
      {
        title: "ed_att_items",
        icon: "mdi:format-list-checks",
        expanded: true,
        fields: [
          { name: "rules_from", label: later ? "ed_att_rules_from" : "ed_att_rules_from_now", helper: later ? "ed_att_rules_from_help" : "ed_att_rules_from_now_help", selector: { select: { mode: "dropdown", custom_value: true, options: others } } },
          ...(later || borrowed
            ? []
            : [
                { name: "items", render: (value) => this._itemsField(value) },
                { name: "id", label: "ed_att_id", helper: "ed_att_id_help", selector: { text: {} } },
              ]),
        ],
      },
      // 3. Later.
      ...(later
        ? []
        : [{ title: "ed_att_sec_later", icon: "mdi:clock-outline", fields: [
            { name: "later_hours", label: "ed_att_later_hours", selector: { number: { min: 1, max: 168, step: 1, mode: "box" } } },
          ] }]),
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
    return html`<materia-item-list-editor
      .hass=${h}
      .items=${Array.isArray(value) ? value : []}
      .schema=${(item) => itemSchema(h, kindOf(item), kindOf(item) === "rule" ? readWhen(item).when : "", kindOf(item) === "rule" ? item?.entity : "", !!item?.later, item?.all !== false, follows(item))}
      .itemLabel=${(item) =>
        kindOf(item) === "battery"
          ? t("ed_att_kind_battery", h)
          : kindOf(item) === "vacuum"
          ? h?.states?.[item.entity]?.attributes?.friendly_name || t("ed_att_kind_vacuum", h)
          : item?.name || h?.states?.[item?.entity]?.attributes?.friendly_name || t("ed_att_kind_rule", h)}
      .toForm=${(item) => toForm(item, follows(item))}
      .fromForm=${(item, value) => fromForm(item, value, follows(item))}
      .newItem=${() => ({ level: "warning" })}
      .itemExtra=${(item, update) =>
        kindOf(item) !== "rule" || readWhen(item).when !== "custom"
          ? html``
          : html`<materia-conditions-field
              .hass=${h}
              .value=${item.conditions}
              .label=${t("ed_att_conditions", h)}
              .helper=${t("ed_att_conditions_help", h)}
              @value-changed=${(e) => {
                e.stopPropagation();
                const next = { ...item };
                if (e.detail.value) next.conditions = e.detail.value;
                else delete next.conditions;
                update(next);
              }}
            ></materia-conditions-field>`}
      @item-expanded=${(e) => this._previewItem(e.detail.index)}
      addLabel=${t("ed_att_add", h)}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._setField("items", e.detail.value?.length ? e.detail.value : []);
      }}
    ></materia-item-list-editor>`;
  }
}

customElements.define("materia-attention-editor", MateriaAttentionEditor);
