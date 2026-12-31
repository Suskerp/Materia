import { LitElement, html, nothing } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { t } from "../../utils/i18n.js";
import { PressController } from "../../utils/press.js";
import { sensorAverage } from "../../utils/sensor-average.js";
import { formatNumber } from "../../utils/locale.js";

class MateriaClimate extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".btn");
  static get properties() {
    return {
      hass: { attribute: false },
      config: { state: true },
      _optimisticTemp: { state: true },
      _optimisticRange: { state: true },
      _resolvedName: { state: true },
    };
  }

  static styles = [hostStyles, unavailableStyles, motionTokens, styles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-climate-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find(e => e.startsWith("climate.")) || "climate.example";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this.config = { ...config, step: Number(config.step) > 0 ? Number(config.step) : 0.5 };
  }

  getGridOptions() {
    return { columns: 12, min_columns: 10 };
  }

  getCardSize() {
    return 3;
  }

  get _entity() {
    return this.hass?.states[this.config.entity];
  }

  get _mode() {
    const mode = this._entity?.state ?? "off";
    return mode === "heat_cool" ? "auto" : mode;
  }

  /** The targets of "heat/cool", which has two in place of one. */
  get _range() {
    if (this._optimisticRange) return this._optimisticRange;
    const { temperature, target_temp_low: low, target_temp_high: high } = this._entity?.attributes ?? {};
    return temperature == null && low != null && high != null ? [low, high] : null;
  }

  get _targetTemp() {
    if (this._optimisticTemp != null) return this._optimisticTemp;
    return this._entity?.attributes?.temperature;
  }

  /** One sensor or several (their average); none readable: the device's own. */
  get _currentTemp() {
    return sensorAverage(this.hass, this.config.temperature_entity)
      ?? this._entity?.attributes?.current_temperature;
  }

  get _humidity() {
    return sensorAverage(this.hass, this.config.humidity_entity) ?? undefined;
  }

  get _outdoorTemp() {
    return sensorAverage(this.hass, this.config.outdoor_temp_entity) ?? undefined;
  }

  _modeIcon() {
    switch (this._mode) {
      case "heat": return "mdi:fire";
      case "cool": return "mdi:snowflake";
      case "auto": return "mdi:autorenew";
      case "dry": return "mdi:water-percent";
      case "fan_only": return "mdi:fan";
      default: return "mdi:power";
    }
  }

  _modeBg() {
    switch (this._mode) {
      case "heat": return "var(--md-sys-cust-color-climate-heat-container)";
      case "cool": return "var(--md-sys-cust-color-climate-cool-container)";
      case "auto": return "var(--md-sys-cust-color-climate-auto-container)";
      default: return "var(--md-sys-color-surface-container-highest, var(--md-sys-color-surface-variant))";
    }
  }

  _modeColor() {
    switch (this._mode) {
      case "heat": return "var(--md-sys-cust-color-on-climate-heat)";
      case "cool": return "var(--md-sys-cust-color-on-climate-cool)";
      case "auto": return "var(--md-sys-cust-color-on-climate-auto)";
      default: return "var(--primary-text-color)";
    }
  }

  _buttonBg() {
    switch (this._mode) {
      case "heat": return "var(--md-sys-cust-color-climate-heat)";
      case "cool": return "var(--md-sys-cust-color-climate-cool)";
      case "auto": return "var(--md-sys-cust-color-climate-auto)";
      // Off: a real surface role, like every other branch. Was a bare
      // rgba(68,68,68,.7) with no token behind it.
      default: return "var(--md-sys-color-surface-container-highest, var(--md-sys-color-surface-variant))";
    }
  }

  _buttonColor() {
    switch (this._mode) {
      case "heat": return "var(--md-sys-cust-color-on-climate-heat)";
      case "cool": return "var(--md-sys-cust-color-on-climate-cool, #fff)";
      case "auto": return "var(--md-sys-cust-color-on-climate-auto, #000)";
      // --md-sys-color-surface-variant-light is not an M3 role and exists
      // nowhere else, so this always fell through to #45464f: dark grey on
      // a dark translucent grey, around 2:1.
      default: return "var(--md-sys-color-on-surface)";
    }
  }

  _statusText() {
    const current = this._currentTemp;
    const humidity = this._humidity;
    const outdoor = this._outdoorTemp;
    const parts = [];

    // Show room temp / humidity / outdoor in every mode, including off.
    if (current != null) parts.push(`${current}\u00B0`);
    if (humidity != null) parts.push(`${humidity}%`);
    if (outdoor != null) parts.push(`${outdoor}\u00B0`);

    return parts.join(" \u00B7 ") || "";
  }

  _adjustTemp(delta) {
    const range = this._range;
    const temp = range?.[0] ?? this._targetTemp;
    if (temp == null) return;
    const step = this.config.step;
    // Round to the step and clamp — raw float math sends 20.700000000000003.
    const min = Number(this._entity?.attributes?.min_temp ?? 7);
    const max = Number(this._entity?.attributes?.max_temp ?? 35);
    const moved = (value) => Number((Math.round((Number(value) + delta) / step) * step).toFixed(2));
    const clamp = (value) => Math.min(max, Math.max(min, value));
    if (range) {
      const next = range.map(moved);
      if (next[0] < min || next[1] > max) return;
      this._optimisticRange = next;
      this._callService("climate", "set_temperature", { entity_id: this.config.entity, target_temp_low: next[0], target_temp_high: next[1] });
    } else {
      this._optimisticTemp = clamp(moved(temp));
      this._callService("climate", "set_temperature", { entity_id: this.config.entity, temperature: this._optimisticTemp });
    }
    clearTimeout(this._optimisticTimer);
    this._optimisticTimer = setTimeout(() => {
      this._optimisticTemp = null;
      this._optimisticRange = null;
    }, 10000);
  }

  /** Home Assistant refused the action: show the real target again. */
  _onRefused() {
    clearTimeout(this._optimisticTimer);
    this._optimisticTemp = null;
    this._optimisticRange = null;
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("name", "_resolvedName");
    }
    if (changedProps.has("hass") && this._optimisticRange) {
      const { target_temp_low: low, target_temp_high: high } = this._entity?.attributes ?? {};
      if (Number(low) === this._optimisticRange[0] && Number(high) === this._optimisticRange[1]) this._optimisticRange = null;
    }
    if (changedProps.has("hass") && this._optimisticTemp != null) {
      const actual = Number(this._entity?.attributes?.temperature);
      if (Number.isFinite(actual) && Math.abs(actual - this._optimisticTemp) < 1e-6) {
        this._optimisticTemp = null;
        clearTimeout(this._optimisticTimer);
      }
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._optimisticTimer);
  }

  _handleTap(e) {
    if (e.target.closest(".btn")) return;
    // Route through the shared action handler so navigate / call-service /
    // toggle / fire-dom-event tap_actions actually fire (the old hand-rolled
    // "hass-action" event wasn't a shape HA consumes).
    this._handleAction(this.config.tap_action ?? { action: "more-info" });
  }

  render() {
    if (!this.hass || !this.config) return html``;

    const entity = this._entity;
    const unavailable = this._isUnavailable(entity);

    const mode = this._mode;
    const isOff = mode === "off" || unavailable;
    const short = (value) => formatNumber(value, this.hass, { maximumFractionDigits: 1 });
    const tempDisplay = unavailable
      ? t("unavailable", this.hass)
      : isOff
        ? t("state_off", this.hass)
        : this._range
          ? this._range.map(short).join(" \u2013 ")
          : this._targetTemp != null
            ? short(this._targetTemp)
            : "\u2014";

    return html`
      <ha-card
        class="${unavailable ? 'unavailable' : ''}"
        @click=${this._handleTap}
        style="
          background-color: ${this._modeBg()};
          color: ${this._modeColor()};
        "
      >
        <div class="header">
          <ha-icon
            .icon=${this._modeIcon()}
            style="color: ${this._modeColor()}; --mdc-icon-size: 20px;"
          ></ha-icon>
          <span class="name" style="color: ${this._modeColor()};">
            ${this._isTemplate(this.config.name) ? this._resolvedName : this.config.name ?? this._entity?.attributes?.friendly_name ?? this.config.entity}
          </span>
          ${this._hasNavigateAction
            ? html`<ha-icon
                class="chevron"
                icon="mdi:chevron-right"
                style="color: ${this._modeColor()};"
              ></ha-icon>`
            : nothing}
        </div>

        <div class="center">
          <div class="center-side" ?hidden=${isOff}>
            ${isOff
              ? nothing
              : html`
                  <button
                    class="btn"
                    style="background-color: ${this._buttonBg()}; color: ${this._buttonColor()};"
                    @click=${(e) => { e.stopPropagation(); this._adjustTemp(-this.config.step); }}
                  >
                    <ha-icon icon="mdi:minus" style="--mdc-icon-size: 20px;"></ha-icon>
                  </button>
                `}
          </div>

          <span class="temp ${unavailable ? "word" : isOff ? "off" : ""}">${tempDisplay}</span>

          <div class="center-side" ?hidden=${isOff}>
            ${isOff
              ? nothing
              : html`
                  <button
                    class="btn"
                    style="background-color: ${this._buttonBg()}; color: ${this._buttonColor()};"
                    @click=${(e) => { e.stopPropagation(); this._adjustTemp(this.config.step); }}
                  >
                    <ha-icon icon="mdi:plus" style="--mdc-icon-size: 20px;"></ha-icon>
                  </button>
                `}
          </div>
        </div>

        <div class="status" style="color: ${this._modeColor()};">
          ${this._statusText()}
        </div>
      </ha-card>
    `;
  }
}

customElements.define("materia-climate", MateriaClimate);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-climate",
  name: "Materia Climate",
  description: "Climate thermostat with mode-based theming and temperature controls.",
  preview: true,
});
