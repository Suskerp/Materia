import { LitElement, html, nothing } from "lit";
import { entityOptions, selectCall, MAX_BUTTONS } from "../../utils/entity-options.js";
import { sensorIds } from "../../utils/sensor-average.js";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { updateCards } from "../../utils/child-cards.js";
import { EditedCard } from "../../utils/edited-card.js";
import { t } from "../../utils/i18n.js";
import { humidifierAction, humidifierModes } from "../humidifier/model.js";
import { CLIMATE_MODES, climateModeIcon, climateModeLabel, humidifierModeIcons, humidifierModeLabel, actionWord, lastMode, modeSize, modesInMenu, reportedAction, switchesInfo } from "./modes.js";
import { SIZES } from "../../elements/button-group/styles.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { OptimisticMixin } from "../../utils/optimistic.js";
import { PressController } from "../../utils/press.js";
import "../../primitives/options-menu.js";
import "./dial.js";
import { emptiedAction, hasTank, tankAdvice, tankFull, tankLevel } from "./tank.js";
import { refusedCard, sectionPanel } from "./section-cards.js";
import { roommindRoom, isHeld, nextChange, overrideMessage } from "./roommind.js";
import { clockOptions } from "../../utils/locale.js";

/**
 * Climate surface: one connected stack. The first segment holds the device
 * itself, with its name, its dial and its modes. Below it is a WALLET-style
 * accordion (exactly one section open, muted bars morph large on tap).
 *
 * MODULAR: everything below the mode group comes from `sections:` — no
 * built-ins. Each section is style "section" (cards for settings, see
 * section-cards.js), "menu" (compact row opening a materia-menu from an
 * entity's options or manual options) or "buttons" (the same options as a
 * button group in the row). `section_mode` says how the first kind
 * opens, for the whole card: "fold" (wallet accordion) or "link" (two-line
 * rows, each opening its cards in a pop-up). Sections take `info` (text or Jinja
 * template) and `actions: [{label, icon?, tap_action}]` chips for the open
 * bar. The card also works with no sections at all (dial + modes only).
 */

// The palette the dial speaks — mode buttons, zone switches and other accents
// all sync to the active hvac mode.
const MODE_COLORS = {
  heat: ["var(--md-sys-cust-color-climate-heat-accent, #a14614)", "var(--md-sys-cust-color-climate-heat-container, #ffeee9)"],
  cool: ["var(--md-sys-cust-color-climate-cool-accent, #327ea7)", "var(--md-sys-cust-color-climate-cool-container, #eaf3ff)"],
  auto: ["var(--md-sys-cust-color-climate-auto-accent, var(--md-sys-color-primary))", "var(--md-sys-cust-color-climate-auto-container, var(--md-sys-color-primary-container))"],
  heat_cool: ["var(--md-sys-cust-color-climate-auto-accent, var(--md-sys-color-primary))", "var(--md-sys-cust-color-climate-auto-container, var(--md-sys-color-primary-container))"],
  off: ["var(--md-sys-color-secondary)", "var(--md-sys-color-on-secondary)"],
  humidity: ["var(--md-sys-cust-color-climate-cool-accent, #205f82)", "var(--md-sys-cust-color-climate-cool-container, #eaf3ff)"],
  drying: ["var(--md-sys-cust-color-climate-cool-accent, #327ea7)", "var(--md-sys-cust-color-climate-cool-container, #eaf3ff)"],
};

// A water heater's modes have their own pairs.
const WATER_COLORS = {
  off: MODE_COLORS.off,
  eco: ["var(--md-sys-cust-color-water-eco, #c8e6c9)", "var(--md-sys-cust-color-on-water-eco, #256029)"],
  performance: ["var(--md-sys-cust-color-water-performance, #ffd1b0)", "var(--md-sys-cust-color-on-water-performance, #9c3a00)"],
};

