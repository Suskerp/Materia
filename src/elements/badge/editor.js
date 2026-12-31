import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { activeStateOptions, chosenStates } from "../../utils/active-state-options.js";
import { choiceField } from "../../utils/choice-field.js";
import { stable, stateSelector } from "../../utils/editor-helpers.js";
import { t } from "../../utils/i18n.js";
import "../../utils/tone-field.js";
import { changedLook, shownLook, tonesFor, variantFor } from "./look.js";
import { VARIANT_COLORS } from "./styles.js";

const text = { text: {} };

const TONE_NAMES = {
  none: "ed_none",
  primary: "e_primary",
  secondary: "e_secondary",
  tertiary: "e_tertiary",
  error: "gt_state_error",
  device: "sched_device",
  battery: "ed_bd_battery",
};

class MateriaBadgeEditor extends SmartEditorBase {
  /* The same rule as in the card: the tap decides. A badge without a tap
     action follows its hold action. Only actions in the config count. */
  get _actionRole() {
    const verbs = ["toggle", "perform-action", "call-service"];
    const tap = this._config?.tap_action?.action;
    if (tap && tap !== "none") return verbs.includes(tap);
    const hold = this._config?.hold_action?.action;
    return !!hold && hold !== "none" && verbs.includes(hold);
  }

  _formData() {
    const { tone, when, soft } = shownLook(this._config ?? {});
    return {
      show_state: false,
      ...this._config,
      shape: this._config?.shape === "leaf-flip" ? "leaf-flip" : "leaf",
      tone,
      when,
      soft,
    };
  }

  get _sections() {
    const { entity, show_state: showState } = this._config ?? {};
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", selector: { entity: {} } },
          { name: "name", required: !entity, template: true, selector: text },
          { name: "icon", required: !entity, template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          { name: "secondary", label: "e_cp_substate", template: true, selector: text },
          ...(entity ? [{ name: "show_state", label: "ed_bd_show_state", selector: { boolean: {} } }] : []),
          ...(entity && showState ? [{ name: "state_display", label: "ed_bd_own_state", sub: true, template: true, selector: text }] : []),
        ],
      },
      ...(entity
        ? [
            {
              title: "e_when_on",
              icon: "mdi:toggle-switch-outline",
              fields: [
                { name: "active_state", render: () => this._countsAsOn() },
                {
                  name: "busy_entity",
                  label: "ed_bd_also_on",
                  helper: "ed_bd_also_on_help",
                  selector: { entity: { domain: ["script", "automation", "timer", "input_boolean", "binary_sensor"] } },
                },
              ],
            },
          ]
        : []),
      { title: "e_appearance", icon: "mdi:palette-outline", fields: this._appearance },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
          { name: "hold_action", helper: "e_hold_delibe_by", selector: { ui_action: { default_action: "none" } } },
          { name: "double_tap_action", selector: { ui_action: { default_action: "none" } } },
        ],
      },
    ];
  }

  get _appearance() {
    const { tone, when } = shownLook(this._config ?? {});
    // Without an entity the badge is never on: only "Always" shows a color.
    const chooseWhen = tone !== "battery" && this._config?.entity;
    return [
      { name: "tone", render: (value) => this._tones(value) },
      ...(chooseWhen
        ? [
            choiceField(this, {
              name: "when",
              label: "ed_bd_show_color",
              options: [["always", "ed_bd_always"], ["active", "ed_bd_only_on"]],
              write: (value) => this._setLook({ when: value }),
            }),
          ]
        : []),
      ...(tone === "error" && when === "always"
        ? [
            choiceField(this, {
              name: "soft",
              sub: true,
              label: "ed_bd_look",
              options: [[false, "ed_bd_strong"], [true, "ed_bd_soft"]],
              write: (value) => this._setLook({ soft: value }),
            }),
          ]
        : []),
      { name: "color", label: "ed_bd_own_background", color: true, template: true, selector: text },
      { name: "color_on", label: "ed_bd_own_ink", color: true, template: true, selector: text },
      ...(this._actionRole
        ? [
            choiceField(this, {
              name: "shape",
              label: "ed_bd_corners",
              options: [["leaf", "ed_bd_up_right"], ["leaf-flip", "ed_bd_up_left"]],
              write: (value) => this._setField("shape", value),
            }),
          ]
        : []),
    ];
  }

  /** `variant` holds the color, when it shows and how strong it is. */
  _setLook(change) {
    const look = changedLook(this._config, change, this._kept);
    // The user gets these choices back after a tone that does not have them.
    this._kept = { when: look.when, soft: look.soft };
    this._setField("variant", variantFor(look));
  }

  _tones(value) {
    return html`<materia-tone-field
      .label=${t("e_color", this.hass)}
      .options=${tonesFor(this._config.entity).map((tone) => ({ value: tone, label: t(TONE_NAMES[tone], this.hass), color: VARIANT_COLORS[tone]?.[0], icon: tone === "none" ? "mdi:circle-off-outline" : "mdi:battery-outline" }))}
      .value=${value}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._setLook({ tone: e.detail.value });
      }}
    ></materia-tone-field>`;
  }

  /** The states in which the badge is on. */
  _countsAsOn() {
    const { entity, active_state: configured } = this._config;
    const own = configured == null ? [] : [configured].flat();
    const state = this.hass.states[entity];
    const options = activeStateOptions(state, own);
    const chosen = own.length || state ? chosenStates(state, own.length ? own : undefined, options) : [];
    const label = t("e_counts_as_on", this.hass);
    const save = (e) => {
      e.stopPropagation();
      const states = e.detail.value ?? [];
      this._setField("active_state", states.length > 1 ? states : states[0]);
    };
    return options
      ? html`<materia-choice-field
          multiple
          .label=${label}
          .options=${options.map((option) => ({ value: option, label: this.hass.formatEntityState?.(state, option) || option }))}
          .value=${chosen}
          @value-changed=${save}
        ></materia-choice-field>`
      : html`<ha-selector
          .hass=${this.hass}
          .selector=${stable(stateSelector(entity, { multiple: true }))}
          .label=${label}
          .value=${chosen}
          .required=${false}
          @value-changed=${save}
        ></ha-selector>`;
  }
}

customElements.define("materia-badge-editor", MateriaBadgeEditor);
