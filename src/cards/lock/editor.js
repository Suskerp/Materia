import { html } from "lit";
import { choiceField } from "../../utils/choice-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { secondsChange, secondsData, secondsField } from "../../utils/seconds-field.js";
import { slideChange, slideData, slideField } from "../../utils/slide-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { t } from "../../utils/i18n.js";
import { itemListField } from "../../utils/item-list.js";

const remapOf = (rows) => {
  const map = {};
  for (const { from, to } of rows) if (from && to) map[from] = to;
  return map;
};

/** The states that the card knows. */
const LOCK_STATES = ["locked", "locking", "unlocked", "unlocking", "open", "jammed"].map((value) => ({ value, label: `state_${value}` }));

const remapSchema = (entity) => [
  { name: "from", label: "ed_lk_from", selector: stateSelector(entity) },
  { name: "to", label: "e_to", helper: "e_state_skips_note", selector: { select: { mode: "dropdown", custom_value: true, options: LOCK_STATES } } },
];

class MateriaLockEditor extends SmartEditorBase {
  /** The values of the card for the options that the config does not have. */
  _formData() {
    return { gesture: "slide", size: "compact", shape_style: "cookie9", initial_locked: true, unlock_service: "unlock", ...this._config, ...secondsData(this._config, { hold_ms: 800, pending_timeout_ms: 10000 }), ...slideData(this._config, "threshold") };
  }

  _setField(name, value) {
    super._setField(...(secondsChange(name, value) ?? slideChange(name, value) ?? [name, value]));
  }

