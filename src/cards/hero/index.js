import { LitElement, html, nothing } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { RulesMixin } from "../../utils/rules.js";
import { AlertsMixin } from "./alerts.js";
import { styles } from "./styles.js";
import { barLine } from "./bar.js";
import { COOKIE, fillShape, levelBar } from "./fill.js";
import { waveLine } from "./wave.js";
import { PressController } from "../../utils/press.js";
import { conditionsMet } from "../../utils/conditions.js";
import { entityIcon } from "../../utils/entity-icon.js";
import { VacuumReading } from "../../utils/vacuum/reading.js";
import "../../elements/button/index.js";
import { OptimismBus } from "../../utils/optimism-bus.js";
import { settledLockState, isLockBusy } from "../../utils/lock-state.js";
import { t } from "../../utils/i18n.js";
import { DOMAIN_ACTIVE } from "./active.js";
import { formatNumber } from "../../utils/locale.js";
import { loadEditors } from "../../utils/load-editors.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { pressKey } from "../../utils/press-key.js";

const PAIR = {
  plain: ["var(--ha-card-background, var(--card-background-color))", "var(--primary-text-color)"],
  rest: ["var(--md-sys-color-secondary-container)", "var(--md-sys-color-on-secondary-container)"],
  active: ["var(--md-sys-color-primary-container)", "var(--md-sys-color-on-primary-container)"],
  fault: [
    "var(--md-sys-cust-color-error-container, var(--md-sys-color-error-container))",
    "var(--md-sys-cust-color-on-error-container, var(--md-sys-color-on-error-container))",
  ],
};
const WAITING = ["var(--md-sys-color-surface-container-high)", "var(--md-sys-color-on-surface)"];

/** From this width, a plain card is for a wall tablet. */
const WIDE = 560;

/* What a robot vacuum can do (VacuumEntityFeature of Home Assistant). */
const PAUSE = 4;
const STOP = 8;
const RETURN_HOME = 16;

/** Below this percentage, a battery is low. */
const LOW_BATTERY = 20;

/**
 * The state of one device (materia-hero): a shape with its icon, the state in
 * large text, one line below it, a value at the right, and a line for the progress.
 *
 *  - `size: compact` is for a place between other cards. `size: large` is for the
 *    page of one device.
 *  - `variant: plain` has the color of a card and a small icon, for a page or a pop-up
 *    with one large button. Each of the `cards` is then a part of its own, and on a wide
 *    card the parts stand side by side.
 *  - `level_entity` fills the shape, for a battery or a tank.
 *  - `cards` are the controls that belong to the state above them.
 *  - An alert with `severity: error` gives the whole card its color. Another alert is
 *    a row below the card.
 *  - For a robot vacuum, the card fills in what each robot has: the room, the progress,
 *    the time left, the battery, the faults, and the buttons while it works. What
 *    belongs to one home, such as modes and rooms, goes in `cards`.
 *
 * The first active alert of a severity shows, so the order of `alerts` counts.
 */
class MateriaHero extends AlertsMixin(RulesMixin(ActionMixin(LitElement))) {
  static properties = {
    _cards: { state: true },
    hass: { attribute: false },
    config: { state: true },
    _wide: { state: true },
    _resolvedName: { state: true },
    _resolvedIcon: { state: true },
    _resolvedTitle: { state: true },
    _resolvedValue: { state: true },
    _resolvedUnit: { state: true },
    _resolvedSecondary: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedActiveColor: { state: true },
    _resolvedActiveColorOn: { state: true },
  };

