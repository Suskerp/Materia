import { html } from "lit";
import { SmartEditorBase, DISABLED_TEMPLATE_FIELD } from "../../utils/smart-editor.js";
import { ActionMapMixin } from "../../utils/action-map-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { CYCLE_DELAY, cycleOptions } from "../../utils/cycle.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { secondsChange, secondsData, secondsField } from "../../utils/seconds-field.js";
import { slideChange, slideData, slideField } from "../../utils/slide-field.js";
import { t } from "../../utils/i18n.js";
import { VARIANTS, activeFields, kindField, nameField, offField, option, sizeField, widthFields } from "./fields.js";
import { toneField } from "../../utils/tone-field.js";

const text = { text: {} };

/** The names that the card also accepts for a variant. */
const OLD_VARIANTS = { "filled-tonal": "tonal", standard: "text" };

const cycleSchema = ({ entity, cycle_attribute: attribute }) => [
  { name: "label", label: "ed_btn_text", selector: text },
  { name: "icon", selector: { icon: {} } },
  { name: "value", label: "ed_btn_active_value", selector: stateSelector(entity, { attribute }) },
  { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
];

class MateriaButtonEditor extends ActionMapMixin(SmartEditorBase) {
  /** In a button group: the group sets the size. */
  inGroup = false;

  /** In a button group: makes this button a split button. */
  changeKind = null;

  get _confirm() {
    const { confirm } = this._config ?? {};
    return confirm === true ? "hold" : confirm || "none";
  }

  _formData() {
    const data = { size: "m", shape: "round", layout: "inline", ...this._config, ...secondsData(this._config, { confirm_hold_ms: 800, cycle_delay: CYCLE_DELAY }), ...slideData(this._config, "confirm_threshold") };
    data.variant = OLD_VARIANTS[data.variant] ?? data.variant ?? "filled";
    data.role ??= "";
    data.confirm = this._confirm;
    data.confirm_both = data.confirm_direction === "both";
    // `disabled: true` turns the button off all the time.
    data.disabled_when ??= data.disabled === true ? "{{ true }}" : data.disabled || undefined;
    return data;
  }

  /** Fields that write another option than their name. */
  _setField(name, value) {
    if (name === "confirm") return super._setField(name, value === "none" ? undefined : value);
    if (name === "confirm_both") return super._setField("confirm_direction", value ? "both" : undefined);
    // `disabled` is the old name of disabled_when.
    if (name === "disabled_when" && "disabled" in this._config) {
      const { disabled, ...config } = this._config;
      this._config = config;
    }
    super._setField(...(secondsChange(name, value) ?? slideChange(name, value) ?? [name, value]));
  }

  get _sections() {
    const c = this._config ?? {};
    return [
      {
        title: "e_content",
        fields: [
          ...kindField(this, "button"),
          { name: "entity", selector: { entity: {} } },
          { name: "label", top: true, label: "ed_btn_text", template: true, selector: text },
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          ...(c.shape === "cookie" ? [] : [option(this, "layout", "ed_btn_icon_place", [["inline", "e_layout_inline"], ["stacked", "e_layout_stacked"]])]),
          { name: "subtitle", label: "e_cp_substate", template: true, selector: text },
        ],
      },
      {
        title: "e_when_on",
        icon: "mdi:toggle-switch-outline",
        fields: [
          ...activeFields(this),
          {
            name: "active_variant",
            label: "ed_btn_on_style",
            helper: "ed_btn_on_style_help",
            selector: { select: { mode: "dropdown", options: [...VARIANTS, ["text", "ed_btn_text_only"]].map(([value, label]) => ({ value, label })) } },
          },
        ],
      },
      {
        title: "e_appearance",
        fields: [
          option(this, "variant", "e_style", [...VARIANTS, ["text", "ed_btn_text_only"]], { wrap: true }),
          toneField(this, { name: "role", label: "e_color", write: (value) => this._setField("role", value), options: [
            ["", "ed_btn_usual", undefined, "mdi:auto-fix"],
            ["primary", "e_primary", "var(--md-sys-color-primary)"],
            ["secondary", "e_secondary", "var(--md-sys-color-secondary)"],
            ["tertiary", "e_tertiary", "var(--md-sys-color-tertiary)"],
            ["error", "gt_state_error", "var(--md-sys-color-error)"],
          ] }),
          ...(c.shape === "cookie" ? [] : sizeField(this)),
          option(this, "shape", "f_shape", [["round", "ed_btn_round"], ["square", "e_square"], ...(this.inGroup ? [] : [["cookie", "ed_btn_cookie"]])]),
          ...(c.shape === "cookie" ? [{ name: "turn", label: "ed_btn_turn", sub: true, selector: { boolean: {} } }] : []),
          ...widthFields,
        ],
      },
      // A button that steps through options does only what the option says.
      ...(cycleOptions(c).length && this._confirm === "none" ? [] : [{ title: "e_actions", fields: this._interactions }]),
      { title: "ed_btn_steps", icon: "mdi:rotate-right", fields: this._steps },
      { title: "e_advanced", fields: [nameField(this), offField(DISABLED_TEMPLATE_FIELD)] },
    ];
  }

  get _interactions() {
    const mode = this._confirm;
    return [
      { name: "tap_action", label: "ed_btn_tap", selector: { ui_action: {} } },
      option(this, "confirm", "ed_btn_confirm", [["none", "ed_btn_confirm_none"], ["hold", "ed_btn_confirm_hold"], ["slide", "ed_btn_confirm_slide"]]),
      ...(mode === "hold"
        ? [secondsField("confirm_hold_ms", "ed_al_hold", 0.2, 3, { step: 0.05, sub: true })]
        : []),
      ...(mode === "slide"
        ? [slideField("confirm_threshold")]
        : []),
      ...(mode !== "none" && this._config.entity ? [{ name: "confirm_both", label: "ed_btn_confirm_both", sub: true, selector: { boolean: {} } }] : []),
      this._actionMapField,
    ];
  }

  get _steps() {
    const { cycle, entity } = this._config ?? {};
    const one = cycle?.length === 1;
    return [
      {
        name: "cycle",
        render: (value) => html`${itemListField(this, "cycle", value, {
          schema: cycleSchema(this._config),
          itemLabel: (step, i) => step.label || step.value || t("e_option_n", this.hass, { n: i + 1 }),
          itemText: (step) => (step.label ? step.value : ""),
          newItem: () => ({}),
          addText: "e_add_option",
        })}${this._config.cycle?.length === 1 ? html`<div class="field-helper" style="margin-top:0">${t("ed_btn_two_options", this.hass)}</div>` : ""}`,
      },
      ...(cycle?.length && !one
        ? [
            { name: "cycle_attribute", label: "e_cycle_attribute", helper: "ed_btn_attribute_help", sub: true, selector: entity ? { attribute: { entity_id: entity } } : text },
            secondsField("cycle_delay", "e_cycle_delay", 0, 5, { step: 0.1, sub: true }),
          ]
        : []),
    ];
  }
}

customElements.define("materia-button-editor", MateriaButtonEditor);
