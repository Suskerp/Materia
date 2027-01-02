import { LitElement, html, nothing } from "lit";
import { openLayer } from "../../utils/back.js";
import { hassChanged } from "../../utils/hass-gate.js";
import { t } from "../../utils/i18n.js";
import { loadEditors } from "../../utils/load-editors.js";
import { DAYS, clone, minutes, validateBlock, applyPreset, presetDayBlocks } from "./model.js";
import { DAY, STEP, copyDay, daysOfPeriod, newPeriod, freeTime, nowAndNext, periodBefore, periodsOf, putPeriod, removePeriod, samePeriod, wayOut } from "./week.js";
import { entityId, memberName, memberIcon, domainOf, cleanSettings, validateSettings, periodActions, actionData, defaultSettings, settingsSchema, roommindArea, groupBackend, runBy } from "./targets.js";
import { planPreset, presetWeek, blockPeriod } from "./presets.js";
import { homePlanWeeks, saveScheduleBatch } from "./plans.js";
import { dayIndex, nowMinutes, planMatchesDay, hhmm } from "./view-model.js";
import { hasScheduler, syncScheduler } from "./runner.js";
import { renderSettings, choiceGroup, stepRow } from "./controls.js";
import { HeldDay, miniSegments, renderDay, tappedPeriod } from "./timeline.js";
import { styles } from "./styles.js";
import { MOTION } from "../../utils/motion.js";
import { lockScroll, unlockScroll } from "../../utils/scroll-lock.js";
import { PressController } from "../../utils/press.js";
import { walk } from "../../utils/overflow.js";
import { openSheet } from "../../primitives/sheet.js";
import "../../elements/button-group/index.js";
import { formatNumber } from "../../utils/locale.js";

/**
 * Weekly scheduler (materia-weekly-scheduler): a week of periods for any group of devices,
 * stored in a `schedule` helper of Home Assistant.
 *
 * The main screen is one day as a vertical time line (timeline.js), with the seven days above it.
 * A card with more groups starts with an overview, and opens a group in a full screen.
 * These open in a sheet, or beside the day on a wide card, so that the day stays in view:
 *   - a period
 *   - a copy of a day
 *   - the presets
 *   - the plans
 *
 * The card only sets the schedule. `run_by` of the group says who carries it out:
 *   scheduler  the Scheduler component (runner.js), the default when it is installed
 *   other      whatever reads the helper: RoomMind, an automation
 */

/** Devices that a period switches on, and that go off again at its end by default. */
const ONOFF = new Set(["light", "switch", "input_boolean", "fan", "humidifier"]);
/** From this width, the editor stands beside the day. */
const WIDE = 720;
const WEEKDAYS = [0, 1, 2, 3, 4], WEEKEND = [5, 6], ALL = [0, 1, 2, 3, 4, 5, 6];
/** The height of the small bar of a day, as in styles.js. */
const MINI = 40;
const withoutBreak = (text) => text.replace(/ /g, "\u00a0");