  static styles = styles;

  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".hero.tap, .note");

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-hero-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("sensor.")) || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Materia Hero: entity is required");
    this.config = { ...config };
    this._vacuum = config.entity.startsWith("vacuum.") ? new VacuumReading(config, () => this.requestUpdate()) : null;
    this._lastView = null;
    if (this.isConnected && config.variant === "plain") this._measure();
    const sig = JSON.stringify(config.cards || []);
    if (this.__cardsSig !== sig) {
      this.__cardsSig = sig;
      this._buildCards();
    }
  }

  /** `cards`: child cards INSIDE the hero, under the text and on the hero's
   *  own colour, for the controls that belong to the state above them (a
   *  charger's current slider and pause button, a vacuum's start row). Any
   *  card works; flat ones (materia-level variant: flat, buttons, split
   *  buttons, button groups) read best. Taps inside never reach the hero's
   *  own tap_action. A later setConfig can be ready first, so an old
   *  result is dropped. */
  _buildCards() {
    const configs = Array.isArray(this.config?.cards) ? this.config.cards : [];
    const sig = this.__cardsSig;
    if (!configs.length) this._cards = null;
    else
      updateCards(this, this._cards, configs, (els) => {
        if (this.__cardsSig === sig) this._cards = els;
      });
  }

  willUpdate(changedProps) {
    super.willUpdate?.(changedProps);
    if (this.hass && this.config.countdown) this._trackCountdown(this._stateObj);
    if (!this._vacuum || !this.hass) return;
    this._vacuum.hass = this.hass;
    this._vacuum.track();
  }

  /** When the countdown started. Some doorbells are on for one second, and others until
   *  somebody answers. So the end of the ring does not start the time again. */
  _trackCountdown(st) {
    const length = Number(this.config.countdown) * 1000;
    if (!length || !st) return void (this._countdownFrom = null);
    const from = Date.parse(st.last_changed);
    const runs = this._countdownFrom != null && Date.now() - this._countdownFrom < length;
    if (!runs || this._isActive(st)) this._countdownFrom = Number.isNaN(from) ? null : from;
  }

  /** The seconds that are left, or null without a countdown. */
  _secondsLeft() {
    if (!(Number(this.config.countdown) > 0)) return null;
    if (this._countdownFrom == null) return 0;
    const left = Number(this.config.countdown) - (Date.now() - this._countdownFrom) / 1000;
    clearTimeout(this._countdownTimer);
    if (left > 0 && this.isConnected) this._countdownTimer = setTimeout(() => this.requestUpdate(), (left % 1) * 1000 + 20);
    return Math.max(0, Math.ceil(left));
  }

  /** The buttons in a plain card are larger when there is room. */
  _measure() {
    this._resize?.disconnect();
    this._resize = new ResizeObserver(([entry]) => {
      this._wide = entry.contentRect.width >= WIDE;
    });
    this._resize.observe(this);
  }

  _edited = new EditedCard(this, () => (this._cards ?? []).map((el, i) => [el, ["cards", i]]));

  /** The cards can be outside the DOM. */
  get _needsEveryHass() {
    return !!this._cards?.length;
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("name", "_resolvedName");
      this._resolveField("icon", "_resolvedIcon");
      this._resolveField("title", "_resolvedTitle");
      this._resolveField("value", "_resolvedValue");
      this._resolveField("unit", "_resolvedUnit");
      this._resolveField("secondary", "_resolvedSecondary");
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("active_color", "_resolvedActiveColor");
      this._resolveField("active_color_on", "_resolvedActiveColorOn");
      this._resolveAlertTemplates();
      this._trackLockFamily();
      if (this._cards) for (const el of this._cards) el.hass = this.hass;
    }
    const roomy = this.config?.variant === "plain" && !!this._wide;
    for (const el of this._cards ?? []) if (el.localName === "materia-button") el.roomy = roomy;
  }

  /** Lock-domain only: remembers the family ("locked" | "unlocked") the
   *  entity last actually SETTLED into, so `_effectiveLockState` can tell a
   *  genuine "unlocking" from hardware that reports one as a relatch
   *  settling — see utils/lock-state.js. A lock card paired with this same
   *  entity applies the identical logic, so the two never disagree about
   *  what a given raw state means. */
  _trackLockFamily() {
    const st = this._stateObj;
    if (!st || this.config.entity?.split(".")[0] !== "lock") return;
    const lockedState = this.config.locked_state ?? "locked";
    const eff = settledLockState(st.state, this._lastFamily, lockedState);
    if (!isLockBusy(eff)) {
      this._lastFamily = eff === lockedState ? "locked" : "unlocked";
    }
  }

  /** The state string everything below should actually read: unchanged for
   *  every domain but lock, where a bogus direction report gets swapped for
   *  the settled state it actually means (see utils/lock-state.js). */
  _effectiveLockState(st) {
    if (!st || this.config.entity?.split(".")[0] !== "lock") return st?.state;
    return settledLockState(st.state, this._lastFamily, this.config.locked_state ?? "locked");
  }

  /** Literal config value or its resolved template. */
  _field(key, resolved) {
    const raw = this.config[key];
    if (raw == null) return null;
    const v = this._isTemplate(raw) ? this[resolved] : raw;
    return v == null || v === "" ? null : v;
  }

  get _stateObj() {
    return this.hass?.states[this.config.entity];
  }

  _isActive(st) {
    if (!st) return false;
    const domain = st.entity_id.split(".")[0];
    const active = this.config.active_state ?? DOMAIN_ACTIVE[domain] ?? "on";
    const list = Array.isArray(active) ? active : [active];
    return list.some((a) => String(a) === st.state);
  }

  /** The numeric state as the user reads it in Home Assistant, without its unit.
   *  A long number has no decimals, so that it fits. */
  _reading(st, n) {
    const unit = st.attributes?.unit_of_measurement ?? "";
    const text = this.hass.formatEntityState?.(st) ?? "";
    const number = text.endsWith(unit) ? text.slice(0, text.length - unit.length).trim() : "";
    return number && number.length <= 7 ? number : formatNumber(n, this.hass, { maximumFractionDigits: 0 });
  }

  _num(v) {
    if (v == null || v === "" || v === "unknown" || v === "unavailable") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  connectedCallback() {
    super.connectedCallback();
    if (this.config?.variant === "plain") this._measure();
    // Sibling cards (a lock below this hero) publish what they just told the
    // entity to do — reflect it instantly instead of waiting out the ack.
    this._busUnsub = OptimismBus.subscribe((entity) => {
      if (entity === this.config?.entity) this.requestUpdate();
    });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this._busUnsub?.();
    this._busUnsub = null;
    this._resize?.disconnect();
    clearTimeout(this._countdownTimer);
  }

  /** Localized word for a predicted (not yet reported) state. */
  _predictedLabel(state) {
    const key = { locking: "state_locking", unlocking: "state_unlocking" }[state];
    if (key) return t(key, this.hass);
    return state.charAt(0).toUpperCase() + state.slice(1);
  }

  /** The buttons of a robot vacuum that works, or null while it has nothing to stop. */
  _vacuumButtons(st, fault) {
    if (!this._vacuum || this.config.show_controls === false || this._isUnavailable(st)) return null;
    const has = (feature) => (Number(st.attributes?.supported_features) & feature) !== 0;
    const button = (service, icon, label, more) => html`<materia-button
      .hass=${this.hass}
      .config=${{
        size: "m",
        variant: "tonal",
        icon,
        aria_label: label,
        ...more,
        tap_action: { action: "perform-action", perform_action: `vacuum.${service}`, target: { entity_id: this.config.entity } },
      }}
    ></materia-button>`;
    const main = (service, icon, label) => button(service, icon, label, { variant: "filled", label, flex: 2, wide: true });
    // Beside the cards of the user, the button is round.
    const beside = st.state === "idle" && this._cards?.length;
    const dock = has(RETURN_HOME) && button("return_to_base", "mdi:home-export-outline", t("vh_to_dock", this.hass), beside ? {} : { flex: 1, wide: true });
    const halted = st.state === "paused" || st.state === "error" || (fault && st.state !== "docked" && !this._vacuum.working);
    if (!halted && !this._vacuum.working) {
      // A robot that waits on the floor can go to its dock, beside the controls of the user.
      const start = this._cards?.length ? null : main("start", "mdi:play", t("vh_start", this.hass));
      if (st.state === "idle") return [start ?? nothing, dock || nothing];
      return start && [start];
    }
    return [
      halted
        ? main("start", "mdi:play", t("vh_resume", this.hass))
        : has(PAUSE)
          ? main("pause", "mdi:pause", t("vh_pause", this.hass))
          : nothing,
      has(STOP) ? button("stop", "mdi:stop", t("vh_stop", this.hass), { flex: 1, wide: true }) : nothing,
      dock && !["returning", "docked"].includes(st.state) ? dock : nothing,
    ];
  }

  /** The cards of the user. While a robot works, its own buttons take their place. */
  _shownCards(busy) {
    if (busy || !this._cards?.length) return [];
    return this._cards.filter((_, i) => {
      const conditions = this.config.cards?.[i]?.visibility;
      return !conditions?.length || conditionsMet(conditions, this.hass);
    });
  }

  /** The value at the right, with the entity that a tap opens. */
  _extra(st, active) {
    const vacuum = this._vacuum;
    const own = this.config.value != null;
    const level = this._level();
    // The number beside a shape that fills up is the number of that level.
    if (!own && level && (vacuum || this._num(st?.state) == null)) return { level: `${Math.round(level.value)}%`, value: `${Math.round(level.value)}%`, entity: level.entity };
    if (vacuum && !own) return vacuum.progress == null ? null : { value: vacuum.progress, unit: "%", entity: vacuum.progressEntity };
    if (!own && Number(this.config.countdown) > 0) {
      const left = this._secondsLeft();
      return left ? { value: left, unit: "s" } : null;
    }
    if (this._templatePending("value", "_resolvedValue")) return { value: BLANK };
    const n = own ? null : this._num(st?.state);
    const value = own ? this._field("value", "_resolvedValue") : n == null ? null : this._reading(st, n);
    if (value == null) return null;
    const unit = this._templatePending("unit", "_resolvedUnit") ? null : this._field("unit", "_resolvedUnit") ?? st?.attributes?.unit_of_measurement;
    return { value, unit };
  }

  /** The level that fills the shape: { value, entity, low }, or null. A vacuum uses its battery. */
  _level() {
    const entity = this.config.level_entity ?? this._vacuum?.batteryEntity;
    const st = this.hass.states[entity];
    const n = this._num(st?.state);
    if (n == null) return null;
    const value = Math.min(100, Math.max(0, n));
    const limit = this.config.level_low ?? (st.attributes?.device_class === "battery" || !this.config.level_entity ? LOW_BATTERY : null);
    return { value, entity, battery: st.attributes?.device_class === "battery", low: limit != null && value < Number(limit) };
  }

  _renderExtra(extra) {
    if (!extra) return nothing;
    const content = extra.level ? (this.config.variant === "plain" ? html`${extra.level.slice(0, -1)}<small>%</small>` : extra.level) : html`<span class="value">${extra.value}</span>${extra.unit ? html`<span class="unit">${extra.unit}</span>` : nothing}`;
    const cls = `extra ${extra.level ? "level" : ""}`;
    if (!extra.entity) return html`<div class=${cls}>${content}</div>`;
    return html`<button
      class=${cls}
      data-own-press
      aria-label=${`${this.hass.states[extra.entity]?.attributes?.friendly_name ?? extra.entity}: ${extra.value}${extra.unit ?? ""}`}
      @click=${(e) => {
        e.stopPropagation();
        this._fireMoreInfo(extra.entity);
      }}
    >${content}</button>`;
  }

  /** How far the device is, in percent, or null without a line. */
  _progress(active) {
    if (this._vacuum) return this._vacuum.progress;
    const n = active || this.config.active_state == null ? this._num(this.hass.states[this.config.progress_entity]?.state) : null;
    return n == null ? null : Math.min(100, Math.max(0, n));
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const st = this._stateObj;
    // After a reconnection, Home Assistant has no states for a moment. The card keeps its content.
    if (!st && this._lastView) return html`<ha-card class="unavailable" inert>${this._lastView}</ha-card>`;
    const unavailable = this._isUnavailable(st);
    // A prediction wins over the state that is reported, for the title and the color. So this
    // card and the card that sent the command change together.
    const predicted = st ? OptimismBus.peek(this.config.entity, st.state) : null;
    // A lock can report the wrong direction. See utils/lock-state.js.
    const effState = this._effectiveLockState(st);
    const effSt = st && effState !== st.state ? { ...st, state: effState } : st;
    const vacuum = st && !unavailable ? this._vacuum : null;
    const active = !unavailable && (vacuum
      ? vacuum.working
      : this._isActive(predicted ? { ...effSt, state: predicted } : effSt));

    const { fault, note } = this._shownAlerts(vacuum?.alerts);
    const status = vacuum?.status;
    const name = this._templatePending("name", "_resolvedName") ? BLANK : this._field("name", "_resolvedName") ?? st?.attributes?.friendly_name ?? this.config.entity;
    const numeric = this._num(st?.state) != null;

    let title;
    if (unavailable) title = t("unavailable", this.hass);
    else if (predicted) title = this._predictedLabel(predicted);
    else if (this._templatePending("title", "_resolvedTitle")) title = BLANK;
    else {
      title = this._field("title", "_resolvedTitle")
        ?? (status ? status.room ?? status.title : numeric ? name : this.hass.formatEntityState?.(effSt) ?? effSt.state);
    }

    // The line says what to do about a fault. Otherwise the text of the user, with the time left.
    let second;
    if (fault) second = fault.short ?? fault.text;
    else if (this._templatePending("secondary", "_resolvedSecondary")) second = BLANK;
    else {
      const own = this._field("secondary", "_resolvedSecondary");
      if (!status) second = own ?? (title === name ? "" : name);
      else if (status.left || status.room) second = [own ?? (status.room ? status.title : null), status.left].filter(Boolean).join(", ");
      else second = own && !status.drying ? own : status.secondary ?? own ?? name;
    }

    const plain = this.config.variant === "plain";
    const own = active && !this._ruleColor;
    const keys = own ? ["active_color", "_resolvedActiveColor"] : ["color", "_resolvedColor"];
    const keysOn = own ? ["active_color_on", "_resolvedActiveColorOn"] : ["color_on", "_resolvedColorOn"];
    // A color from a template without an answer yet: neutral, so no wrong color first.
    const waiting = this._templatePending(...keys) || this._templatePending(...keysOn);
    const pair = plain ? PAIR.plain : waiting ? WAITING : active ? PAIR.active : PAIR.rest;
    const bg = fault ? fault.color ?? PAIR.fault[0] : waiting ? pair[0] : this._field(...keys) ?? pair[0];
    const fg = fault ? fault.color_on ?? PAIR.fault[1] : waiting ? pair[1] : this._field(...keysOn) ?? pair[1];

    const large = !plain && this.config.size === "large";
    const progress = unavailable ? null : this._progress(active);
    const buttons = st ? this._vacuumButtons(st, fault) : null;
    const busy = !!buttons && st.state !== "idle";
    const cards = this._shownCards(busy);
    const ownIcon = this._field("icon", "_resolvedIcon");
    const icon = fault && vacuum && !ownIcon ? "mdi:robot-vacuum-alert" : ownIcon ?? (this._vacuum ? "mdi:robot-vacuum" : null);
    const level = unavailable ? null : this._level();
    // Without a shape, the level is a bar with the text of the state below it.
    const flat = plain && level != null;
    const face = this._templatePending("icon", "_resolvedIcon") ? nothing : icon ? html`<ha-icon .icon=${icon}></ha-icon>` : entityIcon(this.hass, effSt);
    const shape = html`<div class="shape ${active && !fault ? "turn" : ""}">
      ${level ? fillShape(level.value, level.low) : html`<svg viewBox="0 0 100 100" aria-hidden="true"><path d=${COOKIE} /></svg>`}
      ${face}
    </div>`;

    const left = unavailable ? null : this._secondsLeft();

    const open = () => this._handleAction(this.config.tap_action || { action: "more-info", entity: this.config.entity });
    const view = html`<div class="stack" style="--mh-bg:${bg};--mh-fg:${fg}">
      <div
        class="hero tap ${large ? "large" : ""} ${plain ? "plain" : ""} ${fault ? "fault" : ""} ${unavailable ? "unavailable" : ""} ${note ? "attached" : ""}"
        @click=${open}
      >
        <div class="top">
          ${plain ? html`<div class="icon">${face}</div>` : large ? nothing : shape}
          <div class="text" role="button" tabindex="0" @keydown=${pressKey(open)}>
            <div class="title">${title}</div>
            ${second && !flat ? html`<div class="secondary">${second}</div>` : nothing}
          </div>
          ${unavailable ? nothing : this._renderExtra(this._extra(st, active))}
          ${this._hasNavigateAction ? html`<ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>` : nothing}
        </div>
        ${large ? shape : nothing}
        ${flat ? html`${levelBar(level, name)}${second ? html`<div class="secondary">${second}</div>` : nothing}` : nothing}
        ${left != null ? barLine((left / Number(this.config.countdown)) * 100, name) : progress == null ? nothing : waveLine(progress, name)}
        ${buttons || cards.length
          ? html`<div class="controls" data-own-press @click=${(e) => e.stopPropagation()}>
              ${cards.length ? html`<div class="slot">${plain ? cards.map((card) => html`<div class="part">${card}</div>`) : cards}</div>` : nothing}${buttons ?? nothing}
            </div>`
          : nothing}
      </div>
      ${this._renderNote(note)}
    </div>`;
    if (st) this._lastView = view;
    return html`<ha-card>${view}</ha-card>`;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return this.config?.size === "large" ? 6 : 3;
  }
}

customElements.define("materia-hero", MateriaHero);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-hero",
  name: "Materia Hero",
  description: "The state of one device, with its progress and its controls. Knows a robot vacuum.",
  preview: true,
});
