import { LitElement, html, svg } from "lit";
import { ActionMixin } from "../../utils/action-handler.js";
import { materialCookiePath } from "../../utils/shapes.js";
import { t } from "../../utils/i18n.js";
import { humidifierModeLabel, reportedAction } from "./modes.js";
import { humidifierAction, humidifierRange, humidifierTarget } from "../humidifier/model.js";
import { styles } from "./dial-styles.js";
import { PressController } from "../../utils/press.js";
import { sensorAverage } from "../../utils/sensor-average.js";
import { OnScreenController } from "../../utils/on-screen.js";
import { formatNumber } from "../../utils/locale.js";

const R = 42; // the ring, in units of the 100 x 100 drawing
// The marks on the ring: the radius of the target and of the current value,
// and the space that stays free around them (4 px on a small dial).
const THUMB = 5.5;
const KNOB = 3.4;
const GAP = 2.4;
const degrees = (length) => (length / R) * (180 / Math.PI);
/** The smallest angle between the two marks. */
const APART = degrees(THUMB + KNOB + GAP);
const TARGET_ROOM = 0.64; // share of the dial's width the big number may take
const INNER_RADIUS = 0.36; // the handle's inner edge, as a share of the dial's width
// How far from the handle (degrees of the ring) a drag may start. About a
// thumb's width on a phone-sized dial, so grabbing the handle is easy but a
// touch elsewhere on the ring does nothing.
const HANDLE_SLACK = 25;

// The color of the sweep and its handles, by mode.
const AUTO = "var(--md-sys-cust-color-climate-auto-accent, var(--md-sys-color-primary))";
const COOL = "var(--md-sys-cust-color-climate-cool-accent, #327ea7)";
const OFF = "var(--md-sys-color-secondary)";
const ACCENTS = {
  auto: AUTO,
  heat_cool: AUTO,
  heat: "var(--md-sys-cust-color-climate-heat-accent, #a14614)",
  cool: COOL,
  dry: AUTO,
  fan_only: OFF,
  off: OFF,
  humidity: "var(--md-sys-cust-color-climate-cool-accent, #205f82)",
};

/**
 * The climate panel's dial (INTERNAL element, not a card): the classic
 * circular dial, but the active sweep is an M3-Expressive wavy line. While actively heating the wave travels toward
 * the target; while cooling it travels away; idle/off is a calm flat arc.
 * -/+ nudge by `step`. The panel draws the modes.
 */
