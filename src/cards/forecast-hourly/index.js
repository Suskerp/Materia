import { LitElement, html } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { hourlyItems } from "./row.js";
import { moonPhaseFrac } from "../weather-tile/icons.js";
import { styles } from "./styles.js";
import { placeholderForecast } from "../../utils/first-load.js";
import { loadEditors } from "../../utils/load-editors.js";
import { HourlyForecastController } from "../../utils/forecast.js";
import { DragScroll } from "../../utils/drag-scroll.js";

/**
 * Pixel-style hourly forecast strip: temp, colored glyph, precipitation
 * chance and hour, in a rounded container with an optional header.
 */
class MateriaForecastHourly extends ActionMixin(LitElement) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
  };

  static styles = styles;

  _hourly = new HourlyForecastController(this, () => this.config?.entity);

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-forecast-hourly-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("weather.")) || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this.config = { ...config };
    this._hourly.reset();
  }

  /** True until the first forecast arrives. */
  get _dataPending() {
    return this._hourly.list == null && !this._hourly.failed && !this._firstLoad.late;
  }

  /* Mouse drag-to-scroll (utils/drag-scroll.js; touch pans natively). */
  get _drag() {
    return (this.__drag ??= new DragScroll());
  }

  render() {
    if (!this.hass || !this.config) return html``;

    const stateObj = this.hass.states[this.config.entity];
    const unavailable = this._isUnavailable(stateObj);
    if (!stateObj || unavailable) return html`<div class="data-state" role="status"><ha-icon icon="mdi:weather-cloudy-alert"></ha-icon><span>${t("data_unavailable", this.hass)}</span></div>`;
    const pending = this._dataPending;
    const hours = (pending ? placeholderForecast(24) : this._hourly.list || []).slice(0, this.config.hours ?? 24);
    if (!hours.length) {
      const loading = this._hourly.list === null && !this._hourly.failed;
      return html`<div class="data-state" role="status" aria-live="polite"><ha-icon icon=${loading ? "mdi:clock-outline" : "mdi:weather-cloudy-alert"}></ha-icon><span>${t(loading ? "data_loading" : "forecast_not_supported", this.hass)}</span></div>`;
    }

    const locale = this.hass?.locale?.language || navigator.language || "en";

    return html`
      <ha-card class="${unavailable ? "unavailable" : ""}">
        ${this.config.show_header !== false
          ? html`<div class="header">
              <ha-icon icon="mdi:clock-outline"></ha-icon>
              <span>${this.config.name ?? t("fc_hourly_forecast", this.hass)}</span>
            </div>`
          : ""}
        <div
          class="hours ${pending ? "first-load" : ""}"
          @pointerdown=${this._drag.down}
          @pointermove=${this._drag.move}
          @pointerup=${this._drag.up}
          @pointercancel=${this._drag.up}
        >
          ${hourlyItems(hours, { hass: this.hass,
            locale,
            showPrecip: this.config.show_precipitation !== false,
            minPrecip: this.config.min_precipitation ?? 10,
            moonPhase: moonPhaseFrac(this.hass, this.config.moon_entity),
          })}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return 3;
  }
}

customElements.define("materia-forecast-hourly", MateriaForecastHourly);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-forecast-hourly",
  name: "Materia Forecast Hourly",
  description: "Pixel-style hourly forecast strip with colored glyphs and precipitation chance.",
  preview: true,
});
