import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { resolveLanguage, t } from "../../utils/i18n.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemFields, noteField } from "../../utils/item-fields.js";
import "../../utils/item-list.js";
import {
  actionItemForm,
  actionItemFromForm,
  presetForm,
  presetFromForm,
  schedulePurpose,
  stepForm,
  stepFromForm,
  targetActionForm,
  targetActionFromForm,
  targetForm,
  targetFromForm,
  triggerForm,
  triggerFromForm,
  withPurpose,
  stepLabel,
} from "./editor-model.js";
import { actionSummary, serviceLabel } from "./scheduler-model.js";

/* Every list here is a materia-item-list-editor over HA selectors: no field
   asks for YAML. Schemas are module constants, so ha-form keeps its controls,
   and open pickers, across renders. */

/** A choice on the page of an item. */
const pick = (editor, page, name, label, options) => choiceField(editor, { name, label, options, wrap: true, write: (value) => page._setField(name, value) });

const ACTION = { ui_action: { actions: ["perform-action"], default_action: "perform-action" } };

const text = { text: {} };

/** The page of a step: what runs, and when. */
const stepFields = (editor) => (form, page) => [
  { name: "action", label: "sched_action", selector: ACTION },
  pick(editor, page, "when", "e_step_when", [["at", "e_step_at"], ["before", "e_step_before"], ["after", "e_step_after"]]),
  ...(form.when === "at" ? [] : [{ name: "offset", label: "e_step_offset", sub: true, selector: { duration: {} } }]),
  { name: "name", selector: text },
];

const TRIGGER_TAP = { name: "tap_action", label: "e_overri_servic_domain", selector: { ui_action: { default_action: "none" } } };
const TRIGGER_SCHEMA = [
  { name: "label", label: "e_name", selector: { text: {} } },
  { name: "secondary", label: "e_extra_text", selector: { text: {} } },
  { name: "icon", label: "e_icon", selector: { icon: {} } },
  TRIGGER_TAP,
];
/** The picker has an action for all triggers. */
const PICKER_TRIGGER_SCHEMA = [...TRIGGER_SCHEMA.slice(0, -1), { ...TRIGGER_TAP, helper: "e_falls_back_confir" }];

const TARGET_SCHEMA = [
  { name: "entity", label: "e_entity", selector: { entity: {} } },
  { name: "name", label: "e_name", selector: { text: {} } },
  { name: "icon", label: "e_icon", selector: { icon: {} } },
];

const TARGET_ACTION_SCHEMA = [
  { name: "action", label: "sched_action", selector: ACTION },
  { name: "label", label: "e_name", selector: { text: {} } },
  { name: "icon", label: "e_icon", selector: { icon: {} } },
];

const PLAN_SCHEMA = [
  { name: "name", label: "e_name", selector: { text: {} } },
  { name: "icon", label: "e_icon", selector: { icon: {} } },
];

const ACTION_ITEM_SCHEMA = [{ name: "action", label: "sched_action", selector: ACTION }];

/** The page of a quick pick. `own`: the picker also runs an action for one pick. */
const presetFields = (editor, own) => (form, page) => {
  const lang = resolveLanguage(editor.hass);
  const weekday = new Intl.DateTimeFormat(lang, { weekday: "long" });
  const extraDay = /^d\d+$/.test(form.day || "") ? form.day : "";
  const days = [
    { value: "next", label: "e_preset_next" },
    { value: "tomorrow", label: "sched_preset_tomorrow" },
    // ISO 1 = Monday; 2024-01-01 was a Monday.
    ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ value: `w${n}`, label: weekday.format(new Date(2024, 0, n)) })),
    ...(extraDay ? [{ value: extraDay, label: t("e_preset_in_days", editor.hass, { n: extraDay.slice(1) }) }] : []),
  ];
  return [
    { name: "label", label: "e_name", selector: text },
    pick(editor, page, "kind", "e_preset_kind", [["in", "e_preset_in"], ["at", "e_preset_at"]]),
    ...(form.kind === "in"
      ? [{ name: "in", label: "e_preset_in_value", sub: true, selector: { duration: { enable_day: true } } }]
      : [
          { name: "at", label: "e_preset_at_value", sub: true, selector: { time: {} } },
          { name: "day", label: "e_preset_day", sub: true, selector: { select: { mode: "dropdown", options: days } } },
        ]),
    ...(own ? [{ name: "tap_action", label: "e_overri_servic_domain", helper: "e_falls_back_confir", selector: { ui_action: { default_action: "none" } } }] : []),
  ];
};

