import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemFields, noteField } from "../../utils/item-fields.js";
import { toneField } from "../../utils/tone-field.js";
import "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { DAYS } from "./model.js";
import { hasScheduler } from "./runner.js";
import { entityId, pickMembers, runBy } from "./targets.js";
import { presetKey, planPreset, planEntry, presetFromWeek, relinkPlans } from "./presets.js";

/*
 * The weekly scheduler's visual editor. Every option is a form field:
 * schedule groups, the devices in each group, each group's presets and the
 * whole-home plans are sortable lists (drag, open, delete), so nothing ever
 * needs YAML. Labels are ed_ws_* keys, translated by the item-list editor.
 */
const DAY_KEYS = DAYS;
const groupMembers = (group) => group?.members || (group?.climate ? [{ entity: group.climate }] : []);

const memo = new Map();
/* One schema object per shape, so ha-form keeps its controls across renders. */
const once = (key, make) => (memo.has(key) ? memo.get(key) : memo.set(key, make()).get(key));

const text = { text: {} };
const DOMAINS = ["climate", "humidifier", "light", "switch", "input_boolean", "fan", "number", "input_number", "select", "input_select", "button", "input_button", "scene", "script"];
const COLORS = [
  ["", "ed_ws_colour_auto", undefined, "mdi:auto-fix"],
  ["heat", "ed_ws_colour_heat", "var(--md-sys-cust-color-climate-heat, #ffdbcb)"],
  ["cool", "ed_ws_colour_cool", "var(--md-sys-cust-color-climate-cool, #d3e4ff)"],
  ["auto", "ed_ws_colour_green", "var(--md-sys-cust-color-climate-auto, #d4ebdd)"],
  ["light", "ed_ws_colour_light", "var(--md-sys-cust-color-light, #ffe08b)"],
  ["device", "ed_ws_colour_device", "var(--md-sys-cust-color-device, #d9e2fe)"],
  ["neutral", "ed_ws_colour_neutral", "var(--md-sys-color-secondary-container)"],
];

const memberSchema = (climate, unit) => once(`m${climate}${unit}`, () => [
  { name: "name", label: "e_name", selector: text },
  { name: "icon", label: "ed_ws_icon", selector: { icon: {} } },
  ...(climate
    ? [{ name: "default_temperature", label: "ed_ws_default_temp", helper: "ed_ws_default_temp_help", selector: { number: { min: 5, max: 35, step: 0.5, mode: "box", unit_of_measurement: unit } } },
      { name: "quick", label: "ed_ws_quick", helper: "ed_ws_quick_help", selector: { select: { multiple: true, custom_value: true, options: [] } } }]
    : []),
]);

/** The field for the temperatures works with text. The config has numbers. */
export const quickToForm = (quick) => (Array.isArray(quick) ? quick.map(String) : undefined);
export const quickFromForm = (quick) => {
  const list = (quick ?? []).map((value) => Number(String(value).replace(",", "."))).filter(Number.isFinite);
  return list.length ? list : undefined;
};

const clean = (obj) => {
  const next = { ...obj };
  for (const k of Object.keys(next)) if (next[k] === "" || next[k] == null) delete next[k];
  return next;
};

/** The group with the values of its page. */
const groupFromForm = (g, { entities, ...v }) => {
  // The card finds RoomMind from the device, so remove the old options.
  const { backend, roommind_area, ...next } = clean({ ...g, ...v });
  // Store the choice only when it differs from what the card picks itself.
  if (next.run_by === runBy(g, groupMembers(g))) next.run_by = g.run_by;
  else if (next.run_by === runBy({}, groupMembers(g))) delete next.run_by;
  if (!next.run_by) delete next.run_by;
  // An entity that stays keeps its own name, icon and defaults.
  const members = pickMembers(groupMembers(g), entities);
  if (members !== g.members) { next.members = members; delete next.climate; }
  return next;
};

class MateriaWeeklySchedulerEditor extends SmartEditorBase {
  _formData() {
    return { show_title: true, ...this._config };
  }

  get _sections() {
    return [{ title: "e_appearance", belowList: true, fields: [
      { name: "show_title", label: "ed_ws_show_title", selector: { boolean: {} } },
      ...(this._config?.show_title === false ? [] : [{ name: "title", sub: true, label: "ed_ws_title", helper: "ed_ws_title_help", selector: { text: {} } }]),
    ] }];
  }

  get _groups() { return this._config.groups || this._config.rooms || []; }
  _setGroups(groups) {
    const { rooms, ...rest } = this._config;
    const next = { ...rest, groups };
    const plans = relinkPlans(rest.plans, this._groups, groups);
    if (plans) next.plans = plans;
    // Removing a group also removes it from the plans. Undo puts it back there too.
    if (groups.length < this._groups.length) this._before = { groups: JSON.stringify(this._groups), plans: rest.plans };
    else if (this._before?.plans && this._before.groups === JSON.stringify(groups)) next.plans = this._before.plans;
    this._commit(next);
  }

