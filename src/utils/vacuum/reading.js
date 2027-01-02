import { explainConsumable, explainError, isNoError } from "./explanations.js";
import { fetchLastCleanEnd } from "./last-clean.js";
import { CAPABILITY_EXCLUDE, CAPABILITY_KEYS, CONSUMABLE_KEYS, NO_PROGRESS, profileFor } from "./profiles.js";
import { t } from "../i18n.js";

const isUnavailable = (st) => !st || st.state === "unavailable" || st.state === "unknown";

/**
 * What a robot vacuum does now, for each card that shows one.
 *
 *  - A robot works unless its state is in a short list of states without work. There are
 *    too many states with work to list them.
 *  - The time left comes from the time that the clean took until now and its progress.
 *  - The entities come from the device of the vacuum, by a part of their name. So one
 *    reading works for several brands. Each entity can also be in the config.
 *
 * `onChange` runs when the history has an answer.
 */
export class VacuumReading {
  constructor(config, onChange) {
    this.config = { brand: "roborock", ...config };
    this.onChange = onChange;
    this._discovered = null;
    this._cleanEnd = null;
    this._cleanEndFor = null;
    this._seenState = null;
  }

  /** The install's own "last clean finished" moment in ms, when it has one. */
  get _ownLastClean() {
    const raw = this._stateOf(this._caps.last_clean);
    if (!raw) return null;
    const ms = new Date(raw).getTime();
    return Number.isNaN(ms) ? null : ms;
  }

  /**
   * Keep a "last cleaned" moment for installs that offer none. Ecovacs has a
   * last-job event that may never fire, so the robot's own recorded states
   * are read once, and every clean seen ending while the card is open is
   * noted as it happens.
   */
  track() {
    const id = this.config?.entity;
    if (!id) return;
    const state = this._stateObj?.state;
    if (this._seenState === "cleaning" && state && state !== "cleaning") this._cleanEnd = Date.now();
    this._seenState = state ?? null;
    if (!state || this._cleanEndFor === id || !this.hass?.connection) return;
    if (this._ownLastClean != null) return;
    this._cleanEndFor = id;
    fetchLastCleanEnd(this.hass, id).then((end) => {
      if (this.config?.entity !== id || end == null) return;
      if (this._cleanEnd == null || end > this._cleanEnd) {
        this._cleanEnd = end;
        this.onChange?.();
      }
    });
  }

  get _profile() {
    return profileFor(this.config.brand);
  }

  get _stateObj() {
    return this.hass?.states[this.config.entity];
  }

  /** Entity ids belonging to the same MACHINE as the vacuum.
   *
   *  Device scoping alone is not enough: the Qrevo Pro registers its dock as
   *  a SECOND device with via_device unset, so everything on it — dock error,
   *  mop drying, both water boxes, two consumables and their reset buttons —
   *  was invisible to discovery. The frontend's slim entity registry doesn't
   *  reliably expose config_entry_id to group by, so the dock is picked up by
   *  the vacuum's own object-id prefix (sensor.roborock_qrevo_pro_dock_* for
   *  vacuum.roborock_qrevo_pro), which holds across brands and both installs.
   *  Known edge: a fleet whose ids prefix each other (a "qrevo" AND a
   *  "qrevo_pro") would cross-match; explicit *_entity config remains the
   *  escape hatch, as ever. */
  _siblings() {
    const reg = this.hass?.entities?.[this.config.entity];
    if (!reg) return [];
    const devId = reg.device_id;
    const root = this.config.entity.split(".")[1] + "_";
    return Object.values(this.hass.entities)
      .filter((e) =>
        !e.disabled_by && !e.hidden_by &&
        ((devId && e.device_id === devId) || e.entity_id.split(".")[1].startsWith(root)))
      .map((e) => e.entity_id);
  }

