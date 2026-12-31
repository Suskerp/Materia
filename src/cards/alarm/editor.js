import { html, css } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemListField } from "../../utils/item-list.js";
import { secondsChange, secondsData, secondsField } from "../../utils/seconds-field.js";
import { t } from "../../utils/i18n.js";
import { hasLegacyAlarmCode, sanitizeAlarmConfig } from "./config-policy.js";
import { TRIGGERED_ICON, ZONE_PATTERN } from "./model.js";
import { freeModes, hasOwnModes, modeItem, modeItems, movementNote, safetyNote, withModeItems, withZoneChoice, zoneChoice } from "./editor-model.js";

const MODE_NAMES = { home: "al_mode_home", away: "al_mode_away", night: "al_mode_night", vacation: "al_mode_vacation", custom: "e_custom_bypass" };

/** Automatic, Yes or No: Automatic removes the option. */
const ZONE_CHOICES = [["auto", "e_pal_auto"], ["yes", "ed_al_yes"], ["no", "ed_al_no"]];

/** The options in ms that the editor shows in seconds, with the values of the card. */
const TIMES = { hint_ms: 2000, pending_timeout_ms: 20000, zone_pending_timeout_ms: 10000, zone_settle_ms: 8000, zone_flap_window_ms: 60000, arming_duration_ms: undefined, pending_duration_ms: undefined };

const toggle = { boolean: {} };
const text = { text: {} };
const number = (min, max, step, unit) => ({ number: { min, max, step, mode: "box", ...(unit ? { unit_of_measurement: unit } : {}) } });

class MateriaAlarmEditor extends SmartEditorBase {
  static styles = [
    SmartEditorBase.styles,
    css`
      .security-note {
        display: flex;
        gap: 12px;
        margin: 0 0 12px;
        padding: 14px 16px;
        border-radius: 16px;
        background: var(--warning-color, var(--md-sys-color-tertiary-container));
        color: var(--md-sys-color-on-tertiary-container, var(--primary-text-color));
        line-height: 1.4;
      }
      .security-note ha-icon { flex: 0 0 auto; margin-top: 2px; }
      .security-note strong { display: block; margin-bottom: 2px; }
    `,
  ];

  setConfig(config) {
    // `code` was accepted by older releases and stored as readable Lovelace
    // YAML. Never pass that secret into the editor model: the next deliberate
    // edit removes it, while opening an old dashboard alone remains non-mutating.
    this._legacyCodeConfigured = hasLegacyAlarmCode(config);
    super.setConfig(sanitizeAlarmConfig(config));
  }

  render() {
    const panel = this.hass?.states?.[this._config?.entity];
    const codeRequired = !!panel?.attributes?.code_arm_required;
    return html`
      ${this._legacyCodeConfigured || codeRequired ? html`
        <div class="security-note" role="note">
          <ha-icon icon="mdi:shield-lock-outline"></ha-icon>
          <div>
            <strong>${t("al_code_security_title", this.hass)}</strong>
            ${t(this._legacyCodeConfigured ? "al_code_legacy_notice" : "al_code_native_notice", this.hass)}
          </div>
        </div>
      ` : ""}
      ${super.render()}
    `;
  }

  _commit(config) {
    this._legacyCodeConfigured = false;
    super._commit(sanitizeAlarmConfig(config));
  }

  /** The values of the card for the options that the config does not have. */
  _formData() {
    return {
      hero: true,
      footnote: true,
      direct_switch: false,
      zones_start_expanded: false,
      show_unavailable: true,
      hold_ms: 800,
      zone_flap_detect: true,
      zone_flap_count: 6,
      allow_safety_bypass: false,
      bypass_from_can_bypass: true,
      bypass_from_can_bypass_when_not_ready: false,
      ...this._config,
      // Without a value the time is not known, and the card shows no progress.
      ...secondsData(this._config, TIMES),
    };
  }

  _setField(name, value) {
    super._setField(...(secondsChange(name, value) ?? [name, value]));
  }

  get _stateObj() {
    return this.hass?.states?.[this._config?.entity];
  }

