import { LitElement, html, svg } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { coloredWeatherIcon, moonPhaseFrac } from "./icons.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";

class MateriaWeatherTile extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".blob");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedMinmaxColor: { state: true },
    _resolvedIcon: { state: true },
    _forecast: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-weather-tile-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("weather.")) || "";
    return { entity, show_minmax: true };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    if (this.config?.entity && this.config.entity !== config.entity) this._unsubForecast();
    this.config = { ...config };
    this._forecastRetryCount = 0;
    this._fcEntity = undefined; // (re)subscribe forecast for the (new) entity
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("minmax_color", "_resolvedMinmaxColor");
      this._resolveField("icon", "_resolvedIcon");
      this._subscribeForecast();
    }
  }

  connectedCallback() {
    super.connectedCallback();
    this._resubOnConnect();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._unsubForecast();
  }

  /** Subscribe to the entity's daily forecast (modern HA no longer exposes it
   *  as an attribute). Guarded so it runs once per entity, not per hass tick. */
  _resubOnConnect() {
    this._subscribeForecast();
  }

  _subscribeForecast() {
    const entity = this.config?.entity;
    // After the last retry, a new state of the weather entity starts again.
    if (this._fcGaveUp && this._fcGaveUp !== `${this.hass?.states[entity]?.state}`) {
      this._forecastRetryCount = 0;
      this._fcEntity = undefined;
    }
    if (!this.hass || !entity || this._fcEntity === entity) return;
    this._fcGaveUp = null;
    this._unsubForecast();
    this._fcEntity = entity;
    this._forecast = [];
    const p = this.hass.connection.subscribeMessage(
      (ev) => {
        this._forecast = ev?.forecast || [];
      },
      { type: "weather/subscribe_forecast", forecast_type: "daily", entity_id: entity }
    );
    this._fcUnsub = p;
    p.catch(() => this._forecastFailed(p));
  }

  _forecastFailed(promise) {
    if (this._fcUnsub !== promise) return;
    this._fcUnsub = null;
    this._fcEntity = this.config?.entity;
    if (!this.isConnected) return;
    if ((this._forecastRetryCount || 0) >= 2) {
      this._fcGaveUp = `${this.hass?.states[this._fcEntity]?.state}`;
      return;
    }
    this._forecastRetryCount = (this._forecastRetryCount || 0) + 1;
    clearTimeout(this._forecastRetryTimer);
    this._forecastRetryTimer = setTimeout(() => {
      this._fcEntity = undefined;
      this._subscribeForecast();
    }, this._forecastRetryCount * 1500);
  }

  _unsubForecast() {
    clearTimeout(this._forecastRetryTimer);
    if (this._fcUnsub) {
      this._fcUnsub.then((u) => u && u()).catch(() => {});
      this._fcUnsub = null;
    }
    // Allow re-subscribe after re-attach — HA re-parents cards on view edits
    // and re-layouts; a stale guard left forecasts permanently frozen.
    this._fcEntity = undefined;
  }

  _num(v) {
    // Missing values must stay null — Number(null)/Number("") are 0, which
    // would otherwise render a bogus "0°" when the forecast lacks a high/low.
    if (v == null || v === "" || v === "unknown" || v === "unavailable") return null;
    const n = Number(v);
    return Number.isFinite(n) ? Math.round(n) : null;
  }

  render() {
    if (!this.hass || !this.config) return html``;

    const stateObj = this.hass.states[this.config.entity];
    const unavailable = this._isUnavailable(stateObj);
    const condition = stateObj?.state ?? "";

    // Current temperature — sensor override, else the weather entity.
    let temp = stateObj?.attributes?.temperature;
    if (this.config.temperature_entity) {
      const t = this.hass.states[this.config.temperature_entity];
      if (t) temp = t.state;
    }
    // Just the degree symbol — no unit letter (28° not 28°C).
    const tempStr = this._num(temp) != null ? `${this._num(temp)}°` : "—";

    // Optional min/max — explicit sensors override today's forecast, but an
    // UNAVAILABLE sensor must fall through (its state is the string
    // "unavailable", not null, which used to block the forecast fallback).
    const readSensor = (id) => {
      const s = id ? this.hass.states[id] : null;
      return s && !this._isUnavailable(s) ? s.state : null;
    };
    let low = readSensor(this.config.low_entity);
    let high = readSensor(this.config.high_entity);
    // Today's forecast: subscribed daily forecast first, legacy attribute next.
    const fc = this._forecast?.[0] || stateObj?.attributes?.forecast?.[0];
    if (low == null && fc?.templow != null) low = fc.templow;
    if (high == null && fc?.temperature != null) high = fc.temperature;
    const showMinmax =
      this.config.show_minmax && (this._num(low) != null || this._num(high) != null);

    const bg = this._isTemplate(this.config.color) ? this._resolvedColor : this.config.color;
    const fg = this._isTemplate(this.config.color_on) ? this._resolvedColorOn : this.config.color_on;
    const mm = this._isTemplate(this.config.minmax_color) ? this._resolvedMinmaxColor : this.config.minmax_color;
    // Diagonal tilt in degrees (negative = rises to the top-right). Accepts a
    // number (slider) or the legacy right/left/none strings.
    let tiltDeg =
      typeof this.config.tilt === "number"
        ? this.config.tilt
        : ({ right: -45, left: 45, none: 0 }[this.config.tilt] ?? -45);
    // Mirror throws the pill onto the opposite diagonal (e.g. -45 -> +45).
    // It used to swap the content sides too, back when content was anchored
    // to the pill's corners; with the content centred there is nothing left
    // to mirror but the shape itself.
    if (this.config.mirror) tiltDeg = -tiltDeg;
    // Sizes and offsets are cqi: 1% of the tile's own width, on both axes.
    // 0,0 is the center.
    const iconSize = showMinmax ? 34 : 36;
    const textSize = showMinmax ? 26 : 30;
    // Global size 1–10 caps the tile width (10 = fill the cell). Everything
    // else is in container-query units, so the whole tile scales with it.
    const sizes = ["120px", "150px", "185px", "225px", "270px", "320px", "380px", "460px", "560px", "none"];
    const size = Math.min(10, Math.max(1, this.config.size ?? 10));
    const style =
      `--wt-size:${sizes[size - 1]};` +
      `--wt-tilt:${tiltDeg}deg;--wt-icon-size:${iconSize}cqi;--wt-temp-size:${textSize}cqi;` +
      `${bg ? `--wt-bg:${bg};` : ""}${fg ? `--wt-fg:${fg};` : ""}` +
      `${mm ? `--wt-minmax:${mm};--wt-minmax-opacity:1;` : ""}`;

    // Colored Pixel-style glyph unless an explicit icon is configured.
    const customIcon = this._isTemplate(this.config.icon) ? this._resolvedIcon : this.config.icon;

    return html`
      <ha-card>
        <div
          class="blob ${unavailable ? "unavailable" : ""}"
          style=${style}
          @click=${() => this._handleAction(this.config.tap_action || { action: "more-info" })}
        >
          <div class="readout">
            ${showMinmax
              ? html`<div class="minmax">
                  <span>↑${this._num(high) != null ? `${this._num(high)}°` : "—"}</span>
                  <span>↓${this._num(low) != null ? `${this._num(low)}°` : "—"}</span>
                </div>`
              : ""}
            <div class="temp">${unavailable ? "—" : tempStr}</div>
          </div>
          ${customIcon
            ? html`<ha-icon class="wx-mono" .icon=${customIcon}></ha-icon>`
            : svg`<svg class="wx" viewBox="0 0 24 24">${coloredWeatherIcon(condition, moonPhaseFrac(this.hass, this.config.moon_entity))}</svg>`}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 4 };
  }

  getCardSize() {
    return 3;
  }
}

customElements.define("materia-weather-tile", MateriaWeatherTile);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-weather-tile",
  name: "Materia Weather Tile",
  description: "Large blobby weather widget with a big temperature and colored condition icon.",
  preview: true,
});
