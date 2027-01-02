import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";

/**
 * M3 filter chips (materia-chips): a wrapping row of selectable chips. The
 * selected chip fills with the accent pair, tightens its corners from a full
 * pill toward a rounded square, and slides a check in from zero width.
 *
 * Selection is read from a tracked entity, never held locally, so the card
 * always mirrors real state:
 *   multi_select: false — a chip is on when its `value` equals the state
 *                 (an input_select / select / any single-value entity).
 *   multi_select: true  — the state is a comma-separated list and a chip is on
 *                 when its `value` appears in it (the input_text + toggle-script
 *                 pattern), so several chips can be lit at once.
 *
 * A chip with its own `entity` stands apart from that selection: it is on while
 * the entity is on, and a tap toggles it.
 *
 * Each chip carries its own `tap_action`; without one, a select-like entity is
 * driven with select_option so the common case needs no wiring.
 */
class MateriaChips extends DisabledMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".chip");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-chips-editor");
  }

  static getStubConfig(hass) {
    return { chips: [{ label: t("stub_option", hass, { n: 1 }), value: "one" }, { label: t("stub_option", hass, { n: 2 }), value: "two" }] };
  }

  setConfig(config) {
    if (!config.chips?.length) throw new Error("Materia Chips: at least one chip is required");
    this.config = { ...config };
  }

  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (this.hass && this.config) this._chips().forEach((chip, i) => this._resolveTemplateValue(`label_${i}`, chip.label));
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
    }
  }

  get _stateObj() {
    return this.config.entity ? this.hass?.states[this.config.entity] : null;
  }

  /** The tracked value — an attribute when asked for, else the state. */
  get _current() {
    const st = this._stateObj;
    if (!st) return null;
    return this.config.attribute ? st.attributes?.[this.config.attribute] : st.state;
  }

  /** Selected values as a list, so single and multi share one code path. */
  get _selected() {
    const cur = this._current;
    if (cur == null || cur === "unknown" || cur === "unavailable") return [];
    if (Array.isArray(cur)) return cur.map((v) => String(v).trim());
    if (this.config.multi_select) {
      return String(cur)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
    }
    return [String(cur)];
  }

  /** Chips accept plain strings as shorthand for {label, value}. */
  _chips() {
    return (this.config.chips || []).map((c) => (typeof c === "string" ? { label: c, value: c } : c));
  }

  _tap(chip) {
    // Picking from a set is a SELECTION change, not an impact.
    this._fireHaptic?.("selection");
    if (chip.tap_action) {
      this._handleAction(chip.tap_action);
      return;
    }
    if (chip.entity) {
      this._handleAction({ action: "toggle", entity: chip.entity });
      return;
    }
    // No explicit action: drive a select-like entity directly.
    const st = this._stateObj;
    const domain = st?.entity_id?.split(".")[0];
    const value = chip.value ?? chip.label;
    if ((domain === "select" || domain === "input_select") && value != null) {
      this._callService(domain, "select_option", { entity_id: st.entity_id, option: String(value) });
    }
  }

  _label(chip, i) {
    if (this._valuePending(`label_${i}`, chip.label)) return BLANK;
    if (this._isTemplate(chip.label)) return this._tplResults?.[`label_${i}`] ?? "";
    return chip.label ?? chip.value ?? this.hass.states[chip.entity]?.attributes?.friendly_name ?? chip.entity;
  }

  /** The check takes the place of an icon, and slides in when there is none. */
  _mark(chip, on, showCheck) {
    if (chip.icon) return html`<ha-icon class="lead" .icon=${on && showCheck ? "m3of:check" : chip.icon}></ha-icon>`;
    return showCheck ? html`<ha-icon class="check" icon="m3of:check"></ha-icon>` : nothing;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const selected = this._selected;
    const bg = (this._isTemplate(this.config.color) ? this._resolvedColor : this.config.color)
      || "var(--md-sys-cust-color-device, var(--md-sys-color-secondary-container))";
    const fg = (this._isTemplate(this.config.color_on) ? this._resolvedColorOn : this.config.color_on)
      || "var(--md-sys-cust-color-on-device, var(--md-sys-color-on-secondary-container))";
    const showCheck = this.config.show_check !== false;

    return html`
      <ha-card style="--mc-bg:${bg};--mc-fg:${fg};">
        <div class="chips">
          ${this._chips().map((chip, i) => {
            const own = chip.entity ? this.hass.states[chip.entity] : null;
            const on = chip.entity ? own?.state === "on" : selected.includes(String(chip.value ?? chip.label));
            return html`
              <button
                class="chip ${on ? "on" : ""}"
                ?disabled=${!!chip.entity && this._isUnavailable(own)}
                @click=${() => this._tap(chip)}
                aria-pressed=${on ? "true" : "false"}
              >
                ${this._mark(chip, on, showCheck)}
                <span class="text">${this._label(chip, i)}</span>
              </button>
            `;
          })}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return 2;
  }
}

customElements.define("materia-chips", MateriaChips);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-chips",
  name: "Materia Chips",
  description: "M3 filter chips — wrapping, single or multi-select, or on/off entities.",
  preview: true,
});