  get _sections() {
    const config = this._config ?? {};
    const hold = config.gesture === "hold";
    const hasEntity = !!config.entity;
    const isLock = !!config.entity?.startsWith("lock.");
    // Another entity can show these states only with `state_remap`.
    const shows = (state) => isLock || Object.values(config.state_remap ?? {}).includes(state);
    const choice = (name, label, options, field) => choiceField(this, { name, label, options, write: (value) => this._setField(name, value), ...field });
    const placeholder = (key) => t(key, this.hass);
    const holdField = secondsField("hold_ms", "ed_al_hold", 0.3, 5, { step: 0.05, helper: "e_keep_above_500ms", sub: true });

    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "e_lock_option", helper: "e_leave_empty_run", selector: { entity: { domain: ["lock", "switch", "input_boolean"] } } },
          { name: "name", selector: { text: {} } },
          { name: "secondary", label: "e_extra_text", template: true, selector: { text: {} } },
          ...(hasEntity ? [] : [{ name: "initial_locked", label: "ed_lk_start", selector: { boolean: {} } }]),
        ],
      },
      {
        title: "ed_lk_gesture",
        icon: "mdi:gesture-swipe-horizontal",
        fields: [
          choice("gesture", "ed_lk_how", [["slide", "ed_lk_slide"], ["hold", "e_press_hold"]]),
          hold
            ? holdField
            : slideField("threshold"),
          ...(isLock ? [choice("unlock_service", "ed_lk_unlock", [["unlock", "ed_lk_unlock_only"], ["open", "ed_lk_unlock_open"]]), { render: () => html`<div class="field-helper">${t("e_open_for_strike", this.hass)}</div>` }] : []),
        ],
      },
      {
        title: "e_open_button",
        icon: "mdi:door-open",
        fields: [
          { name: "open_action", label: "ed_lk_open_tap", helper: "e_separa_extra_action", selector: { ui_action: { default_action: "none" } } },
          ...(config.open_action
            ? [
                { name: "open_button_label", label: "e_text", sub: true, placeholder: placeholder("lock_hold_to_open"), selector: { text: {} } },
                { name: "open_button_icon", label: "e_icon", sub: true, placeholder: "m3o:door-open", selector: { icon: {} } },
                ...(hold ? [] : [holdField]),
              ]
            : []),
        ],
      },
      {
        title: "ed_lk_texts",
        icon: "mdi:text-short",
        fields: [
          ...(hold
            ? [
                { name: "unlock_hold_hint", label: "ed_lk_when_locked", placeholder: placeholder("lock_hold_to_unlock"), selector: { text: {} } },
                { name: "lock_hold_hint", label: "ed_lk_when_unlocked", placeholder: placeholder("lock_hold_to_lock"), selector: { text: {} } },
              ]
            : [
                { name: "unlock_hint", label: "ed_lk_when_locked", placeholder: placeholder("lock_slide_to_unlock"), selector: { text: {} } },
                { name: "lock_hint", label: "ed_lk_when_unlocked", placeholder: placeholder("lock_slide_to_lock"), selector: { text: {} } },
              ]),
          ...(hasEntity
            ? [
                { name: "locking_label", label: "ed_lk_when_locking", placeholder: placeholder("lock_locking"), selector: { text: {} } },
                { name: "unlocking_label", label: "ed_lk_when_unlocking", placeholder: placeholder("lock_unlocking"), selector: { text: {} } },
                ...(shows("jammed") ? [{ name: "jammed_label", label: "ed_lk_when_jammed", placeholder: placeholder("lock_jammed_hint"), selector: { text: {} } }] : []),
              ]
            : [{ name: "demo_label", label: "ed_lk_demo", placeholder: placeholder("lock_demo_note"), selector: { text: {} } }]),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          choice("size", "f_size", [["compact", "e_small"], ["large", "e_large"]]),
          choice("shape_style", "e_lock_shape", [["cookie9", "e_lock_shape_cookie"], ["squircle", "ed_lk_square"], ["pill", "ed_lk_curved"], ["gem", "e_lock_shape_gem"]]),
          { heading: "ed_lk_unlocked" },
          { name: "unlocked_color", label: "e_background", color: true, selector: { text: {} } },
          { name: "unlocked_color_on", label: "e_text_color", color: true, selector: { text: {} } },
          { name: "unlocked_icon", label: "e_icon", placeholder: "m3o:lock-open-right", selector: { icon: {} } },
          { heading: "ed_lk_locked" },
          { name: "locked_color", label: "e_background", color: true, selector: { text: {} } },
          { name: "locked_color_on", label: "e_text_color", color: true, selector: { text: {} } },
          { name: "locked_icon", label: "e_icon", placeholder: "m3o:lock", selector: { icon: {} } },
          { name: "accent", label: "ed_lk_accent", color: true, selector: { text: {} } },
          { name: "accent_on", label: "ed_lk_accent_on", color: true, selector: { text: {} } },
          ...(shows("open") ? [{ heading: "ed_lk_open" }, { name: "open_icon", label: "e_icon", helper: "e_rides_on_top", placeholder: "m3o:door-open", selector: { icon: {} } }] : []),
          ...(shows("jammed")
            ? [
                { heading: "ed_lk_jammed" },
                { name: "jammed_color", label: "e_background", color: true, selector: { text: {} } },
                { name: "jammed_color_on", label: "e_text_color", color: true, selector: { text: {} } },
                { name: "jammed_icon", label: "e_icon", placeholder: "m3o:warning", selector: { icon: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_actions",
        // A tap never operates the lock: that needs the gesture.
        fields: [{ name: "tap_action", selector: { ui_action: { default_action: hasEntity ? "more-info" : "none" } } }],
      },
      {
        title: "e_advanced",
        fields: hasEntity
          ? [
              { name: "locked_state", label: "ed_lk_locked_state", helper: "e_defaul_locked_for", selector: stateSelector(config.entity) },
              secondsField("pending_timeout_ms", "ed_lk_wait", 1, 60),
              { name: "state_remap", render: () => this._renderRemap() },
            ]
          : [],
      },
    ];
  }

  _remapEntries() {
    const map = this._config?.state_remap || {};
    // A new row has no key yet, so the config cannot hold it. The rows stay
    // here for as long as they still match the config.
    if (!this._remap || JSON.stringify(remapOf(this._remap)) !== JSON.stringify(map)) {
      this._remap = Object.entries(map).map(([from, to]) => ({ from, to }));
    }
    return this._remap;
  }

  _commitRemap(entries) {
    this._remap = entries;
    const map = remapOf(entries);
    const next = { ...this._config, state_remap: map };
    if (!Object.keys(map).length) delete next.state_remap;
    this._commit(next);
    this.requestUpdate();
  }

  _renderRemap() {
    if (!this._config?.entity) return "";
    const list = { hass: this.hass, _setField: (_, rows = []) => this._commitRemap(rows) };
    return itemListField(list, "state_remap", this._remapEntries(), {
      addLabel: "ed_lk_remap",
      addText: "e_state_add",
      schema: remapSchema(this._config.entity),
      newItem: () => ({ from: "", to: "" }),
      itemLabel: (row) => (row.from || row.to ? `${row.from || "…"} → ${row.to || "…"}` : t("e_state_n", this.hass, { n: this._remapEntries().indexOf(row) + 1 })),
    });
  }
}

customElements.define("materia-lock-editor", MateriaLockEditor);