class MateriaClimateDial extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".nudge .seg");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _optimisticTemp: { state: true },
  };

  static styles = styles;

  setConfig(config) {
    if (!config.entity) throw new Error("entity is required");
    // NB: no step default here — _step falls back to the entity's own
    // target_temp_step so the device's increments are respected.
    this.config = { ...config };
  }

  _screen = new OnScreenController(this, (visible) => (visible ? this._startLoop() : this._stopLoop()));

  connectedCallback() {
    super.connectedCallback();
    this._phase = 0;
    this._amp = 0;
    this._startLoop();
  }

  /** Home Assistant refused the target, or did not answer: show the real one again. */
  _onRefused() {
    clearTimeout(this._optimisticTimer);
    this._optimisticTemp = null;
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._stopLoop();
    this._fitObserver?.disconnect();
    this._fitObserver = null;
    clearTimeout(this._optimisticTimer);
    clearTimeout(this._sendTimer); // never fire set_temperature after teardown
  }

  get _entity() {
    return this.hass?.states[this.config.entity];
  }

  get _isHumidifier() {
    return this.config.entity.startsWith("humidifier.");
  }

  get _action() {
    return this._isHumidifier
      ? humidifierAction(this._entity)
      : this._entity?.attributes?.hvac_action ?? "";
  }

  /** What the wave should express. hvac_action when the integration reports
   *  it; otherwise inferred from mode + current-vs-target (many integrations,
   *  e.g. ViCare, don't expose hvac_action at all). `wave: always` animates
   *  whenever the mode is on; `never` disables. */
  get _waveAction() {
    const mode = this._mode;
    if (mode === "off" || this.config.wave === "never") return "";
    if (this._isHumidifier) {
      const deviceAction = this._action;
      const drying = this._entity?.attributes?.device_class === "dehumidifier";
      if (this.config.wave === "always") return drying ? "drying" : "humidifying";
      if (["drying", "humidifying"].includes(deviceAction)) return deviceAction;
      if (this._current == null || this._target == null) return "holding";
      const tolerance = Math.max(this._step / 2, 0.5);
      if (drying && this._current > this._target + tolerance) return "drying";
      if (!drying && this._current < this._target - tolerance) return "humidifying";
      return "holding";
    }
    if (this.config.wave === "always") return mode === "cool" ? "cooling" : "heating";
    const isAuto = mode === "auto" || mode === "heat_cool";
    // Auto at equilibrium "holds": a gentle low-amplitude breathing wave —
    // the system is alive and watching, not pushing energy either way.
    const hold = isAuto ? "holding" : "";
    const action = this._action;
    if (action === "heating" || action === "cooling") return action;
    if (action && action !== "idle") return ""; // explicitly off/fan/drying
    const cur = this._current;
    const tgt = this._target;
    if (tgt == null) return hold;
    if (action === "idle") return hold; // integration says it's resting
    // No hvac_action support — infer intent from the temperatures.
    if (cur == null) return mode === "cool" ? "cooling" : mode === "heat" ? "heating" : hold;
    if ((mode === "heat" || isAuto) && cur < tgt - 0.2) return "heating";
    if ((mode === "cool" || isAuto) && cur > tgt + 0.2) return "cooling";
    return hold;
  }

  get _mode() {
    return this._entity?.state ?? "off";
  }

  get _target() {
    if (this._optimisticTemp != null) return this._optimisticTemp;
    if (this._isHumidifier) return humidifierTarget(this._entity?.attributes) ?? null;
    return this._numRaw(this._entity?.attributes?.temperature);
  }

  get _current() {
    if (this._isHumidifier) {
      // One sensor or several (their average); none readable: the device's own.
      return sensorAverage(this.hass, this.config.humidity_entity)
        ?? this._numRaw(this._entity?.attributes?.current_humidity);
    }
    return sensorAverage(this.hass, this.config.temperature_entity)
      ?? this._numRaw(this._entity?.attributes?.current_temperature);
  }

  _numRaw(v) {
    if (v == null || v === "" || v === "unknown" || v === "unavailable") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  _humidifierLabel(stateObj) {
    const action = humidifierAction(stateObj);
    if (["off", "drying", "humidifying"].includes(action)) {
      return t(`humidifier_action_${action}`, this.hass);
    }
    const mode = stateObj?.attributes?.mode;
    if (mode) return humidifierModeLabel(this.hass, mode);
    return t("humidifier_action_idle", this.hass);
  }

  /** Temperature step — config override → entity target_temp_step → 0.5. */
  get _step() {
    if (this._isHumidifier) return humidifierRange(this._entity?.attributes, this.config.step).step;
    return this.config.step
      ?? this._numRaw(this._entity?.attributes?.target_temp_step)
      ?? 0.5;
  }

  /** Dial scale — config override → entity min/max → sane defaults. */
  get _scale() {
    if (this._isHumidifier) {
      const range = humidifierRange(this._entity?.attributes, this.config.step);
      return {
        min: this.config.min_humidity ?? range.min,
        max: this.config.max_humidity ?? range.max,
      };
    }
    return {
      min: this.config.min_temp ?? this._numRaw(this._entity?.attributes?.min_temp) ?? 7,
      max: this.config.max_temp ?? this._numRaw(this._entity?.attributes?.max_temp) ?? 35,
    };
  }

  /* ---- Wave animation loop ------------------------------------------------
     The rAF loop runs only while the wave is visible (active or settling).
     Amplitude eases toward its resting point; phase direction encodes intent:
     heating pulls the wave toward the target, cooling pushes it away. */
  _startLoop() {
    if (this._raf || !this._screen.visible || !this.isConnected) return; // an update can come after removal
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const tick = () => {
      const action = this._waveAction;
      const traveling = ["heating", "cooling", "humidifying", "drying"].includes(action);
      const holding = action === "holding";
      // Holding (auto at equilibrium) breathes at ~1/3 amplitude and drifts
      // slowly; active heat/cool waves travel at full amplitude.
      const targetAmp = reduced ? 0 : traveling ? 1 : holding ? 0.35 : 0;
      const nextAmp = this._amp + (targetAmp - this._amp) * 0.06;
      const settled = Math.abs(nextAmp - targetAmp) < 0.01;
      this._amp = settled ? targetAmp : nextAmp;
      if (this._amp > 0.005 || targetAmp > 0) {
        // Barely above the auto-holding breathe — calm, not busy.
        this._phase += ["cooling", "drying"].includes(action) ? 0.012 : traveling ? -0.012 : -0.008;
        // Mutate the wave path directly — _phase/_amp are deliberately NOT
        // reactive; re-rendering the whole card (and its button-group child)
        // at 60fps was pure waste. Geometry is stashed by render().
        const g = this._waveGeom;
        if (g) {
          const path = this.renderRoot?.querySelector("path.wave-seg");
          if (path) path.setAttribute("d", this._wavePath(g.start, g.end, g.r));
        }
        this._raf = requestAnimationFrame(tick);
      } else {
        this._raf = null; // wave gone — sleep until an update wakes us
      }
    };
    this._raf = requestAnimationFrame(tick);
  }

  _stopLoop() {
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = null;
  }

  /**
   * Keep the big number clear of the ring and its handle: "19.5°C" is wider
   * than "19°C", so shrink the type until it fits the space inside the handle.
   */
  _fitTarget() {
    const wrap = this.renderRoot.querySelector(".dial-wrap");
    const el = this.renderRoot.querySelector(".target");
    if (!wrap || !el) return;
    if (!this._fitObserver && typeof ResizeObserver !== "undefined") {
      this._fitObserver = new ResizeObserver(() => this._fitTarget());
      this._fitObserver.observe(wrap);
      document.fonts?.ready?.then(() => this._fitTarget());
    }
    const label = this.renderRoot.querySelector(".current-label");
    el.style.fontSize = "";
    if (label) label.style.fontSize = "";
    const box = wrap.getBoundingClientRect();
    if (!box.width) return;
    this._shrinkTo(el, box.width * TARGET_ROOM);
    if (!label) return;
    // The "Currently 19.5°C" line sits lower, where the ring closes in: give
    // it the width of the circle inside the handle at its own height.
    const at = label.getBoundingClientRect();
    const mid = box.top + box.height / 2;
    const reach = Math.max(Math.abs(at.top - mid), Math.abs(at.bottom - mid));
    const radius = box.width * INNER_RADIUS;
    if (reach >= radius) return;
    this._shrinkTo(label, 2 * Math.sqrt(radius * radius - reach * reach) - box.width * 0.04);
  }

  _shrinkTo(el, room) {
    const width = el.offsetWidth;
    if (!(room > 0) || width <= room) return;
    const size = parseFloat(getComputedStyle(el).fontSize);
    // Never smaller than label-small.
    el.style.fontSize = `${Math.max(11, Math.floor(((size * room) / width) * 10) / 10)}px`;
  }

  /** Fits the number again only when its text or the size of the dial changed.
   *  The ResizeObserver handles a new width. */
  _fitChangedTarget() {
    const el = this.renderRoot.querySelector(".target");
    const key = [el?.textContent, this.renderRoot.querySelector(".current-label")?.textContent, this.config?.dial_size].join("|");
    if (el === this._fitEl && key === this._fitKey) return;
    this._fitEl = el;
    this._fitKey = key;
    this._fitTarget();
  }

  updated(changedProps) {
    this._fitChangedTarget();
    // Wake the loop whenever anything (hass tick, optimistic target, config)
    // turns the wave on — connectedCallback runs before hass exists, so the
    // initial start almost always happens here.
    if (this._waveAction && !this._raf) this._startLoop();
    if (changedProps.has("hass")) {
      // Reconcile optimistic target.
      if (this._optimisticTemp != null) {
        const actual = this._isHumidifier
          ? humidifierTarget(this._entity?.attributes)
          : this._numRaw(this._entity?.attributes?.temperature);
        if (actual != null && Math.abs(actual - this._optimisticTemp) < 1e-6) {
          this._optimisticTemp = null;
          clearTimeout(this._optimisticTimer);
        }
      }
    }
  }

  /* ---- Geometry ----------------------------------------------------------- */

  /** Where the ring ends, in degrees on each side of 12 o'clock. A small dial is
   *  open as far as its texts reach, so the card is lower. */
  get _end() {
    return this.config.dial_size === "small" ? 120 : 135;
  }

  _angleFor(temp, min, max) {
    const frac = Math.min(1, Math.max(0, (temp - min) / (max - min)));
    return this._end * (2 * frac - 1);
  }

  /** The place of the mark for the current value. Close to the target, it stays
   *  beside the target, on its own side. Null: it is in the middle of the target. */
  _currentAt(current, target, { min, max }) {
    const at = this._angleFor(current, min, max);
    if (target == null) return at;
    const goal = this._angleFor(target, min, max);
    if (Math.abs(at - goal) >= APART) return at;
    const beside = goal + Math.sign(current - target) * APART;
    return Math.abs(current - target) < this._step / 2 || Math.abs(beside) > this._end ? null : beside;
  }

  _pointAt(deg, r, waveOffset = 0) {
    const rad = ((deg - 90) * Math.PI) / 180;
    const rr = r + waveOffset;
    return [50 + rr * Math.cos(rad), 50 + rr * Math.sin(rad)];
  }

  /** Wavy polyline between two dial angles. The wave fades in/out at each end
   *  so it grows smoothly out of the knobs it connects. Short spans (current
   *  close to target) get a MODEST amplitude boost and tighter fade windows —
   *  otherwise the envelopes swallow the wave just when it matters most. */
  _wavePath(startDeg, endDeg, r) {
    const span = endDeg - startDeg;
    const boost = 1 + 0.55 * Math.max(0, Math.min(1, (90 - span) / 70));
    const fade = Math.min(20, Math.max(6, span / 3));
    // A short piece has no room for a wave.
    const amp = span < 2 * APART ? 0 : 3.2 * boost * this._amp;
    const pts = [];
    const step = 2;
    for (let a = startDeg; a <= endDeg; a += step) {
      const s = a - startDeg;
      const fadeIn = Math.min(1, s / fade);
      const fadeOut = Math.min(1, (endDeg - a) / fade);
      const w = amp * fadeIn * fadeOut * Math.sin(s / 7 + this._phase);
      pts.push(this._pointAt(a, r, w));
    }
    pts.push(this._pointAt(endDeg, r, 0));
    return "M" + pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(" L");
  }

  _arcPath(startDeg, endDeg, r) {
    const [x1, y1] = this._pointAt(startDeg, r);
    const [x2, y2] = this._pointAt(endDeg, r);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }

  /* ---- Interaction --------------------------------------------------------- */
  _setTarget(temp) {
    const { min, max } = this._scale;
    const step = this._step;
    // Round twice: to the step, then to 2 decimals — step math leaks float
    // noise (17.900000000000002) into the display AND the service call.
    const clamped = Math.round(Math.min(max, Math.max(min, Math.round(temp / step) * step)) * 100) / 100;
    this._optimisticTemp = clamped;
    clearTimeout(this._optimisticTimer);
    this._optimisticTimer = setTimeout(() => this._onRefused(), 10000);
    clearTimeout(this._sendTimer);
    this._sendTimer = setTimeout(() => {
      // A host (the climate panel on a RoomMind room) may send the change itself.
      if (!this._isHumidifier && typeof this.config.on_target === "function") {
        this.config.on_target(clamped);
        return;
      }
      this._callService(
        this._isHumidifier ? "humidifier" : "climate",
        this._isHumidifier ? "set_humidity" : "set_temperature",
        {
          entity_id: this.config.entity,
          [this._isHumidifier ? "humidity" : "temperature"]: clamped,
        }
      );
    }, 350);
  }

  _nudge(delta) {
    const t = this._target;
    if (t == null) return;
    this._setTarget(t + delta);
  }

  /**
   * The ring changes the target only by a drag that starts on the handle (the
   * current target's position on the ring, with some slack). A tap, or a touch
   * anywhere else on the ring, never changes it: a stray touch on a phone left
   * on the climate page (in bed, in a pocket) used to set whatever temperature
   * sat under the finger, 29 or 31.5 degrees in the middle of the night. The
   * + and - buttons are the way to make small changes.
   *
   * Nothing happens on the touch going down either: a touch the system then
   * takes over (swiping the app away, the back gesture) or that starts on the
   * bottom edge (the home bar) must not change the setpoint.
   */
  _dialPointer(e) {
    if (e.type === "pointerdown") {
      this._dialDown = null;
      this._dialDragging = false;
      if (e.button > 0 || !e.isPrimary) return;
      if (e.pointerType === "touch" && window.innerHeight - e.clientY <= 24) return;
      if (!this._onHandle(e)) return;
      this._dialDown = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    if (!this._dialDown) return;
    if (!this._dialDragging) {
      if (Math.hypot(e.clientX - this._dialDown.x, e.clientY - this._dialDown.y) < 6) return;
      this._dialDragging = true;
    }
    this._applyDial(e);
  }

  /** The pointer's angle on the dial, 0 = 12 o'clock, or null without a dial. */
  _angleOfPointer(e) {
    const svgEl = this.renderRoot.querySelector(".dial");
    if (!svgEl) return null;
    const rect = svgEl.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100 - 50;
    const y = ((e.clientY - rect.top) / rect.height) * 100 - 50;
    let deg = (Math.atan2(y, x) * 180) / Math.PI + 90;
    if (deg > 180) deg -= 360;
    return deg;
  }

  /** Whether a touch went down on the handle (within HANDLE_SLACK degrees). */
  _onHandle(e) {
    const t = this._target;
    const deg = this._angleOfPointer(e);
    if (t == null || deg == null) return false;
    const { min, max } = this._scale;
    return Math.abs(deg - this._angleFor(t, min, max)) <= HANDLE_SLACK;
  }

  _applyDial(e) {
    const deg = this._angleOfPointer(e);
    if (deg == null) return;
    // Only react within the dial's sweep (leave the bottom gap dead).
    if (Math.abs(deg) > this._end + 8) return;
    const frac = Math.min(1, Math.max(0, (deg / this._end + 1) / 2));
    const { min, max } = this._scale;
    this._setTarget(min + frac * (max - min));
  }

  _endDialDrag(e) {
    this._dialDown = null;
    this._dialDragging = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  }

  /* ---- Render --------------------------------------------------------------- */
  render() {
    if (!this.hass || !this.config) return html``;
    const stateObj = this._entity;
    if (!stateObj) return html``;
    const unavailable = this._isUnavailable(stateObj);

    const { min, max } = this._scale;
    const target = this._target;
    const current = this._current;
    const mode = this._mode;
    const action = this._waveAction;
    const own = this._isHumidifier && mode !== "off" ? ACCENTS.humidity : ACCENTS[mode] || ACCENTS.off;
    const active = !unavailable && mode !== "off" && target != null;

    const start = -this._end;
    const end = this._end;
    const tgtDeg = target != null ? this._angleFor(target, min, max) : null;
    const curDeg = current != null ? this._currentAt(current, target, { min, max }) : null;
    // The sweep: a solid line to the first mark, then a wave to the second one.
    // Marks that are beside each other have nothing between them.
    const near = Math.min(curDeg ?? tgtDeg, tgtDeg);
    const far = Math.max(curDeg ?? tgtDeg, tgtDeg);
    const last = far - near < APART + 0.5 ? near : far;
    const whole = action === "holding" || current == null;
    const solidEnd = active && !whole ? near : start;
    const waveStart = solidEnd;
    const waveEnd = active ? last : start;

    // Wave/accent color follows the *action* when running, else the mode.
    const accent =
      action === "heating" ? ACCENTS.heat
      : action === "cooling" || action === "drying" ? ACCENTS.cool
      : action === "humidifying" ? ACCENTS.humidity
      : own;

    const modeLabel = this._isHumidifier
      ? this._humidifierLabel(stateObj)
      : this.hass.formatEntityState?.(stateObj) ?? mode;
    const unit = this._isHumidifier ? "%" : this.hass.config?.unit_system?.temperature ?? "°C";

    // Stash wave geometry for the rAF loop (which mutates the path directly).
    const [tx, ty] = this._pointAt(tgtDeg ?? start, R);
    this._waveGeom = active && waveEnd > waveStart + 0.5
      ? { start: waveStart, end: waveEnd, r: R }
      : null;

    // The large number is the target. While the device is off, it is the current
    // value. Its name is always above it, and the other value below it.
    const number = (value) => formatNumber(Math.round(value * 10) / 10, this.hass);
    const both = target != null && current != null && this.config.show_current !== false;
    const off = mode === "off";
    const waits = off && both;
    const big = waits ? current : target ?? current;
    const word = waits && this.config.mode_word === "narrow" ? "" : this.config.mode_word;
    const names = [t("cp_target", this.hass), t("cp_currently", this.hass)];
    if (waits || target == null && current != null) names.reverse();
    // Only a device that says what it does can be at rest.
    const resting = !off && reportedAction(stateObj) === "idle";

    const side = this.config.steppers === "side";

    return html`
      <ha-card
        class=${unavailable ? "gone" : resting ? "resting" : ""}
        style="--th-accent:${accent};"
      >
        <div class="dial-row ${side ? "side" : ""} ${["small", "large"].includes(this.config.dial_size) ? this.config.dial_size : ""}">
        <div class="dial-wrap">
          <svg class="dial" viewBox="0 0 100 100">
            <!-- Invisible wide stroke along the track: the ONLY interactive
                 zone. Swipes/scrolls starting elsewhere on the card pass
                 through untouched (e.g. to a surrounding swipe-card). -->
            <path
              d=${this._arcPath(start, end, R)}
              class="hit-ring"
              @pointerdown=${this._dialPointer}
              @pointermove=${this._dialPointer}
              @pointerup=${this._endDialDrag}
              @pointercancel=${this._endDialDrag}
            />
            ${(() => {
              // The rest of the ring starts after the last mark.
              const from = active ? far + degrees((far === tgtDeg ? THUMB : KNOB) + 2.5 + GAP) : start;
              return from < end - 0.5 ? svg`<path d=${this._arcPath(from, end, R)} class="track" />` : "";
            })()}
            ${solidEnd > start + 0.5
              ? svg`<path d=${this._arcPath(start, solidEnd, R)} class="sweep" />`
              : ""}
            ${this._waveGeom
              ? svg`<path d=${this._wavePath(waveStart, waveEnd, R)} class="sweep wave-seg" />`
              : ""}
            ${curDeg != null
              ? svg`<circle
                  cx=${this._pointAt(curDeg, R)[0]} cy=${this._pointAt(curDeg, R)[1]}
                  r=${KNOB} class="current-knob" style=${active ? `fill:${accent}` : ""} />`
              : ""}
            ${tgtDeg != null
              ? svg`<g style=${active ? `fill:${accent}` : ""} class=${active ? "" : "muted"}>
                  <circle cx=${tx} cy=${ty} r=${THUMB} class="thumb" />
                  <path d=${materialCookiePath(tx, ty, 3.7, 12)} class="thumb-cookie" />
                  ${curDeg == null && current != null ? svg`<circle cx=${tx} cy=${ty} r="1.6" class="reached" />` : ""}
                </g>`
              : ""}
          </svg>
          <div class="center" @click=${() => this._fireMoreInfo(this.config.entity)}>
            <div class="mode-label">${unavailable
              ? t("unavailable", this.hass)
              : html`${word ? html`<span class="mode-word ${word}">${modeLabel}<span class="wide"> · </span></span>` : ""}<span class=${word ? "wide" : ""}>${names[0]}</span>`}</div>
            ${unavailable
              ? ""
              : html`<div class="target ${off && !waits ? "off" : ""}">
                  ${big != null ? number(big) : "—"}<span class="deg">${unit}</span>
                </div>`}
            ${both ? html`<div class="current-label">${names[1]} ${number(waits ? target : current)}\u00a0${unit}</div>` : ""}
          </div>
        </div>
        ${side
          ? html`<div class="nudge vertical">
              <button class="seg plus" ?disabled=${unavailable} aria-label=${t(this._isHumidifier ? "humidifier_increase" : "cp_increase", this.hass)} @click=${() => this._nudge(this._step)}>
                <ha-icon icon="mdi:plus"></ha-icon>
              </button>
              <button class="seg minus" ?disabled=${unavailable} aria-label=${t(this._isHumidifier ? "humidifier_decrease" : "cp_decrease", this.hass)} @click=${() => this._nudge(-this._step)}>
                <ha-icon icon="mdi:minus"></ha-icon>
              </button>
            </div>`
          : ""}
        </div>

        ${this.config.steppers === "side"
          ? ""
          : html`<div class="nudge">
              <button class="seg minus" ?disabled=${unavailable} aria-label=${t(this._isHumidifier ? "humidifier_decrease" : "cp_decrease", this.hass)} @click=${() => this._nudge(-this._step)}>
                <ha-icon icon="mdi:minus"></ha-icon>
              </button>
              <button class="seg plus" ?disabled=${unavailable} aria-label=${t(this._isHumidifier ? "humidifier_increase" : "cp_increase", this.hass)} @click=${() => this._nudge(this._step)}>
                <ha-icon icon="mdi:plus"></ha-icon>
              </button>
            </div>`}
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 6, rows: "auto", min_columns: 4 };
  }

  getCardSize() {
    return 5;
  }
}

customElements.define("materia-climate-dial", MateriaClimateDial);

window.customCards = window.customCards || [];