class MateriaClimatePanel extends OptimisticMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".mini, .link, .press");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _openSection: { state: true },
    _rmRoom: { state: true },
    _holdChoice: { state: true },
    _holdError: { state: true },
    _resolvedName: { state: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-climate-panel-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("climate."))
      || Object.keys(hass?.states || {}).find((e) => e.startsWith("humidifier."))
      || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Materia Climate Panel: entity is required");
    for (const s of config.sections || []) {
      const refused = refusedCard(s);
      if (refused) throw new Error(`Materia Climate Panel: a section cannot hold "${refused}". It takes cards for settings, such as custom:materia-switch or custom:materia-level; for a choice, use custom:materia-button-group or a section with style: menu.`);
    }
    this.config = { ...config };
    if (this.isConnected) this._createExtraCards();
  }

  firstUpdated() {
    this._createExtraCards();
  }

  /** The cards of a closed section are not in the DOM. */
  get _needsEveryHass() {
    return !!this._extraEls?.some((els) => els.length);
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this._extraEls) {
      // Only the OPEN section's nested cards need live updates.
      const idx = this._openFold;
      this._extraEls[idx]?.forEach((el) => { el.hass = this.hass; });
    }
    this._reserveHeight();
    if (changedProps.has("hass")) {
      this._optimisticReconcile();
      this._resolveField("name", "_resolvedName");
      this._watchRoom();
    }
  }

  /* ---- RoomMind: how long a manual change holds ----------------------------- */

  get _rmArea() {
    return roommindRoom(this.config?.entity);
  }

  /** Re-read the RoomMind room whenever its hold or schedule moves. */
  _watchRoom() {
    const area = this._rmArea;
    if (!area || !this.hass) return;
    const a = this._entity?.attributes || {};
    const key = `${a.preset_mode}|${a.override_until}|${a.temperature}|${a.target_temp_low}`;
    if (!isHeld(this._entity)) this._holdChoice = null;
    if (key === this._rmKey) return;
    this._rmKey = key;
    this.hass.callWS({ type: "roommind/rooms/list" })
      .then((r) => { this._rmRoom = r?.rooms?.[area] ?? null; })
      .catch(() => { this._rmRoom = null; });
  }

  get _holdDefault() {
    const d = this.config.hold_default;
    return d == null || d === "next" ? "next" : Number(d);
  }

  /** Hours from now until the schedule's next change, null without one. */
  _hoursToNext() {
    const next = nextChange(this.hass, this._rmRoom);
    return next ? (next - Date.now()) / 3600000 : null;
  }

  async _hold(choice, target) {
    const hours = choice === "next" ? this._hoursToNext() : choice;
    const msg = overrideMessage(this._rmArea, this._rmRoom, this._entity, hours, target);
    this._holdChoice = choice;
    this._holdError = null;
    this._fireHaptic("light");
    try {
      await this.hass.callWS(msg);
    } catch (err) {
      this._holdChoice = null;
      this._holdError = t("cp_hold_failed", this.hass);
      console.warn("Materia: roommind/override/set failed", err);
    }
  }

  _resume() {
    this._holdChoice = null;
    this._callService("climate", "set_preset_mode", { entity_id: this.config.entity, preset_mode: "none" });
  }

  _clock(ms) {
    const lang = this.hass?.locale?.language || this.hass?.language;
    const d = new Date(ms);
    const sameDay = d.toDateString() === new Date().toDateString();
    return d.toLocaleString(lang, clockOptions(this.hass, { ...(!sameDay && { weekday: "short" }), hour: "2-digit", minute: "2-digit" }));
  }

  _holdSegment() {
    if (!this._rmArea || this.config.hold_choices === false || !isHeld(this._entity)) return nothing;
    const st = this._entity;
    const a = st.attributes;
    const attr = a.temperature != null ? "temperature" : "target_temp_low";
    const temp = this.hass.formatEntityAttributeValue?.(st, attr) ?? `${a[attr]} °C`;
    const until = a.override_until ? Date.parse(a.override_until) : null;
    const next = nextChange(this.hass, this._rmRoom);
    const atNext = until && next && Math.abs(until - next) < 90000;
    const sub = !until ? t("cp_hold_forever", this.hass)
      : atNext ? t("cp_hold_until_change", this.hass, { time: this._clock(until) })
      : t("cp_hold_until", this.hass, { time: this._clock(until) });
    const chosen = this._holdChoice ?? (atNext ? "next" : null);
    const choices = [
      { value: "next", label: next ? t("cp_hold_next_chip", this.hass, { time: this._clock(next) }) : t("cp_hold_next_chip_plain", this.hass) },
      ...[1, 2, 4].map((n) => ({ value: n, label: t("cp_hold_hours", this.hass, { n }) })),
    ];
    const [act, on] = this._chosenColors;
    return html`
      <div class="seg hold">
        <div class="hold-head">
          <ha-icon icon="mdi:hand-back-right-outline"></ha-icon>
          <div class="hold-text">
            <span class="hold-title">${t("cp_hold_title", this.hass, { temp })}</span>
            <span class="hold-sub">${this._holdError ?? sub}</span>
          </div>
          <button class="mini hold-resume" @click=${() => this._resume()}>
            <ha-icon icon="mdi:calendar-sync-outline" style="--mdc-icon-size:16px;"></ha-icon>${t("cp_hold_resume", this.hass)}
          </button>
        </div>
        <materia-button-group
          .hass=${this.hass}
          .config=${{
            // The entity routes taps to on_select; each option's `active` says what is held.
            entity: this.config.entity,
            size: "s",
            variant: "filled",
            equal_width: false,
            color_active: act,
            color_on_active: on,
            aria_label: t("cp_hold_for", this.hass),
            options: choices.map((c) => ({
              label: c.label,
              value: String(c.value),
              active: chosen === c.value,
              on_select: () => this._hold(c.value),
            })),
          }}
        ></materia-button-group>
      </div>
    `;
  }

  /* ---- model --------------------------------------------------------------- */

  get _entity() {
    return this.hass?.states[this.config.entity];
  }

  get _isHumidifier() {
    return this.config.entity.startsWith("humidifier.");
  }

  get _accentKey() {
    if (!this._isHumidifier) return this._entity?.state ?? "off";
    if (this._entity?.state === "off") return "off";
    return humidifierAction(this._entity) === "drying" ? "drying" : "humidity";
  }

  /* ---- fragments ------------------------------------------------------------ */

  /** The colors of the chosen button, in each group of the card. */
  get _chosenColors() {
    return MODE_COLORS[this._accentKey] ?? MODE_COLORS.off;
  }

  get _modeSize() {
    return modeSize(this.config, this._modes.length + (this._isHumidifier ? 1 : 0));
  }

  /** The modes with a button. A device that is unavailable may leave out its
   *  modes: then these are the last ones it had, or the ones in the config. */
  get _modes() {
    const a = this._entity?.attributes ?? {};
    const chosen = this._isHumidifier ? this.config.modes : this.config.hvac_modes;
    const wanted = chosen?.length ? chosen : null;
    const known = (modes) => (this._isHumidifier ? modes : modes.filter((m) => CLIMATE_MODES.includes(m)));
    const own = known(this._isHumidifier ? humidifierModes(a) : a.hvac_modes ?? []).filter((m) => !wanted || wanted.includes(m));
    if (own.length || !this._isUnavailable(this._entity)) return (this._lastModes = own);
    return this._lastModes?.length ? this._lastModes : known(wanted ?? []);
  }

  /** Where the names of the modes are not on their buttons, the dial shows the mode:
   *  in a narrow card, or always. */
  get _modeWord() {
    const modes = this._modes.length + (this._isHumidifier ? 1 : 0);
    if ((!this._isHumidifier && this.config.show_modes === false) || !modes) return "always";
    if (modesInMenu(this.config, modes)) return undefined;
    if (modes <= 3) return undefined;
    return SIZES[this._modeSize].height < 56 ? "always" : "narrow";
  }

  _modeGroup() {
    if (!this._isHumidifier && this.config.show_modes === false) return nothing;
    const modes = this._modes;
    if (!modes.length && !this._isHumidifier) return nothing;
    const options = this._isHumidifier ? this._humidifierOptions(modes) : this._climateOptions(modes);
    if (modesInMenu(this.config, options.length)) return this._modeMenu(options);
    const [act, on] = this._chosenColors;
    // Three names fit beside their icons. More of them stand below the icons, which needs 56 px.
    const below = options.length > 3;
    const iconsOnly = below && SIZES[this._modeSize].height < 56;
    return html`
      <div class="modes ${below ? "below" : options.length === 2 ? "even" : ""} ${!SIZES[this.config.mode_size] && this._modeSize === "s" ? "auto" : ""}">
        <materia-button-group
          .hass=${this.hass}
          .config=${{
            entity: this.config.entity,
            size: this._modeSize,
            variant: "filled",
            color_active: act,
            color_on_active: on,
            ...(this._isHumidifier ? { aria_label: t("humidifier_modes", this.hass) } : {}),
            options: options.map(({ label, ...option }) => ({ ...option, aria_label: label, ...(iconsOnly ? {} : { label }) })),
          }}
        ></materia-button-group>
      </div>
    `;
  }

  /** The mode of the device now: "off", or the mode that it is in. */
  _optimisticActual() {
    const st = this._entity;
    if (!st || this._isUnavailable(st)) return null;
    return this._isHumidifier && st.state !== "off" ? String(st.attributes.mode ?? "on") : st.state;
  }

  /** Many modes: a button for the power, and a button with the mode that opens a menu. */
  _modeMenu(options) {
    const power = options.find(({ value }) => value === "off" || value === "__power__");
    const mode = this._optimistic;
    const on = mode != null && mode !== "off";
    const items = options.filter((option) => option !== power);
    const current = on ? items.find(({ value }) => value === mode) : null;
    const word = current?.label ?? (on && mode !== "on" ? climateModeLabel(this.hass, this._entity, mode) : t(mode == null ? "unavailable" : on ? "cp_mode" : "humidifier_action_off", this.hass));
    const [act, onAct] = this._chosenColors;
    const menu = () => this.renderRoot?.querySelector("materia-options-menu");
    const open = (e) => {
      // A tap next to the button and its menu closes the menu.
      menu().owner = e.currentTarget.parentElement;
      menu().width = e.currentTarget.offsetWidth;
      menu().toggle(e);
    };
    const { height } = SIZES[this._modeSize];
    return html`
      <div
        class="modes menu ${!SIZES[this.config.mode_size] && this._modeSize === "s" ? "auto" : ""}"
        role="group"
        aria-label=${t(this._isHumidifier ? "humidifier_modes" : "cp_modes", this.hass)}
        style="--mode-height:${height}px;--mode-on:${act};--mode-on-text:${onAct};"
      >
        ${power
          ? html`<button type="button" class="power press ${on ? "on" : ""}" aria-label=${t("media_power", this.hass)} aria-pressed=${on ? "true" : "false"} ?disabled=${mode == null} @click=${() => this._togglePower(on, items)}>
              <ha-icon icon=${climateModeIcon("off")}></ha-icon>
            </button>`
          : nothing}
        <div class="pick"><button
          type="button"
          class="mode press"
          aria-label=${`${t("cp_mode", this.hass)}: ${word}`}
          aria-haspopup="menu"
          aria-expanded=${menu()?.open ? "true" : "false"}
          ?disabled=${mode == null}
          @click=${open}
          @keydown=${(e) => {
            if (!["ArrowDown", "ArrowUp"].includes(e.key) || menu().open) return;
            e.preventDefault();
            open(e);
          }}
        >
          ${current?.icon ? html`<ha-icon icon=${current.icon}></ha-icon>` : nothing}
          <span>${word}</span>
          <ha-icon class="arrow" icon="mdi:menu-down"></ha-icon>
        </button>
        <materia-options-menu
          .hass=${this.hass}
          .items=${items.map((mine) => ({
            label: mine.label,
            icon: mine.icon,
            active: mine === current,
            pick: () => {
              this._optimisticSet(mine.value);
              this._fireHaptic("light");
              if (mine.on_select) mine.on_select();
              else this._handleAction(mine.tap_action);
              this.renderRoot.querySelector(".mode").focus();
            },
          }))}
          @menu-changed=${() => this.requestUpdate()}
        ></materia-options-menu></div>
      </div>
    `;
  }

  /** Off, or on again in the last mode. */
  _togglePower(on, items) {
    const { entity } = this.config;
    this._fireHaptic("light");
    if (this._isHumidifier) {
      this._optimisticSet(on ? "off" : this._entity.attributes.mode ?? "on");
      return this._callService("humidifier", on ? "turn_off" : "turn_on", { entity_id: entity });
    }
    if (on) {
      this._optimisticSet("off");
      return this._callService("climate", "set_hvac_mode", { entity_id: entity, hvac_mode: "off" });
    }
    const mode = lastMode(this._entity, this._lastOn, items.map(({ value }) => value));
    if (!mode) return this._callService("climate", "turn_on", { entity_id: entity });
    this._optimisticSet(mode);
    return this._callService("climate", "set_hvac_mode", { entity_id: entity, hvac_mode: mode });
  }

  _climateOptions(modes) {
    return modes.map((mode) => ({
      icon: climateModeIcon(mode),
      label: climateModeLabel(this.hass, this._entity, mode),
      value: mode,
      tap_action: {
        action: "perform-action",
        perform_action: "climate.set_hvac_mode",
        data: { hvac_mode: mode },
        target: { entity_id: this.config.entity },
      },
    }));
  }

  _humidifierOptions(modes) {
    const isOn = this._entity?.state !== "off";
    const currentMode = this._entity?.attributes?.mode;
    const icons = humidifierModeIcons(modes);
    return [{
      icon: climateModeIcon("off"),
      label: t("humidifier_action_off", this.hass),
      value: "__power__",
      active: !isOn,
      tap_action: {
        action: "perform-action",
        perform_action: `humidifier.${isOn ? "turn_off" : "turn_on"}`,
        target: { entity_id: this.config.entity },
      },
    }, ...modes.map((mode, i) => ({
      icon: icons[i],
      label: humidifierModeLabel(this.hass, mode),
      value: mode,
      active: isOn && mode === currentMode,
      on_select: () => this._selectHumidifierMode(mode),
    }))];
  }

  async _selectHumidifierMode(mode) {
    if (this._entity?.state === "off") {
      const powered = await this._callService("humidifier", "turn_on", {
        entity_id: this.config.entity,
      });
      if (!powered.ok) return;
      // Several integrations acknowledge turn_on before their entity changes
      // to `on`. Sending set_mode during that gap is accepted by HA but
      // ignored by the device, which made mode chips appear to do nothing.
      await this._waitForHumidifierPower();
    }
    await this._callService("humidifier", "set_mode", {
      entity_id: this.config.entity,
      mode,
    });
  }

  _waitForHumidifierPower(timeout = 4000) {
    const started = performance.now();
    return new Promise((resolve) => {
      const check = () => {
        if (this._entity?.state !== "off" || performance.now() - started >= timeout) {
          resolve();
          return;
        }
        setTimeout(check, 100);
      };
      check();
    });
  }

  /* ---- wallet accordion: EVERY section is chrome around nested cards -------
     No built-ins: `sections:` is the whole story. Each section:
       { style: "section" | "menu" | "buttons", title, icon,
         cards: [...]                     (section style)
         entity, options?, substate?      (menu style)
         entity, options?, compact?       (buttons style)
         heading                          (link mode: the pop-up's, default title)
         info | info_entity, actions: [{label, icon?, tap_action}] } */
  get _sectionConfigs() {
    return (this.config.sections || []).map((s) => ({ style: "section", ...s }));
  }

  /** One wallet section is always open, by default the first that folds. */
  get _firstFold() {
    return this._sectionConfigs.findIndex((s) => s.style === "section");
  }

  /** The open section. The editor can remove the one that was open. */
  get _openFold() {
    return this._sectionConfigs[this._openSection]?.style === "section" ? this._openSection : this._firstFold;
  }

  get _links() {
    return this.config.section_mode === "link";
  }

  /** A section's title or icon; BLANK while its template is pending. */
  _sectionField(i, key, raw) {
    this._resolveTemplateValue(`sec_${key}_${i}`, raw);
    return this._isTemplate(raw) ? this._tplResults?.[`sec_${key}_${i}`] ?? BLANK : raw;
  }

  _renderLink(s, i) {
    return html`
      <button type="button" class="seg link" @click=${() => this._handleAction(sectionPanel(this._sectionConfigs[i], s.title))}>
        ${s.icon ? html`<ha-icon class="link-icon" .icon=${s.icon}></ha-icon>` : nothing}
        <span class="link-text">
          <span class="link-title">${s.title}</span>
          ${s.info ? html`<span class="link-sub">${s.info}</span>` : nothing}
        </span>
        <ha-icon class="link-chev" icon="mdi:chevron-right"></ha-icon>
      </button>`;
  }

  _renderMenu(s) {
    return html`
      <div class="seg menu-seg">
        <materia-menu .hass=${this.hass} .config=${s.menuConfig}></materia-menu>
      </div>`;
  }

  /** buttons style: every option visible, three at most. `compact` puts them beside the text
   *  as icons, otherwise they stand below it as words, `secondary` included. */
  _renderButtons(s, i) {
    const { entity, options, compact } = s.section;
    const stateObj = this.hass.states[entity];
    const choices = entityOptions(entity, stateObj, options);
    // Too many for one row: a menu, so that no option is lost.
    if (choices.length > MAX_BUTTONS) return this._renderMenu(s);
    const water = entity?.startsWith("water_heater.");
    // An option without an icon would leave an empty button.
    const icons = compact && choices.every((o) => o.icon);
    const current = choices.find((o) => String(o.value) === stateObj?.state);
    const buttons = choices.map((o, j) => {
      const key = `opt${i}_${j}`;
      this._resolveTemplateValue(key, o.secondary);
      const extra = this._isTemplate(o.secondary) ? this._tplResults?.[key] : o.secondary;
      const text = [o.label || o.value, extra].filter(Boolean).join(", ");
      return {
        value: o.value,
        aria_label: text,
        ...(icons ? { icon: o.icon } : { label: text }),
        colors: water ? WATER_COLORS[o.value] : undefined,
        on_select: (value) => {
          const call = selectCall(entity, value);
          if (call) this._callService(...call);
        },
      };
    });
    return html`
      <div class="seg btn-seg ${icons ? "compact" : ""}" style="--n:${choices.length}">
        <div class="btn-row">
          ${s.icon ? html`<ha-icon class="link-icon" icon=${s.icon}></ha-icon>` : ""}
          <span class="link-text">
            <span class="link-title">${s.title}</span>
            <span class="link-sub">${s.info || current?.label || (stateObj ? this.hass.formatEntityState?.(stateObj) ?? stateObj.state : BLANK)}</span>
          </span>
        </div>
        <materia-button-group
          .hass=${this.hass}
          .config=${{ entity, size: "s", variant: "tonal", equal_width: icons, aria_label: s.title, options: buttons }}
        ></materia-button-group>
      </div>`;
  }

  /** materia-menu config for a menu-style section (also the nested card when
   *  a menu entity sits inside a wallet section). */
  _menuCardConfig(s) {
    const cfg = {
      type: "custom:materia-menu",
      entity: s.entity,
      icon: s.icon,
      name: s.title,
      menu_variant: "expressive",
    };
    if (s.options?.length) cfg.options = s.options;
    if (s.substate != null) cfg.substate = s.substate;
    if (s.state_colors) cfg.state_colors = s.state_colors;
    return cfg;
  }

  _createExtraCards() {
    const gen = (this._extraGen = (this._extraGen || 0) + 1);
    // Rows with another style, and rows that open a pop-up, have no nested cards.
    const lists = this._sectionConfigs.map((s) =>
      s.style !== "section" || this._links ? [] : (s.cards ?? (s.entity ? [this._menuCardConfig(s)] : []))
    );
    updateCards(this, this._extraEls?.flat(), lists.flat(), (els) => {
      if (gen !== this._extraGen) return;
      let at = 0;
      this._extraEls = lists.map((list) => els.slice(at, (at += list.length)));
      this.requestUpdate();
    });
  }

  _edited = new EditedCard(this, () =>
    (this._extraEls ?? []).flatMap((els, i) => els.map((el, n) => [el, ["sections", i, ...(this.config.sections[i]?.cards ? ["cards", n] : [])]])),
    "_openSection"
  );

  /** The row that is open in the editor is also open in the preview. */
  willUpdate(changed) {
    super.willUpdate?.(changed);
    const st = this._entity;
    if (st && st.state !== "off" && !this._isUnavailable(st)) this._lastOn = st.state;
    const [list, i] = this._edited.path;
    if (list === "sections" && this._sectionConfigs[i]?.style === "section") this._openSection = i;
  }

  _accordionSections() {
    return this._sectionConfigs.map((s, i) => {
      // info: literal text, Jinja template (live via render_template), or the
      // formatted state of info_entity.
      let info = "";
      if (s.info != null && s.style === "section" && this._isUnavailable(this._entity)) {
        // The text is about the device. Without the device it can be out of date.
        info = t("unavailable", this.hass);
      } else if (s.info != null) {
        if (this._isTemplate(s.info)) {
          this._resolveTemplateValue(`secInfo${i}`, s.info);
          info = this._tplResults?.[`secInfo${i}`] ?? BLANK;
        } else {
          info = s.info;
        }
      } else if (s.info_entity) {
        const st = this.hass.states[s.info_entity];
        info = st ? (this.hass.formatEntityState?.(st) ?? st.state) : "";
      } else if (s.style === "section") {
        info = switchesInfo(this.hass, s.cards);
      }
      // Actions live IN the bar while open — chips like "All off"/"All on".
      const actions = s.actions?.length
        ? html`
          <div class="acc-actions">
            ${s.actions.map((a) => html`
              <button class="mini" @click=${(e) => { e.stopPropagation(); this._handleAction(a.tap_action); }}>
                ${a.icon ? html`<ha-icon icon=${a.icon} style="--mdc-icon-size:15px;"></ha-icon>` : ""}${a.label ?? ""}
              </button>
            `)}
          </div>
        `
        : null;
      return {
        style: s.style,
        section: s,
        menuConfig: s.style === "menu" || s.style === "buttons" ? this._menuCardConfig(s) : null,
        title: this._sectionField(i, "title", s.title) ?? t("cp_section_default", this.hass, { n: i + 1 }),
        icon: this._sectionField(i, "icon", s.icon),
        info,
        actions,
        body: this._extraEls?.[i]?.length ? html`<div class="acc-cards">${this._extraEls[i]}</div>` : nothing,
      };
    });
  }

  _openAcc(i) {
    if (this._openFold === i) return; // wallet invariant: one always large
    this._openSection = i;
    this._fireHaptic("light");
    // Catch-up hass for section children that were dormant.
    this._extraEls?.[i]?.forEach((el) => { el.hass = this.hass; });
  }

  /** reserve_height: keep the card as tall as its TALLEST section, so
   *  cycling the wallet never reflows the dashboard below. Opt-in. */
  _reserveHeight() {
    const stack = this.renderRoot?.querySelector(".stack");
    if (!stack) return;
    if (!this.config.reserve_height) {
      stack.style.minHeight = "";
      return;
    }
    requestAnimationFrame(() => {
      const inners = [...stack.querySelectorAll(".acc-inner")];
      if (!inners.length) return;
      const openInner = stack.querySelector(".acc-sec.open .acc-inner");
      stack.style.minHeight = "";
      const base = stack.offsetHeight - (openInner?.offsetHeight || 0);
      const maxInner = Math.max(...inners.map((el) => el.scrollHeight));
      stack.style.minHeight = `${base + maxInner}px`;
    });
  }

  /** The name of the device, above the dial. */
  _head() {
    const raw = this.config.name;
    if (!raw) return nothing;
    return html`<div class="head">
      <div class="name">${this._templatePending("name", "_resolvedName") ? BLANK : this._isTemplate(raw) ? this._resolvedName : raw}</div>
    </div>`;
  }

  /** The water tank: a row that keeps its height when the tank is full. */
  _tankRow() {
    if (!hasTank(this.config)) return nothing;
    const full = tankFull(this.hass, this.config);
    const level = tankLevel(this.hass, this.config);
    const flag = this.hass.states[this.config.tank_full_entity];
    const known = level != null || (!this.config.tank_entity && !this._isUnavailable(flag));
    const text = full ? tankAdvice(this._entity) : !known ? "unavailable" : level == null ? "cp_tank_not_full" : null;
    return html`<div class="seg tank ${full ? "full" : ""}">
      <ha-icon class="link-icon" icon="mdi:cup-water"></ha-icon>
      <span class="link-text">
        <span class="link-title" role="status">${t(full ? "cp_tank_full" : "cp_tank", this.hass)}</span>
        <span class="link-sub">${text ? t(text, this.hass) : `${Math.round(level)}\u00a0%`}</span>
      </span>
      ${this._emptiedButton(full)}
    </div>`;
  }

  /** The button for after the tank is emptied. Before the tank is full, it asks first. */
  _emptiedButton(full) {
    const action = emptiedAction(this.config);
    // A helper that marks a full tank is off until then, so there is nothing to turn off.
    if (!action || (!full && !this.config.tank_emptied_action && this.config.tank_full_entity.startsWith("input_boolean."))) return nothing;
    const ask = full ? action : { ...action, confirmation: action.confirmation || { text: t("cp_tank_emptied_ask", this.hass) } };
    return html`<button type="button" class="emptied press" @click=${() => this._handleAction(ask)}>${t("cp_tank_emptied", this.hass)}</button>`;
  }

  render() {
    if (!this.hass || !this.config) return html``;
    if (!this._entity) return html`<ha-card class="panel">${t("entity_not_found_with_id", this.hass, { entity: this.config.entity })}</ha-card>`;
    const secs = this._accordionSections();
    const open = this._openFold;
    // Mode sync via inherited CSS vars: every nested materia-switch picks up
    // the active mode's pair (strong accent track, light container thumb) —
    // no per-row templates needed. Mode off → unset → the spec primary pair.
    const mode = this._accentKey;
    const sync = mode !== "off" && MODE_COLORS[mode];
    const modes = this._modeGroup();
    const head = this._head();
    const small = this.config.dial_size === "small";
    const doing = actionWord(this.hass, reportedAction(this._entity));
    const tucked = head !== nothing && small && (this.config.steppers ?? "side") === "side";
    // The accordion sections LIVE IN the connected stack (2px seams, group
    // silhouette), below the device: closed bars are compact segments, the
    // open one grows tall.
    return html`
      <ha-card class="panel" style=${sync ? `--ms-track:${sync[0]};--ms-thumb:${sync[1]};` : ""}>
        <div class="stack ${this.config.reserve_height ? "reserve" : ""} ${this._isUnavailable(this._entity) ? "gone" : ""}">
        <div class="seg hero ${small ? "small" : ""} ${tucked ? "tucked" : ""}">
        ${head}
        ${doing ? html`<div class="doing">${doing}</div>` : nothing}
        <materia-climate-dial
          class=${this.config.dial_size === "large" ? "large" : nothing}
          .hass=${this.hass}
          .config=${{
            entity: this.config.entity,
            show_current: this.config.show_current,
            wave: this.config.wave ?? "auto",
            steppers: this.config.steppers ?? "side",
            dial_size: this.config.dial_size,
            mode_word: this._modeWord,
            ...(this.config.step != null ? { step: this.config.step } : {}),
            ...(this.config.min_temp != null ? { min_temp: this.config.min_temp } : {}),
            ...(this.config.max_temp != null ? { max_temp: this.config.max_temp } : {}),
            ...(sensorIds(this.config.temperature_entity).length ? { temperature_entity: this.config.temperature_entity } : {}),
            ...(sensorIds(this.config.humidity_entity).length ? { humidity_entity: this.config.humidity_entity } : {}),
            ...(this.config.min_humidity != null ? { min_humidity: this.config.min_humidity } : {}),
            ...(this.config.max_humidity != null ? { max_humidity: this.config.max_humidity } : {}),
            // A fixed hold on a RoomMind room: send the change with its duration.
            ...(this._rmArea && this._holdDefault !== "next"
              ? { on_target: (temp) => this._hold(this._holdDefault, temp) }
              : {}),
          }}
        ></materia-climate-dial>
        ${modes}
        </div>
          ${this._tankRow()}
          ${this._holdSegment()}
          ${secs.map((s, i) => s.style === "menu"
            ? this._renderMenu(s)
            : s.style === "buttons" ? this._renderButtons(s, i)
            : this._links ? this._renderLink(s, i)
            : html`
              <div class="seg acc-sec ${open === i ? "open" : ""}">
                <div class="acc-bar" @click=${() => this._openAcc(i)}>
                  ${s.icon ? html`<ha-icon class="acc-icon" icon=${s.icon}></ha-icon>` : ""}
                  <span class="acc-title">${s.title}</span>
                  ${open === i
                    ? s.actions ?? nothing
                    : html`<span class="acc-info">${s.info}</span><ha-icon class="acc-chev" icon="mdi:chevron-down"></ha-icon>`}
                </div>
                <div class="acc-body"><div class="acc-inner">${s.body}</div></div>
              </div>`)}
        </div>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto" };
  }

  getCardSize() {
    return 6;
  }
}

customElements.define("materia-climate-panel", MateriaClimatePanel);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-climate-panel",
  name: "Materia Climate Panel",
  description: "Climate panel: thermostat dial hero, mode group, and wallet sections you compose with any cards or menus.",
  preview: true,
});