  /** Resolve every capability once per config/hass-device change. */
  get _caps() {
    if (this._discovered) return this._discovered;
    const sibs = this._siblings();
    // Never CACHE an empty discovery: if this runs before hass.entities has
    // the vacuum's device, an all-null capability set would stick until the
    // next config edit — no battery, no progress, no alerts. Recompute until
    // the registry answers. (Explicit config still resolves below.)
    const cacheable = sibs.length > 0;
    const pick = (keys, domains, exclude = []) => {
      for (const key of keys) {
        // Domain order is significant. Roborock replaced its deprecated mop
        // drying binary sensor with a controllable switch, so that switch must
        // win while both entities coexist during Home Assistant's transition
        // period. Other capabilities continue to prefer ordinary sensors.
        for (const domain of domains ?? [null]) {
          const hit = sibs.find((id) => {
            if (domain && id.split(".")[0] !== domain) return false;
            if (exclude.some((x) => id.split(".")[1].includes(x))) return false;
            return id.split(".")[1].endsWith(key) || id.split(".")[1].includes(key);
          });
          if (hit) return hit;
        }
      }
      return null;
    };

    const caps = {};
    for (const [cap, keys] of Object.entries(CAPABILITY_KEYS)) {
      // Explicit config always wins over discovery.
      let explicit = this.config[`${cap}_entity`];
      if (cap === "mop_drying" && explicit?.startsWith("binary_sensor.")) {
        // HA 2026.9 deprecates binary_sensor.*_mop_drying in favour of an
        // identically named switch. Transparently follow that replacement for
        // already-saved cards, without inventing a Roborock-specific entity id.
        const replacement = `switch.${explicit.slice("binary_sensor.".length)}`;
        if (this.hass?.states[replacement] || sibs.includes(replacement)) explicit = replacement;
      }
      // The core Ecovacs integration reports the last job as an event entity,
      // whose state is the moment the job ended.
      const domains = cap === "mop_drying"
        ? ["switch", "binary_sensor", "sensor"]
        : cap === "last_clean"
        ? ["sensor", "event", "binary_sensor"]
        : ["sensor", "binary_sensor"];
      caps[cap] = explicit ?? pick(keys, domains, CAPABILITY_EXCLUDE[cap]);
    }
    caps.consumables = this.config.consumable_entities
      ?? sibs.filter((id) => id.startsWith("sensor.") && CONSUMABLE_KEYS.some((k) => id.includes(k)));
    if (cacheable) this._discovered = caps;
    return caps;
  }

