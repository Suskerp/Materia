import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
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

/* A group is a schedule helper and its devices, whatever they are. Who acts on
   it is only a choice when the Scheduler component is there. */
const groupSchema = (scheduler, roommind) => once(`g${scheduler}${roommind}`, () => [
  { name: "name", label: "ed_ws_group_name", selector: { text: {} } },
  { name: "entities", label: "ed_ws_entities", required: true, selector: { entity: { multiple: true, domain: ["climate", "humidifier", "light", "switch", "input_boolean", "fan", "number", "input_number", "select", "input_select", "button", "input_button", "scene", "script"] } } },
  { name: "icon", label: "ed_ws_icon", selector: { icon: {} } },
  { name: "schedule", label: "ed_ws_schedule", helper: "ed_ws_schedule_help", required: true, selector: { entity: { domain: "schedule" } } },
  ...(scheduler ? [{ name: "run_by", label: "ed_ws_run_by", helper: "ed_ws_run_by_help", required: true, selector: { select: { mode: "dropdown", options: [
    { value: "scheduler", label: "ed_ws_run_scheduler" },
    { value: "other", label: "ed_ws_run_other" },
  ] } } }] : []),
  { name: "mode", label: "ed_ws_colour", helper: "ed_ws_colour_help", selector: { select: { mode: "dropdown", options: [
    { value: "", label: "ed_ws_colour_auto" },
    { value: "heat", label: "ed_ws_colour_heat" },
    { value: "cool", label: "ed_ws_colour_cool" },
    { value: "auto", label: "ed_ws_colour_green" },
    { value: "light", label: "ed_ws_colour_light" },
    { value: "neutral", label: "ed_ws_colour_neutral" },
  ] } } },
  ...(roommind ? [{ name: "eco_temperature", label: "ed_ws_eco", helper: "ed_ws_eco_help", selector: { number: { min: 5, max: 35, step: 0.5, mode: "box" } } }] : []),
]);

const memberSchema = (climate, unit) => once(`m${climate}${unit}`, () => [
  { name: "name", label: "ed_ws_member_name", selector: { text: {} } },
  { name: "icon", label: "ed_ws_icon", selector: { icon: {} } },
  ...(climate
    ? [{ name: "default_temperature", label: "ed_ws_default_temp", helper: "ed_ws_default_temp_help", selector: { number: { min: 5, max: 35, step: 0.5, mode: "box", unit_of_measurement: unit } } },
      { name: "quick", label: "ed_ws_quick", selector: { select: { multiple: true, custom_value: true, options: [] } } }]
    : []),
]);

const presetSchema = (helper) => once(`p${helper}`, () => [
  { name: "name", label: "ed_ws_preset_name", selector: { text: {} } },
  { name: "kind", label: "ed_ws_preset_kind", helper: "ed_ws_preset_kind_help", required: true, selector: { select: { mode: "dropdown", options: [
    { value: "card", label: "ed_ws_preset_card" },
    { value: "helper", label: "ed_ws_preset_helper" },
  ] } } },
  ...(helper ? [
    { name: "schedule", label: "ed_ws_preset_schedule", helper: "ed_ws_preset_schedule_help", required: true, selector: { entity: { domain: "schedule" } } },
    { name: "source_day", label: "ed_ws_source_day", helper: "ed_ws_source_day_help", selector: { select: { mode: "dropdown", options: [
      { value: "", label: "ed_ws_source_day_auto" },
      ...DAY_KEYS.map((value) => ({ value, label: `ed_ws_day_${value}` })),
    ] } } },
  ] : []),
]);

const clean = (obj) => {
  const next = { ...obj };
  for (const k of Object.keys(next)) if (next[k] === "" || next[k] == null) delete next[k];
  return next;
};