const friendly = (hass, entity) => hass?.states?.[entity]?.attributes?.friendly_name || entity;

/** "Kitchen light · Turn on" header for an action-only item. */
const actionLabel = (hass, action) => actionSummary(hass, action);

/** A list control that stops its value-changed at its own boundary, so a list
 *  nested in a list item never reaches the outer list's handler. */
const listEditor = (hass, { items, schema, itemLabel, toForm, fromForm, newItem, addLabel, addText = "e_add", itemExtra, itemBody, write }) => html`
  <materia-item-list-editor
    .hass=${hass}
    .items=${Array.isArray(items) ? items : []}
    .schema=${schema}
    .itemLabel=${itemLabel}
    .toForm=${toForm}
    .fromForm=${fromForm}
    .newItem=${newItem}
    .itemExtra=${itemExtra}
    .itemBody=${itemBody}
    .addLabel=${addLabel}
    addText=${addText}
    @value-changed=${(e) => {
      e.stopPropagation();
      write(e.detail.value?.length ? e.detail.value : undefined);
    }}
  ></materia-item-list-editor>
`;

/** Steps of a moment or a plan: what runs, and how long before or after. */
const stepsEditor = (editor, items, write, addLabel) => listEditor(editor.hass, {
  items,
  itemLabel: (step) => stepLabel(step, editor.hass),
  itemBody: itemFields(editor, {
    fields: stepFields(editor),
    toForm: stepForm,
    // A step before or after the moment starts at one hour. Without a duration,
    // it would be a step at the moment again.
    fromForm: (old, form) => stepFromForm(old, form.when !== "at" && !form.offset ? { ...form, offset: { hours: 1 } } : form),
  }),
  newItem: () => ({ offset_minutes: 0 }),
  addLabel,
  addText: "ed_sc_add_step",
  write,
});

const randomId = () => Math.random().toString(36).slice(2, 8);

class MateriaScheduleEditor extends SmartEditorBase {
  /* Mirror runtime defaults without persisting them merely by opening the
     editor. The purpose is derived from the same keys the card reads. */
  _formData() {
    return {
      editor_presentation: "inline",
      schedule_types: this._config?.schedule_modes ?? ["window"],
      show_time: true,
      show_triggers: true,
      default_mode: "clock",
      ...this._config,
      presentation: schedulePurpose(this._config),
    };
  }

  _fieldChanged(name, ev) {
    if (name !== "presentation") return super._fieldChanged(name, ev);
    ev.stopPropagation();
    const value = ev.detail?.value;
    if (!value || value === schedulePurpose(this._config)) return;
    const { targets, manage_schedules } = this._config;
    if (targets) this._devices = { targets, ...(manage_schedules != null && { manage_schedules }) };
    this._commit(withPurpose(this._config, value, () => `materia_moment_${randomId()}`, this._devices));
  }

  _list(key, render) {
    return { name: key, render: (value) => render(value, (next) => this._setField(key, next)) };
  }

  get _presetsField() {
    const own = !["moment", "datetime"].includes(schedulePurpose(this._config));
    return this._list("presets", (value, write) => listEditor(this.hass, {
      items: value,
      itemLabel: (p) => p?.label,
      itemBody: itemFields(this, {
        fields: presetFields(this, own),
        toForm: presetForm,
        fromForm: (old, form) => presetFromForm(old, form.kind === "in" && !form.in && !old.offset ? { ...form, in: { hours: 1 } } : form),
      }),
      newItem: () => ({ offset: "1h" }),
      addText: "ed_sc_add_pick",
      write,
    }));
  }

  get _triggersField() {
    return this._list("triggers", (value, write) => listEditor(this.hass, {
      items: value,
      schema: schedulePurpose(this._config) === "moment" ? TRIGGER_SCHEMA : PICKER_TRIGGER_SCHEMA,
      itemLabel: (trigger) => trigger?.label || trigger?.name,
      toForm: triggerForm,
      fromForm: triggerFromForm,
      newItem: () => ({ key: `t_${randomId()}`, icon: "m3of:sensors" }),
      addText: "ed_sc_add_trigger",
      write,
    }));
  }

  _actionsField(key, addLabel) {
    return this._list(key, (value, write) => listEditor(this.hass, {
      items: value,
      schema: ACTION_ITEM_SCHEMA,
      itemLabel: (action) => actionLabel(this.hass, action),
      toForm: actionItemForm,
      fromForm: actionItemFromForm,
      newItem: () => ({}),
      addLabel,
      addText: "ed_sc_add_action",
      write,
    }));
  }