  get _sections() {
    const { hero, zone_flap_detect: flap, bypass_action: bypass, unbypass_action: unbypass, bypass_from_can_bypass: inferred, allow_safety_bypass: safety } = this._formData();
    const list = !!this._config?.zones?.length;
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "e_alarm_panel", selector: { entity: { domain: ["alarm_control_panel"] } }, required: true },
          { name: "hero", label: "ed_al_hero", selector: toggle },
          { name: "footnote", label: "ed_al_footnote", selector: toggle },
        ],
      },
      {
        title: "ed_al_modes",
        icon: "mdi:shield-outline",
        fields: [
          {
            render: () =>
              choiceField(this, {
                label: "e_buttons",
                options: [["alarm", "ed_al_from_alarm"], ["own", "e_buttons_own"]],
                write: (value) => this._setModeSource(value),
              }).render(hasOwnModes(this._config) ? "own" : "alarm"),
          },
          { name: "modes", render: () => this._modeList() },
          { name: "direct_switch", label: "ed_al_switch", selector: toggle },
          { name: "hold_ms", label: "ed_al_hold", helper: "e_keep_above_500ms", selector: number(300, 5000, 50, "ms") },
        ],
      },
      {
        title: "e_zones",
        icon: "mdi:door-closed",
        fields: [
          { name: "zones", render: () => this._zoneList() },
          // A list of zones replaces the search.
          ...(list ? [] : [{ name: "zone_filter", label: "ed_al_find", helper: "ed_al_find_help", selector: text }]),
          ...(list && !bypass && !this._config?.zone_pattern
            ? []
            : [{ name: "zone_pattern", label: "ed_al_number", helper: "e_how_read_panel", placeholder: ZONE_PATTERN, selector: text }]),
          { name: "zones_start_expanded", label: "ed_al_ready", selector: toggle },
          { name: "show_unavailable", label: "ed_al_unavailable", selector: toggle },
          { name: "zone_flap_detect", label: "ed_al_flap", selector: toggle },
          ...(flap
            ? [
                { name: "zone_flap_count", label: "ed_al_flap_count", sub: true, selector: number(2, 50, 1) },
                secondsField("zone_flap_window_ms", "ed_al_flap_window", 1, 600, { sub: true }),
              ]
            : []),
        ],
      },
      {
        title: "ed_al_bypass",
        icon: "mdi:debug-step-over",
        fields: [
          { name: "bypass_action", label: "ed_al_bypass_zone", helper: "ed_al_bypass_help", selector: { ui_action: { default_action: "none" } } },
          { name: "unbypass_action", label: "ed_al_unbypass", helper: "ed_al_unbypass_help", selector: { ui_action: { default_action: "none" } } },
          // The card uses can_bypass only with an action to undo a bypass.
          ...(unbypass ? [{ name: "bypass_from_can_bypass", label: "ed_al_can_bypass", helper: "e_on_by_defaul", sub: true, selector: toggle }] : []),
          ...(unbypass && inferred ? [{ name: "bypass_from_can_bypass_when_not_ready", label: "e_off_by_defaul2", sub: true, selector: toggle }] : []),
          ...(bypass ? [{ name: "allow_safety_bypass", label: "e_allow_bypass_smoke", helper: safety ? "e_off_by_defaul3" : undefined, selector: toggle }] : []),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          { name: "armed_color", label: "ed_al_armed_color", color: true, selector: text },
          { name: "armed_color_on", label: "ed_al_armed_text", color: true, selector: text },
          { name: "background", label: "e_background", color: true, selector: text },
          { name: "background_on", label: "e_text_color", color: true, selector: text },
          { name: "disarmed_icon", label: "ed_al_disarmed_icon", placeholder: "m3o:shield", selector: { icon: {} } },
          { name: "triggered_icon", label: "ed_al_triggered_icon", placeholder: TRIGGERED_ICON, selector: { icon: {} } },
        ],
      },
      {
        title: "e_actions",
        // Only the shape takes a tap: a mode needs press and hold.
        fields: hero ? [{ name: "tap_action", label: "ed_al_tap", selector: { ui_action: { default_action: "more-info" } } }] : [],
      },
      {
        title: "ed_al_times",
        icon: "mdi:timer-outline",
        fields: [
          secondsField("arming_duration_ms", "ed_al_exit", 1, 600, { helper: "ed_al_exit_help" }),
          secondsField("pending_duration_ms", "ed_al_entry", 1, 600, { helper: "ed_al_exit_help" }),
          secondsField("pending_timeout_ms", "ed_al_wait", 1, 60),
          secondsField("zone_pending_timeout_ms", "ed_al_wait_zone", 1, 60),
          secondsField("hint_ms", "ed_al_hint", 0.5, 8),
          secondsField("zone_settle_ms", "ed_al_settle", 0, 60),
        ],
      },
      { title: "e_disabled", fields: [DISABLED_FIELD] },
    ];
  }

  /* ---- the modes ---- */

  /** "My own" starts with the modes of the alarm. */
  _setModeSource(value) {
    const { modes, ...rest } = this._config;
    if (hasOwnModes(this._config)) this._ownModes = modes;
    this._commit(value === "own" ? { ...rest, modes: this._ownModes ?? modeItems(rest, this._stateObj).map((item) => item.mode) } : rest);
  }

  _modeList() {
    const own = hasOwnModes(this._config);
    const nameOf = (mode) => t(MODE_NAMES[mode], this.hass);
    const free = freeModes(this._config, this._stateObj);
    return html`<materia-item-list-editor
      .hass=${this.hass}
      .items=${modeItems(this._config, this._stateObj)}
      .schema=${(item) => [
        ...(own ? [{ name: "mode", label: "ed_al_mode", required: true, selector: { select: { mode: "dropdown", options: [item.mode, ...free].map((value) => ({ value, label: MODE_NAMES[value] })) } } }] : []),
        { name: "name", label: "e_name", selector: text },
        { name: "icon", label: "e_icon", selector: { icon: {} } },
      ]}
      .itemLabel=${(item) => item.name || nameOf(item.mode)}
      .itemText=${(item) => (item.name ? nameOf(item.mode) : "")}
      .fromForm=${(item, value) => (value.mode && value.mode !== item.mode ? modeItem(this._config, value.mode) : { ...item, ...value })}
      .newItem=${() => modeItem(this._config, free[0])}
      .fixed=${!own}
      .noCopy=${true}
      .min=${1}
      .max=${Object.keys(MODE_NAMES).length}
      addText="ed_al_add_mode"
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit(withModeItems(this._config, e.detail.value, this._stateObj));
      }}
    ></materia-item-list-editor>`;
  }

  /* ---- the zones ---- */

  _zoneList() {
    const friendly = (zone) => this.hass?.states?.[zone.entity]?.attributes?.friendly_name || zone.entity;
    return itemListField(this, "zones", this._config?.zones, {
      schema: [
        { name: "entity", label: "e_zone_sensor", selector: { entity: { domain: ["binary_sensor", "sensor", "lock", "cover", "input_boolean", "switch"] } } },
        { name: "name", label: "e_name", selector: text },
        { name: "icon", label: "e_icon", selector: { icon: {} } },
      ],
      itemLabel: (zone, i) => zone.name || friendly(zone) || t("e_zone_n", this.hass, { n: i + 1 }),
      itemText: (zone) => (zone.name ? friendly(zone) : ""),
      newItem: () => ({ entity: "" }),
      addText: "e_zone_add",
      itemExtra: (zone, update) => this._zoneKind(zone, update),
    });
  }

  /** What kind of zone it is, with the result that the card uses now. */
  _zoneKind(zone, update) {
    const stateObj = this.hass?.states?.[zone.entity];
    const choice = (name, label, note) => html`
      ${choiceField(this, { name, label, options: ZONE_CHOICES, write: (value) => update(withZoneChoice(zone, name, value)) }).render(zoneChoice(zone[name]))}
      <div class="field-helper" data-note=${name}>${t(note, this.hass)}</div>
    `;
    return html`
      ${choice("safety", "e_24_hour_zone", safetyNote(zone, stateObj))}
      ${typeof zone.safety === "boolean" ? "" : choice("transient", "e_moveme_detect", movementNote(zone, stateObj, this._config?.zone_flap_detect !== false))}
    `;
  }
}

customElements.define("materia-alarm-editor", MateriaAlarmEditor);