  _num(v) {
    if (v == null || v === "" || v === "unknown" || v === "unavailable") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  _stateOf(id) {
    if (!id) return null;
    const st = this.hass?.states[id];
    return st && !isUnavailable(st) ? st.state : null;
  }

  _numOf(id) {
    return this._num(this._stateOf(id));
  }

  get _idleStates() {
    return (this.config.idle_states ?? this._profile.idle_states).map((s) => String(s).toLowerCase());
  }

  /** Working = NOT idle. See the class note on why this is negated. */
  get working() {
    const st = this._stateObj;
    if (!st || isUnavailable(st)) return false;
    // Prefer the richer status sensor when present; fall back to the vacuum.
    const s = String(this._stateOf(this._caps.status) ?? st.state).toLowerCase();
    return !this._idleStates.includes(s);
  }

  get _drying() {
    return this._stateOf(this._caps.mop_drying) === "on";
  }

  /** States that are BUSY but have no completion figure.
   *
   *  `_working` is defined by negation, which is right for "is it doing
   *  something" but wrong for "how far through the job is it". Returning home,
   *  emptying the bin and washing or drying the mop are all work, and Roborock
   *  reports progress 0 during them — so the headline read a confident "0% done"
   *  while the machine was on its way back to the dock. Matched on keywords
   *  rather than an enumerated list, for the same reason the idle set is: the
   *  Qrevo alone reports 40-odd statuses.
   *
   *  `wash` and `dry` deliberately come BEFORE any mop matching, or
   *  going_to_wash_the_mop would look like mopping. */
  get _hasProgress() {
    const s = String(this._stateOf(this._caps.status) ?? this._stateObj?.state ?? "").toLowerCase();
    const skip = this.config.no_progress_states ?? NO_PROGRESS;
    return !skip.some((w) => s.includes(String(w).toLowerCase()));
  }

  /** Minutes remaining, derived from elapsed time and percent complete.
   *
   *  The elapsed reading is UNIT-AWARE. It used to guess — "minutes on Roborock,
   *  seconds if it looks too large (>600)" — and the Qrevo reports SECONDS, so a
   *  131s run was read as 131 minutes and the card promised "about 736 min left".
   *  The unit is on the sensor; there is no need to infer it. Same normalisation
   *  the consumables already do.
   *
   *  Unknown unit falls back to seconds, which is what every duration sensor seen
   *  on these devices actually reports. */
  get _minutesLeft() {
    const p = this._numOf(this._caps.progress);
    if (p == null || p <= 0 || p >= 100) return null;

    const id = this._caps.cleaning_time;
    const elapsed = this._numOf(id);
    if (elapsed == null || elapsed <= 0) return null;

    const unit = String(this.hass?.states[id]?.attributes?.unit_of_measurement ?? "").toLowerCase();
    const TO_MIN = { s: 1 / 60, sec: 1 / 60, secs: 1 / 60, seconds: 1 / 60, min: 1, mins: 1, minutes: 1, h: 60, hr: 60, hours: 60 };
    const mins = elapsed * (TO_MIN[unit] ?? 1 / 60);

    const left = Math.round((mins * (100 - p)) / p);
    // Very early in a run the extrapolation is mostly noise; a 6% sample can
    // imply anything. Better to say nothing than to state a wrong number
    // confidently.
    const floor = this.config.eta_min_progress ?? 5;
    if (p < floor) return null;
    return Math.max(1, left);
  }

  _pretty(s) {
    if (s == null) return null;
    const t = String(s).replace(/[_-]+/g, " ").trim();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /** The reset button that clears a given consumable, if the device has one.
   *
   *  Roborock exposes button.*_reset_sensor_consumable and friends; Ecovacs
   *  button.*_reset_filter_lifespan. Paired by part keyword so both work.
   *  Order matters: the specific two-word parts must be tested before anything
   *  that could substring-match them. */
  _resetButtonFor(consumableId) {
    // Specific parts first: "filter" and "mop" are substrings of the Ecovacs
    // dust_container_filter / mop_washing_tray / round_mop, and the bare
    // cleaning_solution is a substring of heavy_duty_cleaning_solution.
    const PARTS = [
      "heavy_duty_cleaning_solution", "cleaning_solution", "dust_container_filter", "dust_bag", "dust_bucket",
      "mop_washing_tray", "round_mop", "unit_care",
      "main_brush", "side_brush", "maintenance_brush", "strainer", "filter", "sensor", "mop",
    ];
    const part = PARTS.find((pt) => consumableId.includes(pt));
    if (!part) return null;
    return this._siblings().find(
      (id) => id.startsWith("button.") && id.includes("reset") && id.includes(part)
    ) ?? null;
  }

  /** Consumables due soon.
   *
   *  Duration sensors are unit-aware: Roborock reports SECONDS, so a bare
   *  "<= 0" rule left a strainer sitting at 60s silent when it was plainly due.
   *  Everything is normalised to hours and compared against one window.
   *  Percentage lifespans (Ecovacs) use their own threshold. */
  /** "Due now", "3 h left" or "4 % left" for a consumable counter. */
  _leftText(id) {
    const v = this._numOf(id);
    if (v == null) return null;
    const unit = String(this.hass.states[id]?.attributes?.unit_of_measurement ?? "").toLowerCase();
    if (unit === "%") return v <= 0 ? t("vh_due_now", this.hass) : t("vh_pct_left", this.hass, { n: Math.round(v) });
    const TO_HOURS = { s: 1 / 3600, sec: 1 / 3600, seconds: 1 / 3600, min: 1 / 60, minutes: 1 / 60, h: 1, hours: 1, d: 24 };
    const h = v * (TO_HOURS[unit] ?? 1);
    return h < 0.5 ? t("vh_due_now", this.hass) : t("vh_hours_left", this.hass, { n: Math.round(h) });
  }

  _lowConsumables() {
    const hoursLimit = this.config.consumable_hours ?? 1;
    const pctLimit = this.config.consumable_percent ?? 5;
    const TO_HOURS = { s: 1 / 3600, sec: 1 / 3600, seconds: 1 / 3600, min: 1 / 60, minutes: 1 / 60, h: 1, hours: 1, d: 24 };
    return (this._caps.consumables || []).filter((id) => {
      const v = this._numOf(id);
      if (v == null) return false;
      const unit = String(this.hass.states[id]?.attributes?.unit_of_measurement ?? "").toLowerCase();
      if (unit === "%") return v <= pctLimit;
      const factor = TO_HOURS[unit] ?? 1;
      return v * factor <= hoursLimit;
    });
  }

  /** The words for what the robot does: { title, room, left, secondary, drying }. `secondary` is one
   *  line with the rest, for a card that has only the title and that line. */
  get status() {
    const c = this._caps;
    const source = this.hass.states[c.status] ?? this._stateObj;
    const raw = this._stateOf(c.status) ?? this._stateObj.state;
    const shown = this.hass.formatEntityState?.(source);
    // Home Assistant has no words for some states: then the state itself, without its underscores.
    let title = shown && shown !== raw && this._stateOf(c.status) ? shown : this._pretty(raw);

    // A full battery is not charging, whatever the sensor says. Only for a state about
    // charging or the dock: a robot that is paused at 100% is not in the dock.
    const working = this.working;
    if (!working && /charg|dock/.test(String(raw).toLowerCase()) && this.battery >= 100) {
      title = t("vh_docked", this.hass);
    }
    const room = working && !this._pausing ? this._stateOf(c.room) : null;
    const mins = working ? this._minutesLeft : null;
    const left = mins == null ? null : t("vh_min_left", this.hass, { mins });
    let secondary = [room && this._pretty(room), left].filter(Boolean).join(" - ") || null;
    const drying = !working && !!this._drying;
    if (drying) secondary = t("vh_drying", this.hass);
    else if (!working) {
      const last = this._ownLastClean ?? this._cleanEnd;
      if (last != null) {
        const ago = Math.round((Date.now() - last) / 60000);
        const rel = ago < 60
          ? t("unit_min", this.hass, { n: Math.max(1, ago) })
          : ago < 1440
          ? t("unit_hours", this.hass, { n: Math.round(ago / 60) })
          : t("unit_days", this.hass, { n: Math.round(ago / 1440) });
        secondary = t("vh_last_cleaned", this.hass, { rel });
      }
    }
    return { title, room: room && this._hasProgress ? this._pretty(room) : null, left, secondary, drying };
  }

  get battery() {
    return this._numOf(this._caps.battery);
  }

  get batteryEntity() {
    return this._caps.battery;
  }

  get progressEntity() {
    return this._caps.progress;
  }

  /** How far the clean is, in percent, or null while the robot has no useful figure. */
  get progress() {
    const progress = this._numOf(this._caps.progress);
    return progress != null && this._hasProgress && (this.working || this._pausing) ? Math.round(progress) : null;
  }

  get _pausing() {
    return this._stateObj?.state === "paused";
  }

  /** What is wrong, the worst first. */
  get alerts() {
    const c = this._caps;
    const err = (id, icon, label) => {
      const v = this._stateOf(id);
      if (v == null || isNoError(v)) return null;
      // Say what to DO. An unmatched code still shows its raw value rather than
      // being hidden, so anything unknown stays visible and reportable.
      const how = explainError(v, this.hass.locale?.language, this.hass.states[id]?.attributes?.description);
      return {
        icon,
        text: how ? `${label}: ${how}` : `${label}: ${this._pretty(v)}`,
        short: how ?? this._pretty(v),
        severity: "error",
        entity: id,
      };
    };
    const flag = (id, icon, text, severity) =>
      this._stateOf(id) === "on" ? { icon, text, severity, entity: id } : null;

    const list = [
      err(c.error, "mdi:robot-vacuum-alert", t("vh_vacuum_error", this.hass)),
      err(c.dock_error, "mdi:home-alert-outline", t("vh_dock_error", this.hass)),
      flag(c.water_shortage, "mdi:water-alert-outline", t("vh_water_shortage", this.hass), "error"),
      flag(c.clean_water, "mdi:water-outline", t("vh_clean_water_refill", this.hass), "warning"),
      flag(c.dirty_water, "mdi:water-off-outline", t("vh_dirty_water_empty", this.hass), "warning"),
      ...this._lowConsumables().map((id) => ({
        icon: "mdi:wrench-outline",
        text: explainConsumable(id, this.hass.locale?.language)
          ?? t("vh_needs_attention", this.hass, { name: this.hass.states[id]?.attributes?.friendly_name ?? id }),
        severity: "warning",
        entity: id,
        detail: this._leftText(id),
        // Once you've done the chore, clearing the counter is the next thing
        // you want — so offer it inline rather than sending you to the device.
        reset: this._resetButtonFor(id),
      })),
    ].filter(Boolean);
    return list;
  }
}