  /** The editor keeps this field, so `render` reads `hass`. */
  get _targetsField() {
    return this._list("targets", (value, write) => this._targetList(this.hass, value, write));
  }

  _targetList(h, value, write) {
    return listEditor(h, {
      items: value,
      schema: TARGET_SCHEMA,
      itemLabel: (target) => {
        const form = targetForm(target);
        return form.name || friendly(h, form.entity);
      },
      toForm: targetForm,
      fromForm: targetFromForm,
      newItem: () => ({}),
      addLabel: "e_device_friend_action",
      addText: "ed_sc_add_device",
      itemExtra: (target, update) => listEditor(h, {
        items: targetForm(target).actions,
        schema: TARGET_ACTION_SCHEMA,
        itemLabel: (action) => (typeof action === "string" ? serviceLabel(h, action) : action?.label || (action?.service ? serviceLabel(h, action.service) : "")),
        toForm: targetActionForm,
        fromForm: targetActionFromForm,
        newItem: () => ({}),
        addLabel: "e_target_actions",
        addText: "ed_sc_add_action",
        write: (actions) => {
          const next = targetForm(target);
          if (actions) next.actions = actions;
          else delete next.actions;
          update(next);
        },
      }),
      write,
    });
  }

  get _plansField() {
    return this._list("plans", (value, write) => listEditor(this.hass, {
      items: value,
      schema: PLAN_SCHEMA,
      itemLabel: (plan) => plan?.name || plan?.label,
      newItem: () => ({ key: `plan_${randomId()}`, phases: [] }),
      addLabel: "e_multi_step_plans",
      addText: "ed_add_plan",
      itemExtra: (plan, update) => stepsEditor(this, plan?.phases, (phases) => update({ ...plan, phases: phases || [] }), "e_plan_steps"),
      write,
    }));
  }

  /** The texts of the closed card. The name takes the place of the second line. */
  _emptyFields(title, line) {
    return [
      { name: "empty_label", label: "e_strip_title_when", placeholder: t(title, this.hass), selector: text },
      ...(line ? [{ name: "empty_sub", label: "e_strip_sub_line", placeholder: t(line, this.hass), selector: text }] : []),
    ];
  }

