import { LitElement, html, nothing, render } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { t } from "../../utils/i18n.js";
import { entityOptions, selectCall } from "../../utils/entity-options.js";
import { setPending } from "../../utils/pending-states.js";
import { motionTiming } from "../../utils/motion.js";
import { styles } from "./styles.js";
import { stateColorList } from "./state-colors.js";
import { loadEditors } from "../../utils/load-editors.js";
import "../menu-list/index.js";

const GAP = 4;
/** How long a choice stays when Home Assistant does not report it. Some devices answer only after 10 seconds. */
const PENDING_MS = 30000;

/** The space between the menu and the edge of the screen. */
const EDGE = 8;
/** The smallest height of a menu that scrolls: three options. */
const SMALLEST = 152;

/**
 * materia-menu — two kinds of menu:
 *   select (default): a field showing the entity's value; the menu picks one
 *     of its options (input_select, select, water_heater, or `options`).
 *   list (`mode: list`, or when it has `items`): an icon button whose menu
 *     holds rows: a switch per entity, dividers and "All off / All on"
 *     (rendered by materia-menu-list). A media header's power button is one.
 *
 * The menu of a select floats: it has a shadow, and it stands 4 px from the field with the
 * width of its names. `menu_variant: vibrant` (default) has a color of its own, and
 * `standard` the color of a surface.
 */
