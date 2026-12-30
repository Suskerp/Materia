import { LitElement, html, nothing } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { hostStyles, haCardReset, unavailableStyles } from "../../styles/card-styles.js";
import { motionTokens } from "../../utils/motion.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { t } from "../../utils/i18n.js";
import { PressController } from "../../utils/press.js";
import { sensorAverage } from "../../utils/sensor-average.js";

class MateriaClimate extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".btn");
  static get properties() {
    return {
      hass: { attribute: false },
      config: { state: true },
      _optimisticTemp: { state: true },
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
    return { entity, name: "Climate", step: 0.5 };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    if (!config.name) throw new Error("name is required");
    this.config = { step: 0.5, ...config };
  }

  getCardSize() {
    return 3;
  }

  get _entity() {
    return this.hass?.states[this.config.entity];
  }

  get _mode() {
    return this._entity?.state ?? "off";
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
    if (!this.config.outdoor_temp_entity) return undefined;
    return this.hass?.states[this.config.outdoor_temp_entity]?.state;
  }

  _modeIcon() {
    switch (this._mode) {
      case "heat": return "mdi:fire";
      case "cool": return "mdi:snowflake";
      case "auto": return "mdi:autorenew";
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
    const temp = this._targetTemp;
    if (temp == null) return;
    const step = this.config.step ?? 0.5;
    // Round to the step and clamp — raw float math sends 20.700000000000003.
    const min = Number(this._entity?.attributes?.min_temp ?? 7);
    const max = Number(this._entity?.attributes?.max_temp ?? 35);
    const newTemp = Math.min(max, Math.max(min, Math.round((Number(temp) + delta) / step) * step));
    this._optimisticTemp = newTemp;
    this._callService("climate", "set_temperature", {
      entity_id: this.config.entity,
      temperature: newTemp,
    });
    clearTimeout(this._optimisticTimer);
    this._optimisticTimer = setTimeout(() => {
      this._optimisticTemp = null;
    }, 10000);
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("name", "_resolvedName");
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
    const tempDisplay = unavailable
      ? t("unavailable", this.hass)
      : isOff
        ? t("state_off", this.hass)
        : this._targetTemp != null
          ? Math.round(this._targetTemp)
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
            ${this._isTemplate(this.config.name) ? this._resolvedName : this.config.name}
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