  get _sections() {
    const c = this._config;
    const purpose = schedulePurpose(c);
    const purposeField = {
      name: "presentation", top: true,
      label: "e_card_purpose",
      helper: "e_card_purpose_helper",
      selector: { select: { mode: "dropdown", options: [
        { value: "moment", label: "e_purpose_moment" },
        { value: "datetime", label: "e_purpose_datetime" },
        { value: "manager", label: "e_manage_list_add" },
        { value: "inline", label: "e_inline_collap_strip" },
        { value: "sheet", label: "e_sheet_always_open" },
      ] } },
    };
    const icon = { name: "icon", selector: { icon: { placeholder: "mdi:calendar-clock" } } };
    const tag = { name: "manager_tag", label: "e_schedu_group", helper: "e_friend_intern_tag", selector: text };
    const picks = (more) => ({ title: "e_quick_picks", ...more, icon: "mdi:clock-fast", fields: [this._presetsField] });

    if (purpose === "datetime") {
      return [
        {
          title: "e_content",
          fields: [
            purposeField,
            {
              name: "datetime_entity",
              top: true,
              label: "e_datetime_entity",
              helper: "e_datetime_entity_helper",
              required: true,
              selector: { entity: { domain: "input_datetime" } },
            },
            { name: "name", label: "e_title", helper: "e_moment_name_helper", selector: text },
            icon,
            ...this._emptyFields("sched_not_set", !c.name && !c.datetime_entity && "sched_pick_moment"),
          ],
        },
        picks(),
      ];
    }

    if (purpose === "moment") {
      return [
        {
          title: "e_content",
          fields: [
            purposeField,
            { name: "name", label: "e_title", helper: "e_moment_name_helper", selector: text },
            icon,
            this._list("steps", (value, write) => stepsEditor(this, value, write, "e_moment_steps")),
            ...this._emptyFields("sched_not_scheduled", !c.name && "sched_pick_moment"),
          ],
        },
        picks(),
        { title: "e_triggers", icon: "mdi:sensors", fields: [this._triggersField] },
        { title: "e_advanced", fields: [tag] },
      ];
    }

    if (purpose === "manager") {
      const types = [this._formData().schedule_types].flat();
      return [
        {
          title: "e_content",
          fields: [
            purposeField,
            { name: "name", label: "e_title", placeholder: t("sched_name_default", this.hass), selector: text },
            {
              name: "schedule_types",
              render: (value) => html`<materia-choice-field
                multiple
                .label=${t("e_schedu_people_may", this.hass)}
                .options=${[["window", "e_recurr_start_end"], ["once", "e_one_time_action"], ["plan", "e_multi_step_plan"]].map(([type, label]) => ({ value: type, label: t(label, this.hass) }))}
                .value=${[value].flat()}
                @value-changed=${(e) => {
                  e.stopPropagation();
                  this._setField("schedule_types", e.detail.value.length ? e.detail.value : undefined);
                }}
              ></materia-choice-field>`,
            },
            this._targetsField,
            ...(types.includes("plan") ? [this._plansField] : []),
          ],
        },
        {
          title: "e_advanced",
          fields: [
            choiceField(this, {
              name: "editor_presentation",
              label: "e_open_schedu_editor",
              options: [["inline", "e_expand_inline"], ["popup", "e_popup"]],
              write: (value) => this._setField("editor_presentation", value),
            }),
            ...(c.editor_presentation === "popup" ? [noteField(this, "e_popup_keeps_dashbo")] : []),
            {
              name: "schedule_entities",
              label: "e_additi_schedu_entiti",
              helper: "e_option_explic_switch",
              selector: { entity: { domain: "switch", multiple: true } },
            },
            tag,
          ],
        },
      ];
    }

    // The classic picker (inline strip or always-open sheet): it hands the
    // chosen moment to an action of the dashboard's own.
    const sheet = purpose === "sheet";
    const period = !!c.schedule_entity || c.show_stop === true;
    const time = c.show_time !== false;
    const triggers = c.show_triggers !== false;
    const both = time && triggers && c.triggers?.length;
    const none = { ui_action: { default_action: "none" } };
    return [
      {
        title: "e_content",
        fields: [
          purposeField,
          { name: "name", helper: "e_what_being_schedu", placeholder: t("sched_name_default", this.hass), selector: text },
          { name: "confirm_action", label: "e_on_confir", helper: period ? "e_for_drivin_custom" : "e_use_dateti_date", selector: none },
          { name: "pending", label: "e_sched_pending", helper: "e_sched_pending_help", template: true, selector: text },
          ...(c.pending ? [{ name: "clear_action", label: "e_sched_clear_action", sub: true, selector: none }] : []),
          ...(sheet ? [] : this._emptyFields("sched_not_scheduled", "sched_tap_to_pick")),
        ],
      },
      {
        title: "e_window",
        icon: "mdi:clock-start",
        fields: [
          ...(c.schedule_entity ? [] : [{ name: "show_stop", label: "e_start_stop_window", selector: { boolean: {} } }]),
          { name: "schedule_entity", label: "e_schedu_entity", helper: "e_switch_schedu_entity", selector: { entity: { domain: "switch" } } },
          ...(period ? [this._actionsField("actions", "e_start_action"), this._actionsField("end_actions", "e_end_action"), ...(c.end_actions?.length ? [] : [noteField(this, "e_end_action_help")])] : []),
        ],
      },
      // A recurring period has no quick picks.
      ...(period ? [] : [picks({ secondary: c.presets?.length ? "" : "e_presets_builtin" })]),
      {
        title: "e_triggers",
        icon: "mdi:sensors",
        fields: [
          { name: "show_time", label: "e_sched_show_time", selector: { boolean: {} } },
          { name: "show_triggers", label: "e_show_when_tab", selector: { boolean: {} } },
          ...(triggers
            ? [
                { name: "trigger_action", label: "e_on_confir_trigge", helper: "e_falls_back_confir", selector: none },
                this._triggersField,
              ]
            : []),
          // Below the list: a field that appears above it builds the list again and closes its open page.
          ...(both
            ? [
                choiceField(this, {
                  name: "default_mode",
                  label: "e_sched_first_tab",
                  options: [["clock", "sched_tab_time"], ["event", "sched_tab_event"]],
                  write: (value) => this._setField("default_mode", value),
                }),
              ]
            : []),
        ],
      },
      ...(sheet
        ? [{ title: "e_advanced", fields: [{ name: "close_action", label: "e_how_dismis_modal", helper: "e_sheet_presen_only", selector: none }] }]
        : []),
    ];
  }
}

customElements.define("materia-schedule-editor", MateriaScheduleEditor);