  /** Helpers' weeks, so a preset can be moved from a helper into the card. */
  async _loadWeeks() {
    if (this._weeks || !this.hass) return;
    this._weeks = {};
    try {
      const list = await this.hass.callWS({ type: "schedule/list" });
      this._weeks = Object.fromEntries((list || []).map((s) => [`schedule.${s.id}`, s]));
    } catch { /* not an administrator: a helper preset then stays one */ }
  }

  _name(entity) { return this.hass?.states?.[entity]?.attributes?.friendly_name || entity || ""; }

  /** The page of a group, with:
   *  - its devices
   *  - its schedule helper
   *  - who carries it out
   *  - its presets */
  _groupFields(form, page) {
    const group = page._config;
    const write = (next) => page._commit(next);
    const roommind = groupMembers(group).some((m) => String(m?.entity || "").startsWith("climate.roommind_"));
    return [
      { name: "name", selector: text },
      { name: "entities", label: "ed_ws_entities", required: true, selector: { entity: { multiple: true, domain: DOMAINS } } },
      { name: "schedule", label: "ed_ws_schedule", helper: "ed_ws_schedule_help", required: true, selector: { entity: { domain: "schedule" } } },
      { name: "icon", label: "ed_ws_icon", selector: { icon: {} } },
      // Who carries it out is only a choice when the Scheduler component is there.
      ...(hasScheduler(this.hass)
        ? [choiceField(this, { name: "run_by", label: "ed_ws_run_by", options: [["scheduler", "ed_ws_run_scheduler"], ["other", "ed_ws_run_other"]], write: (value) => page._setField("run_by", value) })]
        : []),
      ...(form.run_by === "other" && hasScheduler(this.hass) ? [noteField(this, "ed_ws_run_by_help")] : []),
      toneField(this, { name: "mode", label: "e_color", options: COLORS, write: (value) => page._setField("mode", value) }),
      ...(roommind ? [{ name: "eco_temperature", label: "ed_ws_eco", helper: "ed_ws_eco_help", selector: { number: { min: 5, max: 35, step: 0.5, mode: "box", unit_of_measurement: this.hass?.config?.unit_system?.temperature || "°C" } } }] : []),
      { name: "members", render: () => this._members(page._config, write) },
      { name: "presets", render: () => this._presets(page._config, write) },
    ];
  }

  _members(group, update) {
    const unit = this.hass?.config?.unit_system?.temperature || "°C";
    const members = groupMembers(group);
    if (!members.length) return "";
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${members}
      .schema=${(m) => memberSchema(String(m?.entity || "").startsWith("climate."), unit)}
      .itemLabel=${(m) => m?.name || this._name(m?.entity) || t("ed_ws_entity", this.hass)}
      .toForm=${(m) => ({ ...m, default_temperature: m?.defaults?.temperature, quick: quickToForm(m?.quick) })}
      .fromForm=${(m, v) => {
        const { default_temperature, ...rest } = v;
        const next = clean({ ...m, ...rest, quick: quickFromForm(rest.quick) });
        const defaults = { ...(m?.defaults || {}) };
        if (default_temperature == null || default_temperature === "") delete defaults.temperature;
        else defaults.temperature = default_temperature;
        if (Object.keys(defaults).length) next.defaults = defaults;
        else delete next.defaults;
        return next;
      }}
      fixed
      addLabel="ed_ws_devices"
      @value-changed=${(e) => {
        e.stopPropagation();
        const { climate, ...rest } = group;
        update({ ...rest, members: e.detail.value || [] });
      }}
    ></materia-item-list-editor>`;
  }

  _presets(group, update) {
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${group.presets || []}
      .itemLabel=${(p) => p?.name || this._name(p?.schedule) || t("ed_ws_preset", this.hass)}
      .itemBody=${itemFields(this, {
        fields: (form, page) => this._presetFields(group, form, page),
        toForm: (p) => ({ source_day: "", ...p, kind: p?.periods ? "card" : "helper" }),
        fromForm: (p, { kind, ...v }) => {
          const next = clean({ ...p, ...v });
          // The periods come back when the user returns to "This card".
          if (kind === "helper") {
            if (next.periods) this._keptPeriods = { name: next.name, periods: next.periods };
            delete next.periods;
            return next;
          }
          if (next.periods) return next;
          if (!next.schedule) return { ...next, periods: this._keptPeriods && this._keptPeriods.name === next.name ? this._keptPeriods.periods : [] };
          const week = this._weeks?.[next.schedule];
          return week ? presetFromWeek(next, week) : next;
        },
      })}
      .newItem=${() => ({ name: "", periods: [] })}
      addLabel="ed_ws_presets"
      addText="ed_add_preset"
      @value-changed=${(e) => {
        e.stopPropagation();
        const list = e.detail.value || [];
        const next = { ...group, presets: list };
        if (!list.length) delete next.presets;
        update(next);
      }}
    ></materia-item-list-editor>`;
  }