class MateriaMenu extends DisabledMixin(ActionMixin(LitElement)) {
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    /** Set by a media header: its place in a connected button pair, and the element a click may land in. */
    seg: { attribute: false },
    owner: { attribute: false },
    _open: { state: true },
    _optimisticValue: { state: true },
    _resolvedIcon: { state: true },
    _resolvedName: { state: true },
    _resolvedSubstate: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-menu-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find(
      (e) => e.startsWith("input_select.") || e.startsWith("select.")
    ) || "";
    return { entity };
  }

  setConfig(config) {
    this.config = { position: "auto", ...config };
    this._open = false;
  }

  get _resolvedOptions() {
    return entityOptions(this.config.entity, this.hass?.states[this.config.entity], this.config.options);
  }

  /** Effective open direction. position: "auto" (default) measures the
   *  viewport at open time — below if the menu fits (or below has more room),
   *  above otherwise. Explicit "below"/"above" always win. */
  get _pos() {
    if (this.config.position === "above" || this.config.position === "below") {
      return this.config.position;
    }
    return this._effPos ?? "below";
  }

  _computeEffPos() {
    const trigger = this.shadowRoot?.querySelector(".trigger");
    if (!trigger) return "below";
    const r = trigger.getBoundingClientRect();
    const height = this._resolvedOptions.length * 48 + 8;
    const below = window.innerHeight - r.bottom - GAP - EDGE;
    return below >= height || below >= r.top ? "below" : "above";
  }

  get _currentValue() {
    if (this._optimisticValue != null) return this._optimisticValue;
    return this.hass?.states[this.config.entity]?.state ?? "";
  }

  /** Optional secondary text shown after the state, e.g. "Playing · Spotify".
   *  Source order: substate (literal/template) → substate_entity(+attribute). */
  get _substate() {
    const cfg = this.config;
    if (cfg.substate != null && cfg.substate !== "") {
      return this._isTemplate(cfg.substate) ? (this._resolvedSubstate ?? "") : cfg.substate;
    }
    if (cfg.substate_entity) {
      const so = this.hass?.states[cfg.substate_entity];
      if (!so) return "";
      const raw = cfg.substate_attribute ? so.attributes?.[cfg.substate_attribute] : so.state;
      return raw == null ? "" : String(raw);
    }
    return "";
  }

  _toggle() {
    if (!this._open && this._isUnavailable(this.hass?.states[this.config.entity])) return;
    if (!this._open) this._effPos = this._computeEffPos();
    this._open = !this._open;
  }

  /** Closes the menu, and the field has the focus again. */
  _closeToTrigger() {
    this._open = false;
    this.shadowRoot?.querySelector(".trigger")?.focus({ preventScroll: true });
  }

  _onTriggerKey(e) {
    if (!["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key) || this._open) return;
    e.preventDefault();
    this._byKey = true;
    this._toggle();
  }

  /** The arrows go around, and a letter goes to the next option that starts with it. */
  _onMenuKey(e) {
    const rows = [...this._portalRoot.querySelectorAll(".menu-item")];
    const at = rows.indexOf(this._portalRoot.activeElement);
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      e.stopPropagation();
      return this._closeToTrigger();
    }
    let next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: rows.length - 1 }[e.key];
    if (next === undefined && e.key.length === 1 && e.key !== " ") {
      const letter = e.key.toLowerCase();
      const order = rows.map((_, i) => (at + 1 + i) % rows.length);
      next = order.find((i) => rows[i].innerText.trim().toLowerCase().startsWith(letter));
    }
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    rows[(next + rows.length) % rows.length]?.focus();
  }

  _selectOption(opt) {
    const value = opt.value;
    this._optimisticValue = value;
    this._closeToTrigger();

    const call = selectCall(this.config.entity, value);
    if (call) this._callService(...call);

    clearTimeout(this._optimisticTimer);
    this._optimisticTimer = setTimeout(() => {
      this._optimisticValue = null;
    }, PENDING_MS);
  }

  /** Home Assistant refused the action: show the real value again. */
  _onRefused() {
    super._onRefused?.();
    clearTimeout(this._optimisticTimer);
    this._optimisticValue = null;
  }

  connectedCallback() {
    super.connectedCallback();
    // Close when clicking anywhere outside the trigger AND outside the portal.
    this._outsideClickHandler = (e) => {
      if (!this._open) return;
      const path = e.composedPath?.() || [];
      if (path.includes(this) || (this._portal && path.includes(this._portal))) return;
      this._open = false;
    };
    document.addEventListener("click", this._outsideClickHandler);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("click", this._outsideClickHandler);
    clearTimeout(this._optimisticTimer);
    this._optimisticValue = null;
    setPending(this, this.config?.entity);
    clearTimeout(this._portalTimer);
    this._detachReposition();
    this._removePortal();
  }

  updated(changedProps) {
    if (changedProps.has("_optimisticValue")) setPending(this, this.config.entity, this._optimisticValue);
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("icon", "_resolvedIcon");
      this._resolveField("name", "_resolvedName");
      this._resolveField("substate", "_resolvedSubstate");
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      // Read before the menu opens, so its lines are there from the first frame.
      this.config.options?.forEach((o, i) => this._resolveTemplateValue(`option${i}`, o.secondary));
    }
    if (changedProps.has("hass") && this._optimisticValue != null) {
      const actual = this.hass?.states[this.config.entity]?.state;
      if (actual === this._optimisticValue) {
        this._optimisticValue = null;
        clearTimeout(this._optimisticTimer);
      }
    }

    if (changedProps.has("_open")) {
      if (this._open) this._openPortal();
      else this._closePortal();
    } else if (this._open && this._portalRoot && !this._closing) {
      // Keep the open panel's selection / colors fresh on state updates.
      this._renderPortal();
      this._positionPortal();
    }
  }

  /** Find the state_colors entry matching the current state (string or list). */
  _matchStateColor(state) {
    return stateColorList(this.config.state_colors).find((e) =>
      Array.isArray(e.state)
        ? e.state.map(String).includes(String(state))
        : String(e.state) === String(state)
    );
  }

  /** `surface` is the older name of `standard`. */
  get _standard() {
    return ["standard", "surface"].includes(this.config.menu_variant);
  }

  /** Resolve trigger/panel colors from config + state_colors. */
  _colors() {
    const stateObj = this.hass.states[this.config.entity];
    const unavailable = this._isUnavailable(stateObj);
    const currentValue = this._currentValue;
    let bg = this._resolvedColor || this.config.color;
    let fg = this._resolvedColorOn || this.config.color_on;
    const sc = this.config.state_colors ? this._matchStateColor(currentValue) : null;
    if (sc) {
      if (sc.color) bg = sc.color;
      if (sc.color_on) fg = sc.color_on;
    }
    const colored = !unavailable && (bg || fg);
    const triggerStyle = colored
      ? `${bg ? `background-color:${bg};` : ""}${fg ? `color:${fg};` : ""}`
      : "";
    // A menu in the standard style has the colors of its field.
    const panelStyle = colored && this._standard
      ? `${bg ? `--_surf:${bg};` : ""}${fg ? `color:${fg};--menu-selected-bg:color-mix(in srgb, ${fg} 22%, transparent);--menu-selected-fg:${fg};` : ""}`
      : "";
    return { stateObj, unavailable, currentValue, colored, triggerStyle, panelStyle };
  }

  /* ---- Top-layer portal ----------------------------------------- */
  /* The dropdown is rendered into a body-level element so it escapes any
     ancestor stacking context (e.g. a swipe/carousel card's pagination, or an
     overflow container). It carries its own shadow root with the same adopted
     styles, and we copy the live theme custom properties onto it because a
     body-level node won't otherwise inherit them. */

  _ensurePortal() {
    if (this._portal) return;
    const host = document.createElement("div");
    host.className = "materia-menu-portal";
    host.style.cssText = "position:fixed; z-index:1000; pointer-events:auto; min-width:112px;";
    const root = host.attachShadow({ mode: "open" });
    const sheets = Array.isArray(styles) ? styles : [styles];
    if ("adoptedStyleSheets" in root && sheets.every((s) => s.styleSheet)) {
      root.adoptedStyleSheets = sheets.map((s) => s.styleSheet);
    } else {
      const styleEl = document.createElement("style");
      styleEl.textContent = sheets.map((s) => s.cssText).join("\n");
      root.appendChild(styleEl);
    }
    document.body.appendChild(host);
    this._portal = host;
    this._portalRoot = root;
  }

  _removePortal() {
    if (this._portal) {
      this._portal.remove();
      this._portal = null;
      this._portalRoot = null;
    }
  }

  /** Copy the menu's resolved CSS custom properties onto the body-level host. */
  /** Only the vars the dropdown styles actually reference — enumerating the
   *  FULL computed-style list (thousands of entries in a themed frontend) and
   *  copying every custom property took 50-200ms per open on tablets. */
  static PORTAL_VARS = [
    "--card-background-color",
    "--md-sys-color-on-surface",
    "--md-sys-color-on-tertiary",
    "--md-sys-color-on-tertiary-container",
    "--md-sys-color-surface-container-low",
    "--md-sys-color-tertiary",
    "--md-sys-color-tertiary-container",
    "--primary-text-color",
    "--materia-font-body",
  ];

  _syncThemeVars() {
    if (!this._portal) return;
    const cs = getComputedStyle(this);
    for (const prop of MateriaMenu.PORTAL_VARS) {
      const v = cs.getPropertyValue(prop);
      if (v) this._portal.style.setProperty(prop, v);
      else this._portal.style.removeProperty(prop);
    }
  }

  _positionPortal() {
    if (!this._portal) return;
    const trigger = this.shadowRoot?.querySelector(".trigger");
    if (!trigger) return;
    const r = trigger.getBoundingClientRect();
    const host = this._portal;
    host.style.maxWidth = `min(${Math.max(280, r.width)}px, calc(100vw - ${2 * EDGE}px))`;
    // A scrollbar of the page can take room, so measure where the right side of the window is.
    host.style.right = "0px";
    host.style.right = `${Math.max(EDGE, host.getBoundingClientRect().right - r.right)}px`;
    const above = this._pos === "above";
    const room = (above ? r.top : window.innerHeight - r.bottom) - GAP - EDGE;
    host.style.setProperty("--menu-height", `${Math.max(SMALLEST, room)}px`);
    host.style.top = above ? "auto" : `${Math.min(r.bottom + GAP, window.innerHeight - EDGE - SMALLEST)}px`;
    host.style.bottom = above ? `${Math.min(window.innerHeight - r.top + GAP, window.innerHeight - EDGE - SMALLEST)}px` : "auto";
  }

  _attachReposition() {
    if (this._repositionRef) return;
    this._repositionRef = () => this._positionPortal();
    window.addEventListener("scroll", this._repositionRef, true);
    window.addEventListener("resize", this._repositionRef);
    // The field can still change its size, for example while the page loads.
    const trigger = this.shadowRoot?.querySelector(".trigger");
    if (trigger && window.ResizeObserver) {
      this._fieldSize = new ResizeObserver(this._repositionRef);
      this._fieldSize.observe(trigger);
    }
  }

  _detachReposition() {
    if (!this._repositionRef) return;
    window.removeEventListener("scroll", this._repositionRef, true);
    window.removeEventListener("resize", this._repositionRef);
    this._fieldSize?.disconnect();
    this._repositionRef = null;
  }

  _openPortal() {
    this._closing = false;
    clearTimeout(this._portalTimer);
    this._ensurePortal();
    this._portal.style.display = "";
    this._syncThemeVars();
    this._positionPortal();
    this._renderPortal();
    this._animatePanel(true);
    this._attachReposition();
    const rows = [...this._portalRoot.querySelectorAll(".menu-item")];
    const chosen = this._portalRoot.querySelector('[aria-checked="true"]');
    chosen?.scrollIntoView({ block: "nearest" });
    // With a pointer, the focus gives no ring, and the keyboard works from here.
    (chosen ?? rows[0])?.focus({ preventScroll: true, focusVisible: !!this._byKey });
    this._byKey = false;
  }

  _closePortal() {
    if (!this._portalRoot) return;
    this._closing = true;
    this._renderPortal();
    const ms = this._animatePanel(false);
    this._detachReposition();
    clearTimeout(this._portalTimer);
    this._portalTimer = setTimeout(() => {
      // Keep the portal ALIVE (hidden) — rebuilding the shadow root and
      // re-adopting stylesheets on every open made menus feel sluggish.
      if (this._portal) this._portal.style.display = "none";
      this._closing = false;
    }, ms);
  }

  /** The portal sits under <body>, outside the card's motion tokens, so the
   *  panel animates with WAAPI straight from the MOTION table: in and
   *  out on the standard fast spring (no bounce), opacity on the fast effects
   *  spring. Returns how long the exit runs. */
  _animatePanel(opening) {
    const panel = this._portalRoot?.querySelector(".portal-panel");
    this._panelAnims?.forEach((a) => a.cancel());
    this._panelAnims = [];
    const spatial = motionTiming("standard-fast-spatial", { fill: "forwards" });
    const effects = motionTiming("fast-effects", { fill: "forwards" });
    if (!panel?.animate) return 0;
    const scale = ["scaleY(0.9)", "scaleY(1)"];
    const fade = [0, 1];
    if (!opening) {
      scale.splice(0, 2, "scaleY(1)", "scaleY(0.96)");
      fade.reverse();
    }
    this._panelAnims = [
      panel.animate({ transform: scale }, spatial),
      panel.animate({ opacity: fade }, effects),
    ];
    return Math.max(spatial.duration, effects.duration);
  }

  _renderPortal() {
    if (!this._portalRoot) return;
    render(this._dropdownTemplate(), this._portalRoot);
  }

  /** An option's label, with its `secondary` line below it when it has one. */
  _optionText(opt, i) {
    const secondary = this._isTemplate(opt.secondary) ? this._tplResults?.[`option${i}`] ?? BLANK : opt.secondary;
    return html`<span class="item-text">${opt.label || opt.value}${secondary ? html`<span class="item-sub">${secondary}</span>` : ""}</span>`;
  }

  _dropdownTemplate() {
    if (!this.hass || !this.config) return html``;
    const { panelStyle, currentValue } = this._colors();
    const options = this._resolvedOptions;
    const pos = this._pos;
    const standard = this._standard;
    const { menu_color: bg, menu_color_on: fg } = this.config;
    const own = standard ? "" : `${bg ? `--_surf:${bg};` : ""}${fg ? `color:${fg};` : ""}`;
    return html`
      <div class="portal-panel ${pos} ${standard ? "standard" : ""} ${this._closing ? "closing" : ""}" style=${panelStyle + own} role="menu" aria-label=${this._name(this.hass.states[this.config.entity])} @keydown=${(e) => this._onMenuKey(e)}>
        ${options.map((opt, i) => html`
          <button
            type="button"
            class="menu-item ${opt.value === currentValue ? "selected" : ""}"
            role="menuitemradio"
            aria-checked=${opt.value === currentValue ? "true" : "false"}
            tabindex="-1"
            @click=${(e) => { e.stopPropagation(); this._selectOption(opt); }}
          >
            ${opt.icon ? html`<ha-icon .icon=${opt.icon}></ha-icon>` : nothing}${this._optionText(opt, i)}
          </button>
        `)}
      </div>
    `;
  }

  _name(stateObj) {
    return this._isTemplate(this.config.name) ? this._resolvedName : this.config.name || stateObj?.attributes?.friendly_name || "";
  }

  /** List mode: `mode: list`, or `items` without a mode. */
  get _isList() {
    return this.config?.mode === "list" || (this.config?.mode == null && Array.isArray(this.config?.items));
  }

  render() {
    if (!this.hass || !this.config) return html``;
    if (this._isList)
      return html`<materia-menu-list .hass=${this.hass} .config=${this.config} .seg=${this.seg} .owner=${this.owner ?? this}></materia-menu-list>`;
    const stateObj = this.hass.states[this.config.entity];
    const unavailable = this._isUnavailable(stateObj);
    const currentValue = this._currentValue;
    const options = this._resolvedOptions;
    const currentLabel = unavailable ? t("unavailable", this.hass) : options.find((o) => o.value === currentValue)?.label || this._capitalize(currentValue);
    // The second text belongs to a reading that is gone too.
    const substate = unavailable ? "" : this._substate;
    const name = this._name(stateObj);

    const { triggerStyle } = this._colors();

    return html`
      <ha-card>
        <div
          class="trigger ${unavailable ? "unavailable" : ""}"
          style=${triggerStyle}
          role="button"
          tabindex=${unavailable ? -1 : 0}
          aria-haspopup="menu"
          aria-expanded=${this._open ? "true" : "false"}
          aria-disabled=${unavailable ? "true" : "false"}
          @click=${this._toggle}
          @keydown=${this._onTriggerKey}
        >
          ${(() => {
            // config.icon → entity's customized icon → a domain default.
            const icon =
              (this._isTemplate(this.config.icon) ? this._resolvedIcon : this.config.icon) ||
              stateObj?.attributes?.icon ||
              { water_heater: "mdi:water-boiler", input_select: "mdi:format-list-bulleted", select: "mdi:format-list-bulleted" }[
                this.config.entity?.split(".")[0]
              ];
            return icon ? html`
              <div class="icon-container">
                <ha-icon .icon=${icon}></ha-icon>
              </div>
            ` : "";
          })()}
          <div class="text-container">
            ${name ? html`<div class="label">${name}</div>` : ""}
            <div class="value">
              <span class="value-main">${currentLabel}</span>
              ${substate
                ? html`<span class="value-sep">${this.config.substate_separator || "·"}</span><span class="value-sub">${substate}</span>`
                : ""}
            </div>
          </div>
          <div class="chevron-btn">
            <ha-icon class="chevron" icon=${this._open ? "m3of:arrow-drop-up" : "m3of:arrow-drop-down"}></ha-icon>
          </div>
        </div>
      </ha-card>
    `;
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-menu", MateriaMenu);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-menu",
  name: "Materia Menu",
  description: "M3 menu: pick a value of a select entity, or a button with a list of switches (power menu).",
  preview: true,
});
