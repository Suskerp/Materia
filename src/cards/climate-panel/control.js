import { LitElement, html, nothing } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { t } from "../../utils/i18n.js";
import { PressController } from "../../utils/press.js";
import { sensorAverage, sensorIds } from "../../utils/sensor-average.js";
import { formatNumber } from "../../utils/locale.js";
import { humidifierRange, humidifierTarget } from "./humidifier.js";
import { actionWord, climateModeLabel, humidifierModeLabel, reportedAction } from "./modes.js";
import { dotPlaces, onStep, placeOf, trackParts } from "./slider.js";
import { styles } from "./control-styles.js";
import { pressKey } from "../../utils/press-key.js";

const numberOf = (value) => {
  if (value == null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

/** How far a finger moves before the handle follows it, in px. */
const SLOP = 6;
/** A touch in this strip at the bottom of the screen is for the system, in px. */
const SYSTEM_EDGE = 24;
/** The attributes of a thermostat with two targets. */
const RANGE = ["target_temp_low", "target_temp_high"];

/** True while a window sensor reports an open window. Without a sensor, the thermostat can report it. */
const windowOpen = (hass, { entity, window_entity }) => {
  const ids = sensorIds(window_entity);
  return ids.length ? ids.some((id) => hass.states[id]?.state === "on") : hass.states[entity]?.attributes?.window_open === true;
};

/**
 * The top of the climate panel (INTERNAL element, not a card). It shows:
 *
 * - the name
 * - what the device does
 * - the target
 * - an M3 slider between a minus and a plus button
 *
 * Only the handle of the slider takes a drag. A tap on the track does nothing:
 * a stray touch on a phone that is left on this page must not set the
 * target. The handle also ignores a touch that the system takes over.
 */
class MateriaClimateControl extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".step, .grip");

  static properties = {
    hass: { attribute: false },
    config: { state: true },
    /** The targets that the user chose, until Home Assistant has them. */
    _chosen: { state: true },
    /** The target that the buttons change, for a thermostat with two targets. */
    _pick: { state: true },
    _dragging: { state: true },
  };

  static styles = styles;

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    this.config = { ...config };
  }

  /** Home Assistant refused the target, or did not answer: show the real one again. */
  _onRefused() {
    clearTimeout(this._chosenTimer);
    this._chosen = null;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this._chosenTimer);
    clearTimeout(this._sendTimer); // never send set_temperature after the element is removed
    this._drag = null;
    this._dragging = false;
  }

  get _entity() {
    return this.hass?.states[this.config.entity];
  }

  get _isHumidifier() {
    return this.config.entity.startsWith("humidifier.");
  }

  /** The targets that the device has now: none, one or two. */
  get _actual() {
    const a = this._entity?.attributes ?? {};
    const one = this._isHumidifier ? humidifierTarget(a) ?? null : numberOf(a.temperature);
    if (one != null) return [one];
    const two = this._isHumidifier ? [] : RANGE.map((key) => numberOf(a[key]));
    return two.length && two.every((value) => value != null) ? two : [];
  }

  get _targets() {
    const actual = this._actual;
    return this._chosen?.length === actual.length ? this._chosen : actual;
  }

  get _current() {
    const a = this._entity?.attributes ?? {};
    return this._isHumidifier
      ? sensorAverage(this.hass, this.config.humidity_entity) ?? numberOf(a.current_humidity)
      : sensorAverage(this.hass, this.config.temperature_entity) ?? numberOf(a.current_temperature);
  }

  /** The ends and the step: the config, else those of the entity. */
  get _scale() {
    const a = this._entity?.attributes ?? {};
    const c = this.config;
    if (this._isHumidifier) {
      const range = humidifierRange(a, c.step);
      return { min: c.min_humidity ?? range.min, max: c.max_humidity ?? range.max, step: range.step };
    }
    return {
      min: c.min_temp ?? numberOf(a.min_temp) ?? 7,
      max: c.max_temp ?? numberOf(a.max_temp) ?? 35,
      step: numberOf(c.step) || numberOf(a.target_temp_step) || 0.5,
    };
  }

  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (!changed.has("hass") || !this._chosen || this._drag) return;
    const actual = this._actual;
    if (actual.length !== this._chosen.length || actual.every((value, i) => Math.abs(value - this._chosen[i]) < 1e-6)) this._onRefused();
  }

  /* ---- the target ---------------------------------------------------------- */

  _set(index, value) {
    const targets = [...this._targets];
    let next = onStep(value, this._scale);
    // Two targets never pass each other.
    if (targets.length === 2) next = index ? Math.max(next, targets[0]) : Math.min(next, targets[1]);
    if (next === targets[index]) return;
    targets[index] = next;
    this._chosen = targets;
    clearTimeout(this._chosenTimer);
    this._chosenTimer = setTimeout(() => this._onRefused(), 10000);
    clearTimeout(this._sendTimer);
    this._sendTimer = setTimeout(() => this._send(targets), 350);
  }

  _send(targets) {
    const entity_id = this.config.entity;
    if (this._isHumidifier) return this._callService("humidifier", "set_humidity", { entity_id, humidity: targets[0] });
    if (targets.length === 2) return this._callService("climate", "set_temperature", { entity_id, [RANGE[0]]: targets[0], [RANGE[1]]: targets[1] });
    // The climate panel sends the change itself for a RoomMind room.
    if (typeof this.config.on_target === "function") return this.config.on_target(targets[0]);
    return this._callService("climate", "set_temperature", { entity_id, temperature: targets[0] });
  }

  /** The target that the buttons change. */
  get _picked() {
    return this._targets.length === 2 && this._pick === 1 ? 1 : 0;
  }

  _nudge(direction) {
    const value = this._targets[this._picked];
    if (value == null) return;
    this._fireHaptic("light");
    this._set(this._picked, value + direction * this._scale.step);
  }

  /* ---- the slider ---------------------------------------------------------- */

  _down(e, index) {
    this._drag = null;
    if (e.button > 0 || !e.isPrimary) return;
    if (e.pointerType === "touch" && window.innerHeight - e.clientY <= SYSTEM_EDGE) return;
    const track = this.renderRoot.querySelector(".track").getBoundingClientRect();
    this._pick = index;
    this._drag = { index, x: e.clientX, left: track.left, width: track.width, place: placeOf(this._targets[index], this._scale) };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  _move(e) {
    const drag = this._drag;
    if (!drag?.width) return;
    const moved = e.clientX - drag.x;
    if (!this._dragging) {
      if (Math.abs(moved) < SLOP) return;
      this._dragging = true;
    }
    const { min, max } = this._scale;
    this._set(drag.index, min + ((drag.place + (moved / drag.width) * 100) / 100) * (max - min));
  }

  _up() {
    this._drag = null;
    this._dragging = false;
  }

  _key(e, index) {
    const { min, max, step } = this._scale;
    const value = this._targets[index];
    const next = {
      ArrowRight: value + step,
      ArrowUp: value + step,
      ArrowLeft: value - step,
      ArrowDown: value - step,
      PageUp: value + (max - min) / 10,
      PageDown: value - (max - min) / 10,
      Home: min,
      End: max,
    }[e.key];
    if (next == null) return;
    e.preventDefault();
    this._pick = index;
    this._set(index, next);
  }

  /* ---- render -------------------------------------------------------------- */

  /** What the device does, when the device reports it. Otherwise the mode that it is in. */
  _word(stateObj) {
    if (this._isUnavailable(stateObj)) return t("unavailable", this.hass);
    const word = actionWord(this.hass, reportedAction(stateObj));
    if (word) return word;
    if (stateObj.state === "off") return t("cp_action_off", this.hass);
    if (!this._isHumidifier) return climateModeLabel(this.hass, stateObj, stateObj.state);
    const { mode } = stateObj.attributes;
    return mode ? humidifierModeLabel(this.hass, mode) : this.hass.formatEntityState?.(stateObj) ?? stateObj.state;
  }

  _slider(targets, name, unit, text) {
    const scale = this._scale;
    const places = targets.map((value) => placeOf(value, scale));
    const parts = trackParts(places);
    const { look } = this.config;
    // M3 has an icon only in a slider with one handle and without dots.
    const icon = look === "icon" && targets.length === 1
      ? this.config.slider_icon || (this._isHumidifier ? "mdi:water-percent" : "mdi:thermometer")
      : null;
    const dots = look === "dots" ? dotPlaces(scale) : [];
    const edge = (place) => (place == null ? "0px" : `calc(${place}% + 8px)`);
    const end = (place) => (place == null ? "0px" : `calc(${100 - place}% + 8px)`);
    const labels = targets.length === 2 ? ["cp_target_low", "cp_target_high"] : [this._isHumidifier ? "cp_target_humidity" : "cp_target_temperature"];
    return html`<div class="track">
      ${parts.map(([from, to, on]) => html`<div
        class="part ${on ? "on" : ""} ${from == null ? "first" : ""} ${to == null ? "last" : ""}"
        style="left:${edge(from)};right:${end(to)};"
      ></div>`)}
      ${icon || dots.length
        ? parts.map(([from, to, on]) => html`<div class="inside ${on ? "on" : ""}" style="clip-path:inset(0 ${end(to)} 0 ${edge(from)});">
            ${icon ? html`<ha-icon icon=${icon} style="--place:${places[0]}%;"></ha-icon>` : nothing}
            ${dots.map((place) => html`<i style="left:calc(8px + ${place / 100} * (100% - 16px));"></i>`)}
          </div>`)
        : nothing}
      ${targets.map((value, i) => html`<div
        class="grip ${this._picked === i ? "picked" : ""}"
        style="left:${places[i]}%;"
        role="slider"
        tabindex="0"
        aria-label=${[name, t(labels[i], this.hass)].filter(Boolean).join(", ")}
        aria-valuemin=${i ? targets[0] : scale.min}
        aria-valuemax=${i || targets.length === 1 ? scale.max : targets[1]}
        aria-valuenow=${value}
        aria-valuetext=${`${text(value)} ${unit}`}
        @pointerdown=${(e) => this._down(e, i)}
        @pointermove=${this._move}
        @pointerup=${this._up}
        @pointercancel=${this._up}
        @keydown=${(e) => this._key(e, i)}
      ><div class="handle"></div></div>`)}
    </div>`;
  }

  render() {
    const stateObj = this.hass && this.config && this._entity;
    if (!stateObj) return html``;
    const gone = this._isUnavailable(stateObj);
    const targets = gone ? [] : this._targets;
    const { step } = this._scale;
    const unit = this._isHumidifier ? "%" : this.hass.config?.unit_system?.temperature ?? "°C";
    // The target has the same decimals at each step, so the text keeps its width.
    const decimals = step % 1 ? 1 : 0;
    const text = (value) => formatNumber(value, this.hass, { minimumFractionDigits: decimals, maximumFractionDigits: 1 });
    const current = gone || this.config.show_current === false ? null : this._current;
    const off = !gone && stateObj.state === "off";
    const word = off ? "" : this._word(stateObj);
    const label = t("cp_currently", this.hass);
    const status = current == null
      ? word
      : html`${word ? `${word} · ${label.toLowerCase()}` : label} <b>${formatNumber(Math.round(current * 10) / 10, this.hass)}\u00a0${unit}</b>`;
    const { name, icon, look } = this.config;
    // Only a device that reports what it does can be idle.
    const state = gone || off ? "off" : reportedAction(stateObj) === "idle" ? "idle" : "";
    const button = (direction, glyph, key) => html`<button
      type="button"
      class="step"
      ?disabled=${!targets.length}
      aria-label=${t(`${this._isHumidifier ? "humidifier" : "cp"}_${key}`, this.hass)}
      @click=${() => this._nudge(direction)}
    ><ha-icon icon=${glyph}></ha-icon></button>`;
    return html`<div class="control ${state} ${this._dragging ? "dragging" : ""} ${look === "icon" ? "thick" : ""} ${gone ? "gone" : ""}">
      <div class="head">
        ${icon ? html`<ha-icon class="lead" icon=${icon}></ha-icon>` : nothing}
        <div class="text" role="button" tabindex="0" @click=${() => this._fireMoreInfo(this.config.entity)} @keydown=${pressKey(() => this._fireMoreInfo(this.config.entity))}>
          <div class="name">${name}</div>
          ${status ? html`<div class="status">${status}</div>` : nothing}
        </div>
        ${windowOpen(this.hass, this.config)
          ? html`<ha-icon class="window" icon="mdi:window-open-variant" role="img" aria-label=${t("cp_window_open", this.hass)} title=${t("cp_window_open", this.hass)}></ha-icon>`
          : nothing}
        ${off && !this._chosen
          ? html`<div class="target">${t("cp_action_off", this.hass)}</div>`
          : targets.length
          ? html`<div class="target">${targets.length === 1
              ? text(targets[0])
              : targets.map((value, i) => html`${i ? html`<span class="dash">–</span>` : nothing}<button
                  type="button"
                  class="pick"
                  aria-pressed=${this._picked === i ? "true" : "false"}
                  aria-label=${`${t(i ? "cp_target_high" : "cp_target_low", this.hass)}: ${text(value)} ${unit}`}
                  @click=${() => { this._pick = i; }}
                >${text(value)}</button>`)}<span class="unit">${unit}</span></div>`
          : nothing}
      </div>
      <div class="row">
        ${button(-1, "mdi:minus", "decrease")}
        ${this._slider(targets, name, unit, text)}
        ${button(1, "mdi:plus", "increase")}
      </div>
    </div>`;
  }
}

customElements.define("materia-climate-control", MateriaClimateControl);
