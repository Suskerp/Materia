import { placeholderForecast } from "../../utils/first-load.js";
import { HourlyForecastController } from "../../utils/forecast.js";
import { LitElement, html, svg, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { vacuumReading } from "../../utils/vacuum/status.js";
import { HoldSlide } from "../../utils/hold-slide.js";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { RulesMixin } from "../../utils/rules.js";
import { roundedPolygonPath } from "../../utils/shapes.js";
import { fetchNumericHistory, fetchStates, segments, bucketDays, fillDays, delta, liveSeries, lastDistinctChange } from "../../utils/history.js";
import { layoutZones, findForecast, forecastBars, unitFactor, weatherBars, weatherUnit, valueAxis, ACTIVE_STATES, configuredMetrics } from "./model.js";
import {
  asPoints, CHART_COLORS, chartAxis, chartData, chartEntities, colorSet, converter, currentLook, fetchPast, isChart, isParts, isPercent, lookPeriod, lookSlots, measure, measuredKind,
  PART_COLORS, partsOf, readFrom, ringArcs, smoothLine, sparkPoints, stackEnds, stripColors, timelineRuns, usesList,
} from "./chart-model.js";
import { autoUnit } from "../../utils/units.js";
import { rampStep } from "../../utils/ramp.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";
import { clockOptions, formatNumber } from "../../utils/locale.js";

/** The looks that fill the width of their column. */
const ROW_LOOKS = ["scale", "zones", "forecast", "lines", "columns", "timeline", "spark", "detail", "progress_summary"];

// Severity/temperature scale — same harmonizable tokens as the weather metrics.
const SCALE = {
  blue: "var(--md-sys-cust-color-weather-rain, #5fa8f5)",
  green: "var(--md-sys-cust-color-scale-green, #5E9E50)",
  yellow: "var(--md-sys-cust-color-scale-yellow, #C7A128)",
  orange: "var(--md-sys-cust-color-scale-orange, #D9713C)",
  red: "var(--md-sys-cust-color-scale-red, #C94D42)",
};


// hass.formatEntityState() renders through the user's PROFILE language, not
// HA's system language Materia otherwise follows — a Dutch-system/English-
// profile user saw "Cleaning" with no card config able to override it. The
// vacuum domain's states are a small fixed set (HA's vacuum integration:
// cleaning/docked/paused/idle/returning/error), so translate those words
// ourselves and fall back to formatEntityState for anything else (e.g. a
// status_entity with richer, non-enum text).
const VACUUM_STATE_KEYS = {
  cleaning: "gt_state_cleaning",
  docked: "gt_state_docked",
  paused: "gt_state_paused",
  idle: "gt_state_idle",
  returning: "gt_state_returning",
  error: "gt_state_error",
};

/** The 19b variants: these draw the measurement's recent PAST, so they need
 *  the recorder. Everything else renders from the current state alone. */
const SPARK_VARIANTS = new Set(["lines", "columns", "timeline", "spark", "weekbars", "detail"]);

/** Per-variant window defaults. Deliberately SHORT: a window longer than the
 *  recorder's retention comes back as no series at all — not a truncated one —
 *  so the concept's 14 days would render empty on the install this is for.
 *  Three days is inside the measured working range; `days` raises it where a
 *  recorder keeps more. */
const SPARK_DEFAULT_HOURS = 24;
const SPARK_DEFAULT_DAYS = 3;

/** How a meter counts, or false for another sensor. */
const counterOf = (stateObj) => ["total", "total_increasing"].find((kind) => kind === stateObj?.attributes?.state_class) ?? false;
const DAY = 86_400_000;

/**
 * Expressive view-only sensor tile (materia-glance-tile): the weather-metric look
 * for ANY entity. One entity per card; `variant` is an explicit, required
 * category — like weather-metric's `metric` field, never inferred:
 *
 *   percent      — a glass beside the number FILLS with the value (humidity,
 *                  valve position, any 0–100%); humidity gets a gently
 *                  drifting liquid surface; moisture gets sweet-spot zones.
 *   upright      — value + a vertical bar, for a battery, a temperature or
 *                  any other value on a scale.
 *   binary       — a MaterialShapes sunny star that slowly ROTATES while the
 *                  entity is active (pumps, motion…), still + muted when off;
 *                  the whole tile washes with the accent color when active.
 *   plain        — icon + formatted state, for everything else.
 *   vacuum       — name top-left, state right below it, current room at the
 *                  bottom while actively cleaning, battery bar on the right.
 *                  Pairs the vacuum entity with optional status_entity
 *                  (richer state text) / room_entity / battery_entity.
 *
 * THE GAUGE FAMILY. Five variants answer a question the plain square cannot:
 * seven equal tiles present 47 and 64705 as the same kind of fact, so none of
 * them says whether its number is GOOD. These spend the tile's empty half on
 * the measurement's RANGE, so the number arrives already judged.
 *
 * NONE OF THEM KNOWS WHAT IT IS MEASURING. There is no domain, device class,
 * unit or entity-id pattern in any of them: they take a value, a range, a
 * unit string to echo back and a caption the author wrote. The scale comes
 * from config, else the entity's own min/max attributes, else nothing — in
 * which case the tile draws a plain value rather than a gauge it cannot
 * calibrate. See _gauge(), which is the ONLY place a fraction is derived.
 *
 *   fill         — the tile's own background floods left-to-right to the
 *                  value fraction, with a bright 3dp edge line AT the
 *                  boundary. Reads at any aspect ratio.
 *   bar          — big value over a 6dp track, plus a caption.
 *   ladder       — N discrete bars, the first k lit, heights ramping across
 *                  the run. Power in W or kW has a scale of its own.
 *   ring         — circular progress BESIDE the value rather than behind it,
 *                  so the number is never read through its own gauge.
 *                  `ring` and `bar` with more than one of `entities` show the
 *                  parts of a whole.
 *   scale        — the value's POSITION on a ramp, with any number of
 *                  author-supplied reference marks beside it. A number only
 *                  means something next to something else. Passes no
 *                  judgement unless the author names a direction or supplies
 *                  colour stops; otherwise the ramp is a neutral track.
 *   zones        — the range cut into named stretches, filled to the value.
 *                  Each boundary is a number or another entity, so a limit
 *                  moves on the bar when somebody changes it.
 *
 * AND ONE THAT LOOKS AHEAD:
 *
 *   forecast     — a bar per hour of a forecast attribute (solar production,
 *                  electricity prices), with what really happened filled in
 *                  when `actual_entity` is set. Or a bar per hour of the
 *                  forecast of a weather entity.
 *
 *   lines        — one or more sensors in one chart with axes.
 *   columns      — the same chart with bars beside or on each other.
 *   timeline     — when each entity was in a state, as a strip.
 *
 * Older names of a look still work: see `currentLook` in chart-model.js.
 *
 * View only: tap opens more-info (or any configured tap_action).
 */
class MateriaGlanceTile extends RulesMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".interactive");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedAccent: { state: true },
    _resolvedLabel: { state: true },
    _resolvedCaption: { state: true },
    _resolvedDeltaLabel: { state: true },
    _resolvedMinLabel: { state: true },
    _resolvedMaxLabel: { state: true },
    _resolvedHeadline: { state: true },
    _resolvedFooter: { state: true },
    _resolvedCenterLabel: { state: true },
    _resolvedActiveState: { state: true },
    /** Detail variant: the day (bucket start) whose bar was tapped, or null. */
    _detailDay: { state: true },
    _pickedHour: { state: true },
    /** The fetched series. Reactive: arriving history must repaint. */
    _hist: { state: true },
  };

  static styles = styles;

  _hourly = new HourlyForecastController(this, () => this._weather && this.config.entity);

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-glance-tile-editor");
  }

  static getStubConfig(hass) {
    // A real percentage (a battery, humidity) so the picker shows a filled example.
    const states = hass?.states || {};
    const numeric = (e) => e.startsWith("sensor.") && Number.isFinite(Number(states[e]?.state));
    const entity = Object.keys(states).find((e) => numeric(e) && states[e].attributes?.unit_of_measurement === "%")
      || Object.keys(states).find(numeric) || "";
    return { entity, variant: "percent" };
  }

  setConfig(config) {
    const shown = currentLook(config);
    this._items = usesList(shown.variant) ? chartEntities(shown) : [];
    const entity = this._items[0]?.entity ?? config.entity;
    if (!entity) throw new Error("Materia Glance Tile: entity is required");
    if (!config.variant) throw new Error("Materia Glance Tile: variant is required — pick the value category");
    this.config = { ...shown, entity };
    this._hourly.reset();
    this.toggleAttribute("fixed-height", typeof config.grid_options?.rows === "number");
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("accent", "_resolvedAccent");
      this._resolveField("label", "_resolvedLabel");
      this._resolveField("caption", "_resolvedCaption");
      this._resolveField("delta_label", "_resolvedDeltaLabel");
      this._resolveField("min_label", "_resolvedMinLabel");
      this._resolveField("max_label", "_resolvedMaxLabel");
      this._resolveField("headline", "_resolvedHeadline");
      this._resolveField("footer", "_resolvedFooter");
      this._resolveField("center_label", "_resolvedCenterLabel");
      this._resolveField("active_state", "_resolvedActiveState");
      // Marker labels live inside a list, so they take the per-item template
      // path (same machinery materia-bars and materia-schedule use).
      (Array.isArray(this.config.markers) ? this.config.markers : []).forEach((m, i) =>
        this._resolveTemplateValue(`marker_${i}`, m?.label)
      );
      if (this._variant === "scale") (this.config.ramp ?? []).forEach((step, i) => this._resolveTemplateValue(`level_${i}`, step?.label));
      (Array.isArray(this.config.zones) ? this.config.zones : []).forEach((z, i) =>
        this._resolveTemplateValue(`zone_${i}`, z?.label)
      );
      this._configuredMetrics().forEach((m, i) => {
        this._resolveTemplateValue(`metric_label_${i}`, m?.label);
        this._resolveTemplateValue(`metric_value_${i}`, m?.value);
      });
      // Keyed on (entity, window), so this is one fetch per mount and one per
      // config change — not one per hass tick. The interval owns refreshing.
      this._loadHistory();
    }
  }

  /** Subtitle: literal text or a live Jinja template (e.g. battery level,
   *  current room while cleaning) — same templating every other field uses. */
  get _label() {
    if (this._templatePending("label", "_resolvedLabel") && !this._firstLoad.late) return BLANK;
    return this._isTemplate(this.config.label) ? this._resolvedLabel : this.config.label;
  }

  /** The tile shows the hourly forecast of a weather entity. */
  get _weather() {
    return this._variant === "forecast" && !!this.config.entity?.startsWith("weather.");
  }

  get _stateObj() {
    return this.hass?.states[this.config.entity];
  }

  _num(v) {
    if (v == null || v === "" || v === "unknown" || v === "unavailable") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  get _unit() {
    return this.config.unit ?? this._stateObj?.attributes?.unit_of_measurement ?? "";
  }

  get _name() {
    if (this.config.name != null) return this.config.name;
    const names = (this._items.length ? this._items : [this.config]).map((item) => (item !== this.config && item.name) || this.hass?.states[item.entity]?.attributes?.friendly_name || item.entity);
    return names.join(", ");
  }

  /** The look shows a list of entities, or a period that the older looks do not know. */
  get _listed() {
    return isChart(this._variant) || this._variant === "timeline" || this._items.length > 1 || (this._variant === "weekbars" && !!this.config.from);
  }

  _icon(fallback) {
    return this.config.icon || this._stateObj?.attributes?.icon || fallback;
  }

  /** The category is an explicit config choice — like weather-metric's
   *  `metric` field — never inferred from device_class/unit/domain. */
  get _variant() {
    return this.config.variant;
  }

  _fmtState() {
    const st = this._stateObj;
    return this.hass.formatEntityState?.(st) ?? st.state;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const st = this._stateObj;
    // A solar inverter goes offline every night; the days it measured are still known.
    const line = this._variant === "spark";
    const pastOnly = (this._variant === "detail" && this._hist?.length > 0) || (line && this._histSeries?.some((p) => p.v != null));
    // A chart names each sensor that is not available, and keeps the lines of the other ones.
    const several = isChart(this._variant) || this._variant === "timeline" || this._items.length > 1;
    if (!several && (!st || (this._isUnavailable(st) && !pastOnly && !this._weather))) {
      return this._surface(this._gone(st ? t("unavailable", this.hass) : t("entity_not_found", this.hass)));
    }
    const bodies = {
      percent: () => this._percent(),
      upright: () => this._upright(),
      // An older name of the ladder, for power. Its limits are in W.
      power: () => this._ladder({ power: true }),
      ladder: () => this._ladder({ power: this._showsLoad }),
      fill: () => this._fill(),
      bar: () => (isParts(this.config) ? this._parts() : this._bar()),
      ring: () => (isParts(this.config) ? this._parts() : this._ring()),
      scale: () => this._scale(),
      zones: () => this._zones(),
      forecast: () => (this._weather ? this._weatherForecast() : this._forecast()),
      lines: () => this._chart(),
      columns: () => this._chart(),
      timeline: () => this._timeline(),
      spark: () => (several ? this._smallGraph() : this._spark({ area: this.config.fill !== false })),
      weekbars: () => (several ? this._smallGraph() : this._bucketBars()),
      detail: () => this._detail(),
      progress_summary: () => this._progressSummary(),
      binary: () => this._binary(),
      plain: () => this._plain(),
      vacuum: () => this._vacuum(),
    };
    // A variant typo used to throw straight out of render() and blank the
    // card with no clue why; the plain tile at least shows the entity.
    return this._surface((bodies[this._variant] || bodies.plain)());
  }

  /** No reading: the tile keeps its place, its width and its name. A scale also
   *  keeps its ends, so it does not change its height. */
  _gone(word) {
    const scale = this._variant === "scale" ? this._range() : null;
    if (scale) scale.unit = this._unit;
    const named = scale && this.config.ramp?.some?.((step) => step?.label);
    const wide = ROW_LOOKS.includes(this._variant) && !(this._variant === "spark" && this.config.fill === false);
    if (this._variant === "weekbars" && this.config.show_value === false) {
      return html`<div class="event-row gone">${this._barsTitle}<div class="word">${word}</div></div>`;
    }
    if (this._variant === "percent") {
      return html`<div class="rect-tile gone glass-tile">
        <div class="glass"></div>
        <div class="overlay">${this._header("mdi:water-percent")}<div class="word">${word}</div>${this.config.label ? html`<div class="sub">${BLANK}</div>` : nothing}</div>
      </div>`;
    }
    return html`<div class="rect-tile gone ${scale ? "left gauge scale-tile" : wide ? "left row-tile" : this._variant === "binary" ? "left binary" : ""}">
      ${this._header(this._variant === "upright" && colorSet(this.config, this._stateObj) === "battery" ? "mdi:battery" : "mdi:help-circle-outline")}
      <div class="word ${named ? "named" : ""}">${word}</div>
      ${scale ? html`${this._scaleMarks(this._scaleMarkers(scale), true)}<div class="ramp"></div>${this._scaleEnds(scale)}` : nothing}
    </div>`;
  }

  /** The card around a body, with its size and its colors. */
  _surface(body) {
    const bg = this._isTemplate(this.config.color) ? this._resolvedColor : this.config.color;
    const fg = this._isTemplate(this.config.color_on) ? this._resolvedColorOn : this.config.color_on;
    // Unset `size` keeps a fixed, consistent tile width (200px) regardless of
    // grid column width, centered via auto margins — the tile should always
    // read the same size, not stretch to fill a wide section. Set size: 10
    // explicitly to opt back into filling the column.
    const sizes = ["120px", "150px", "185px", "225px", "270px", "320px", "380px", "460px", "560px", "none"];
    const size = this.config.size != null ? Math.round(Math.min(10, Math.max(1, this.config.size))) : null;
    const sizeVar = size != null ? sizes[size - 1] : "200px";
    // The status ROW has no business being capped at the square tile's 200px,
    // so it reads a separate var that is only set when a size was asked for.
    const rowSize = size != null ? `--ms-size-row:${sizeVar};` : "";
    // Also outside the grid, for example in a materia-stack, the tile has the height of its rows.
    const rows = Number(this.config.grid_options?.rows);
    const height = rows ? `--materia-tile-height:calc(${rows} * (var(--row-height, 56px) + var(--row-gap, 8px)) - var(--row-gap, 8px));` : "";
    return html`
      <ha-card
        style="--ms-size:${sizeVar};${rowSize}${height}${bg ? `--ms-color:${bg};` : ""}${fg ? `--ms-color-on:${fg};` : ""}${this._accent ? `--ms-accent:${this._accent};` : ""}"
        @click=${() => this._handleAction(this.config.tap_action || { action: "more-info", entity: this.config.entity })}
      >
        ${body}
      </ha-card>
    `;
  }

  /** The attributes of a name in a list: a tap opens its own entity, not the entity of the tile.
   *  A `tap_action` of the tile stays the action of the whole tile. */
  _opens(entity) {
    if (this.config.tap_action) return {};
    const run = (ev) => {
      ev.stopPropagation();
      this._handleAction({ action: "more-info", entity });
    };
    const press = (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      run(ev);
    };
    return { role: "button", tab: "0", name: "opens", run, press };
  }

  /** A value of another entity than the one of the tile. A tap opens that entity. */
  _ownPart(entity, content, className = "", label) {
    const own = this._opens(entity);
    return html`<span class="${className} ${own.name ?? ""}" role=${own.role ?? nothing} tabindex=${own.tab ?? nothing} aria-label=${label ?? nothing} @click=${own.run ?? nothing} @keydown=${own.press ?? nothing}>${content}</span>`;
  }

  /** The bar of a battery beside another value. `battery_entity` can be missing: a vacuum finds its battery itself. */
  _batteryBar(share, color) {
    const bar = html`<i style="height:${Math.max(8, share * 100)}%;background:${color}"></i>`;
    const { battery_entity: id } = this.config;
    if (!id) return html`<div class="thermo">${bar}</div>`;
    const state = this.hass.states[id];
    return this._ownPart(id, bar, "thermo", `${state?.attributes?.friendly_name ?? id} ${this._fmtObj(state)}`);
  }

  _header(fallbackIcon, valueName) {
    return html`<div class="header">
      ${this.config.show_icon === false ? nothing : html`<ha-icon icon=${this._icon(fallbackIcon)}></ha-icon>`}
      <span>${this._name}</span>
      ${valueName ? html`<span class="value-name">${valueName}</span>` : nothing}
    </div>`;
  }

  /** A problem: an icon, so that the color is not the only sign. */
  get _warning() {
    return html`<ha-icon icon="m3o:warning"></ha-icon>`;
  }

  /** Soil moisture has an ideal range: too little and too much are both a
   *  problem. The word and the level tell which one. The limits depend on the
   *  plant and are configurable. The defaults fit a common houseplant. */
  _moistureZone(v) {
    const critDry = this.config.critical_dry ?? 10;
    const dryBelow = this.config.dry_below ?? 20;
    const soggyAbove = this.config.soggy_above ?? 60;
    if (v <= critDry) return { problem: true, status: this.config.dry_label ?? t("gt_needs_water_now", this.hass) };
    if (v <= dryBelow) return { problem: true, status: this.config.soon_label ?? t("gt_water_soon", this.hass) };
    if (v <= soggyAbove) return { fill: SCALE.green, status: this.config.optimal_label ?? t("gt_optimal", this.hass) };
    return { problem: true, status: this.config.wet_label ?? t("gt_overwatered", this.hass) };
  }

  /* ---- percent: a glass that fills with the value, beside the text --------- */
  _percent() {
    const v = this._num(this._stateObj.state);
    if (v == null) return this._plain();
    const frac = Math.min(1, Math.max(0, v / 100));
    const dc = this._stateObj.attributes.device_class;
    const isMoisture = dc === "moisture";
    // Battery drains through the severity scale; everything else stays accent.
    let fill = null;
    let status = null;
    let problem = false;
    let critical = false;
    const set = colorSet(this.config, this._stateObj);
    if (!isMoisture && dc !== "humidity" && set !== "one") {
      fill = this._gaugeAccent(frac, v);
      critical = set === "battery" && fill === SCALE.red;
      status = critical ? t("attention_battery_low", this.hass) : null;
    } else if (isMoisture) {
      const moisture = this._moistureZone(v);
      // A problem takes the text color of its container pair.
      fill = moisture.problem ? "currentColor" : moisture.fill;
      ({ status, problem = false } = moisture);
    } else if (dc === "humidity") {
      // The color of a humidifier and of cooling on the climate panel.
      fill = "var(--md-sys-cust-color-climate-cool-accent, #205f82)";
    }
    const y = 100 - frac * 100; // the level maps edge to edge in the glass
    // Liquid surface. Water-like values (humidity/moisture) get a gentle wave
    // that drifts almost imperceptibly; everything else (battery…) stays a
    // still soft dome. Deliberately calmer than the weather tile's scallops.
    // surface: wave | still overrides that guess, for a tank or anything else
    // liquid that carries no humidity/moisture device class.
    const surfaceOpt = this.config.surface;
    const liquid = surfaceOpt === "wave" || (surfaceOpt !== "still" && (dc === "humidity" || isMoisture));
    let surface;
    if (liquid) {
      // Low sine-ish wave, period 50 — drifting by one period loops seamlessly.
      let d = `M-100 ${y.toFixed(1)}`;
      for (let x = -100; x < 100; x += 25) {
        const dip = (x / 25) % 2 === 0 ? -1.6 : 1.6;
        d += ` Q ${x + 12.5} ${(y + dip).toFixed(1)} ${x + 25} ${y.toFixed(1)}`;
      }
      surface = d + " V102 H-100 Z";
    } else {
      surface = `M-2 ${y + 2.5} Q 50 ${y - 2.5} 102 ${y + 2.5} V102 H-2 Z`;
    }
    const icon = dc === "battery" ? "mdi:battery" : isMoisture ? "mdi:sprout" : "mdi:water-percent";
    const line = this._label ?? status;
    return html`
      <div class="rect-tile glass-tile ${problem && !this._ownColors ? "problem" : ""}">
        <div class="glass" style=${fill ? `--level:${fill}` : ""}>
          <svg class="fill-bg" viewBox="0 0 100 100" preserveAspectRatio="none">
            ${frac > 0.005 ? svg`<path d=${surface} class="level-fill ${liquid ? "drift" : ""}" />` : ""}
          </svg>
        </div>
        <div class="overlay">
          ${this._header(icon)}
          <div class="big">${Math.round(v)}<span class="unit">%</span></div>
          ${line || problem || critical
            ? html`<div class="sub state">${problem || critical ? this._warning : nothing}<span>${line}</span></div>`
            : nothing}
        </div>
      </div>
    `;
  }

  /** "°C" or "°F". Undefined: the entity has another unit, which has no temperature colors. */
  get _degrees() {
    const unit = this._stateObj?.attributes?.unit_of_measurement || this._unit || "°C";
    return ["°C", "°F"].find((one) => one === unit);
  }

  _tempColor(v, unit) {
    const c = unit === "°F" ? ((v - 32) * 5) / 9 : v;
    if (c < 16) return SCALE.blue;
    if (c < 23) return SCALE.green;
    if (c < 27) return SCALE.orange;
    return SCALE.red;
  }

  /* ---- battery ------------------------------------------------------------- */
  _batteryColor(frac) {
    return frac > 0.4 ? SCALE.green : frac > 0.15 ? SCALE.orange : SCALE.red;
  }

  /* ---- upright: value + vertical bar ---------------------------------------- */
  _upright() {
    const v = this._num(this._stateObj.state);
    if (v == null) return this._plain();
    const set = colorSet(this.config, this._stateObj);
    // The unit of the entity decides the scale. A text of the user in its place does not.
    const own = this._stateObj.attributes.unit_of_measurement || this._unit;
    const percent = set === "battery" && (!own || isPercent(own));
    const unit = percent ? "%" : this._unit || (set === "temperature" ? "°C" : "");
    const degrees = set === "temperature" && this._degrees;
    const usual = percent ? [0, 100] : degrees === "°F" ? [50, 86] : degrees ? [10, 30] : null;
    let range = this._range(unit);
    if (usual) {
      const [min, max] = [this._num(this.config.min) ?? usual[0], this._num(this.config.max) ?? usual[1]];
      range = max > min ? { min, max } : { min: usual[0], max: usual[1] };
    }
    if (!range) return this._plain();
    const frac = Math.min(1, Math.max(0, (v - range.min) / (range.max - range.min)));
    const color = this._gaugeAccent(frac, v);
    const critical = set === "battery" && color === SCALE.red;
    const text = this._label ?? (critical ? t("attention_battery_low", this.hass) : "");
    const shown = unit === "%" && this.config.precision == null ? Math.round(v) : this._fmtNum(v);
    return html`
      <div class="rect-tile left">
        ${this._header({ battery: "mdi:battery", temperature: "mdi:thermometer" }[measuredKind(this._stateObj) ?? set] ?? "m3o:speed")}
        <div class="split-row">
          <div class="split-main">
            <div class="big">${shown}<span class="unit">${unit}</span></div>
            ${critical ? html`<div class="sub state">${this._warning}<span>${text}</span></div>` : text ? html`<div class="sub ${set === "battery" ? "state" : ""}"><span>${text}</span></div>` : ""}
          </div>
          <div class="thermo">
            <i style="height:${Math.max(8, frac * 100)}%;background:${color}"></i>
          </div>
        </div>
      </div>
    `;
  }

  /* ================= the gauge family (19a) =================================

     FOUR PRESENTATIONS, ONE MODEL. fill, bar, ladder and ring are the same
     abstraction: a fraction in [0,1] and a way of drawing it. _gauge() is the
     only place that fraction is derived, so a variant cannot disagree with
     another about where a value sits in its range, and adding a fifth drawing
     style costs a render method and nothing else.

     NOTHING HERE KNOWS WHAT IT IS MEASURING. No domain, no device class, no
     unit and no entity-id pattern appears in any of it. The ladder does not
     know what an amp is; the bar does not know what a kilometre is. They take
     a value, a range, a unit string to echo back, and a caption the author
     wrote. Everything that could vary by install is either config or derived
     from the entity itself. ===================================================

     Compatibility presets adapt a READING before the model sees it — the only
     place a variant may be opinionated, and only to keep a config that
     shipped earlier working. */

  /** power predates the gauge family: it normalised kW to W, defaulted to a
   *  3000 W full load and displayed W below 1 kW and kW above. All of that
   *  survives HERE, as an adapter, so 3000 is the last rung of this variant's
   *  max chain instead of a rule anyone else inherits. */
  static _POWER_PRESET = {
    adapt(raw, stateObj, variant) {
      const factor = stateObj.attributes.unit_of_measurement === "kW" ? 1000 : 1;
      const watts = raw * factor;
      return { value: watts, unit: watts >= 1000 ? "kW" : "W", maxDefault: 3000, factor: variant === "power" ? 1 : factor };
    },
    // Returns the NUMBER to show, not a string, so the shared locale-aware
    // formatter still owns the decimal separator. The old code built the
    // string itself and so printed "1.2 kW" on a Dutch install; the digits
    // are unchanged, the separator is now the reader's.
    displayValue(watts) {
      return watts >= 1000 ? Math.round(watts / 100) / 10 : Math.round(watts);
    },
  };

  /**
   * THE model. Returns null when the scale cannot be known, and every caller
   * falls back to _plain() on null rather than invent a range and lie about
   * where the value sits in it.
   *
   * The max chain, in order, each rung only reached when the one above is
   * absent: explicit config -> the entity's own `max` attribute (number,
   * input_number and climate all publish one) -> a compatibility preset's
   * default -> 100 when the entity itself declares its unit is a percentage
   * -> nothing, so no gauge. `min` follows the same chain down to 0.
   */
  _gauge(preset = null) {
    const st = this._stateObj;
    const raw = this._num(st?.state);
    if (raw == null) return null;

    const adapted = preset?.adapt ? preset.adapt(raw, st, this._variant) : {};
    const value = adapted.value ?? raw;
    const unit = adapted.unit ?? this._unit;
    const range = this._range(unit, adapted);
    if (!range) return null;
    const { min, max } = range;

    const frac = Math.min(1, Math.max(0, (value - min) / (max - min)));
    const shown = preset?.displayValue ? preset.displayValue(value) : value;
    const g = { value, min, max, frac, unit, display: this._fmtNum(shown), accent: this._gaugeAccent(frac, value) };
    // The bare-scale default belongs to `bar` alone, because that is the
    // presentation the concept captioned. Everywhere else an unset caption
    // means no caption — but a caption the AUTHOR set is honoured by all four.
    g.caption = this._caption(g, this._variant === "bar");
    return g;
  }

  /** The range alone, by the chain above. The zones variant needs it without a
   *  value: its limits are still true while the reading is unknown. */
  _range(unit = this._unit, adapted = {}) {
    const a = this._stateObj?.attributes || {};
    // A limit is in the unit of the entity, and the preset can show another unit.
    const limit = (n) => (this._num(n) == null ? null : this._num(n) * (adapted.factor ?? 1));
    const min = limit(this.config.min) ?? limit(a.min) ?? adapted.minDefault ?? 0;
    // A "%" here is the ENTITY declaring its own range, not this card
    // special-casing a unit — the same reading of unit_of_measurement the
    // formatting uses. Any other unit without a max simply has no gauge.
    const max =
      limit(this.config.max) ??
      limit(a.max) ??
      adapted.maxDefault ??
      (unit === "%" ? 100 : null);
    return max == null || !(max > min) ? null : { min, max };
  }

  /** Locale-aware, unit-agnostic, and the same shape _energy() has always
   *  used: at most one decimal, trailing zeros dropped by the formatter.
   *  `precision` pins it when an author wants more or fewer. */
  _fmtNum(n) {
    const p = this._num(this.config.precision);
    if (p != null) {
      const dp = Math.max(0, Math.min(6, Math.round(p)));
      return formatNumber(n, this.hass, { minimumFractionDigits: dp, maximumFractionDigits: dp });
    }
    return formatNumber(Math.round(n * 10) / 10, this.hass);
  }

  /** The unit to write `n` in, and how: the entity's own, or with `auto_unit`
   *  the one that fits the size of the number. */
  _scaled(n) {
    const scaled = autoUnit(this.config.auto_unit && n, this._unit);
    const fmt = (v) => (scaled.small ? formatNumber(Math.round(v * scaled.factor), this.hass) : this._fmtNum(v * scaled.factor));
    return { ...scaled, fmt };
  }

  /** Placeholders an author can put in `caption`, resolved against the model
   *  so one string works for a battery, a range or a rain gauge. */
  _interpolate(text, g, extra = null) {
    let out = String(text);
    if (g) {
      out = out
        .replaceAll("{value}", g.display)
        .replaceAll("{min}", this._fmtNum(g.min))
        .replaceAll("{max}", this._fmtNum(g.max))
        .replaceAll("{unit}", g.unit ?? "")
        .replaceAll("{percent}", String(Math.round(g.frac * 100)));
    }
    for (const [k, v] of Object.entries(extra || {})) out = out.replaceAll(`{${k}}`, String(v));
    return out;
  }

  /** The caption is the AUTHOR'S sentence, never ours. It takes the same
   *  literal-or-Jinja path label/color/color_on take, and the placeholders
   *  above, so an install writes whatever fits its entity in its own
   *  language ("van {max} vol", "{percent}% of the tank").
   *
   *  With nothing configured the default is deliberately not a sentence in
   *  anybody's language: it is the bare top of the scale, which says "out of
   *  this much" without saying it in words. */
  _caption(g, fallbackToScale) {
    const raw = this.config.caption;
    if (raw != null && raw !== "") {
      const resolved = this._isTemplate(raw) ? this._resolvedCaption : raw;
      if (resolved == null) return this._firstLoad.late ? "" : BLANK;
      return this._interpolate(resolved, g);
    }
    if (!fallbackToScale) return "";
    return `${this._fmtNum(g.max)}${g.unit ? ` ${g.unit}` : ""}`;
  }

  get _accent() {
    const accent = this._isTemplate(this.config.accent) ? this._resolvedAccent : this.config.accent;
    return (this._items.length === 1 && this._items[0].color) || accent;
  }

  /** The ladder shows power in W or kW, as the older look `power`. It does that with `auto_unit`, and
   *  when nothing sets the end of the scale. */
  get _showsLoad() {
    const { unit_of_measurement: unit, max } = this._stateObj?.attributes ?? {};
    return ["W", "kW"].includes(unit) && (this.config.auto_unit === true || (this._num(this.config.max) == null && this._num(max) == null));
  }

  /** The color of a value: see `colorSet`. With one color, that is `accent` or the primary color.
   *  The steps of `ramp` are in percent of the scale. */
  _gaugeAccent(frac, value = this._num(this._stateObj?.state)) {
    const set = this._accent && !this.config.colors ? "one" : colorSet(this.config, this._stateObj);
    if (set === "battery") return this._batteryColor(frac);
    if (set === "temperature" && value != null && this._degrees) return this._tempColor(value, this._degrees);
    const color = set === "own" ? rampStep(this.config.ramp, frac * 100)?.color : this._accent;
    return color || "var(--md-sys-color-primary, #6750a4)";
  }

  /** The M3 step for the big number, chosen by how much of it there is:
   *  display-small for up to 3 characters, headline-large to 5, then
   *  headline-medium — so "64,705" does not have to shrink the tile. */
  _valueSizeClass(text) {
    const n = String(text).replace(/\s/g, "").length;
    return n <= 3 ? "v-display" : n <= 5 ? "v-headline" : "v-headline-sm";
  }

  /** The line under the value: the subtitle when there is one, otherwise the
   *  caption. Identical in all four presentations, so no variant grows its own
   *  idea of what belongs there. */
  _captionLine(g) {
    const text = this._label != null && this._label !== "" ? this._label : g.caption;
    return text ? html`<div class="gauge-caption">${text}</div>` : nothing;
  }

  /** The value line, identical in all four presentations. */
  _gaugeValueLine(g) {
    return html`<div class="gauge-value ${this._valueSizeClass(g.display)}">
      ${g.display}${g.unit ? html`<span class="gauge-unit">${g.unit}</span>` : nothing}
    </div>`;
  }

  /* ---- fill: the tile IS the gauge ----------------------------------------
     The flood carries its own 3dp edge line as an inset shadow on its
     trailing edge, so the bright line is the flood's last 3dp and the
     boundary lands exactly at frac x width — no second element to keep in
     step, and nothing to drift by a pixel. */
  _fill() {
    const g = this._gauge();
    if (!g) return this._plain();
    return html`
      <div class="rect-tile left clip gauge">
        <div class="flood" style="width:${(g.frac * 100).toFixed(3)}%;--g-accent:${g.accent}"></div>
        <div class="gauge-body">
          ${this._header("m3o:speed")}
          <div class="gauge-main">
            ${this._gaugeValueLine(g)}
            ${this._captionLine(g)}
          </div>
        </div>
      </div>
    `;
  }

  /* ---- bar: value over a 6dp track, captioned with the scale -------------- */
  _bar() {
    const g = this._gauge();
    if (!g) return this._plain();
    return html`
      <div class="rect-tile left gauge">
        ${this._header("m3o:speed")}
        <div class="gauge-main">
          ${this._gaugeValueLine(g)}
          <div class="track" style="--g-accent:${g.accent}">
            <i style="width:${(g.frac * 100).toFixed(3)}%"></i>
          </div>
          ${this._captionLine(g)}
        </div>
      </div>
    `;
  }

  /* ---- ladder: N bars, first k lit, heights ramping across the run --------
     ONE renderer, two entry points. `power` passes the watts-aware scale it
     always had (kW normalised, 3000 W full load, five bars, W/kW display);
     `ladder` reads the generic range like every other gauge.

     The ramp is 32% -> 100% of the ladder's height. That is not a taste
     pick: the five heights this variant shipped with ([32,48,64,82,100])
     ARE 32 + i/(N-1) x 68 to within a percent, and the concept's sixteen-bar
     run (16px rising to 50px) has the identical 16/50 = 32% floor. Two
     independent sources agreeing on one formula is what makes it the formula. */
  _ladder(opts = {}) {
    const g = this._gauge(opts.power ? MateriaGlanceTile._POWER_PRESET : null);
    if (!g) return this._plain();
    const bars = Math.max(2, Math.min(40, Math.round(this._num(this.config.bars) ?? 5)));
    // ceil, so ANY value above the floor lights the first bar and only a full
    // scale lights the last: 0 -> 0, one step -> 1, N-1 steps -> N-1, full -> N.
    const lit = Math.max(0, Math.min(bars, Math.ceil(g.frac * bars)));
    return html`
      <div class="rect-tile left gauge">
        ${this._header(opts.power ? "m3o:bolt" : "m3of:bar-chart")}
        <!-- The ladder is a BAND across the card with the value beneath it,
             not a column beside the value. Tucked into a right-hand column it
             became a small cluster bottom-right, which throws away the one
             thing a climbing ramp is for: reading "how much" from the shape
             before you read the number. -->
        <div class="ladder" style="--g-accent:${g.accent}">
          ${Array.from({ length: bars }, (_, i) => {
            const h = bars > 1 ? 32 + (i / (bars - 1)) * 68 : 100;
            return html`<i class=${i < lit ? "lit" : ""} style="height:${h.toFixed(2)}%"></i>`;
          })}
        </div>
        <div class="gauge-main">
          ${this._gaugeValueLine(g)}
          ${this._captionLine(g)}
        </div>
      </div>
    `;
  }

  /* ---- ring: circular progress BESIDE the value ---------------------------
     44-unit viewBox with a 6-wide stroke, so r = (44 - 6) / 2 = 19 and the
     stroke stays inside the box.

     THE DASH IS IN PERCENT, NOT USER UNITS, and that is a measured decision.
     The obvious arithmetic is dasharray = frac x 2*pi*r = frac x 119.381 —
     and it is wrong, because a browser renders <circle> as four cubic
     Beziers whose length is not 2*pi*r. Chrome measures this exact circle at
     getTotalLength() = 118.611, so a 47% ring drawn as 56.109 units covers
     47.3% of the real path: every ring reads about 0.65% high. pathLength=100
     hands the renderer the normalisation instead, so a dash of 47 IS 47% of
     whatever the engine's approximation actually measures — exact, and
     immune to a different engine approximating differently.

     The arc is also not rendered at all below half a percent: a zero-length
     dash with stroke-linecap:round paints a DOT in most engines, which would
     put a stray blob at twelve o'clock on every empty ring. */
  _ring() {
    const g = this._gauge();
    if (!g) return this._plain();
    const R = 19;
    const pct = g.frac * 100;
    return html`
      <div class="rect-tile left gauge">
        ${this._header("m3of:donut-large")}
        <div class="split-row">
          <div class="split-main">
            ${this._gaugeValueLine(g)}
            ${this._captionLine(g)}
          </div>
          <svg class="ring" viewBox="0 0 44 44" style="--g-accent:${g.accent}">
            <circle class="ring-track" cx="22" cy="22" r=${R}></circle>
            ${pct > 0.5
              ? svg`<circle class="ring-arc" cx="22" cy="22" r=${R} pathLength="100"
                  stroke-dasharray=${`${pct.toFixed(3)} 100`}></circle>`
              : nothing}
          </svg>
        </div>
      </div>
    `;
  }

  /** The value row — big number, unit, and an optional pill on the right.
   *  Extracted rather than inlined because it is the one piece of markup a
   *  value-plus-context variant always has, so a later variant that leads with
   *  a headline number composes with this instead of copying it. */
  _valueRow(g, trailing = nothing) {
    return html`<div class="value-row">${this._gaugeValueLine(g)}${trailing}</div>`;
  }

  /* ---- scale: where a value sits on a range it can be judged against ------
     A bare number cannot say whether it is good; 17 kWh/100km only means
     something next to a reference. So this draws the range as a ramp, the
     value as a marker on it, and any number of author-supplied reference
     marks beside it.

     NOTHING HERE DECIDES WHAT GOOD MEANS. The card will not infer a direction
     from a device class or a unit, and it does not ship an opinion:

       - `ramp` given      -> the author's own stops, painted as a gradient.
       - `good: low|high`  -> the library's severity scale, oriented that way.
       - neither           -> a NEUTRAL track. The value's position and the
                              reference marks are still shown, but the card
                              passes no judgement it was not asked for.

     That last rung is the same discipline as _gauge refusing to invent a
     scale and _caption refusing to invent a sentence. */

  /** Author stops -> a gradient. Each colour sits at the MIDPOINT of the band
   *  it governs, with the first anchored at 0% and the last at 100%, so a
   *  colour dominates its own band and the transitions fall between them. */
  _rampGradient(stops) {
    const valid = (stops || []).filter((s) => s && s.color);
    if (!valid.length) return null;
    const parts = [];
    let lo = 0;
    valid.forEach((s, i) => {
      const declared = this._num(s.below);
      const hi = declared == null ? 100 : Math.max(lo, Math.min(100, declared));
      const mid = (lo + hi) / 2;
      if (i === 0) parts.push(`${s.color} 0%`);
      parts.push(`${s.color} ${mid.toFixed(1)}%`);
      if (i === valid.length - 1) parts.push(`${s.color} 100%`);
      lo = hi;
    });
    return `linear-gradient(90deg, ${parts.join(", ")})`;
  }

  /** `active_band`: only the band of `ramp` that holds the value, in percent of the range. */
  _activeBand(frac) {
    const stops = (this.config.active_band && Array.isArray(this.config.ramp) ? this.config.ramp : []).filter((s) => s?.color);
    const i = stops.indexOf(rampStep(stops, frac * 100));
    if (i < 0) return null;
    const limit = (stop) => Math.max(0, Math.min(100, this._num(stop.below) ?? 100));
    return { from: i ? limit(stops[i - 1]) : 0, to: i === stops.length - 1 ? 100 : limit(stops[i]), color: stops[i].color };
  }

  /** What the value means: the text of its step in `ramp`. */
  _levelText(frac) {
    const step = rampStep(this.config.ramp, frac * 100);
    if (!this._isTemplate(step?.label)) return step?.label;
    return this._tplResults?.[`level_${this.config.ramp.indexOf(step)}`] ?? BLANK;
  }

  _scaleRamp() {
    const authored = this._rampGradient(this.config.ramp);
    if (authored) return authored;
    const good = String(this.config.good ?? "").toLowerCase();
    if (good !== "low" && good !== "high") return null; // neutral track
    // 55% for the middle stop is the concept's own number, and it is a real
    // one: it pushes the turn past centre so the "fine" band reads wider than
    // the "bad" one.
    const seq = good === "low" ? [SCALE.green, SCALE.yellow, SCALE.red] : [SCALE.red, SCALE.yellow, SCALE.green];
    return `linear-gradient(90deg, ${seq[0]} 0%, ${seq[1]} 55%, ${seq[2]} 100%)`;
  }

  /** Reference marks. `value` is a number OR an entity id, so an install can
   *  point one at a long-term-statistics sensor and have it move on its own.
   *  A marker with no reading does not render — null is not zero — and one
   *  outside the range clamps to the end rather than escaping the ramp. */
  _scaleMarkers(g) {
    const list = Array.isArray(this.config.markers) ? this.config.markers : [];
    const out = [];
    list.forEach((m, i) => {
      const raw = m?.value;
      let v = this._num(raw);
      if (v == null && typeof raw === "string" && raw.includes(".")) {
        v = this._num(this.hass?.states?.[raw]?.state);
      }
      if (v == null) return;
      const frac = Math.min(1, Math.max(0, (v - g.min) / (g.max - g.min)));
      const vars = { marker: this._fmtNum(v), unit: g.unit ?? "" };
      const rawLabel = m?.label;
      let label = "";
      if (rawLabel != null && rawLabel !== "") {
        label = this._isTemplate(rawLabel)
          ? this._interpolate(this._tplResults?.[`marker_${i}`] ?? "", g, vars)
          : this._interpolate(rawLabel, g, vars);
      }
      out.push({ frac, label, color: m?.color });
    });
    return out;
  }

  _endLabel(configKey, resolvedKey, fallbackValue, g) {
    const raw = this.config[configKey];
    if (raw == null || raw === "") return this._fmtNum(fallbackValue);
    const text = this._isTemplate(raw) ? this[resolvedKey] : raw;
    if (text == null) return "";
    return this._interpolate(text, g, { bound: this._fmtNum(fallbackValue), unit: g.unit ?? "" });
  }

  _scale() {
    const g = this._gauge();
    if (!g) return this._plain();
    const band = this._activeBand(g.frac);
    const ramp = band ? null : this._scaleRamp();
    const markers = this._scaleMarkers(g);
    const text = this._levelText(g.frac);
    const pill = this.config.show_delta ? this._deltaPill(this._histSeries) : nothing;
    const pct = (f) => `${(f * 100).toFixed(3)}%`;
    return html`
      <div class="rect-tile left gauge scale-tile">
        ${this._header("m3o:straighten", text && this.config.label ? this._label : "")}
        ${text
          ? html`<div class="value-row level">
              <span class="level-text">${text}</span>
              <span class="level-value">${g.display}${g.unit ? `\u00a0${g.unit}` : ""}</span>
              ${pill}
            </div>`
          : this._valueRow(g, pill)}
        ${this._scaleMarks(markers)}
        <div class="ramp ${band ? "banded" : ""}" style=${ramp ? `background:${ramp}` : nothing}>
          ${band
            ? html`<i class="band ${band.from <= 0 ? "first" : ""} ${band.to >= 100 ? "last" : ""}" style="left:${band.from}%;width:${band.to - band.from}%;background:${band.color}"></i>`
            : nothing}
          ${markers.map(
            (m) =>
              html`<i
                class="ref"
                style="left:${pct(m.frac)}${m.color ? `;--ref-color:${m.color}` : ""}"
              ></i>`
          )}
          <i class="here" style="left:${pct(g.frac)}"></i>
        </div>
        ${this._scaleEnds(g)}
      </div>
    `;
  }

  /** The texts of the marks, above the scale. The ends have the line below it.
   *  Without a reading there are no marks, and their line stays empty. */
  _scaleMarks(markers, gone) {
    const named = markers.filter((m) => m.label);
    return named.length
      ? html`<div class="scale-labels">${gone ? nothing : named.map((m) => html`<span class="ref-label" style="left:${(m.frac * 100).toFixed(3)}%">${m.label}</span>`)}</div>`
      : nothing;
  }

  _scaleEnds(g) {
    return html`<div class="scale-labels">
      <span>${this._endLabel("min_label", "_resolvedMinLabel", g.min, g)}</span>
      <span>${this._endLabel("max_label", "_resolvedMaxLabel", g.max, g)}</span>
    </div>`;
  }

  /* ---- zones: a range cut into stretches, filled to the value --------------
     `scale` says where a value sits; this says which LIMITS it lives between.
     A closed zone is one the value should not enter (above a charge limit) and
     is hatched. An unknown reading hatches the whole bar, because an empty one
     would claim the value is at the bottom. */
  _zones() {
    const range = this._range();
    if (!range) return this._plain();
    const value = this._num(this._stateObj.state);
    const unit = this._unit;
    const { segments: cut, marks } = layoutZones(this.config.zones, { ...range, value }, (id) =>
      this._num(this.hass?.states?.[id]?.state)
    );
    const colorOf = (zone) => zone.color || this._accent || "var(--md-sys-color-primary, #6750a4)";
    const withUnit = (n) => (n == null ? "-" : `${this._fmtNum(n)}${unit === "%" ? "%" : unit ? ` ${unit}` : ""}`);
    const labelOf = (zone, raw) =>
      this._isTemplate(raw) ? this._tplResults?.[`zone_${this.config.zones.indexOf(zone)}`] ?? "" : raw;
    const labels = marks.map((m) => ({ ...m, text: labelOf(m.zone, m.label) }));
    const spoken = [value == null ? "" : withUnit(value), ...labels.map((m) => `${m.text} ${withUnit(m.at)}`)];
    return html`
      <div class="rect-tile left row-tile">
        ${this._rowHead("m3o:straighten", this.config.show_value === false ? null : withUnit(value))}
        <div class="zones" role="img" aria-label=${[this._name, ...spoken].filter(Boolean).join(", ")}>
          ${cut.map(
            (s) => html`<i
              class=${value == null || s.zone.closed ? "closed" : ""}
              style="flex-grow:${s.to - s.from};--zone-color:${colorOf(s.zone)}"
              ><b style="width:${(s.fill * 100).toFixed(2)}%"></b
            ></i>`
          )}
        </div>
        ${labels.length
          ? html`<div class="facts limits">
              ${labels.map(
                (m) => html`<div class="fact">
                  <span><i class="dot" style="background:${colorOf(m.zone)}"></i>${m.text}</span>
                  <strong>${withUnit(m.at)}</strong>
                </div>`
              )}
            </div>`
          : nothing}
      </div>
    `;
  }

  /** Head of the full-width tiles: name left, reading right, and a chevron when
   *  a tap leads somewhere. */
  _rowHead(icon, reading, unit = "") {
    return html`<div class="row-head">
      ${this._header(icon)}
      ${reading == null
        ? nothing
        : html`<div class="row-reading">${reading}${unit ? html`<span>${unit}</span>` : nothing}</div>`}
      ${this._hasNavigateAction ? html`<ha-icon class="row-chevron" icon="mdi:chevron-right"></ha-icon>` : nothing}
    </div>`;
  }

  /* ---- forecast: an hour per bar, what is expected and what came of it -----
     The pale bar is the forecast, the full colour inside it what was measured.
     What an hour made on top of its forecast has a shade of its own.
     Without a measuring entity there is nothing to fill, so the current hour
     takes the colour instead. */
  _forecast() {
    const st = this._stateObj;
    const points = findForecast(st.attributes, {
      attribute: this.config.forecast_attribute,
      valueKey: this.config.forecast_key,
    });
    const actual = this.config.actual_entity ? this.hass.states[this.config.actual_entity] : null;
    const unit = this._unit;
    const bars = forecastBars(points, {
      // Without an answer of Home Assistant, the state of now does not tell what happened in an hour.
      series: actual && this._hist?.length ? this._histSeries : null,
      counter: counterOf(actual),
      energy: /h$/.test(unit),
      factor: unitFactor(actual?.attributes?.unit_of_measurement, unit),
    });
    const highest = Math.max(0, ...bars.map((b) => Math.max(b.v, b.actual ?? 0)));
    const known = bars.filter((b) => b.actual != null);
    const state = this._num(st.state);
    // Only an amount adds up over the hours; an average of a price does not.
    const sum = known.length && /h$/.test(unit) ? known.reduce((total, b) => total + b.actual, 0) : null;
    // One unit for both numbers, and for the values at the side.
    const day = this._scaled(Math.max(state ?? 0, sum ?? 0));
    const axis = this.config.show_y_axis !== false ? valueAxis(highest * day.factor) : null;
    const top = axis ? axis.max / day.factor : highest;
    const expected = state == null ? this._fmtState() : day.fmt(state);
    const reading = this._dataPending ? BLANK : sum == null ? expected : `${day.fmt(sum)} / ${expected}`;
    const clock = (ms) => this._clock(ms);
    const height = (v) => (top > 0 ? Math.max(0, (v / top) * 100) : 0);
    // An hour is a fraction of the day: 0.13 at the tile's one decimal says 0.1.
    const hourUnit = (b) => this._scaled(Math.max(b.v, b.actual ?? 0));
    const hourText = (b) => {
      const { factor, small } = hourUnit(b);
      const fine = (n) => formatNumber(n * factor, this.hass, { maximumFractionDigits: small ? 0 : 2 });
      return b.actual == null ? fine(b.v) : `${fine(b.actual)} / ${fine(b.v)}`;
    };
    const picked = bars.find((b) => b.t === this._pickedHour) ?? null;
    return html`
      <div class="rect-tile left row-tile">
        ${picked
          ? this._rowHead("m3of:bar-chart", hourText(picked), [hourUnit(picked).unit, clock(picked.t)].filter(Boolean).join(" · "))
          : this._rowHead("m3of:bar-chart", sum == null || this._dataPending ? reading : html`${this._ownPart(this.config.actual_entity, day.fmt(sum), "amount")} / ${expected}`, this._dataPending ? BLANK : state == null ? "" : day.unit)}
        ${bars.length
          ? this._hourPlot(bars, {
              picked,
              axis,
              summary: `${reading} ${day.unit}`,
              spoken: (b) => `${hourText(b)} ${hourUnit(b).unit}`,
              shape: (b) => {
                const full = Math.max(b.v, b.actual ?? 0);
                const beaten = b.v > 0 && b.actual > b.v;
                return {
                  height: height(full),
                  share: full > 0 && b.actual != null ? (b.actual / full) * 100 : !actual && b.current ? 100 : 0,
                  beaten: beaten ? (b.v / full) * 100 : null,
                };
              },
            })
          : nothing}
        ${actual && bars.length ? this._forecastNames(bars.some((b) => b.v > 0 && b.actual > b.v)) : nothing}
        ${this._facts()}
      </div>
    `;
  }

  /** What the shades of the bars mean. */
  _forecastNames(beaten) {
    return html`<div class="shades ${this.hass.themes?.darkMode ? "on-dark" : ""}" style="--g-accent:${this._accent || "var(--md-sys-color-primary, #6750a4)"}">
      ${["actual", "forecast", ...(beaten ? ["above"] : [])].map((name) => html`<span><i class=${name}></i><small>${t(`gt_shade_${name}`, this.hass)}</small></span>`)}
    </div>`;
  }

  /** The forecast of a weather entity. The hour that counts has the full color: the best hour
   *  with `compare_entity`, and else the hour of now. */
  _weatherForecast() {
    const { forecast_key: key = "temperature", compare_entity: other } = this.config;
    const st = this._stateObj;
    const measured = other ? this.hass.states[other] : null;
    const compare = other ? this._num(measured?.state) : undefined;
    const unit = weatherUnit(key, st.attributes);
    const compareUnit = measured?.attributes?.unit_of_measurement ?? unit;
    const pending = this._dataPending;
    const hours = Math.max(1, Math.min(240, Math.round(this._num(this.config.hours) ?? 24)));
    const gone = compare === null || this._isUnavailable(st);
    const { bars, best } = weatherBars(pending ? placeholderForecast(hours) : gone ? [] : this._hourly.list, { key: pending ? "temperature" : key, unit, compare, compareUnit, hours });
    const shown = this.config.unit ?? (other ? compareUnit : unit);
    const text = (b) => `${this._fmtNum(b.v)}${shown === "%" ? "%" : shown ? ` ${shown}` : ""}`;
    const clock = (ms) => this._clock(ms, hours > 24);
    const highest = Math.max(0, ...bars.map((b) => b.v));
    const lowest = Math.min(0, ...bars.map((b) => b.v));
    const axis = this.config.show_y_axis !== false && lowest === 0 ? valueAxis(highest) : null;
    const top = axis?.max ?? highest;
    const picked = bars.find((b) => b.t === this._pickedHour) ?? null;
    const named = picked ?? (other ? best : null);
    // No hour is better than zero: then the tile says zero, without an hour.
    const value = named ?? bars[0];
    const head = pending ? [BLANK] : !value ? [null] : named ? [clock(named.t), text(named)] : [text(value)];
    return html`
      <div class="rect-tile left row-tile hourly">
        ${this._rowHead("m3of:bar-chart", ...head)}
        ${this._hourPlot(bars, {
          picked,
          axis,
          clock,
          empty: bars.length ? "" : t("data_not_available", this.hass),
          summary: head.filter(Boolean).join(", "),
          spoken: text,
          shape: (b) => ({ height: top > lowest ? ((b.v - lowest) / (top - lowest)) * 100 : 0, share: b === best ? 100 : 0, beaten: null }),
        })}
        ${this._facts()}
      </div>
    `;
  }

  /* ---- chart: one or more sensors over time, with axes ---------------------- */

  /** The sensors of a list with their history. Each value is in the unit of the first sensor. A
   *  sensor that measures something else keeps its own unit, and `fits` is false. */
  _sensors() {
    const states = this._items.map((item) => this.hass.states[item.entity]);
    const shared = states.find((st) => st?.attributes?.unit_of_measurement)?.attributes.unit_of_measurement ?? "";
    return this._items.map((item, i) => {
      const own = states[i]?.attributes?.unit_of_measurement ?? "";
      const convert = converter(own, shared);
      const past = this._hist?.[i] ?? {};
      return {
        item,
        state: states[i],
        ...past,
        points: this._pointsOf(past, states[i]),
        counter: counterOf(states[i]),
        ...(this._variant === "weekbars" && { aggregate: this._barAggregate }),
        base: shared,
        fits: !!convert,
        convert: convert ?? ((value) => value),
        unit: convert ? this.config.unit ?? shared : own,
        color: item.color || (this._items.length === 1 && this._accent) || CHART_COLORS[i % CHART_COLORS.length],
        name: item.name || states[i]?.attributes?.friendly_name || item.entity,
      };
    });
  }

  /** The history of an entity with its state of now. Without an answer of Home Assistant, a meter has
   *  no points: its state alone does not tell what it counted. */
  _pointsOf(past, state) {
    if (!past?.points) return counterOf(state) ? [] : liveSeries([], state);
    return liveSeries(past.points, state);
  }

  /** The sensors with their bars and lines. Calculated again with new history, a new state or
   *  another part of the hour. */
  get _chartData() {
    const states = this._items.map((item) => this.hass.states[item.entity]);
    const part = Math.floor(Date.now() / 300_000);
    const memo = this._chartMemo;
    const same = memo && memo.config === this.config && memo.hist === this._hist && memo.part === part && memo.accent === this._accent && states.every((st, i) => st === memo.states[i]);
    if (same) return memo.data;
    const sensors = this._sensors();
    const data = { sensors, ...chartData(sensors, this.config) };
    this._chartMemo = { config: this.config, hist: this._hist, part, accent: this._accent, states, data };
    return data;
  }

  _withUnit(value, unit) {
    return value == null ? "-" : `${this._fmtNum(value)}${unit === "%" ? "%" : unit ? ` ${unit}` : ""}`;
  }

  /** The word in place of a value: the entity is gone or not available. */
  _noValue(state) {
    return !state ? t("entity_not_found", this.hass) : this._isUnavailable(state) ? t("unavailable", this.hass) : null;
  }

  /** The value of a sensor without a tap. A meter shows what it counted in the chart. Any other
   *  sensor shows its state, but not for a period that ended before now. */
  _chartValue({ state, counter, convert }, slots, i, period) {
    if (!counter || this._variant === "spark") {
      const value = this._num(state?.state);
      return period.past || value == null ? null : convert(value);
    }
    const known = slots.map((slot) => slot.values[i]).filter((value) => value != null);
    return known.length ? known.reduce((sum, value) => sum + value, 0) : null;
  }

  /** How `weekbars` calculates a bar. Several sensors choose it themselves: what a meter counted, and the average of the other ones. */
  get _barAggregate() {
    return this.config.aggregate || (this._items.length > 1 ? undefined : "delta");
  }

  /** The names and the values of the sensors. The third and the fourth line also have another
   *  stroke, so the color is not the only sign. */
  _legend(sensors, textOf) {
    return html`<div class="legend">
      ${sensors.map(
        (sensor, i) => {
          const line = ["lines", "spark"].includes(this._variant) && i > 1 ? `stroke-${i}` : "";
          return this._ownPart(sensor.item.entity, html`<i class=${line} style="--sign:${sensor.color}"></i><em>${sensor.name}</em><b>${textOf(sensor, i)}</b>`, sensor.state ? "" : "missing");
        }
      )}
    </div>`;
  }

  /** The head of a graph: the name, the time and a value. */
  _graphHead(icon, when, value) {
    return html`<div class="row-head">
      ${this._header(icon)}
      ${when ? html`<div class="chart-when">${when}</div>` : nothing}
      ${value == null ? nothing : html`<div class="chart-total">${value}</div>`}
      ${this._hasNavigateAction ? html`<ha-icon class="row-chevron" icon="mdi:chevron-right"></ha-icon>` : nothing}
    </div>`;
  }

  /** The name of a period that ended before today. */
  _pastName(period, yesterday = period.yesterday) {
    if (yesterday) return this._dataPending ? null : t("yesterday", this.hass);
    if (!period.past) return null;
    const last = period.end - 1;
    return new Date(period.start).toDateString() === new Date(last).toDateString() ? this._date(last) : `${this._date(period.start)} - ${this._date(last)}`;
  }

  /** The texts of the time of a bar: `axis` below the chart, and `full` for the tapped bar. */
  _slotTimes(slots) {
    // The first and the last bar can be shorter than the other ones.
    const length = Math.max(0, ...slots.map((slot) => slot.length));
    const time = slots.length ? slots.at(-1).t + slots.at(-1).length - slots[0].t : 0;
    const language = this.hass?.locale?.language || "en";
    const date = (options) => (ms) => new Date(ms).toLocaleDateString(language, options);
    if (length >= 27 * DAY) return { axis: date({ month: "short" }), full: date({ month: "long", year: "numeric" }) };
    if (length > 1.1 * DAY) return { axis: (ms) => this._date(ms), full: (ms) => {
      const last = ms + (slots.find((slot) => slot.t === ms)?.length ?? length) - DAY / 2;
      return [...new Set([ms, last].map((t) => this._date(t)))].join(" - ");
    } };
    if (length > DAY / 2) return { axis: slots.length <= 7 ? date({ weekday: "short" }) : (ms) => this._date(ms), full: date({ weekday: "short", day: "numeric", month: "short" }) };
    const clock = (ms) => this._clock(ms, time > 1.1 * DAY);
    return { axis: clock, full: clock };
  }

  _chart() {
    const { sensors, slots, stops, lines, yesterday, period } = this._chartData;
    const pending = this._dataPending;
    const bars = this._variant === "columns";
    const stacked = bars && this.config.stacked === true && sensors.length > 1;
    const drawn = !bars ? lines.flat().map((point) => point.v) : stacked ? stackEnds(slots) : slots.flatMap((slot) => slot.values);
    const axis = chartAxis(drawn, { bars, min: this._num(this.config.min), max: this._num(this.config.max) });
    const at = (value) => Math.min(100, Math.max(0, ((value - axis.min) / (axis.max - axis.min)) * 100));
    const { axis: clock, full } = this._slotTimes(slots);
    const picked = stops.find((stop) => stop.t === this._pickedHour) ?? null;
    const valueOf = (sensor, i) => (picked ? picked.values[i] : this._chartValue(sensor, slots, i, period));
    const text = (sensor, i) => {
      const gone = this._noValue(sensor.state);
      const value = valueOf(sensor, i);
      if (gone && !picked && !(sensor.counter && value != null)) return gone;
      if (pending && sensor.counter) return BLANK;
      return value == null && !picked && period.past ? "" : this._withUnit(value, sensor.unit);
    };
    const total = (values) => {
      const known = values.filter((value, i) => value != null && sensors[i].fits);
      return known.length ? this._withUnit(known.reduce((sum, value) => sum + value, 0), sensors.find((sensor) => sensor.fits).unit) : null;
    };
    const sum = stacked ? (pending ? BLANK : total(sensors.map(valueOf))) : null;
    return html`
      <div class="rect-tile left row-tile chart-tile">
        ${this._graphHead(bars ? "m3of:bar-chart" : "m3of:show-chart", picked ? full(picked.t) : this._pastName(period, yesterday), sum)}
        ${this._legend(sensors, text)}
        ${this._hourPlot(slots, {
          picked,
          stops,
          axis: this.config.show_y_axis === false ? null : { ...axis, at },
          clock,
          named: full,
          summary: [sensors.map((sensor, i) => `${sensor.name} ${text(sensor, i)}`).join(", "), sum].filter((part) => part && part !== BLANK).join(", "),
          spoken: (slot) => [...sensors.map((sensor, i) => `${sensor.name} ${this._withUnit(slot.values[i], sensor.unit)}`), stacked && total(slot.values)].filter(Boolean).join(", "),
          behind: html`${axis.values.map((value) => html`<s style="bottom:${at(value).toFixed(1)}%"></s>`)}${bars ? nothing : this._chartLines(sensors, lines, at, axis.min <= 0 && axis.max >= 0)}${bars || !picked ? nothing : this._mark(picked, sensors, at)}`,
          column: bars ? (slot) => (stacked ? this._stack(slot, sensors, at) : this._columns(slot, sensors, at)) : () => nothing,
        })}
      </div>
    `;
  }

  /** The bars of one slot beside each other. */
  _columns(slot, sensors, at) {
    const zero = at(0);
    return slot.values.map((value, i) => {
      if (value == null) return html`<u></u>`;
      const end = at(value);
      return html`<u><em style="bottom:${Math.min(zero, end).toFixed(1)}%;height:${Math.abs(end - zero).toFixed(1)}%;background:${sensors[i].color}"></em></u>`;
    });
  }

  /** The bars of one slot on each other. Values below zero go down. */
  _stack(slot, sensors, at) {
    const ends = { up: 0, down: 0 };
    return html`<u class="stack">${slot.values.map((value, i) => {
      if (!value) return nothing;
      const side = value > 0 ? "up" : "down";
      const from = at(ends[side]);
      const to = at((ends[side] += value));
      return html`<em style="bottom:${Math.min(from, to).toFixed(1)}%;height:calc(${Math.abs(to - from).toFixed(1)}% - 1px);background:${sensors[i].color}"></em>`;
    })}</u>`;
  }

  /** The moment that the user reads on the lines. */
  _mark({ x, values }, sensors, at) {
    const left = `left:${(x * 100).toFixed(2)}%`;
    return html`<span class="mark" style=${left}></span>${values.map((value, i) => (value == null ? nothing : html`<span class="mark dot" style="${left};bottom:${at(value).toFixed(1)}%;background:${sensors[i].color}"></span>`))}`;
  }

  /** All areas lie below all lines, so each line stays visible. An area shows an amount, so a
   *  chart that does not start at zero has none. */
  _chartLines(sensors, lines, at, filled, base = at(0)) {
    const zero = (100 - base).toFixed(2);
    const runs = lines.map((points) => segments(points).map((run) => run.map(({ v, x }) => [x * 100, 100 - at(v)])));
    const draw = (part) => runs.map((list, i) => list.map((points) => part(points, sensors[i].color, i)));
    return html`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${filled ? draw((points, color) => svg`<path class="area" style="fill:${color}" d="${smoothLine(points)}L${points.at(-1)[0].toFixed(2)} ${zero}L${points[0][0].toFixed(2)} ${zero}Z"></path>`) : nothing}
      ${draw((points, color, i) => svg`<path class="line stroke-${i}" style="stroke:${color}" d=${smoothLine(points)}></path>`)}
    </svg>`;
  }

  /** `spark` and `weekbars` with more than one sensor: the names with their values, and the graph without axes. */
  _smallGraph() {
    const { sensors, slots, period } = this._chartData;
    const pending = this._dataPending;
    const line = this._variant === "spark";
    const text = (sensor, i) => {
      const gone = this._noValue(sensor.state);
      const value = this._chartValue(sensor, slots, i, period);
      if (gone && !(sensor.counter && value != null)) return gone;
      if (pending && sensor.counter && !line) return BLANK;
      return value == null && period.past ? "" : this._withUnit(value, sensor.unit);
    };
    let graph;
    if (line) {
      const lines = sensors.map((sensor) => sparkPoints(asPoints(sensor), period, this._num(this.config.points) ?? 48).map(({ v }, i, all) => ({ v: v == null ? null : sensor.convert(v), x: i / (all.length - 1) })));
      const known = lines.flat().map(({ v }) => v).filter((v) => v != null);
      const [low, high] = [Math.min(...known), Math.max(...known)];
      const at = (v) => (high === low ? 50 : 8 + ((v - low) / (high - low)) * 84);
      const fill = this.config.fill !== false;
      graph = html`<div class="small-lines ${fill ? "bleed" : ""} ${pending ? "first-load" : ""}">${this._chartLines(sensors, lines, at, fill, 0)}</div>`;
    } else {
      const top = Math.max(0, ...slots.flatMap((slot) => slot.values));
      const today = period.past ? slots.length - 1 : slots.findLastIndex((slot) => slot.t <= Date.now());
      graph = html`<div class="weekbars ${pending ? "first-load" : ""}">
        ${slots.map((slot, n) => html`<span>${slot.values.map((value, i) => {
          if (value == null) return html`<i class="none"></i>`;
          const pale = this.config.color_today_only !== false ? n !== today : value <= 0;
          return html`<i style="height:${top > 0 ? Math.max(6, (Math.max(0, value) / top) * 34).toFixed(1) : 6}px;background:${pale ? `color-mix(in srgb, ${sensors[i].color} 32%, transparent)` : sensors[i].color}"></i>`;
        })}</span>`)}
      </div>`;
    }
    const [first] = sensors;
    const value = this._num(first.state?.state);
    const caption = this._graphCaption({
      value: value == null ? "" : this._fmtNum(first.convert(value)),
      unit: first.unit,
      ...this._lengthTexts((period.end - period.start) / 3_600_000),
      buckets: String(slots.length),
      ...this._monthTexts(asPoints(first), first.convert),
    });
    return html`
      <div class="rect-tile left row-tile chart-tile">
        ${this._graphHead(line ? "m3of:show-chart" : "m3of:bar-chart", this._pastName(period))}
        ${this.config.show_value === false ? nothing : this._legend(sensors, text)}
        ${caption ? html`<div class="gauge-caption">${caption}</div>` : nothing}
        <div role="img" aria-label=${[this._name, ...sensors.map((sensor, i) => `${sensor.name} ${text(sensor, i)}`)].join(", ")}>${graph}</div>
      </div>
    `;
  }

  /** The length of a period, for `{hours}` and `{days}`. */
  _lengthTexts(hours) {
    return { hours: formatNumber(Math.round(hours * 10) / 10, this.hass), days: String(Math.round(hours / 24)) };
  }

  /** The change of this month, for a caption of `weekbars` with `summary_period`. */
  _monthTexts(series, convert = (value) => value) {
    if (this._variant !== "weekbars" || this.config.summary_period !== "current_month") return {};
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const before = series.findLast((p) => p.v != null && p.t < start.getTime());
    const during = series.filter((p) => p.v != null && p.t >= start.getTime());
    const summary = delta((before ? [before, ...during] : during).map((p) => ({ ...p, v: convert(p.v) })));
    return {
      summary_delta: summary ? this._fmtNum(Math.abs(summary.abs)) : "",
      summary_delta_signed: summary ? this._fmtSigned(summary.abs) : "",
      summary_delta_pct: summary?.pct == null ? "" : `${this._fmtSigned(summary.pct)}%`,
      summary_period: "current_month",
    };
  }

  /** The text below the value of a graph, with the values of `vars` filled in. */
  _graphCaption(vars, g = null) {
    const { caption } = this.config;
    if (!caption) return this._label ?? "";
    return this._interpolate(this._isTemplate(caption) ? this._resolvedCaption ?? (this._firstLoad.late ? "" : BLANK) : caption, g, vars);
  }

  /* ---- timeline: when each entity was in a state ----------------------------- */
  _timeline() {
    const period = lookPeriod(this.config);
    const now = Date.now();
    const length = period.end - period.start;
    const beside = this.config.labels === "beside";
    const timed = this.config.show_time ?? !beside;
    const percent = (t) => (((t - period.start) / length) * 100).toFixed(2);
    const lanes = this._items.map((item, i) => {
      const state = this.hass.states[item.entity];
      const rows = [...(this._hist?.[i] ?? [])];
      if (state) {
        const s = String((item.attribute ? state.attributes?.[item.attribute] : state.state) ?? "");
        const t = Date.parse(item.attribute ? state.last_updated ?? state.last_changed : state.last_changed);
        if (Number.isFinite(t) && rows.at(-1)?.s !== s) rows.push({ t: Math.max(t, rows.at(-1)?.t ?? 0), s });
      }
      const { runs, time, times } = timelineRuns(rows, item, { ...period, now });
      const text = this._noValue(state) ?? (this._dataPending ? BLANK : this._duration(time));
      // The color alone does not tell which state it is, so the name of the strip has the states.
      const stateName = (s) => (item.attribute ? this.hass.formatEntityAttributeValue?.(state, item.attribute, s) : this.hass.formatEntityState?.(state, s)) || s;
      const states = state ? Object.entries(times).map(([s, ms]) => `${stateName(s)} ${this._duration(ms)}`) : [];
      const keys = state ? stripColors(item).map(({ color, states: list }) => ({ color, name: list.map(stateName).join(", ") })) : [];
      return { own: this._opens(item.entity), name: item.name || state?.attributes?.friendly_name || item.entity, runs, text, keys, spoken: [text, ...states].join(", ") };
    });
    const done = percent(Math.min(now, period.end));
    return html`
      <div class="rect-tile left row-tile chart-tile">
        ${this._graphHead("m3of:view-timeline", this._pastName(period))}
        <div class="timeline ${beside ? "beside" : ""} ${timed ? "timed" : ""}">
          ${lanes.map(
            ({ own, name, runs, text, keys, spoken }) => html`<div class="lane" @click=${own.run ?? nothing}>
              <span class=${own.name ?? nothing} role=${own.role ?? nothing} tabindex=${own.tab ?? nothing} @keydown=${own.press ?? nothing}>${name}</span>
              ${timed ? html`<b>${text}</b>` : nothing}
              <div class="strip-side">
              <div class="strip ${this._dataPending ? "first-load" : ""}" role="img" aria-label=${`${name}, ${spoken}`}>
                <s style="width:${done}%"></s>
                ${runs.map((run) => html`<i style="left:${percent(run.from)}%;width:${(((run.to - run.from) / length) * 100).toFixed(2)}%;background:${run.color}"></i>`)}
              </div>
              ${keys.length ? html`<div class="strip-keys">${keys.map((key) => html`<em style="--sign:${key.color}">${key.name}</em>`)}</div>` : nothing}
              </div>
            </div>`
          )}
          ${this.config.show_x_axis === false ? nothing : html`<div class="axis-labels">${this._timeLabels(period).map((label) => html`<span>${label}</span>`)}</div>`}
        </div>
      </div>
    `;
  }

  /** Four moments of a period, with the same time between them. The end of a day is 24:00. */
  _timeLabels({ start, end }) {
    const days = end - start > 2.1 * DAY;
    return [0, 1, 2, 3].map((i) => {
      const t = start + ((end - start) * i) / 3;
      if (days) return this._date(i === 3 ? t - 1 : t);
      const text = this._clock(t, end - start > 1.1 * DAY);
      return i === 3 && new Date(t).getHours() + new Date(t).getMinutes() === 0 && text === "00:00" ? "24:00" : text;
    });
  }

  _duration(ms) {
    const minutes = Math.round(ms / 60_000);
    const [h, m] = [Math.floor(minutes / 60), minutes % 60];
    if (!h) return t("gt_minutes", this.hass, { m });
    return m ? t("gt_hours_minutes", this.hass, { h, m: String(m).padStart(2, "0") }) : t("gt_hours", this.hass, { h });
  }

  /* ---- parts: what a whole is made of, as a ring or a track ------------------- */

  /** The amount of an entity in the period, or its value of now. Null: not known. A meter that is
   *  not available now keeps what it counted before, such as a solar inverter at night. */
  _amount(id, source, period) {
    const state = this.hass.states[id];
    if (!state) return null;
    const counter = counterOf(state);
    if (!counter && this._isUnavailable(state)) return null;
    if (!counter && !this.config.from) return this._num(state.state);
    const points = this._pointsOf(source, state);
    const amount = measure({ ...source, points, counter }, period.start, period.end - period.start, Date.now());
    // A meter that was off during the whole period, but had a reading before it, counted nothing.
    return amount ?? (counter && points.some(({ t, v }) => v != null && t < period.start) ? 0 : null);
  }

  _parts() {
    const pending = this._dataPending;
    const period = lookPeriod(this.config);
    const ring = this._variant === "ring";
    const sources = this._hist ?? [];
    const ids = this._pastIds;
    const sensors = this._sensors();
    const shared = this.config.unit ?? sensors[0].base;
    const parts = sensors.map((sensor, i) => {
      const { item } = sensor;
      const value = this._amount(item.entity, sources[ids.indexOf(item.entity)], period);
      const other = item.minus ? converter(this.hass.states[item.minus]?.attributes?.unit_of_measurement ?? "", sensor.base) : null;
      const less = item.minus ? this._amount(item.minus, sources[ids.indexOf(item.minus)], period) : undefined;
      return {
        ...sensor,
        id: item.entity,
        color: item.color || PART_COLORS[i % PART_COLORS.length],
        value: value == null || !sensor.fits ? null : sensor.convert(value),
        own: value,
        minus: less === undefined ? undefined : less === null || !other ? null : other(less),
      };
    });
    const { amounts, sum, share } = partsOf(parts, this.config.share_of);
    const center = this.config.center ?? (this.config.share_of?.length ? "share" : "total");
    const words = this._isTemplate(this.config.center_label) ? this._resolvedCenterLabel ?? "" : this.config.center_label ?? "";
    const known = amounts.some((value) => value != null);
    const total = pending ? BLANK : this._withUnit(known ? sum : null, shared);
    const percent = pending ? BLANK : share == null ? "-" : `${share}%`;
    const named = this.config.show_names !== false;
    const text = (part, i) => (part.own == null ? this._noValue(part.state) : null) ?? (pending ? BLANK : part.fits ? this._withUnit(amounts[i], part.unit) : this._withUnit(part.own, part.unit));
    const names = named ? html`<div class="part-names">${parts.map((part, i) => this._ownPart(part.id, html`<i style="--sign:${part.color}"></i><em>${part.name}</em><b>${text(part, i)}</b>`))}</div>` : nothing;
    const spoken = [this._name, center === "share" && share != null ? [percent, words].filter(Boolean).join(" ") : "", total, ...parts.map((part, i) => `${part.name} ${text(part, i)}`)].filter((one) => one && one !== BLANK).join(", ");
    const head = ring ? (named && center !== "total" ? total : null) : center === "none" ? null : center === "total" ? total : [percent, words].filter(Boolean).join(" ");
    const middle = center === "none" ? nothing : center === "share"
      ? html`<b>${percent}</b>${words ? html`<small>${words}</small>` : nothing}`
      : html`<b>${pending ? BLANK : known ? this._fmtNum(sum) : "-"}</b><small>${shared || BLANK}</small>`;
    return html`
      <div class="rect-tile left row-tile parts ${named ? "" : "bare"}">
        ${this._graphHead(ring ? "m3of:donut-large" : "m3o:speed", this._pastName(period), head)}
        ${ring
          ? html`<div class="part-row">
              <div class="part-ring" role="img" aria-label=${spoken}>
                <svg viewBox="0 0 100 100" aria-hidden="true" class=${pending ? "first-load" : ""}>
                  ${sum > 0 ? nothing : svg`<circle class="ring-track" cx="50" cy="50" r="43"></circle>`}
                  ${ringArcs(amounts).map(({ at, length, index }) => svg`<circle class="ring-arc" cx="50" cy="50" r="43" pathLength="100" style="stroke:${parts[index].color}" stroke-dasharray="${length.toFixed(2)} 100" stroke-dashoffset="${(-at).toFixed(2)}"></circle>`)}
                </svg>
                <div class="part-center">${middle}</div>
              </div>
              ${names}
            </div>`
          : html`<div class="part-track ${pending ? "first-load" : ""}" role="img" aria-label=${spoken}>
                ${sum > 0 ? amounts.map((value, i) => (value > 0 ? html`<i style="flex-grow:${value};background:${parts[i].color}"></i>` : nothing)) : html`<s></s>`}
              </div>
              ${names}`}
      </div>
    `;
  }

  _date(ms) {
    return new Date(ms).toLocaleDateString(this.hass?.locale?.language || "en", { day: "numeric", month: "short" });
  }

  _clock(ms, day = false) {
    const locale = this.hass?.locale?.language || "en";
    return new Date(ms).toLocaleTimeString(locale, clockOptions(this.hass, { ...(day && { weekday: "short" }), hour: "2-digit", minute: "2-digit" }));
  }

  /** A tapped bar takes over the reading and lets go by itself, as in `detail`. */
  _pickHour(ev, hour) {
    ev.stopPropagation();
    clearTimeout(this._pickedHourTimer);
    this._pickedHour = hour === this._pickedHour ? null : hour;
    if (this._pickedHour != null) this._letGo();
  }

  /** Hold a graph and slide. The reading stays as long as after a tap. */
  get _slide() {
    return (this._slideMemo ??= new HoldSlide({
      start: () => {
        clearTimeout(this._pickedHourTimer);
        this._fireHaptic("selection");
      },
      move: (x) => {
        const stops = this._slideStops;
        this._pickedHour = stops[Math.min(stops.length - 1, Math.floor(x * this._slideCount))]?.t ?? null;
      },
      end: () => this._letGo(),
    }));
  }

  _letGo() {
    clearTimeout(this._pickedHourTimer);
    this._pickedHourTimer = setTimeout(() => { this._pickedHour = null; }, 10000);
  }

  _hourKey(ev, bars) {
    const step = { ArrowLeft: -1, ArrowRight: 1, Home: -Infinity, End: Infinity }[ev.key];
    if (!step) return;
    ev.preventDefault();
    const buttons = [...ev.currentTarget.querySelectorAll("button")];
    const to = Math.min(buttons.length - 1, Math.max(0, buttons.indexOf(ev.target) + step));
    this._stopHour = bars[to]?.t;
    buttons[to]?.focus();
    this.requestUpdate();
  }

  /**
   * A bar per hour, with the hours below it and the values at the side.
   *   shape(bar): its height, the part with the full color, and where the forecast was (all %)
   *   spoken(bar): its value for a screen reader
   *   empty: the word in place of the bars. The plot keeps its height.
   *   column(bar): another drawing in the place of the bar
   *   behind: what stands behind all columns
   *   named: the time of a bar for a screen reader
   *   stops: the moments that the user can read, when they are not the bars
   * One bar is in the tab order, and the arrow keys go to the other ones. A bar of a chart that
   * is still to come is no button.
   */
  _hourPlot(bars, { picked, axis, summary, spoken, shape, column, behind = nothing, empty = "", clock = (ms) => this._clock(ms), named = clock, stops = bars }) {
    const now = Date.now();
    const coming = (b) => !!column && b.t > now;
    const stop = stops.find((b) => b.t === this._stopHour) ?? picked ?? stops.findLast((b) => b.t <= now) ?? stops[0];
    const slide = this._slide;
    this._slideStops = stops.filter((b) => !coming(b));
    this._slideCount = stops.length;
    const few = !!column && bars.length <= 7;
    const labels = few ? bars : [...new Set([0, 1, 2, 3].map((i) => bars[Math.round((i * (bars.length - 1)) / 3)]))];
    return html`<div class="plot ${this._dataPending ? "first-load" : ""}">
      <div class="hours ${picked ? "picking" : ""} ${this.hass.themes?.darkMode ? "on-dark" : ""}" style="--g-accent:${this._accent || "var(--md-sys-color-primary, #6750a4)"}"
        role="group" aria-label=${[this._name, summary].filter(Boolean).join(", ")} @keydown=${(ev) => this._hourKey(ev, this._slideStops)}
        @pointerdown=${slide.down} @pointermove=${slide.move} @pointerup=${slide.up} @pointercancel=${slide.up} @touchmove=${slide.touch} @contextmenu=${slide.menu} @click=${slide.click}>
        ${empty ? html`<span class="empty">${empty}</span>` : nothing}
        ${behind}
        ${stops.map((b) => {
          if (coming(b)) return html`<span class="slot"></span>`;
          const { height, share, beaten } = column ? {} : shape(b);
          return html`<button
            type="button"
            tabindex=${b === stop ? "0" : "-1"}
            aria-pressed=${b === picked ? "true" : "false"}
            aria-label=${`${named(b.t)}: ${spoken(b)}`}
            @click=${(ev) => this._pickHour(ev, b.t)}
          >${column ? column(b) : html`<i class=${beaten == null ? "" : "beaten"} style="height:${height.toFixed(1)}%;--at:${(beaten ?? 0).toFixed(1)}%"><b style="height:${share.toFixed(1)}%"></b></i>`}</button>`;
        })}
      </div>
      ${axis
        ? html`<div class="axis-labels values ${axis.at ? "placed" : ""}" aria-hidden="true">
            ${axis.values.map((n) => html`<span style=${axis.at ? `--at:${(axis.at(n) / 100).toFixed(4)}` : nothing}>${formatNumber(n, this.hass, n ? { minimumFractionDigits: axis.digits, maximumFractionDigits: axis.digits } : {})}</span>`)}
          </div>`
        : nothing}
      ${this.config.show_x_axis === false
        ? nothing
        : html`<div class="axis-labels ${few ? "each" : ""}">
            ${bars.length ? labels.map((b) => html`<span>${clock(b.t)}</span>`) : BLANK}
          </div>`}
    </div>`;
  }

  /** The extra values below a forecast. */
  _facts() {
    const facts = this._configuredMetrics().slice(0, 3);
    if (!facts.length) return nothing;
    return html`<div class="facts">
      ${facts.map((m, i) => {
        const s = m.entity ? this.hass.states[m.entity] : null;
        const label = this._isTemplate(m.label) ? this._tplResults?.[`metric_label_${i}`] : m.label;
        const value = this._isTemplate(m.value) ? this._tplResults?.[`metric_value_${i}`] : m.value;
        const time = s?.attributes?.device_class === "timestamp" ? Date.parse(s.state) : NaN;
        return this._extraValue(
          "fact",
          m,
          label || s?.attributes?.friendly_name || "",
          value || (Number.isFinite(time) ? this._clock(time) : s ? this.hass.formatEntityState?.(s) ?? s.state : "-")
        );
      })}
    </div>`;
  }

  /** The tile has a configured background or text color. */
  get _ownColors() {
    const color = this._isTemplate(this.config.color) ? this._resolvedColor : this.config.color;
    const colorOn = this._isTemplate(this.config.color_on) ? this._resolvedColorOn : this.config.color_on;
    return !!(color || colorOn);
  }

  /** An active tile takes the device pair, unless its colors are configured. */
  _activeClass(active) {
    if (!active) return "";
    return this._accent || this._ownColors ? "active tinted" : "active";
  }

  /* ---- binary: square tile; the sunny star is a corner glyph that takes
     color and slowly turns while the entity is active ----------------------- */
  _binary() {
    // Binary entities are not limited to HA's canonical on/off vocabulary:
    // vehicle and appliance integrations commonly publish a human state such
    // as `Charging`. Keep the generic defaults, while allowing a card to name
    // the states that represent its active condition.
    const configuredActive = Array.isArray(this.config.active_states) && this.config.active_states.length
      ? [...this.config.active_states]
      : [];
    if (this.config.active_state != null) {
      const activeState = this._isTemplate(this.config.active_state)
        ? this._resolvedActiveState
        : this.config.active_state;
      if (activeState != null && String(activeState).trim()) configuredActive.push(activeState);
    }
    if (!configuredActive.length) configuredActive.push(...ACTIVE_STATES);
    const active = configuredActive.some((state) => String(state).toLowerCase() === String(this._stateObj.state).toLowerCase());
    const sunny = roundedPolygonPath(50, 50, 46, { vertices: 8, innerRadius: 0.8, rounding: 0.15, rotate: -Math.PI / 2 });
    return html`
      <div class="rect-tile left binary ${this.config.neutral === true ? "" : this._activeClass(active)}">
        ${this._header("mdi:power")}
        <div class="big">${this._fmtState()}</div>
        <div class="binary-bottom">
          ${this._label ? html`<div class="sub">${this._label}</div>` : nothing}
          <svg class="binary-star ${active ? "on" : ""}" viewBox="0 0 100 100">
            <g class=${active ? "spin" : ""}><path d=${sunny} /></g>
          </svg>
        </div>
      </div>
    `;
  }

  /* ---- plain fallback -------------------------------------------------------
     Optional `battery_entity`: a SECOND entity (any device's paired battery
     sensor — locks, remotes, vacuums…) rendered as the same vertical bar
     battery/temperature use, name top-left / state in the middle / label at
     the bottom. Generic pairing, not specific to any one device type. */
  _plain() {
    const st = this._stateObj;
    const n = this._num(st.state);
    const { corner_icon: corner, auto_unit, precision } = this.config;
    const { unit, fmt } = corner || auto_unit || precision != null ? this._scaled(n) : { unit: this._unit, fmt: (v) => Math.round(v * 10) / 10 };
    const value = n != null
      ? html`<div class="big">${fmt(n)}<span class="unit"> ${unit}</span></div>`
      : html`<div class="big small-big">${this._fmtState()}</div>`;

    const battSt = this.config.battery_entity ? this.hass.states[this.config.battery_entity] : null;
    const battVal = battSt ? this._num(battSt.state) : null;
    if (battVal != null) {
      const frac = Math.min(1, Math.max(0, battVal / 100));
      const color = this._batteryColor(frac);
      return html`
        <div class="rect-tile left">
          ${this._header("mdi:eye-outline")}
          <div class="split-row">
            <div class="split-main">
              ${value}
              ${this._label ? html`<div class="sub">${this._label}</div>` : ""}
            </div>
            ${this._batteryBar(frac, color)}
          </div>
        </div>
      `;
    }

    // A quiet glyph in the corner says what the number is about.
    if (corner && n != null) {
      return html`
        <div class="rect-tile left">
          ${this._header(corner)}
          <div class="fit" style="--chars:${fmt(n).length};--unit:${unit.length}">${value}</div>
          <div class="corner">
            ${this._label ? html`<div class="sub">${this._label}</div>` : html`<span></span>`}
            <ha-icon class="glyph" icon=${corner}></ha-icon>
          </div>
        </div>
      `;
    }

    return html`
      <div class="rect-tile">
        ${this._header("mdi:eye-outline")}
        ${value}
        ${this._label ? html`<div class="sub">${this._label}</div>` : ""}
      </div>
    `;
  }

  /* ---- vacuum: name top-left, state centered, room at the bottom while
     cleaning, battery bar on the right. Pairs the vacuum entity with optional
     status_entity (richer state text) / room_entity / battery_entity — direct
     entity lookups, not templates, since the room should only show while the
     vacuum is actually cleaning. --------------------------------------------- */
  _fmtObj(stateObj) {
    return this.hass.formatEntityState?.(stateObj) ?? stateObj.state;
  }

  /** Vacuum-specific state text: our own table first, formatEntityState as
   *  fallback. See VACUUM_STATE_KEYS above for why. */
  _vacuumStateText(stateObj) {
    const key = VACUUM_STATE_KEYS[String(stateObj.state).toLowerCase()];
    return key ? t(key, this.hass) : this._fmtObj(stateObj);
  }

  _vacuum() {
    const st = this._stateObj;
    // The robot-vacuum hero's reading (shared, utils/vacuum/status.js): working
    // by negation, the richer status sensor and room it discovers itself.
    // Explicit status_entity / room_entity still win.
    const hero = vacuumReading(this.hass, this.config, this);
    const active = hero ? hero.working : st.state === "cleaning";

    const statusSt = this.config.status_entity ? this.hass.states[this.config.status_entity] : null;
    const stateText = statusSt || !hero ? this._vacuumStateText(statusSt ?? st) : hero.title;

    const roomSt = this.config.room_entity ? this.hass.states[this.config.room_entity] : null;
    const roomText = hero?.error
      ? hero.error
      : active
        ? (roomSt ? this._fmtObj(roomSt) : hero?.secondary ?? "")
        : "";

    const battSt = this.config.battery_entity ? this.hass.states[this.config.battery_entity] : null;
    const battVal = battSt ? this._num(battSt.state) : hero?.battery ?? null;
    const battFrac = battVal != null ? Math.min(1, Math.max(0, battVal / 100)) : null;
    const battColor = battFrac != null ? this._batteryColor(battFrac) : null;

    return html`
      <div class="rect-tile vacuum ${this._activeClass(active)}">
        ${this._header(this._icon("mdi:robot-vacuum"))}
        <div class="vacuum-row">
          <div class="vacuum-main">
            <div class="vacuum-state"><div class="big small-big">${stateText}</div></div>
            <div class="sub">${roomSt && roomText && !hero?.error ? this._ownPart(this.config.room_entity, roomText) : roomText}</div>
          </div>
          ${battFrac != null
            ? this._batteryBar(battFrac, battColor)
            : ""}
        </div>
      </div>
    `;
  }

  /* ================= the history family (19b) ==============================

     "Every number gets its past." Four presentations again, one pipeline: the
     recorder's step function -> even time buckets -> gaps kept as nulls ->
     drawn. See src/utils/history.js for why each of those steps exists.

     NOTHING HERE KNOWS WHAT IT IS PLOTTING either. No domain, no device class,
     no unit. A spark takes a series; a bucket row takes an aggregate and a day
     count. What the numbers mean is the author's business. ================== */

  /** Hours of history this variant wants. The bucketed variants think in days
   *  and the line variants in hours, but the transport only speaks hours. */
  get _histHours() {
    if (this._variant === "forecast") {
      // From local midnight. The recorder adds the state in effect at the
      // start, which is what a meter's first hour is measured from.
      return Math.ceil((Date.now() - new Date().setHours(0, 0, 0, 0)) / 3600000) + 1;
    }
    if (this._variant === "weekbars" || this._variant === "detail") {
      const days = this._num(this.config.days) ?? (this._variant === "detail" ? 7 : SPARK_DEFAULT_DAYS);
      let wanted = Math.max(1, Math.min(90, Math.round(days)));
      // A compact row may show only the last seven days while its caption
      // answers a wider question such as "distance this month". Fetch through
      // the start of the current month, plus one preceding day so a cumulative
      // counter has a truthful boundary value to subtract from.
      if (this.config.summary_period === "current_month") {
        wanted = Math.max(wanted, new Date().getDate() + 1);
      }
      return wanted * 24;
    }
    if (this._variant === "spark" && this.config.from) {
      const { start, end } = lookPeriod(this.config);
      return (end - start) / 3_600_000;
    }
    return Math.max(1, Math.min(2160, Math.round(this._num(this.config.hours) ?? SPARK_DEFAULT_HOURS)));
  }

  /** The four 19b variants always need history. Anything else needs it only
   *  when it has asked for a delta pill — the pill is a change over a window,
   *  so it cannot exist without one, and no other variant should be costing
   *  the recorder a fetch it will not draw. */
  get _needsHistory() {
    if (this._variant === "forecast") return !this._weather && !!this.config.actual_entity;
    return SPARK_VARIANTS.has(this._variant) || isParts(this.config) || this.config?.show_delta === true;
  }

  /** True until the first history arrives. Until then, the card hides the
   *  chart and keeps its space, because a chart of the live value alone shows
   *  wrong bars first. */
  get _dataPending() {
    if (this._firstLoad.late) return false;
    if (this._weather) return !this._hourly.list && !this._hourly.failed && !this._isUnavailable(this._stateObj);
    // Parts that show their value of now need no history.
    if (isParts(this.config) && !this.config.from && !this._pastIds.some((id) => counterOf(this.hass.states[id]))) return false;
    return this._needsHistory && this._hist === undefined;
  }

  /** Whose past is read: the tile's own entity, except for a forecast, where
   *  it is the entity that measures what the forecast predicts. */
  get _histEntity() {
    return this._variant === "forecast" ? this.config.actual_entity : this.config?.entity;
  }

  /** The fetched series with the entity's live state appended — see
   *  withLiveSample for why that is a real sample and not an extrapolation.
   *  Everything that draws the past reads THIS, never `_hist` directly, so the
   *  line, the bars and the delta all agree about where the series ends. */
  get _histSeries() {
    const st = this.hass?.states[this._histEntity];
    const memo = this._histMemo;
    if (memo && memo.hist === this._hist && memo.st === st) return memo.series;
    const series = liveSeries(this._hist || [], st);
    this._histMemo = { hist: this._hist, st, series, days: new Map() };
    return series;
  }

  /** bucketDays for the current series, counted once per day and setting. */
  _dayBuckets(days, aggregate) {
    const series = this._histSeries;
    const key = `${days}|${aggregate}|${new Date().toDateString()}`;
    const { days: known } = this._histMemo;
    if (!known.has(key)) known.set(key, bucketDays(series, { days, aggregate }));
    return known.get(key);
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this._needsHistory) return;
    // POLLED, never per hass tick. hass fires on every state change anywhere
    // in the house; one fetch per tick would hammer the recorder for a chart
    // that moves once a minute at most.
    const mins = Math.max(1, Math.min(180, Math.round(this._num(this.config?.history_refresh) ?? 5)));
    this._histTimer = setInterval(() => this._pollHistory(), mins * 60 * 1000);
    this._onPageShown ??= () => {
      if (!document.hidden && this._histLate) this._pollHistory();
    };
    document.addEventListener("visibilitychange", this._onPageShown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._histTimer);
    this._histTimer = null;
    clearTimeout(this._histRetry);
    if (this._onPageShown) document.removeEventListener("visibilitychange", this._onPageShown);
    clearTimeout(this._detailDayTimer);
    this._slideMemo?.stop();
    clearTimeout(this._pickedHourTimer);
    this._pickedHour = null;
  }

  /** The poll waits while the browser hides the page. */
  _pollHistory() {
    this._histLate = document.hidden;
    if (!this._histLate) this._loadHistory(true);
  }

  /** The entities of a list whose past is read. The parts of a whole also have entities to subtract. */
  get _pastIds() {
    const ids = this._items.map((item) => item.entity);
    return isParts(this.config) ? [...new Set([...ids, ...this._items.map((item) => item.minus).filter(Boolean)])] : ids;
  }

  /**
   * What to read, for the look and its period:
   *   reads: one function for each entity
   *   source: the settings that the answer belongs to
   *   key: the same, with the edges of the period. It changes at midnight.
   */
  get _request() {
    const { config } = this;
    const small = this._variant === "spark" && this._items.length === 1 && config.from;
    if (!this._listed && !small) {
      const id = this._histEntity;
      const hours = this._histHours;
      const resets = this._variant === "forecast" && counterOf(this.hass.states[id]) === "total";
      return { reads: [() => fetchNumericHistory(this.hass, id, hours, Date.now(), { resets })], source: [this._variant, id, config.days, config.hours].join("|"), key: [this._variant, id, hours, resets].join("|") };
    }
    const now = Date.now();
    const period = lookPeriod(config, now);
    const ids = this._pastIds;
    const settings = [this._variant, config.from, config.until, config.whole, config.bar, config.hours, config.days, config.aggregate, config.summary_period];
    const kinds = ids.map((id) => counterOf(this.hass.states[id]));
    const source = JSON.stringify([settings, ids, kinds, this._items.map((item) => item.attribute)]);
    const key = `${source}|${period.whole ? `${period.start}|${period.end}` : ""}`;
    if (this._variant === "timeline") return { source, key, reads: this._items.map((item) => () => fetchStates(this.hass, item.entity, { start: period.start, end: Math.min(now, period.end), attribute: item.attribute })) };

    let start = readFrom(config, period);
    const month = this._variant === "weekbars" && config.summary_period === "current_month";
    if (month) start = Math.min(start, new Date(now).setDate(1) - DAY);
    const detail = month || (!isParts(config) && !small && (lookSlots(config, period, ids.length)[0]?.length ?? 0) < 3_600_000);
    const reads = ids.map((id, i) => {
      if (isParts(config) && !kinds[i] && !config.from) return async () => ({});
      const aggregate = this._variant === "weekbars" ? this._barAggregate : undefined;
      // A meter also needs its last reading before the period. It can be off for a night or a dark day.
      const first = isParts(config) && kinds[i] ? start - 2 * DAY : start;
      return async () => {
        const past = await fetchPast(this.hass, id, { start: first, end: period.end, counter: kinds[i], aggregate, detail, now, old: (this._oldStatistics ??= new Map()) });
        return past && small ? asPoints(past) : past;
      };
    });
    return { source, key, reads };
  }

  /** Fetch once per (entity, window), then only on the poll tick. `_histToken`
   *  drops a reply that a later request has already superseded — otherwise a
   *  slow answer for the previous entity can land after the new one's. */
  _loadHistory(force = false) {
    if (!this._needsHistory || !this.hass || !this._histEntity) return;
    const { reads, source, key } = this._request;
    if (!force && this._histKey === key) return;
    this._histKey = key;
    clearTimeout(this._histRetry);
    // The history of other settings is not the history of this look.
    if (this._histFor !== undefined && this._histFor !== source) this._hist = this._histFor = undefined;
    const token = (this._histToken = (this._histToken || 0) + 1);
    Promise.all(reads.map((read) => read())).then((answers) => {
      if (token !== this._histToken) return;
      const failed = answers.includes(null);
      // An entity without an answer keeps what it had. The other ones are new.
      if (!this._listed) this._hist = answers[0] ?? this._hist ?? [];
      else this._hist = answers.map((answer, i) => answer ?? this._hist?.[i] ?? (this._variant === "timeline" ? [] : {}));
      this._histFor = source;
      if (failed && this.isConnected) this._histRetry = setTimeout(() => this._pollHistory(), 15_000);
    });
  }

  /** Signed and locale-formatted, so a rise reads as a rise. */
  _fmtSigned(n) {
    return (n >= 0 ? "+" : "") + this._fmtNum(n);
  }

  /** The delta pill: a trend glyph and a number, with the words left to the
   *  author. `delta_label` takes {delta} {delta_pct} {from} {to} {unit}
   *  {hours} {days}, so an install writes "−18% / 24u" or "18% in a day" in
   *  its own language; unset, the pill is just the signed change. */
  _deltaPill(series) {
    if (this.config.show_delta === false) return nothing;
    const d = delta(series);
    if (!d) return nothing;
    const unit = this._unit;
    const vars = {
      delta: this._fmtSigned(d.abs) + (unit ? ` ${unit}` : ""),
      delta_pct: d.pct == null ? "" : `${this._fmtSigned(d.pct)}%`,
      from: this._fmtNum(d.from),
      to: this._fmtNum(d.to),
      unit,
      ...this._lengthTexts(this._histHours),
    };
    const raw = this.config.delta_label;
    const text =
      raw != null && raw !== ""
        ? this._interpolate(this._isTemplate(raw) ? this._resolvedDeltaLabel : raw, null, vars)
        : vars.delta;
    if (text == null || text === "") return nothing;
    const glyph = d.abs > 0 ? "m3of:trending-up" : d.abs < 0 ? "m3of:trending-down" : "m3of:trending-flat";
    return html`<div class="delta-pill">
      <ha-icon icon=${glyph}></ha-icon><span>${text}</span>
    </div>`;
  }

  /**
   * Build one SVG path per unbroken run. The scale spans the whole series so
   * runs share it, and `pad` keeps the stroke's own width inside the box.
   *
   * A flat series has no range to normalise against; it draws down the middle
   * rather than dividing by zero and vanishing.
   */
  _sparkPaths(points, w, h, pad, scale = []) {
    const known = points.filter((p) => p.v != null).map((p) => p.v);
    if (!known.length) return [];
    const lo = Math.min(...scale, ...known);
    const hi = Math.max(...scale, ...known);
    const span = hi - lo;
    const inner = h - 2 * pad;
    const n = points.length;
    const xAt = (i) => (n > 1 ? (i / (n - 1)) * w : w / 2);
    const yAt = (v) => (span === 0 ? pad + inner / 2 : pad + (1 - (v - lo) / span) * inner);

    const out = [];
    for (const run of segments(points)) {
      const idx = run.map((p) => points.indexOf(p));
      let d = "";
      run.forEach((p, k) => {
        d += `${k === 0 ? "M" : " L"}${xAt(idx[k]).toFixed(2)} ${yAt(p.v).toFixed(2)}`;
      });
      // A single-sample run is a dot, not a line: give it a hairline segment
      // so a round linecap actually paints something.
      if (run.length === 1) d += ` L${(xAt(idx[0]) + 0.01).toFixed(2)} ${yAt(run[0].v).toFixed(2)}`;
      const x0 = xAt(idx[0]);
      const x1 = xAt(idx[idx.length - 1]);
      // Each run closes its OWN area to the baseline, so a gap is a gap in the
      // fill too rather than a wedge spanning the outage.
      out.push({ line: d, area: `${d} L${x1.toFixed(2)} ${h} L${x0.toFixed(2)} ${h} Z` });
    }
    return out;
  }

  /* ---- spark, with and without the fill -----------------------------------
     Concept geometry: the hero's area+line is a 340x60 viewBox stretched with
     preserveAspectRatio=none so it bleeds to the card's bottom edge, area at
     14% of the accent, line at 2.5 with round caps, pad 6. The bare line is
     120x26 at stroke 2 — pad 3, which is the same tenth-of-the-height the
     hero's 6-of-60 works out to. */
  _spark(opts) {
    const v = this._num(this._stateObj.state);
    // Without a value, the line of the past hours stays, and the value row has a word.
    const gone = this._isUnavailable(this._stateObj);
    if (v == null && !gone) return this._plain();
    const g = gone ? null : this._gauge();
    const accent = g ? g.accent : this._gaugeAccent(1);
    const series = this._histSeries;
    const now = Date.now();
    const period = this.config.from ? lookPeriod(this.config, now) : { start: now - this._histHours * 3_600_000, end: now };
    const pts = sparkPoints(series, period, this._num(this.config.points) ?? 48);
    const W = opts.area ? 340 : 120;
    const H = opts.area ? 60 : 26;
    const paths = opts.area && this._unit === "%"
      // A filled chart shows an amount: the bottom is empty and the top is full.
      ? this._sparkPaths(pts, W, H, 2, [0, 100])
      : this._sparkPaths(pts, W, H, opts.area ? 6 : 3);
    const display = gone ? "" : this._fmtNum(v);
    const caption = this._graphCaption(this._lengthTexts(this._histHours), g);

    // No history is a first-class layout, not a hole: the tile is simply a
    // value tile, sized by its content, with nothing reserved for a chart
    // that is not coming.
    const chart = paths.length || this._dataPending
      ? html`<svg
          class=${opts.area ? "spark spark-area" : "spark spark-line"}
          viewBox="0 0 ${W} ${H}"
          preserveAspectRatio="none"
          style="--g-accent:${accent}"
        >
          ${opts.area
            ? paths.map((p) => svg`<path class="spark-fill" d=${p.area}></path>`)
            : nothing}
          ${paths.map((p) => svg`<path class="spark-stroke" d=${p.line}></path>`)}
        </svg>`
      : nothing;

    return html`
      <div
        class="rect-tile left gauge spark-tile ${opts.area ? "spark-bleed" : ""} ${this.config.show_value === false ? "bare" : ""} ${paths.length || this._dataPending
          ? "has-spark"
          : ""}"
      >
        <!-- The bled chart goes FIRST so the text paints over it in DOM order,
             rather than needing a z-index to undo a later sibling. -->
        ${opts.area ? chart : nothing}
        <div class="spark-head">
          ${this._header("m3of:show-chart")}
          ${gone ? nothing : this._deltaPill(series.filter((p) => p.t <= period.end))}
        </div>
        ${this.config.show_value === false ? nothing : gone ? html`<div class="value-row past">${t("unavailable", this.hass)}</div>` : this._valueRow({ display, unit: this._unit })}
        ${!opts.area ? chart : nothing}
        ${caption ? html`<div class="gauge-caption">${caption}</div>` : nothing}
      </div>
    `;
  }

  /* ---- detail: headline measurement + history + supporting facts --------
     A generic dashboard summary: the primary entity owns the large value and
     recorder bars; `metrics` supplies up to three independent labelled facts.
     Nothing here knows whether the subject is a car trip, a workout, energy,
     or a machine cycle. */
  _detailMetric(metric, index) {
    const st = metric?.entity ? this.hass?.states?.[metric.entity] : null;
    const numeric = this._num(st?.state);
    const unit = metric?.unit ?? st?.attributes?.unit_of_measurement ?? "";
    const vars = {
      value: numeric == null ? st?.state ?? "" : this._fmtNum(numeric),
      unit,
      state: st ? (this.hass.formatEntityState?.(st) ?? st.state) : "",
      ...this._detailHistoryVars,
    };
    const rawLabel = metric?.label ?? st?.attributes?.friendly_name ?? "";
    const rawValue = metric?.value;
    const label = this._isTemplate(rawLabel) ? this._tplResults?.[`metric_label_${index}`] ?? "" : rawLabel;
    let value;
    if (rawValue != null && rawValue !== "") {
      const resolved = this._isTemplate(rawValue) ? this._tplResults?.[`metric_value_${index}`] ?? "" : rawValue;
      value = this._interpolate(resolved, null, vars);
    } else {
      value = vars.state;
    }
    return { label, value };
  }

  /** One extra value of `detail` or `forecast`. A tap acts on the entity of the value, not on the entity of the tile. */
  _extraValue(className, metric, label, value) {
    const { entity, tap_action: own } = metric;
    const action = own?.action === "none" ? null : own ? { ...own, entity: own.entity ?? entity } : entity ? { action: "more-info", entity } : null;
    const run = (ev) => {
      ev.stopPropagation();
      this._handleAction(action);
    };
    const press = (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      run(ev);
    };
    return html`<div
      class="${className} ${action ? "interactive" : ""}"
      role=${action ? "button" : nothing}
      tabindex=${action ? "0" : nothing}
      @click=${action ? run : nothing}
      @keydown=${action ? press : nothing}
    ><span>${label}</span><strong>${value}</strong></div>`;
  }

  get _detailHistoryVars() {
    const changed = lastDistinctChange(this._histSeries);
    if (changed == null) return { history_changed: "", history_date: "", history_time: "" };
    const date = new Date(changed);
    const locale = this.hass?.locale?.language || globalThis.navigator?.language || "en";
    return {
      history_changed: new Intl.DateTimeFormat(locale, clockOptions(this.hass, {
        day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit",
      })).format(date),
      history_date: new Intl.DateTimeFormat(locale, { day: "2-digit", month: "2-digit" }).format(date),
      history_time: new Intl.DateTimeFormat(locale, clockOptions(this.hass, { hour: "2-digit", minute: "2-digit" })).format(date),
    };
  }

  _configuredMetrics() {
    return configuredMetrics(this.config);
  }

  _detail() {
    const v = this._num(this._stateObj.state);
    if (v == null && !this._hist?.length) return this._plain();
    const days = this._num(this.config.days) ?? 7;
    const buckets = this._dayBuckets(days, this.config.aggregate || "delta");
    const vmax = Math.max(...buckets.map((b) => Math.max(0, b.v)), 0);
    const accent = this._accent || this._gaugeAccent(1);
    const metrics = this._configuredMetrics().slice(0, 3);
    // A counter that only ever grows (lifetime energy, a water meter) charted
    // as a daily difference: the headline is today's amount, the last bar, not
    // the meter reading. "Charged per day: 1412 kWh" answered nothing.
    const cumulative = ["total", "total_increasing"].includes(this._stateObj.attributes?.state_class);
    const midnight = new Date().setHours(0, 0, 0, 0);
    const todayBucket = buckets[buckets.length - 1];
    // A tapped bar takes over the headline with that day's amount and date; it
    // lets go by itself, so a wall tablet never keeps showing last Tuesday.
    const picked = buckets.find((b) => b.t === this._detailDay) ?? null;
    const headline = picked
      ? Math.max(0, picked.v)
      : cumulative && (this.config.aggregate || "delta") === "delta" && todayBucket?.t === midnight
      ? Math.max(0, todayBucket.v)
      : cumulative && v == null && !this._dataPending && (this.config.aggregate || "delta") === "delta"
      ? 0
      : v;
    const locale = this.hass?.locale?.language || "en";
    const dayLabel = (t) => new Date(t).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" });
    // The number of the day is enough for a month or less, and it fits beside the number.
    const shortDay = (t) => (days > 28 ? dayLabel(t) : new Date(t).toLocaleDateString(locale, { weekday: "short", day: "numeric" }));
    const head = this._scaled(headline);
    const pickDay = (ev, b) => {
      ev.stopPropagation();
      clearTimeout(this._detailDayTimer);
      this._detailDay = this._detailDay === b.t ? null : b.t;
      if (this._detailDay != null) this._detailDayTimer = setTimeout(() => { this._detailDay = null; }, 10000);
    };
    return html`
      <div class="detail-card">
        <div class="detail-top">
          <div class="detail-primary">
            ${this._header("m3o:analytics")}
            ${this._gaugeValueLine({ display: cumulative && this._dataPending ? BLANK : headline == null ? "-" : head.fmt(headline), unit: cumulative && this._dataPending ? BLANK : picked ? [head.unit, shortDay(picked.t)].filter(Boolean).join(" · ") : head.unit })}
          </div>
          ${buckets.length
            ? html`<div class="detail-bars ${this._dataPending ? "first-load" : ""}" style="--g-accent:${accent}">
                ${fillDays(buckets, { days }).map((b) => {
                  if (b.v == null) return html`<s></s>`;
                  const val = Math.max(0, b.v);
                  const h = val <= 0 || vmax <= 0 ? 8 : Math.max(8, (val / vmax) * 52);
                  const on = picked ? b === picked : b === todayBucket;
                  return html`<i
                    class=${on ? "current" : ""}
                    role="button"
                    tabindex="0"
                    aria-pressed=${b === picked ? "true" : "false"}
                    aria-label=${`${dayLabel(b.t)}: ${this._scaled(val).fmt(val)} ${this._scaled(val).unit}`}
                    style="height:${h.toFixed(1)}px"
                    @click=${(ev) => pickDay(ev, b)}
                    @keydown=${(ev) => {
                      if (ev.key !== "Enter" && ev.key !== " ") return;
                      ev.preventDefault();
                      pickDay(ev, b);
                    }}
                  ></i>`;
                })}
              </div>`
            : nothing}
        </div>
        ${metrics.length
          ? html`<div class="detail-metrics">
              ${metrics.map((metric, i) => {
                const m = this._detailMetric(metric, i);
                return this._extraValue("detail-metric", metric, m.label, m.value);
              })}
            </div>`
          : nothing}
      </div>
    `;
  }

  /* ---- progress summary: ring + authored headline/copy ------------------
     The entity supplies a generic bounded measurement. Authors decide what
     the headline, explanation and footer say, using the normal gauge
     placeholders or Jinja. */
  _progressSummary() {
    const g = this._gauge();
    if (!g) return this._plain();
    const headlineRaw = this.config.headline;
    const headline = headlineRaw
      ? this._interpolate(this._isTemplate(headlineRaw) ? this._resolvedHeadline ?? "" : headlineRaw, g)
      : this._fmtState();
    const captionRaw = this.config.caption;
    const caption = captionRaw
      ? this._interpolate(this._isTemplate(captionRaw) ? this._resolvedCaption ?? "" : captionRaw, g)
      : "";
    const footerRaw = this.config.footer;
    const footer = footerRaw
      ? this._interpolate(this._isTemplate(footerRaw) ? this._resolvedFooter ?? "" : footerRaw, g)
      : "";
    const pct = g.frac * 100;
    return html`
      <div class="progress-summary">
        <div class="progress-summary-main">
          <svg class="ring progress-ring" viewBox="0 0 44 44" style="--g-accent:${g.accent}">
            <circle class="ring-track" cx="22" cy="22" r="19"></circle>
            ${pct > 0.5
              ? svg`<circle class="ring-arc" cx="22" cy="22" r="19" pathLength="100"
                  stroke-dasharray=${`${pct.toFixed(3)} 100`}></circle>`
              : nothing}
          </svg>
          <div class="progress-summary-copy">
            ${this._header("m3o:build")}
            <div class="progress-headline">${headline}</div>
            ${caption ? html`<div class="progress-caption">${caption}</div>` : nothing}
          </div>
        </div>
        ${footer
          ? html`<div class="progress-footer"><ha-icon icon=${this.config.footer_icon || "m3of:trending-up"}></ha-icon>${footer}</div>`
          : nothing}
      </div>
    `;
  }

  /* ---- weekbars ----------------------------------------------------------
     Seven bars in a 34px row, gap 4, height max(6, v/vmax*34), so an idle day
     is a visible stub. `color_today_only`: the last bar has the full accent
     and the other ones 32% of it. Without it, each day with a value has the
     full accent, in a row of 32px with gap 3.

     A bar with NO DATA is not drawn at all, so an out-of-retention day is
     absent while an idle day is a stub. Those are different facts and the row
     says which is which. */
  _bucketBars() {
    const { config } = this;
    const list = this._listed ? this._chartData : null;
    const buckets = list
      ? list.slots.flatMap(({ t, values: [v] }) => (v == null ? [] : [{ t, v }]))
      : this._dayBuckets(this._num(config.days) ?? SPARK_DEFAULT_DAYS, config.aggregate || "delta");
    const today = config.color_today_only !== false;
    const g = this._gauge();
    const accent = g ? g.accent : this._gaugeAccent(1);
    const vmax = Math.max(...buckets.map((b) => Math.max(0, b.v)), 0);
    const H = today ? 34 : 32;

    const row = buckets.length
      ? html`<div class="${today ? "weekbars" : "ticks"} ${this._dataPending ? "first-load" : ""}" style="--g-accent:${accent}">
          ${buckets.map((b, i) => {
            const val = Math.max(0, b.v);
            const zero = val <= 0;
            // 6px floor from the concept: an empty bucket must still be
            // visible, or "nothing happened" looks like "no bar drawn".
            const h = zero || vmax <= 0 ? 6 : Math.max(6, (val / vmax) * H);
            const cls = today ? (i === buckets.length - 1 ? "current" : "past") : zero ? "stub" : "on";
            return html`<i class=${cls} style="height:${h.toFixed(1)}px"></i>`;
          })}
        </div>`
      : nothing;

    const hours = list ? (list.period.end - list.period.start) / 3_600_000 : this._histHours;
    const capVars = {
      value: this._fmtNum(this._num(this._stateObj.state)),
      unit: this._unit,
      ...this._lengthTexts(hours),
      // `days` describes the bars, not the potentially wider summary fetch.
      ...(!list && { days: String(Math.round(this._num(config.days) ?? SPARK_DEFAULT_DAYS)) }),
      buckets: String(buckets.length),
      ...this._monthTexts(list ? list.sensors[0].points : this._histSeries),
    };
    const caption = this._graphCaption(capVars, g);

    if (config.show_value === false) {
      // No big number: this tile is about the pattern, not the current reading.
      return html`
        <div class="event-row">
          ${this._barsTitle}
          ${row}
          ${caption ? html`<div class="gauge-caption">${caption}</div>` : nothing}
        </div>
      `;
    }

    const v = this._num(this._stateObj.state);
    return html`
      <div class="rect-tile left gauge">
        ${this._header("m3of:bar-chart")}
        <div class="gauge-main">
          ${v != null ? this._gaugeValueLine({ display: this._fmtNum(v), unit: this._unit }) : nothing}
          ${row}
          ${caption ? html`<div class="gauge-caption">${caption}</div>` : nothing}
        </div>
      </div>
    `;
  }

  get _barsTitle() {
    return this.config.show_icon === false ? html`<div class="event-title">${this._name}</div>` : this._header("m3of:bar-chart");
  }

  /** A starting hint only — the dashboard owns layout. Every variant is built
   *  to read at 6 and at 12 columns; the two ROW presentations start wide
   *  because squeezing a row into a third of the grid wastes it. */
  getGridOptions() {
    const bars = this._variant === "weekbars" && this.config.show_value === false;
    const line = this._variant === "spark" && this.config.fill !== false;
    if (isParts(this.config) && this.config.show_names === false) return { columns: 6, rows: "auto", min_columns: 4 };
    if (bars || this._items.length > 1 || ["detail", "progress_summary", "zones", "forecast", "lines", "columns", "timeline"].includes(this._variant)) {
      return { columns: 12, rows: "auto", min_columns: 6 };
    }
    if (line) return { columns: 12, rows: "auto", min_columns: 4 };
    return { columns: 4, rows: "auto", min_columns: 3, min_rows: 2 };
  }

  getCardSize() {
    return 3;
  }
}

customElements.define("materia-glance-tile", MateriaGlanceTile);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-glance-tile",
  name: "Materia Glance Tile",
  description: "Expressive view-only sensor tile — percent fill, thermometer, power bars, spinning pump star, and a graceful fallback.",
  preview: true,
});