class MateriaWeeklyScheduler extends LitElement {
  /** A sheet gives this card more width on a large screen. */
  static wideInSheet = true;

  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".tool, .button, .group, .choice-item, .device-head, .step, .days > button, .free, .period, .close");

  static properties = {
    // `set hass` below decides about updates. The accessor of Lit would update for each new hass.
    hass: { attribute: false, noAccessor: true },
    config: { state: true },
    /** Edit a preset instead of a helper: { group, periods }. Fires "periods-changed". One day, no week. */
    pattern: { attribute: false },
    _room: { state: true },
    _day: { state: true },
    _overview: { state: true },
    _schedules: { state: true },
    _roommind: { state: true },
    _sheet: { state: true },
    _busy: { state: true },
    _failed: { state: true },
    _tick: { state: true },
    _snackbar: { state: true },
    _drag: { state: true },
    /** The dragged period and its week, until the schedule in Home Assistant has them. */
    _pending: { state: true },
    _wide: { state: true },
    /** The period that a long press selected, so that its handles show. */
    _picked: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-weekly-scheduler-editor");
  }

  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    const entity = ids.find((id) => id.startsWith("climate.")) || "";
    return { groups: [{ name: t("ws_group", hass), members: entity ? [{ entity }] : [], schedule: ids.find((id) => id.startsWith("schedule.")) || "" }] };
  }

  setConfig(config) {
    const groups = config.groups || config.rooms;
    if (!Array.isArray(groups) || !groups.length) throw new Error("Weekly scheduler: add at least one schedule group.");
    for (const group of groups) {
      const ids = (group.members || []).map(entityId).filter(Boolean);
      if (new Set(ids).size !== ids.length) throw new Error("Each entity can appear only once in a schedule group.");
    }
    const rooms = groups.map((group) => {
      const members = (group.members || (group.climate ? [{ entity: group.climate }] : [])).filter((m) => entityId(m));
      const backend = groupBackend(group, members);
      return { ...group, backend, run_by: runBy(group, members), roommind_area: (backend && roommindArea(members)) || undefined, members: members.map((m) => ({ ...m, backend })) };
    });
    this.config = { ...config, rooms };
    this._room = Math.min(this._room ?? 0, rooms.length - 1);
    this._day ??= config.start_day ?? dayIndex();
    this._overview ??= rooms.length > 1;
    if (rooms.length === 1) this._overview = false;
    if (this.hass) this._load();
  }

  set hass(value) {
    const previous = this._hass;
    this._hass = value;
    this._groupSheet?.setHass(value);
    if (this._detail) this._detail.hass = value;
    if (!this._schedules && !this._failed && this.config) this._load();
    const used = new Set(this.config?.rooms.flatMap((g) => [g.schedule, ...g.members.map(entityId)]));
    if (this.config && hassChanged(previous, value, used)) {
      if (this.config.rooms.some((g) => previous?.states?.[g.schedule]?.last_updated !== value?.states?.[g.schedule]?.last_updated)) this._load();
      this.requestUpdate();
    }
  }
  get hass() { return this._hass; }

  willUpdate(changed) {
    if (changed.has("pattern") && this.pattern) {
      const { name, icon, members, climate, run_by, mode } = this.pattern.group;
      const config = { groups: [{ name, icon, members, climate, run_by, mode, schedule: "schedule.pattern" }] };
      const key = JSON.stringify(config);
      if (key !== this._patternKey) { this._patternKey = key; this.setConfig(config); }
      this._day = 0;
      this._schedules = [{ id: "pattern", ...presetWeek(this.pattern) }];
    }
    // A wide card always has something beside the day.
    if (this._wide && !this._sheet && this._schedules && !this._failed) this._sheet = this._firstSheet();
    else if (!this._wide && this._sheet?.auto) this._sheet = null;
  }

  connectedCallback() {
    super.connectedCallback();
    // The now line and the texts with a time follow the clock.
    this._timer = setInterval(() => { this._tick = Date.now(); }, 60000);
    for (let at = this; at; at = at.parentNode ?? at.host) if (at.localName === "materia-sheet") this._host = at;
    this._sizes ??= new ResizeObserver(([entry]) => { this._wide = !this.pattern && entry.contentRect.width >= WIDE; });
    this._sizes.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._timer);
    clearTimeout(this._snackTimer);
    this._sizes?.disconnect();
    this._dayCancel();
    this._closeLayer?.();
    this._groupSheet?.close();
    this._groupSheet = null;
    unlockScroll(this);
  }

  updated(changed) {
    super.updated(changed);
    if (!this._sheet || this._wide) unlockScroll(this);
    const snack = changed.has("_snackbar") && this._snackbar && this.renderRoot.querySelector(".snackbar");
    // In the top layer, so that it is above each sheet, and fixed to the screen also inside one.
    if (snack?.showPopover && !snack.matches(":popover-open")) snack.showPopover();
    if (snack?.getBoundingClientRect) this._placeSnack(snack);
  }

  /** Puts the message above the buttons at the bottom of the card when it would cover them. */
  _placeSnack(snack) {
    snack.style.bottom = "";
    const own = snack.getBoundingClientRect();
    const covered = [...this.renderRoot.querySelectorAll(".actions .tool")]
      .map((button) => button.getBoundingClientRect())
      .filter((at) => at.width && at.left < own.right && at.right > own.left && at.top < own.bottom + 8 && at.bottom > own.top - 8);
    if (covered.length) snack.style.bottom = `${window.innerHeight - Math.min(...covered.map((at) => at.top)) + 8}px`;
  }

  getCardSize() { return this._overview ? 2 + (this.config?.rooms.length || 1) * 2 : 12; }
  getGridOptions() { return { columns: 12, min_columns: 7 }; }

  /* ------------------------------------------------------------ facts */

  _label(key, vars) { return t(`ws_${key}`, this.hass, vars); }
  get _unit() { return this.hass?.config?.unit_system?.temperature || "°C"; }
  get _group() { return this.config.rooms[this._room]; }
  get _members() { return this._group.members; }
  _schedule(group = this._group) { return this._lookup[group.schedule]; }
  get _lookup() { return Object.fromEntries((this._schedules || []).map((s) => [`schedule.${s.id}`, s])); }
  _days(style = "short") {
    const f = new Intl.DateTimeFormat(this.hass?.locale?.language || "en", { weekday: style });
    return DAYS.map((_, i) => f.format(new Date(2024, 0, i + 1)));
  }
  _periods(group = this._group, day = this._day, week = this._schedule(group)) { return periodsOf(week, day, !this.pattern); }
  /** A RoomMind thermostat: its periods are only a temperature. */
  _isSetpoint(group = this._group) { return group.backend === "setpoint"; }
  /** Whether the Scheduler component carries this group out. */
  _byScheduler(group) { return group.run_by === "scheduler" && hasScheduler(this.hass); }

  /** The devices of a group that do not answer. */
  _silent(group) { return group.members.filter((m) => this.hass?.states?.[entityId(m)]?.state === "unavailable"); }

  _actions(period, group = this._group) {
    return periodActions(period, group.members, this.hass).map((a, i) =>
      this._isSetpoint(group) ? { entity: a.entity, start: cleanSettings(group.members[i], a.start), end: {} } : a);
  }

  /** A setting in one or two words: "20.5 °C", "40 %", "Off". Empty for "no change". */
  _brief(member, settings) {
    if (!settings || !Object.keys(settings).length) return "";
    const number = (n) => formatNumber(Number(n), this.hass), degrees = (n) => `${number(n)}\u00a0${this._unit}`;
    if (settings.hvac_mode === "off" || settings.state === "off") return this._label("off");
    if (settings.target_temp_low != null) return `${number(settings.target_temp_low)}–${degrees(settings.target_temp_high)}`;
    const mode = settings.hvac_mode && settings.hvac_mode !== "heat" ? this._label(`mode_${settings.hvac_mode}`) : "";
    if (settings.temperature != null) return [mode, degrees(settings.temperature)].filter(Boolean).join(" ");
    if (settings.hvac_mode) return this._label(`mode_${settings.hvac_mode}`);
    const share = settings.humidity ?? settings.brightness_pct ?? settings.percentage;
    if (share != null) return `${number(share)}\u00a0%`;
    if (settings.value != null) return number(settings.value);
    if (settings.option != null) return settings.option;
    return settings.action ? memberName(member, this.hass) : this._label("on");
  }

  /** All settings of a device, for its row in the editor. */
  _full(member, settings) {
    const brief = this._brief(member, settings);
    if (settings?.state === "off" || settings?.hvac_mode === "off") return brief;
    return [brief, settings?.color_temp_kelvin && `${formatNumber(settings.color_temp_kelvin, this.hass)}\u00a0K`, settings?.mode?.replace(/^./, (c) => c.toUpperCase())].filter(Boolean).join(" · ");
  }

  /** What a group of devices does, in one value. A thermostat counts first. */
  _groupValue(group, settings) {
    if (group.members.length === 1) return this._brief(group.members[0], settings[0]);
    const at = group.members.findIndex((m, i) => domainOf(m) === "climate" && Object.keys(settings[i] || {}).length);
    if (at >= 0) return this._brief(group.members[at], settings[at]);
    const set = settings.filter((s) => Object.keys(s || {}).length);
    return set.length ? this._label(set.every((s) => s.state === "off") ? "off" : "on") : "";
  }
  _value(period, group = this._group) { return this._groupValue(group, this._actions(period, group).map((a) => a.start)); }

  /** What counts after `period`: the eco temperature of RoomMind, or what the devices do at its end. */
  _rest(period, group = this._group) {
    if (this._isSetpoint(group)) {
      if (this.pattern) return "";
      const room = this._roommind?.[group.roommind_area];
      const eco = room?.eco_heat ?? room?.eco_temp ?? group.eco_temperature;
      return eco != null ? `${formatNumber(Number(eco), this.hass)}\u00a0${this._unit}` : "";
    }
    return period ? this._groupValue(group, this._actions(period, group).map((a) => a.end)) : "";
  }
  _restAt(day, at) { return this._rest(this.pattern ? null : periodBefore(this._schedule(), day, at)); }

  /** "On" and "Off" in the middle of a line. */
  _inText(value) { return [this._label("on"), this._label("off")].includes(value) ? value.toLowerCase() : value; }

  /** What the group does now and until when, and what comes after it. */
  _status(group) {
    const today = dayIndex(), at = nowMinutes(), week = this._schedule(group);
    const { current, next, last } = nowAndNext(week, today, at);
    const inText = (value) => this._inText(value);
    const time = (m) => (m >= DAY ? `${this._days()[((Math.floor(m / DAY) + today) % 7 + 7) % 7]} ${hhmm(m % DAY)}` : hhmm(((m % DAY) + DAY) % DAY));
    if (current) {
      const value = this._value(current, group), direct = next?.start === current.end;
      const then = direct ? this._value(next, group) : this._rest(current, group);
      const until = direct ? next.end : next?.start;
      return {
        value, now: this._label("until_what", { what: value, to: time(current.end) }), until: time(current.end), next: then && inText(then),
        then: then ? this._label(until != null ? "then_until" : "then", { what: inText(then), to: until != null && time(until) }) : next ? this._label("next_at", { time: time(next.start) }) : "",
      };
    }
    const rest = this._rest(last, group);
    if (!next) return { value: rest, now: rest ? this._label("all_week", { what: rest }) : this._label("empty"), then: "" };
    const value = this._value(next, group);
    return { value: rest, now: this._label("until_what", { what: rest || this._label("nothing"), to: time(next.start) }), until: time(next.start), next: inText(value), then: this._label("then_until", { what: inText(value), to: time(next.end) }) };
  }

  _theme(group = this._group) {
    if (group.mode) return group.mode;
    const d = group.members[0] ? domainOf(group.members[0]) : "";
    if (d === "light") return "light";
    if (d === "humidifier" || d === "fan") return "cool";
    if (d === "climate") return "heat";
    return ["switch", "input_boolean"].includes(d) ? "device" : "neutral";
  }
  /** A period that cools has the color of cooling, also in a group that heats. */
  _periodTheme(period, group = this._group) {
    if (this._silent(group).length === group.members.length) return "silent";
    const theme = this._theme(group);
    if (group.mode || theme !== "heat") return theme;
    const mode = this._actions(period, group).find((a) => a.start?.hvac_mode)?.start.hvac_mode;
    return mode === "cool" ? "cool" : mode === "heat_cool" || mode === "auto" ? "auto" : "heat";
  }

  /** What the time line draws for one period. */
  _periodLook(period) {
    const group = this._group, actions = this._actions(period), value = this._value(period);
    const long = this._days("long"), short = this._days();
    const content = group.members.length === 1 ? html`<span class="value">${value}</span>`
      : group.members.map((m, i) => html`<span class="member"><ha-icon .icon=${memberIcon(m, this.hass)}></ha-icon>${this._brief(m, actions[i].start) || "–"}</span>`);
    const end = hhmm(period.to > DAY ? period.to - DAY : period.to), next = (period.day + 1) % 7;
    return {
      theme: this._periodTheme(period), content,
      note: period.over ? this._label("note_until", { time: `${short[next]} ${end}` }) : period.tail ? this._label("note_from", { time: `${short[period.day]} ${hhmm(period.from)}` }) : "",
      name: `${hhmm(period.from)} – ${end}${period.to > DAY ? ` ${long[next]}` : ""}, ${group.members.length === 1 ? value : group.members.map((m, i) => `${memberName(m, this.hass)} ${this._brief(m, actions[i].start)}`).join(", ")}`,
    };
  }

  /* ---------------------------------------------------- Home Assistant */

  /** Store a week in its helper, then synchronize the Scheduler component. */
  async _write(update) {
    await this.hass.callWS(update);
    const schedule = `schedule.${update.schedule_id}`;
    const group = this.config.rooms.find((g) => g.schedule === schedule);
    if (group) await syncScheduler(this.hass, { schedule, name: group.name || update.name, week: update, members: group.members, active: this._byScheduler(group) });
  }

  /** Reads the schedules. A second call at the same time waits for the first one. */
  async _load() {
    if (!this.hass || !this.config || this.pattern) return;
    await (this._loading ??= this._read().finally(() => { this._loading = null; }));
  }

  async _read() {
    try {
      const list = await this.hass.callWS({ type: "schedule/list" });
      if (this.config.rooms.some((g) => g.roommind_area)) {
        try { this._roommind = (await this.hass.callWS({ type: "roommind/rooms/list" })).rooms; } catch { this._roommind = null; }
      }
      this._schedules = Array.isArray(list) ? list : [];
      this._failed = false;
      // The editor beside the day shows the stored period.
      if (this._sheet?.auto) this._sheet = null;
    } catch {
      // What was loaded before stays on the screen.
      this._failed = !this._schedules;
    }
  }

  /* ------------------------------------------------------------ screen */

  render() {
    if (!this.config) return nothing;
    try {
      const pane = this._wide && this._sheet && !this._failed;
      return html`<ha-card class="${this._wide ? "wide" : ""} ${this.pattern ? "pattern" : ""} ${this.beside ? "beside" : ""} ${this._overview ? "overview" : "one"} ${this._host ? "in-sheet" : ""}">
        ${this._overview ? this._renderOverview() : this._renderGroup()}
        ${pane ? html`<section class="pane" aria-label=${this._sheetText(this._sheet).title}>${this._renderSheet()}</section>` : nothing}
      </ha-card>
      ${this._sheet && !this._wide ? this._renderDialog() : nothing}
      ${this._snackbar ? html`<div class="snackbar" role="status" popover="manual"><span>${this._snackbar.text}</span>${this._snackbar.undo ? html`<button class="button inverse" @click=${this._snackbar.undo}>${this._label("undo")}</button>` : nothing}</div>` : nothing}`;
    } catch (error) {
      return html`<ha-card><div class="notice" role="alert">${error.message || String(error)}</div></ha-card>`;
    }
  }

  /** The one message that takes the place of the schedules. */
  _renderFailed() {
    return html`<div class="notice failed" role="alert"><ha-icon icon="mdi:cloud-off-outline"></ha-icon><span>${this._label("failed")}</span>
      <button class="button filled" @click=${() => this._load()}>${this._label("retry")}</button></div>`;
  }

  _renderSilent(text, members) {
    return html`<div class="notice" role="status"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${text}</span>
      <button class="button quiet" ?disabled=${this._asking} @click=${() => this._ask(members)}>${this._label("retry")}</button></div>`;
  }

  /** Home Assistant asks the devices for their state again. */
  async _ask(members) {
    this._asking = true;
    this.requestUpdate();
    await Promise.allSettled([this._load(), this.hass.callService("homeassistant", "update_entity", { entity_id: members.map(entityId) })]);
    this._asking = false;
    this.requestUpdate();
  }

  _tool(icon, name, run, { text, disabled } = {}) {
    return html`<button class="tool ${text ? "with-text" : ""}" aria-label=${name} title=${text ? nothing : name} ?disabled=${disabled} @click=${run}><ha-icon .icon=${icon}></ha-icon>${text ? html`<span>${text}</span>` : nothing}</button>`;
  }

  /**
   * Seven days as one connected group. For one day (`selected` is a number) or for several (a list).
   * `week` draws each day as a small time line.
   */
  _renderDays(selected, change, { label, week, off = [] } = {}) {
    const short = this._days(), long = this._days("long"), today = dayIndex();
    const several = Array.isArray(selected);
    return html`<div class="days ${week ? "with-week" : ""}" role="group" aria-label=${label} @keydown=${(e) => walk(e, [...e.currentTarget.querySelectorAll("button:not([disabled])")])}>
      ${DAYS.map((_, i) => {
        const on = several ? selected.includes(i) : selected === i;
        return html`<button class="${i === today ? "today" : ""}" aria-pressed=${String(on)} ?disabled=${off.includes(i)}
          aria-label=${i === today && !several ? this._label("today", { day: long[i] }) : long[i]}
          @click=${() => { this._pressController.release(); change(several ? (on ? selected.filter((d) => d !== i) : [...selected, i].sort()) : i); }}>
          <span class="name">${short[i]}</span>
          ${week ? html`<span class="mini" aria-hidden="true">${miniSegments(this._periods(this._group, i, week), MINI).map((s) => html`<i class="theme-${this._periodTheme(s.period)}" style="top:${s.top}px;height:${s.size}px"></i>`)}</span>` : nothing}
        </button>`;
      })}
    </div>`;
  }

  /** The days for a copy or a plan, with the usual sets as quick choices. */
  _renderDayPicker(selected, set, { label, off = [] }) {
    const quick = (key, days) => {
      const wanted = days.filter((d) => !off.includes(d));
      return html`<button class="button tonal" @click=${() => set(wanted)}>${this._label(key)}</button>`;
    };
    return html`<div class="block"><h4>${label}</h4>${this._renderDays(selected, set, { label, off })}
      <div class="quick">${quick("weekdays", WEEKDAYS)}${quick("weekend", WEEKEND)}${quick("every_day", ALL)}</div></div>`;
  }

  _renderOverview() {
    const today = dayIndex(), rooms = this.config.rooms;
    const title = this.config.show_title !== false && (this.config.title || this._label("title"));
    const head = (tool) => (title || tool !== nothing ? html`<header class="head">${title ? html`<h2>${title}</h2>` : nothing}${tool}</header>` : nothing);
    if (this._failed) return html`${head(nothing)}${this._renderFailed()}`;
    const plan = this.config.plans?.length ? this._tool("mdi:home-clock-outline", this._label("choose_plan"), () => this._openPlan(this._planNow()), { text: this._label("choose_plan"), disabled: !this._schedules }) : nothing;
    const silent = this._schedules && rooms.every((g) => g.members.length && this._silent(g).length === g.members.length);
    return html`${head(plan)}
      <div class="main">
        ${silent ? this._renderSilent(this._label("no_device_answers"), rooms.flatMap((g) => g.members)) : nothing}
        ${this._renderDays(this._day, (day) => this._showDay(day), { label: this._label("day") })}
        <div class="groups">
          <div class="scale" aria-hidden="true">${[0, 6, 12, 18, 24].map((h) => html`<span style="left:${h / 0.24}%">${String(h).padStart(2, "0")}</span>`)}</div>
          ${rooms.map((group, index) => this._renderRow(group, index, today, silent))}
        </div>
      </div>
      ${this._wide && !this._sheet ? html`<section class="detail">${this._detailOf(this._room)}</section>` : nothing}`;
  }

  /** On a wide overview, the chosen group stands beside the list. It is this card again, with one group. */
  _detailOf(index) {
    const group = (this.config.groups || this.config.rooms)[index];
    this._detail ??= Object.assign(document.createElement(this.localName), { beside: true });
    if (this._detailGroup !== group) {
      this._detailGroup = group;
      this._detail.setConfig({ groups: [group] });
      this._detail.hass = this.hass;
    }
    this._detail._showDay(this._day);
    return this._detail;
  }

  /** The periods of a day as text. More than two do not fit on one line of a phone. */
  _timesText(periods) {
    if (periods.length > 2) return this._label("periods", { count: periods.length });
    return periods.map((p) => `${hhmm(p.top)}–${hhmm(p.bottom)}`).join(" · ") || this._label("empty");
  }

  _renderRow(group, index, today, silent) {
    const ready = !!this._schedule(group), mute = group.members.length > 0 && this._silent(group).length === group.members.length;
    const isToday = this._day === today && !mute;
    const status = ready && isToday ? this._status(group) : null;
    const quiet = mute && !silent;
    const periods = this._periods(group, this._day);
    const second = !this._schedules ? "" : !ready ? this._label("unavailable") : quiet ? this._label("no_answer") : !isToday ? this._timesText(periods)
      : status.until ? this._label(status.next ? "until_then" : "until_time", { to: status.until, then: status.next }) : "";
    return html`<button class="group" aria-current=${this._wide && !this._sheet && index === this._room ? "true" : nothing} ?disabled=${!ready} @click=${() => this._openGroup(index)}>
      <ha-icon .icon=${group.icon || memberIcon(group.members[0] || {}, this.hass)}></ha-icon>
      <span class="text"><span class="name">${group.name || this._label("group")}</span><span class="second">${second}</span></span>
      <span class="value">${status ? status.value || (status.until ? "" : this._label("empty")) : mute && this._day === today ? "–" : ""}</span>
      ${this._renderBar(periods, group, isToday, mute && this._day === today)}
    </button>`;
  }

  /** A day as a bar. The part of today that is past has a fainter color. */
  _renderBar(periods, group, now = false, muted = false) {
    const at = now ? nowMinutes() : -1;
    return html`<span class="bar" aria-hidden="true">${periods.flatMap((p) => (at > p.top && at < p.bottom ? [[p, p.top, at], [p, at, p.bottom]] : [[p, p.top, p.bottom]])).map(([p, from, to]) => html`<i class="theme-${this._periodTheme(p, group)} ${to <= at ? "past" : ""}" style="left:${from / 14.4}%;width:${(to - from) / 14.4}%"></i>`)}${now || muted ? html`<b class=${muted ? "muted" : ""} style="left:${nowMinutes() / 14.4}%"></b>` : nothing}</span>`;
  }

  /** A group opens beside a wide overview, and otherwise in a full screen. Inside a smaller sheet it
   *  takes the place of the overview. */
  _openGroup(index) {
    if (this._wide) {
      this._room = index;
      this._sheet = null;
      return;
    }
    if (this._host && !this._host.fullscreen) {
      this._room = index;
      this._overview = false;
      this._sheet = null;
      return;
    }
    const group = (this.config.groups || this.config.rooms)[index];
    this._groupSheet = openSheet(this, { type: "custom:materia-weekly-scheduler", groups: [group], start_day: this._day }, this.hass, group.name || this._label("group"), () => { this._groupSheet = null; }, { fullscreen: true });
  }

  _showDay(day) {
    if (day === this._day) return;
    this._day = day;
    this._picked = null;
    // An editor belongs to the day on which it opened.
    if (this._wide && !this._overview) this._sheet = null;
  }

  _renderGroup() {
    const group = this._group, today = this.pattern ? -1 : dayIndex(), stored = this._schedule();
    const ready = !!stored && !!group.members.length && !this._busy;
    const back = this.config.rooms.length > 1;
    // The title of a sheet already has the name of its only group.
    const title = back || this.beside || !(this.pattern || this._host?.heading) ? group.name || this._label("group") : "";
    const header = this.pattern ? nothing : html`${title ? html`<header class="head">${back ? this._tool("mdi:arrow-left", this._label("back"), () => { this._overview = true; this._sheet = null; }) : nothing}<h2>${title}</h2></header>` : nothing}`;
    if (this._failed) return html`${header}${this._renderFailed()}`;
    const { week, period } = this._shown();
    const periods = this._periods(group, this._day, week);
    const marked = period ?? this._picked, chosen = marked && periods.find((p) => samePeriod(p, marked));
    const silent = this._silent(group);
    const mute = silent.length > 0 && silent.length === group.members.length;
    const status = stored && !mute ? this._status(group) : null;
    return html`${header}
      ${this.pattern ? nothing : html`<div class="top"><div class="status">
        ${silent.length ? this._renderSilent(this._label("no_answer_from", { what: group.members.length === 1 && group.name ? group.name : silent.map((m) => memberName(m, this.hass)).join(", ") }), silent) : nothing}
        ${mute ? nothing : html`<div class="facts"><div class="now-text">${status?.now ?? (this._schedules ? this._label("unavailable") : "\u00a0")}</div><div class="then-text">${status?.then || "\u00a0"}</div></div>`}
      </div>
      ${this.beside ? nothing : html`<div class="strip">${this._renderDays(this._day, (day) => this._showDay(day), { label: this._label("day"), week })}</div>`}</div>`}
      <div class="main">${renderDay(this, { periods, day: this._day, now: this._day === today ? nowMinutes() : null, chosen, drag: this._drag, ready, silent: mute })}</div>
      ${this.pattern ? nothing : html`<div class="actions">
        ${this._tool("mdi:content-copy", this._label("copy"), () => this._showSheet({ kind: "copy", destinations: [] }), { text: this._label("copy"), disabled: !ready })}
        ${group.presets?.length ? this._tool("mdi:calendar-star", this._label("presets"), () => this._openPresets(), { text: this._label("presets"), disabled: !ready }) : nothing}
      </div>`}`;
  }

  /** The week with the change that is not saved yet, and the period in the editor. */
  _shown() {
    const stored = this._schedule(), s = this._sheet, drag = this._drag;
    if (drag) {
      const { period } = drag, next = this._dragged(drag), own = this._isDraft(period);
      const result = putPeriod(stored, own ? s.old : period, next, this._dragDays(period));
      return { week: result.week || stored, period: next };
    }
    if (this._pending) return this._pending;
    if (s?.kind !== "period") return { week: stored };
    if (!s.dirty) return { week: stored, period: s.old };
    const next = this._draft(s), { week } = s.days.length ? putPeriod(stored, s.old, next, s.days) : {};
    return week ? { week, period: next } : { week: stored, period: s.old };
  }

  /* -------------------------------------------- touch on the time line */

  /** Whether this period is the change in the editor beside the day, which is not saved yet. */
  _isDraft(period) { const s = this._sheet; return s?.kind === "period" && s.dirty && samePeriod(this._draft(s), period); }

  _dragDays(period) { return this.pattern ? [0] : this._isDraft(period) ? this._sheet.days : [period.day]; }

  /** The dragged period. A part on the next day keeps its own times. */
  _dragged({ period, from, to }) {
    return { ...period, from: period.tail ? period.from : from, to: period.tail ? DAY + to : period.over ? period.to : to };
  }

  _tapPeriod(period, origin) {
    if (this._moved) { this._moved = false; return; }
    if (this._busy) return;
    if (this._isDraft(period)) return;
    this._openPeriod(period, null, origin);
  }

  _tapFree(part, event) {
    if (this._moved) { this._moved = false; return; }
    this._openPeriod(null, tappedPeriod(part, event), event.currentTarget);
  }

  /**
   * A handle moves one end at once. The period itself moves after a long press of 300 ms with
   * a finger, so that a swipe over it scrolls the page. Times go in steps of 15 minutes. Letting go saves
   * the new times, and the snackbar can undo it. A period with other changes that are not saved
   * yet keeps the new times in its editor.
   */
  _dayDown(e) {
    this._moved = false;
    if (e.button > 0 || this._busy || !this._schedule()) return;
    const grip = e.target.closest?.(".grip"), body = e.target.closest?.(".period");
    const period = (grip || body)?.period;
    if (this._picked && !(period && samePeriod(period, this._picked))) this._picked = null;
    if (!period || (!grip && (period.tail || period.over))) return;
    const edge = !grip ? "move" : grip.classList.contains("start") ? "start" : "end";
    const track = e.currentTarget, others = this._periods(this._group, this._day, this._shown().week).filter((p) => !samePeriod(p, period));
    const limits = { from: Math.max(0, ...others.filter((p) => p.bottom <= period.top).map((p) => p.bottom)), to: Math.min(DAY, ...others.filter((p) => p.top >= period.bottom).map((p) => p.top)) };
    const lift = () => {
      this._held = new HeldDay(track, { period, edge, y: e.clientY, limits });
      // A running period keeps its color and the place of its text, also past the now line.
      const look = (body ?? grip.parentElement.querySelector(".period")).classList;
      this._held.low = look.contains("low");
      this._held.running = look.contains("running");
      this._drag = this._dragState(this._held);
      this._haptic("medium");
    };
    const touch = e.pointerType !== "mouse";
    const stop = (ev) => this._drag && ev.cancelable && ev.preventDefault();
    const move = (ev) => {
      if (ev.pointerId !== e.pointerId) return;
      const far = Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY);
      if (!this._drag) {
        if (edge === "move" && touch) { if (far > 8) end(); return; }
        if (far < 4) return;
        lift();
      }
      if (this._held.move(ev.clientY)) {
        this._drag = this._dragState(this._held);
        this._haptic("selection");
      }
    };
    const end = (ev) => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
      track.removeEventListener("touchmove", stop);
      const drag = this._drag;
      this._dayEnd = null;
      this._drag = this._held = null;
      if (!drag) return;
      this._moved = ev?.type === "pointerup";
      // A click follows only when the finger is still on the same part.
      setTimeout(() => { this._moved = false; }, 50);
      if (ev?.type !== "pointerup") return;
      const next = this._dragged(drag), s = this._sheet;
      if (samePeriod(next, drag.period)) {
        // A long press without a move shows the handles.
        if (!this._wide) this._picked = drag.period;
        return;
      }
      if (this._isDraft(drag.period) || (this._wide && s?.kind === "period" && s.dirty && samePeriod(s.old, drag.period))) this._change({ from: next.from, to: next.to });
      else this._saveDrag(drag.period, next);
    };
    const timer = edge === "move" && touch ? setTimeout(lift, 300) : 0;
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    track.addEventListener("touchmove", stop, { passive: false });
    this._dayEnd = end;
  }

  /** Saves the new times on the day of the period. Its handles stay, for a correction. */
  async _saveDrag(period, next) {
    const days = this._dragDays(period), { week } = putPeriod(this._schedule(), period, next, days);
    if (!week) return this._openPeriod(period, { from: next.from, to: next.to });
    const clock = (minute) => hhmm(minute > DAY ? minute - DAY : minute);
    this._pending = { week, period: next };
    await this._save(week, this._label("moved_on", { days: this._dayList(days), from: clock(next.from), to: clock(next.to) }));
    this._pending = null;
    const saved = this._periods().find((p) => p.from === next.from && p.to === next.to);
    if (saved && this._wide) this._sheet = { error: null, ...this._periodState(saved), auto: true };
    else if (saved) this._picked = saved;
  }

  _dragState(held) { return { period: held.period, edge: held.edge, low: held.low, running: held.running, from: held.from, to: held.to, heights: (parts) => held.heights(parts) }; }
  _dayCancel() { this._dayEnd?.(); }
  _haptic(type) { this.dispatchEvent(new CustomEvent("haptic", { detail: type, bubbles: true, composed: true })); }

  /* ------------------------------------------------------------ sheets */

  async _showSheet(state) {
    // The focus goes back to what opened the sheet.
    if (!this._sheet || this._sheet.auto) this._opener = this.renderRoot.activeElement;
    this._picked = null;
    this._sheet = { error: null, ...state };
    await this.updateComplete;
    if (this._wide) return;
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog && !dialog.open) {
      dialog.showModal();
      lockScroll(this);
      this._closeLayer = openLayer(() => this._closeSheet());
      this._animateSheet(dialog, true);
    }
    dialog?.querySelector(".sheet-body")?.focus({ preventScroll: true });
  }

  /** The sheet slides up on a phone, and fades in with a small growth as a dialog. */
  _animateSheet(dialog, opening) {
    if (!dialog.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const phone = matchMedia("(max-width: 600px)").matches;
    const spring = MOTION[opening ? "standard-default-spatial" : "standard-fast-spatial"];
    const frames = phone ? [{ transform: "translateY(100%)" }, { transform: "none" }] : [{ transform: "scale(0.92)", opacity: 0 }, { transform: "none", opacity: 1 }];
    return dialog.animate(opening ? frames : frames.reverse(), { duration: opening ? spring.ms : 200, easing: spring.easing, fill: opening ? "none" : "forwards" });
  }

  /** A drag down on the top of the sheet closes it past a third of its height, or with a flick. */
  _dragSheetStart(e) {
    const dialog = this.renderRoot.querySelector("dialog");
    if (!dialog || !matchMedia("(max-width: 600px)").matches || e.button > 0 || e.target.closest?.("button:not(.handle)")) return;
    const startY = e.clientY, h = dialog.getBoundingClientRect().height;
    let last = { y: e.clientY, t: performance.now() }, v = 0, dy = 0;
    dialog.getAnimations().forEach((a) => a.cancel());
    const move = (ev) => {
      dy = Math.max(0, ev.clientY - startY);
      const now = performance.now();
      v = (ev.clientY - last.y) / Math.max(1, now - last.t);
      last = { y: ev.clientY, t: now };
      dialog.style.transform = `translateY(${dy}px)`;
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      dialog.style.transform = "";
      const { ms, easing } = MOTION["standard-fast-spatial"], from = { transform: `translateY(${dy}px)` };
      if (dy > h / 3 || (v > 0.5 && dy > 24)) {
        dialog.animate([from, { transform: "translateY(100%)" }], { duration: 200, easing, fill: "forwards" }).finished.then(() => this._sheetGone(dialog)).catch(() => {});
      } else if (dy) dialog.animate([from, { transform: "none" }], { duration: ms, easing });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  }

  async _closeSheet() {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog?.open) {
      if (this._closing) return;
      this._closing = true;
      dialog.classList.add("closing");
      await this._animateSheet(dialog, false)?.finished.catch(() => {});
      this._closing = false;
    }
    this._sheetGone(dialog);
  }

  _sheetGone(dialog) {
    this._closeLayer?.();
    this._closeLayer = null;
    dialog?.close();
    this._sheet = null;
    if (this._opener?.isConnected) this._opener.focus({ preventScroll: true });
    this._opener = null;
  }

  /** What stands beside the day on a wide card: the period of now, the next one, or the presets of an empty day. */
  _firstSheet() {
    // A wide overview has a group there.
    if (this._overview) return null;
    if (!this._schedule() || !this._members.length) return null;
    const periods = this._periods(), at = this._day === dayIndex() ? nowMinutes() : 0;
    const period = periods.find((p) => p.bottom > at) ?? periods.at(-1);
    if (period) return { ...this._periodState(period), auto: true };
    const presets = this._group.presets;
    if (presets?.length) return { kind: "preset", auto: true, index: 0, days: [this._day], weeks: presets.map((p) => presetWeek(p) || this._lookup[p.schedule] || null) };
    return { ...this._periodState(null, newPeriod(freeTime([])[0])), auto: true };
  }

  _periodState(period, times) {
    const actions = this._actions(period);
    // What a new period switches on goes off again at its end, in place of "no change".
    if (!period && !this._isSetpoint()) actions.forEach((a, i) => { if (!Object.keys(a.end || {}).length && ONOFF.has(domainOf(this._members[i]))) a.end = { state: "off" }; });
    const { from, to } = times ?? period;
    return {
      kind: "period", old: period, from, to, actions, open: -1, dirty: !period || !!times,
      // Only the day that is open, so that a change never reaches a day that the user does not see.
      days: this.pattern ? [0] : [period?.day ?? this._day],
      same: period && !this.pattern ? daysOfPeriod(this._schedule(), period) : [],
    };
  }

  /** Opens the editor for a period, or for a new one when `period` is null. */
  _openPeriod(period, times) {
    const old = period && typeof period === "object" ? period : null;
    const gaps = freeTime(this._periods()).sort((a, b) => b.to - b.from - (a.to - a.from));
    this._showSheet(this._periodState(old, times ?? (old ? null : newPeriod(gaps[0]))));
  }

  /** The period as the editor has it now. */
  _draft(s) {
    const actions = s.actions.map((a, i) => ({ entity: a.entity, start: cleanSettings(this._members[i], a.start), end: cleanSettings(this._members[i], a.end) }));
    const data = this._isSetpoint() ? { temperature: actions[0]?.start.temperature } : actionData(s.old?.data, actions);
    return { day: s.old?.day ?? this._day, from: s.from, to: s.to, data };
  }

  _conflict(s) { return s.dirty && s.days.length ? putPeriod(this._schedule(), s.old, this._draft(s), s.days).conflict : null; }

  _change(values) { this._sheet = { ...this._sheet, error: null, dirty: true, auto: false, ...values }; }

  _sheetText(s) {
    const day = this._days("long")[this._day];
    return {
      period: { title: this._label(s.old ? "edit_period" : "new_period") },
      copy: { title: this._label("copy_from", { day }) },
      preset: { title: this._label("presets") },
      plan: { title: this._label("choose_plan") },
    }[s.kind];
  }

  _renderDialog() {
    return html`<dialog class="sheet" aria-labelledby="sheet-title" @close=${() => { this._sheet = null; }} @cancel=${(e) => { e.preventDefault(); this._closeSheet(); }} @click=${(e) => { if (e.target === e.currentTarget) this._closeSheet(); }}>
      <div class="handle" @pointerdown=${(e) => this._dragSheetStart(e)}><span></span></div>
      ${this._renderSheet()}
    </dialog>`;
  }

  _renderSheet() {
    const s = this._sheet;
    const part = { period: () => this._renderPeriod(s), copy: () => this._renderCopy(s), preset: () => this._renderPresets(s), plan: () => this._renderPlans(s) }[s.kind]();
    return html`<header class="sheet-head" @pointerdown=${(e) => this._dragSheetStart(e)}><h3 id="sheet-title">${this._sheetText(s).title}</h3>
        ${s.auto ? nothing : html`<button class="close" aria-label=${this._label("close")} @click=${() => this._closeSheet()}><ha-icon icon="mdi:close"></ha-icon></button>`}</header>
      <div class="sheet-body" tabindex="-1">${part.body}${s.error ? html`<div class="notice" role="alert"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><span>${s.error}</span></div>` : nothing}</div>
      <footer class="sheet-foot">${part.second ?? nothing}<button class="button filled" ?disabled=${this._busy || part.off} @click=${part.run}>${part.action}</button></footer>`;
  }

  _renderPeriod(s) {
    const conflict = this._conflict(s), alone = this._members.length === 1;
    return {
      action: this._saveText(s), off: !s.dirty || !s.days.length || !!conflict, run: () => this._savePeriod(),
      second: s.old ? html`<button class="button danger" ?disabled=${this._busy || !s.days.length} @click=${() => this._deletePeriod()}>${this._label("delete")}</button>` : nothing,
      body: html`
        <div class="rows">
          ${this._renderTime(s, "from", conflict)}${this._renderTime(s, "to", conflict)}
          ${alone ? renderSettings(this, this._members[0], s.actions[0].start, (next) => this._setAction(0, "start", next)) : nothing}
          ${alone && !this._isSetpoint() ? this._renderEnd(s, 0) : nothing}
        </div>
        ${alone ? nothing : html`<div class="rows">${s.actions.map((action, i) => this._renderDevice(s, action, i))}</div>`}
        ${this.pattern ? nothing : html`<div class="block"><div class="block-head"><h4>${this._label(s.old ? "change_on" : "add_on")}</h4>${this._renderSame(s)}</div>${this._renderDays(s.days, (days) => this._change({ days, dirty: s.dirty, auto: false }), { label: this._label(s.old ? "change_on" : "add_on") })}</div>`}`,
    };
  }

  /** "Save for 4 days": the button says how many days change. */
  _saveText({ old, days }) {
    const key = old ? "save" : "add_short", count = days.length;
    return this.pattern || !count ? this._label(key) : this._label(`${key}_${count === 1 ? "one" : "many"}`, { count });
  }

  /** One tap adds the other days that have the same period, and another tap leaves them out. */
  _renderSame(s) {
    const own = s.old?.day, others = (s.same ?? []).filter((d) => d !== own);
    if (!others.length) return nothing;
    const on = s.same.every((d) => s.days.includes(d));
    const text = on ? this._label("only_on", { day: this._days("long")[own] }) : this._label("add_days", { days: this._dayList(others) });
    return html`<button class="button tonal same" @click=${() => this._change({ days: on ? [own] : [...new Set([...s.days, ...s.same])].sort(), dirty: s.dirty })}><ha-icon icon=${on ? "mdi:minus" : "mdi:plus"} aria-hidden="true"></ha-icon>${text}</button>`;
  }

  /** One end of the period. A conflict shows at the end that causes it, with a button that solves it. */
  _renderTime(s, key, conflict) {
    const value = s[key], name = this._label(key === "from" ? "from" : "until");
    const out = conflict && wayOut(s, conflict);
    const here = conflict && (key === "from" ? out?.from != null || !out : out?.to != null);
    const limits = key === "from" ? [0, Math.min(s.to, DAY) - STEP] : [s.from + STEP, this.pattern ? DAY : s.from + DAY - STEP];
    return stepRow({
      label: name, second: key === "to" && value > DAY ? this._label("next_day") : "",
      lessName: this._label("earlier", { what: name }), moreName: this._label("later", { what: name }),
      lessOff: value <= limits[0], moreOff: value >= limits[1],
      less: () => this._setTime(key, Math.max(limits[0], (Math.ceil(value / STEP) - 1) * STEP)), more: () => this._setTime(key, Math.min(limits[1], (Math.floor(value / STEP) + 1) * STEP)),
      field: html`<label class="field"><input type="time" aria-label=${name} aria-invalid=${here ? "true" : "false"} .value=${hhmm(value % DAY)} @change=${(e) => e.target.value && this._typeTime(key, minutes(e.target.value))}></label>`,
      error: here ? this._renderConflict(conflict, out) : undefined,
    });
  }

  _renderConflict({ day, other }, out) {
    const long = this._days("long"), elsewhere = day !== this._day;
    const text = this._label("overlaps", { from: hhmm(other.top), to: hhmm(other.bottom) });
    const fix = elsewhere ? [this._label("without_day", { day: long[day] }), () => this._change({ days: this._sheet.days.filter((d) => d !== day) })]
      : out?.from != null ? [this._label("start_at", { time: hhmm(out.from % DAY) }), () => this._setTime("from", out.from)]
      : out?.to != null ? [this._label("end_at", { time: hhmm(out.to % DAY) }), () => this._setTime("to", out.to)] : null;
    return html`<div class="fault" role="alert"><span>${elsewhere ? `${long[day]}: ` : ""}${text}</span>${fix ? html`<button class="button quiet" @click=${fix[1]}>${fix[0]}</button>` : nothing}</div>`;
  }

  /** A start at or after the end keeps the length of the period. */
  _setTime(key, value) {
    const s = this._sheet;
    if (key === "to") return this._change({ to: value });
    const from = Math.min(value, DAY - STEP);
    const to = from < s.to ? s.to : Math.min(from + (s.to - s.from), this.pattern ? DAY : from + DAY - STEP);
    this._change({ from, to: to - from >= DAY ? to - DAY : to });
  }

  /** A typed end at or before the start is on the next day. */
  _typeTime(key, value) {
    const { from } = this._sheet;
    if (key === "from") return this._setTime("from", value);
    if (value > from) return this._setTime("to", value);
    if (value === 0) return this._setTime("to", DAY);
    if (this.pattern || value === from) { this._change({ error: this._label("time") }); return; }
    this._setTime("to", value + DAY);
  }

  _renderDevice(s, action, i) {
    const member = this._members[i], open = s.open === i, end = this._full(member, action.end);
    return html`<div class="row device ${open ? "open" : ""}">
      <button class="device-head" aria-expanded=${String(open)} @click=${() => { this._sheet = { ...s, open: open ? -1 : i, auto: false }; }}>
        <ha-icon .icon=${memberIcon(member, this.hass)}></ha-icon>
        <span class="text"><span class="name">${memberName(member, this.hass)}</span><span class="second">${[this._full(member, action.start) || this._label("no_change"), end && this._label("end_what", { what: this._inText(end) })].filter(Boolean).join(" · ")}</span></span>
        <ha-icon icon="mdi:chevron-down" aria-hidden="true"></ha-icon>
      </button>
      ${open ? html`<div class="device-body">${renderSettings(this, member, action.start, (next) => this._setAction(i, "start", next))}${this._renderEnd(s, i)}</div>` : nothing}
    </div>`;
  }

  /** What the device does when the period ends: off, nothing, or its own settings. */
  _renderEnd(s, index) {
    const member = this._members[index], end = s.actions[index].end || {};
    const states = settingsSchema(member, this.hass, { state: "on" }).find((f) => f.name === "state" || f.name === "hvac_mode")?.selector.select.options.map((o) => o.value) ?? [];
    const off = domainOf(member) === "climate" ? { hvac_mode: "off" } : { state: "off" };
    const isOff = end.hvac_mode === "off" || end.state === "off", none = !Object.keys(end).length;
    const simple = domainOf(member) !== "climate" && states.length > 0;
    const value = none ? "none" : isOff ? "off" : "set";
    const options = [...(states.includes("off") ? [["off", "off"]] : []), ...(!simple || value === "set" ? [["set", "set_end"]] : []), ["none", "no_change"]];
    return html`<div class="row end"><div class="line"><span class="label">${this._label("after")}</span></div>
      ${choiceGroup(this, options.map(([v, key]) => ({ value: v, label: this._label(key) })), value, (v) => this._setAction(index, "end", v === "none" ? {} : v === "off" ? off : this._endDefault(member)), { label: this._label("after") })}</div>
      ${value === "set" ? renderSettings(this, member, end, (next) => this._setAction(index, "end", next)) : nothing}`;
  }

  _endDefault(member) {
    const own = defaultSettings(member, this.hass);
    return own.hvac_mode === "off" ? { ...own, hvac_mode: "heat" } : own;
  }

  _setAction(index, phase, value) {
    const actions = clone(this._sheet.actions);
    const previous = actions[index][phase] || {};
    if (JSON.stringify(previous) === JSON.stringify(value)) return;
    const member = this._members[index];
    if (domainOf(member) === "climate" && value.hvac_mode !== previous.hvac_mode) {
      const a = this.hass?.states?.[entityId(member)]?.attributes || {}, known = previous.temperature ?? a.temperature ?? 18;
      if (value.hvac_mode === "heat_cool") value = { ...value, target_temp_low: a.target_temp_low ?? known, target_temp_high: a.target_temp_high ?? Math.min(a.max_temp ?? 35, known + 4) };
      else if (previous.hvac_mode === "heat_cool") value = { ...value, temperature: previous.target_temp_low ?? 18 };
      else if (value.hvac_mode !== "off") value = { temperature: known, ...value };
    }
    actions[index][phase] = value;
    this._change({ actions });
  }

  _savePeriod() {
    const s = this._sheet, next = this._draft(s);
    if (s.to - s.from < 1) return this._change({ error: this._label("time") });
    for (let i = 0; i < s.actions.length; i++) {
      const check = (settings) => validateSettings(this._members[i], this.hass, cleanSettings(this._members[i], settings));
      const error = check(s.actions[i].start) || (Object.keys(s.actions[i].end || {}).length ? check(s.actions[i].end) : null);
      if (error) return this._change({ open: i, error: this._label(error) });
    }
    const wrong = validateBlock({ from: "00:00", to: "24:00", data: next.data });
    if (wrong) return this._change({ error: this._label(wrong) });
    const { week, conflict } = putPeriod(this._schedule(), s.old, next, s.days);
    if (conflict) {
      this.renderRoot.querySelector(".row.wrong input")?.focus();
      return;
    }
    return this._save(week, this._onDays("saved_on", s.days));
  }

  _deletePeriod() {
    const { old, days } = this._sheet;
    return this._save(removePeriod(this._schedule(), old, days), this._onDays("deleted_on", days));
  }

  /** "Saved · Mon to Thu": the days of a change, also after it. */
  _onDays(key, days) { return this._label(key, { days: this._dayList(days) }); }
  _dayList(days) {
    const list = [...days].sort((a, b) => a - b), short = this._days();
    if (list.length === 7) return this._label("every_day");
    if (list.length === 1) return this._days("long")[list[0]];
    if (list.length > 2 && list.at(-1) - list[0] === list.length - 1) return this._label("day_range", { from: short[list[0]], to: short[list.at(-1)] });
    return list.map((d) => short[d]).join(", ");
  }

  _renderCopy(s) {
    return {
      action: s.destinations.length ? this._label(s.destinations.length === 1 ? "copy_one" : "copy_many", { count: s.destinations.length }) : this._label("copy_short"),
      off: !s.destinations.length,
      run: () => this._save(copyDay(this._schedule(), this._day, s.destinations), this._onDays("copied_on", s.destinations)),
      body: this._renderDayPicker(s.destinations, (destinations) => this._change({ destinations }), { label: this._label("copy_to"), off: [this._day] }),
    };
  }

  /* -------------------------------------------------- presets and plans */

  /** The week of a helper: from the list, or asked for when it is written in YAML. */
  async _week(entity) {
    const known = this._lookup[entity];
    if (known) return known;
    const r = await this.hass.callWS({ type: "call_service", domain: "schedule", service: "get_schedule", target: { entity_id: entity }, return_response: true });
    const week = r.response?.[entity];
    if (!week) throw new Error(this._label("unavailable"));
    return week;
  }

  /** A preset's week, from the card's config or its helper. */
  async _presetWeek(preset) { return presetWeek(preset) || this._week(preset.schedule); }

  /** A preset's week as this group would store it. */
  _mapped(week, group = this._group) {
    return Object.fromEntries(DAYS.map((d) => [d, (week[d] || []).map((b) => {
      const actions = this._actions(b, group);
      return this._isSetpoint(group) ? { from: b.from, to: b.to, data: { temperature: actions[0].start.temperature } } : { ...b, data: actionData(b.data, actions) };
    })]));
  }

  /** The day that an entry of a plan copies, when the card knows it without a request. */
  _knownPattern(entry) {
    const group = this.config.rooms.find((g) => g.schedule === entry.schedule);
    const preset = group && planPreset(group, entry);
    const week = preset && (presetWeek(preset) || this._lookup[preset.schedule]);
    return week ? presetDayBlocks(this._mapped(week, group), entry.source_day) : null;
  }

  _planNow() {
    const lookup = this._lookup;
    return Math.max(0, this.config.plans.findIndex((plan) => planMatchesDay(plan, lookup, this._day, (entry) => this._knownPattern(entry))));
  }

  // The card reads all presets before the sheet opens, so that the sheet has its final height.
  async _openPresets() {
    const weeks = await Promise.all(this._group.presets.map((p) => this._presetWeek(p).catch(() => null)));
    await this._showSheet({ kind: "preset", index: 0, days: [this._day], weeks });
  }

  _renderPresets(s) {
    const presets = this._group.presets, count = s.days.length;
    return {
      action: this._applyText(count), off: !count || !s.weeks[s.index], run: () => this._applyPreset(),
      body: html`<div class="rows" role="radiogroup" aria-label=${this._label("presets")}>${presets.map((p, i) => {
          const week = s.weeks[i], day = week ? presetDayBlocks(week, p.source_day) : [];
          const periods = periodsOf({ monday: this.hass ? this._mapped({ monday: day }).monday : day }, 0, false);
          return this._renderChoice(i === s.index, !week, () => this._change({ index: i }), p.name || this.hass?.states?.[p.schedule]?.attributes?.friendly_name || this._label("preset"),
            week ? this._timesText(periods) : this._label("unavailable"), this._renderBar(periods, this._group));
        })}</div>
        ${this._renderDayPicker(s.days, (days) => this._change({ days }), { label: this._label("apply_to") })}`,
    };
  }

  _applyText(count) { return count ? this._label(count === 1 ? "apply_one" : "apply_many", { count }) : this._label("apply"); }

  _renderChoice(on, off, pick, name, second, pattern) {
    return html`<button class="choice-item" role="radio" aria-checked=${String(on)} ?disabled=${off} @click=${() => { this._pressController.release(); pick(); }}>
      <span class="radio" aria-hidden="true"></span><span class="text"><span class="name">${name}</span>${second ? html`<span class="second">${second}</span>` : nothing}${pattern}</span>
    </button>`;
  }

  /** A preset in a helper can differ per day. All seven days then copy the whole week. */
  _applyPreset() {
    const s = this._sheet, preset = this._group.presets[s.index], mapped = this._mapped(s.weeks[s.index]);
    let week = this._schedule();
    if (preset.schedule && !preset.source_day && s.days.length === 7) week = applyPreset(week, mapped, 0, "week");
    else for (const day of s.days) week = applyPreset(week, mapped, day, "day", preset.source_day);
    return this._save(week, this._onDays("applied_on", s.days));
  }

  async _openPlan(index) {
    const plans = await Promise.all(this.config.plans.map(async (plan) => {
      const entries = await Promise.all((plan.groups || []).map(async (item) => {
        const group = this.config.rooms.find((g) => g.schedule === item.schedule), preset = group && planPreset(group, item);
        const week = preset && (await this._presetWeek(preset).catch(() => null));
        return week ? { ...item, week: this._mapped(week, group), group } : null;
      }));
      return entries.every(Boolean) ? entries : null;
    }));
    await this._showSheet({ kind: "plan", index, destinations: [this._day], plans });
  }

  _renderPlans(s) {
    const count = s.destinations.length;
    return {
      action: this._applyText(count), off: !count || !s.plans[s.index], run: () => this._applyPlan(),
      body: html`${this._renderDayPicker(s.destinations, (destinations) => this._change({ destinations }), { label: this._label("apply_to") })}
        <div class="rows" role="radiogroup" aria-label=${this._label("choose_plan")}>${this.config.plans.map((plan, i) => {
          const entries = s.plans[i];
          return this._renderChoice(i === s.index, !entries, () => this._change({ index: i }), plan.name, entries ? "" : this._label("unavailable"),
            html`<span class="plan">${(entries || []).map((e) => html`<span><span class="second">${e.group.name}</span>${this._renderBar(periodsOf({ monday: presetDayBlocks(e.week, e.source_day) }, 0, false), e.group)}</span>`)}</span>`);
        })}</div>`,
    };
  }

  async _applyPlan() {
    const s = this._sheet, entries = s.plans[s.index];
    if (this._busy || !entries || !s.destinations.length) return;
    this._busy = true;
    try {
      const current = await this.hass.callWS({ type: "schedule/list" });
      const lookup = Object.fromEntries(current.map((x) => [`schedule.${x.id}`, x]));
      const weeks = homePlanWeeks(lookup, entries, s.destinations);
      const updates = [], originals = [];
      for (const [entity, week] of Object.entries(weeks)) {
        const group = this.config.rooms.find((g) => g.schedule === entity);
        updates.push(this._update(lookup[entity], week, group));
        originals.push(this._update(lookup[entity], lookup[entity]));
      }
      await saveScheduleBatch((u) => this._write(u), updates, originals);
      this._closeSheet();
      await this._load();
      this._snack({ text: this._onDays("applied_on", s.destinations), undo: () => this._undo(() => saveScheduleBatch((u) => this._write(u), originals, updates)) });
    } catch (error) {
      this._sheet = { ...this._sheet, error: this._label(error.rollbackFailed ? "plan_partial" : "plan_failed") };
    } finally {
      this._busy = false;
    }
  }

  /* ------------------------------------------------------------ saving */

  /** The M3 snackbar, with Undo. It closes after 6 s. */
  _snack(snack) {
    clearTimeout(this._snackTimer);
    this._snackbar = snack;
    this._snackTimer = setTimeout(() => { this._snackbar = null; }, 6000);
  }

  async _undo(run) {
    this._snackbar = null;
    try {
      await run();
      await this._load();
      this._snack({ text: this._label("undone") });
    } catch {
      this._snack({ text: this._label("undo_failed"), undo: () => this._undo(run) });
    }
  }

  /** A schedule/update message for a whole week. A thermostat that reads it keeps only a temperature per period. */
  _update(current, week, group) {
    const update = { type: "schedule/update", schedule_id: current.id, name: current.name, ...(current.icon ? { icon: current.icon } : {}) };
    for (const d of DAYS) update[d] = clone(week[d] || []);
    if (group && this._isSetpoint(group)) {
      for (const d of DAYS) update[d] = update[d].map((b) => ({ from: b.from, to: b.to, data: { temperature: cleanSettings(group.members[0], periodActions(b, group.members, this.hass)[0].start).temperature } }));
    }
    return update;
  }

  async _save(week, text) {
    const current = this._schedule();
    if (!current || this._busy) return;
    if (this.pattern) {
      const periods = this._mapped(week)[DAYS[0]].map(blockPeriod);
      await this._closeSheet();
      this.dispatchEvent(new CustomEvent("periods-changed", { detail: { periods } }));
      return;
    }
    this._busy = true;
    const before = clone(current), group = this._group;
    try {
      await saveScheduleBatch((u) => this._write(u), [this._update(current, week, group)], [this._update(before, before)]);
      this._closeSheet();
      await this._load();
      this._snack({ text, undo: () => this._undo(() => this._write(this._update(before, before, group))) });
    } catch {
      if (this._sheet) this._sheet = { ...this._sheet, error: this._label("save_failed") };
      else this._snack({ text: this._label("save_failed") });
    } finally {
      this._busy = false;
    }
  }
}

for (const tag of ["materia-weekly-scheduler", "materia-climate-scheduler"]) {
  if (!customElements.get(tag)) customElements.define(tag, class extends MateriaWeeklyScheduler {});
}
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "materia-weekly-scheduler")) {
  window.customCards.push({ type: "materia-weekly-scheduler", name: "Materia Weekly Scheduler", description: "A week of periods for any group of devices, stored in a schedule helper", preview: true });
}