class MateriaWeeklySchedulerEditor extends SmartEditorBase {
  get _sections() {
    return [{ title: "e_content", icon: "mdi:calendar-clock", fields: [
      { name: "title", label: "ed_ws_title", helper: "ed_ws_title_help", selector: { text: {} } },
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

  _members(group, update) {
    const unit = this.hass?.config?.unit_system?.temperature || "°C";
    const members = groupMembers(group);
    if (!members.length) return "";
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${members}
      .schema=${(m) => memberSchema(String(m?.entity || "").startsWith("climate."), unit)}
      .itemLabel=${(m) => m?.name || this._name(m?.entity) || t("ed_ws_entity", this.hass)}
      .toForm=${(m) => ({ ...m, default_temperature: m?.defaults?.temperature })}
      .fromForm=${(m, v) => {
        const { default_temperature, ...rest } = v;
        const next = clean({ ...m, ...rest });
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
      .schema=${(p) => presetSchema(!p?.periods)}
      .itemLabel=${(p) => p?.name || this._name(p?.schedule) || t("ed_ws_preset", this.hass)}
      .toForm=${(p) => ({ source_day: "", ...p, kind: p?.periods ? "card" : "helper" })}
      .fromForm=${(p, { kind, ...v }) => {
        const next = clean({ ...p, ...v });
        if (kind === "helper") { delete next.periods; return next; }
        if (next.periods) return next;
        if (!next.schedule) return { ...next, periods: [] };
        const week = this._weeks?.[next.schedule];
        return week ? presetFromWeek(next, week) : next;
      }}
      .newItem=${() => ({ name: "", periods: [] })}
      .itemExtra=${(preset, write) => (preset?.periods ? this._periods(group, preset, write) : "")}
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

  /** A preset's periods, on the card's own day bar: tap to add or edit, hold to drag. */
  _periods(group, preset, write) {
    return html`<materia-weekly-scheduler
      style="display:block;margin-top:16px"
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
      { name: "name", label: "ed_ws_plan_name", selector: { text: {} } },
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
      <div class="ws-block">
        <materia-item-list-editor
          .hass=${this.hass}
          .items=${groups}
          .schema=${(g) => groupSchema(hasScheduler(this.hass), groupMembers(g).some((m) => String(m?.entity || "").startsWith("climate.roommind_")))}
          .itemLabel=${(g) => g?.name || this._name(g?.schedule) || t("ed_ws_group", this.hass)}
          .toForm=${(g) => ({ mode: "", ...g, entities: groupMembers(g).map(entityId).filter(Boolean), run_by: runBy(g, groupMembers(g)) })}
          .fromForm=${(g, { entities, ...v }) => {
            // RoomMind is recognised from the device now; the old switches go.
            const { backend, roommind_area, ...next } = clean({ ...g, ...v });
            // Store the choice only when it differs from what the card picks itself.
            if (next.run_by === runBy(g, groupMembers(g))) next.run_by = g.run_by;
            else if (next.run_by === runBy({}, groupMembers(g))) delete next.run_by;
            if (!next.run_by) delete next.run_by;
            // An entity that stays keeps its own name, icon and defaults.
            const members = pickMembers(groupMembers(g), entities);
            if (members !== g.members) { next.members = members; delete next.climate; }
            return next;
          }}
          .newItem=${() => ({ name: "", members: [] })}
          .itemExtra=${(group, update) => html`
            <div class="ws-nested">${this._members(group, update)}</div>
            <div class="ws-nested">${this._presets(group, update)}</div>`}
          addLabel="ed_ws_groups"
          addText="ed_add_group"
          @value-changed=${(e) => {
            e.stopPropagation();
            this._setGroups(e.detail.value || []);
          }}
        ></materia-item-list-editor>
      </div>
      <div class="ws-block">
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
        <p class="ws-help">${t("ed_ws_plans_help", this.hass)}</p>
      </div>
      <style>
        .ws-block { margin-top: 16px; }
        .ws-nested { margin-top: 16px; padding-top: 8px; border-top: 1px solid var(--divider-color, rgba(0,0,0,.12)); }
        .ws-help { margin: 8px 4px 0; font-size: 12px; line-height: 16px; color: var(--secondary-text-color); }
      </style>`;
  }
}

for (const tag of ["materia-weekly-scheduler-editor", "materia-climate-scheduler-editor"]) {
  if (!customElements.get(tag)) customElements.define(tag, class extends MateriaWeeklySchedulerEditor {});
}