  _presetFields(group, form, page) {
    const helper = form.kind === "helper";
    return [
      { name: "name", selector: text },
      choiceField(this, { name: "kind", label: "ed_ws_preset_kind", options: [["card", "ed_ws_preset_card"], ["helper", "ed_ws_preset_helper"]], write: (value) => page._setField("kind", value) }),
      ...(helper
        ? [
            noteField(this, "ed_ws_preset_kind_help"),
            { name: "schedule", label: "ed_ws_preset_schedule", helper: "ed_ws_preset_schedule_help", required: true, sub: true, selector: { entity: { domain: "schedule" } } },
            { name: "source_day", label: "ed_ws_source_day", helper: "ed_ws_source_day_help", sub: true, selector: { select: { mode: "dropdown", options: [
              { value: "", label: "ed_ws_source_day_auto" },
              ...DAY_KEYS.map((value) => ({ value, label: `ed_ws_day_${value}` })),
            ] } } },
          ]
        : [{ name: "periods", render: () => this._periods(group, page._config, (next) => page._commit(next)) }]),
    ];
  }

  /** A preset's periods, on the card's own day bar: tap to add or edit, hold to drag. */
  _periods(group, preset, write) {
    return html`<materia-weekly-scheduler
      style="display:block"
      .hass=${this.hass}
      .pattern=${this._pattern(group, preset)}
      @periods-changed=${(e) => { e.stopPropagation(); write({ ...preset, periods: e.detail.periods }); }}
    ></materia-weekly-scheduler>`;
  }

  /** The same object while nothing changed, so an open sheet is not reset. */
  _pattern(group, preset) {
    const { presets, ...rest } = group;
    return once(`pattern${JSON.stringify([rest, preset.periods])}`, () => ({ group: rest, periods: preset.periods }));
  }

  /** A plan picks, per group, which of that group's presets it applies. */
  _planSchema() {
    return [
      { name: "name", label: "e_name", selector: text },
      ...this._groups.map((group, i) => ({
        name: `g${i}`,
        label: group.name || this._name(group.schedule) || `${t("ed_ws_group", this.hass)} ${i + 1}`,
        selector: { select: { mode: "dropdown", options: [
          { value: "", label: t("ed_ws_plan_skip", this.hass) },
          ...(group.presets || []).filter(presetKey).map((p) => ({ value: presetKey(p), label: p.name || this._name(p.schedule) })),
        ] } },
      })),
    ];
  }

  _planToForm(plan) {
    const form = { name: plan?.name || "" };
    this._groups.forEach((group, i) => {
      form[`g${i}`] = presetKey(planPreset(group, plan?.groups?.find((e) => e.schedule === group.schedule)));
    });
    return form;
  }

  _planFromForm(plan, value) {
    const groups = [];
    this._groups.forEach((group, i) => {
      const key = value[`g${i}`];
      if (!key || !group.schedule) return;
      const preset = (group.presets || []).find((p) => presetKey(p) === key);
      groups.push(preset ? planEntry(group.schedule, preset) : { schedule: group.schedule, source: key });
    });
    return clean({ ...plan, name: value.name, groups });
  }

  _renderExtra() {
    this._loadWeeks();
    const groups = this._groups;
    const plans = this._config.plans || [];
    return html`
      <div style="margin-top:16px">
        <materia-item-list-editor
          .hass=${this.hass}
          .items=${groups}
          .itemLabel=${(g) => g?.name || this._name(g?.schedule) || t("ed_ws_group", this.hass)}
          .itemBody=${itemFields(this, {
            fields: (form, page) => this._groupFields(form, page),
            toForm: (g) => ({ mode: "", ...g, entities: groupMembers(g).map(entityId).filter(Boolean), run_by: runBy(g, groupMembers(g)) }),
            fromForm: groupFromForm,
          })}
          .newItem=${() => ({ name: "", members: [] })}
          addLabel="ed_ws_groups"
          addText="ed_add_group"
          @value-changed=${(e) => {
            e.stopPropagation();
            this._setGroups(e.detail.value || []);
          }}
        ></materia-item-list-editor>
      </div>
      <div style="margin-top:16px">
        <materia-item-list-editor
          .hass=${this.hass}
          .items=${plans}
          .schema=${() => this._planSchema()}
          .itemLabel=${(p) => p?.name || t("ed_ws_plan", this.hass)}
          .toForm=${(p) => this._planToForm(p)}
          .fromForm=${(p, v) => this._planFromForm(p, v)}
          .newItem=${() => ({ name: "", groups: [] })}
          addLabel="ed_ws_plans"
          addText="ed_add_plan"
          @value-changed=${(e) => {
            e.stopPropagation();
            const list = e.detail.value || [];
            const next = { ...this._config, plans: list };
            if (!list.length) delete next.plans;
            this._commit(next);
          }}
        ></materia-item-list-editor>
        <div class="field-helper" style="margin-top:0">${t("ed_ws_plans_help", this.hass)}</div>
      </div>`;
  }
}

for (const tag of ["materia-weekly-scheduler-editor", "materia-climate-scheduler-editor"]) {
  if (!customElements.get(tag)) customElements.define(tag, class extends MateriaWeeklySchedulerEditor {});
}
