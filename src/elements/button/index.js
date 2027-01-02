import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { CommitGesture } from "../../utils/commit-gesture.js";
import { conditionsMet } from "../../utils/conditions.js";
import { MOTION, springSamples } from "../../utils/motion.js";
import { styles } from "./styles.js";
import { DOMAIN_ACTIVE } from "./active.js";
import { loadEditors } from "../../utils/load-editors.js";
import { entityIcon } from "../../utils/entity-icon.js";
import { cookiePath } from "../../utils/shapes.js";
import { PressController } from "../../utils/press.js";
import { cycleOptions, cycleDelay, cycleCurrentIndex, cycleNextIndex, cycleReadable } from "../../utils/cycle.js";

/** Legacy materia-icon-button variant names → M3 button variants. */
const VARIANT_ALIAS = {
  "filled-tonal": "tonal",
  standard: "text",
};

/** The soft shape of materia-hero and materia-lock. */
const COOKIE = cookiePath(50, 50, 46, 9, 2.9, 0);

/** How long the button waits for its entity after a confirm gesture. */
const WAIT_MS = 10000;

/** Home Assistant sends the result of a template as a text, a boolean or a number. */
const isTrue = (value) => ["true", "on", "yes", "1"].includes(String(value ?? "").trim().toLowerCase());

class MateriaButton extends ActionMixin(LitElement) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".touch-target");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedIcon: { state: true },
    _resolvedLabel: { state: true },
    _resolvedSubtitle: { state: true },
    _resolvedDisabled: { state: true },
    _resolvedActive: { state: true },
    /** Cycle button: the option tapped to, until the entity catches up. */
    _cyclePending: { state: true },
    /** After a confirm gesture: waits for the entity to leave this state. */
    _waitsFrom: { state: true },
    /** Set by a card with much room around the button, such as materia-hero on a wall tablet. */
    roomy: { type: Boolean, reflect: true },
  };

  static styles = styles;

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-button-editor");
  }

  static getStubConfig() {
    return { icon: "mdi:play" };
  }

  setConfig(config) {
    if (!config.icon && !config.label && !config.entity && !cycleOptions(config).length) {
      throw new Error(t("button_empty", document.querySelector("home-assistant")?.hass));
    }
    this.config = { variant: "filled", size: "m", shape: "round", ...config };
    this.toggleAttribute("wide", !!config.wide);
  }

  get _disabled() {
    // disabled_when is the canonical key — hui-card hides any card whose
    // config carries a truthy `disabled`, so that name is HA's, not ours.
    // The old key is still read: booleans/templates predate the collision.
    const val = this.config?.disabled_when ?? this.config?.disabled;
    // HA condition list — the same schema as card visibility, evaluated live.
    if (Array.isArray(val)) return conditionsMet(val, this.hass);
    return isTrue(this._isTemplate(val) ? this._resolvedDisabled : val);
  }

  updated(changedProps) {
    // Reflect `wide` whenever config changes — not just in setConfig, since
    // A button group sets the `.config` property directly (bypassing setConfig).
    if (changedProps.has("config")) {
      this.toggleAttribute("wide", !!this.config?.wide);
      // `flex` lets a row hand out uneven shares — the M3 connected-group idea
      // where the primary action is visibly wider than its neighbours. Set on
      // the host because that's the flex item inside materia-button-group.
      if (this.config?.flex != null) this.style.flex = String(this.config.flex);
    }
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("icon", "_resolvedIcon");
      this._resolveField("label", "_resolvedLabel");
      this._resolveField("subtitle", "_resolvedSubtitle");
      this._resolveField("active", "_resolvedActive");
      this._resolveField(this.config?.disabled_when != null ? "disabled_when" : "disabled", "_resolvedDisabled");

      // A toggle's resting shape changes with its live entity state. The CSS
      // transition gets it from A to B, but a state update has no pointer press
      // to supply the expressive settle, so play the M3 spatial overshoot here.
      // Skip the first observed state: loading a dashboard is not an action.
      const stateObj = this.config?.entity ? this.hass.states?.[this.config.entity] : undefined;
      // Cycle button: once the sent option is what the entity reports, show the entity again.
      if (this._cyclePending != null && this.__cycleFired && cycleReadable(stateObj, this.config.cycle_attribute) &&
          cycleCurrentIndex(this._cycle, stateObj, this.config.cycle_attribute) === this._cyclePending) {
        this._cyclePending = null;
        clearTimeout(this.__cycleRelease);
      }
      if (this._waitsFrom != null && stateObj?.state !== this._waitsFrom) this._endWait();
      const active = this._activePending ? undefined : this._isActive(stateObj);
      if (active !== undefined && this.__lastActive !== undefined && active !== this.__lastActive) {
        this._animateStateMorph(this.__lastActive, active);
      }
      this.__lastActive = active;
    }
  }

  _animateStateMorph(fromActive, toActive) {
    if (!this.config?.morph_on_active || this.config.shape === "cookie" || window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const el = this.shadowRoot?.querySelector(".btn");
    if (!el?.animate) return;

    const css = getComputedStyle(el);
    const height = el.getBoundingClientRect().height || parseFloat(css.height) || 56;
    const round = height / 2;
    const square = parseFloat(css.getPropertyValue("--mb-rsq")) || 16;
    const baseRound = this.config.shape !== "square";
    const radiusFor = (active) => (this.config.morph_on_active && active ? !baseRound : baseRound) ? round : square;
    const from = radiusFor(fromActive);
    const to = radiusFor(toActive);
    const delta = to - from;
    const clamp = (value) => Math.max(0, Math.min(round, value));

    /* The expressive default spring, sampled into keyframes (see
       _playGestureSpring): its overshoot is the morph's settle. */
    const samples = springSamples("expressive-default-spatial");
    const last = samples.length - 1;
    this.__morphAnimation?.cancel();
    this.__morphAnimation = el.animate(
      samples.map((p, i) => ({ offset: i / last, borderRadius: `${clamp(from + delta * p)}px` })),
      { duration: MOTION["expressive-default-spatial"].ms, easing: "linear" },
    );
  }

  /** A templated `active` that has not rendered yet: neither on nor off. */
  get _activePending() {
    return this._isTemplate(this.config?.active) && this._resolvedActive == null;
  }

  /** `active` (boolean or template) wins over the entity's state. */
  _isActive(stateObj) {
    if (this.config.active != null) {
      return isTrue(this._isTemplate(this.config.active) ? this._resolvedActive : this.config.active);
    }
    if (!stateObj) return false;
    const domain = stateObj.entity_id.split(".")[0];
    const active = this.config.active_state ?? DOMAIN_ACTIVE[domain] ?? "on";
    if (Array.isArray(active)) return active.includes(stateObj.state);
    return stateObj.state === String(active);
  }

  _defaultTapAction() {
    return this.config.entity ? { action: "toggle" } : { action: "none" };
  }

  _resolveTapAction() {
    if (this.config.tap_action_map && this.config.entity) {
      const state = this.hass?.states[this.config.entity]?.state;
      const mapped = this.config.tap_action_map[state] ?? this.config.tap_action_map.default;
      if (mapped) return mapped;
    }
    return this.config.tap_action || this._defaultTapAction();
  }

  /** The name of the entity that the tap controls. */
  get _targetName() {
    const action = this._resolveTapAction();
    const [id] = [action?.target?.entity_id ?? action?.entity].flat();
    return this.hass?.states?.[id]?.attributes.friendly_name;
  }

  _handleTap(ev) {
    // A completed hold still produces the native button click when the finger
    // is released. The confirm handler has already performed the action, so
    // allowing that release click through would immediately toggle the entity
    // a second time (on -> off). Consume exactly that click; later taps remain
    // the deliberately unguarded way to deactivate the control.
    if (this.__suppressNextClick) {
      this.__suppressNextClick = false;
      clearTimeout(this.__suppressClickTimer);
      ev?.preventDefault?.();
      ev?.stopImmediatePropagation?.();
      return;
    }
    if (this._disabled || this._waitsFrom != null) return;
    if (this._confirmMode) return; // a confirm button has no tap path at all
    if (this._cycle.length) return this._cycleTap();
    this._handleAction(this._resolveTapAction());
  }

  /* ---- cycle button (utils/cycle.js) -----------------------------------
     Each tap shows the next option at once; its action runs only when the
     choice has stayed put for `cycle_delay`, so stepping past an option
     never sends it. The tapped option stays shown until the entity reports
     it (or 10 s pass), so the label doesn't snap back in between. */

  get _cycle() {
    return cycleOptions(this.config);
  }

  get _cycleShown() {
    const options = this._cycle;
    if (this._cyclePending != null && this._cyclePending < options.length) return this._cyclePending;
    const stateObj = this.config.entity ? this.hass?.states?.[this.config.entity] : undefined;
    return cycleCurrentIndex(options, stateObj, this.config.cycle_attribute);
  }

  _cycleTap() {
    const options = this._cycle;
    const next = cycleNextIndex(options, this._cycleShown);
    this._cyclePending = next;
    this.__cycleFired = false;
    this._fireHaptic?.("selection");
    clearTimeout(this.__cycleTimer);
    clearTimeout(this.__cycleRelease);
    this.__cycleTimer = setTimeout(() => {
      const action = options[next]?.tap_action;
      this.__cycleFired = true;
      if (action) this._handleAction(action);
      // Hand back to the entity after 10 s, unless it can't say where it is:
      // then the choice made here is the best there is, and it stays shown.
      this.__cycleRelease = setTimeout(() => {
        const stateObj = this.config.entity ? this.hass?.states?.[this.config.entity] : undefined;
        if (cycleReadable(stateObj, this.config.cycle_attribute)) this._cyclePending = null;
      }, 10000);
    }, cycleDelay(this.config));
  }

  /* ---- confirm gesture -------------------------------------------------
     `confirm: hold` (or `slide`) turns the button into a deliberate COMMIT
     rather than a tap. Everything about how the button LOOKS is untouched —
     variant, role, size, shape, connected, stacked, wide all still apply —
     because the gesture is a property of how it commits, not of what it is.

     THE BUTTON'S OWN SURFACE IS THE TRACK. A fill sweeps from the leading edge
     across the button and the geometry never changes: no nested control, no
     second element with its own height and radius to keep in step with the size
     ladder. That is the whole reason this is a button variant and not a card
     wrapping a gesture — the previous shape read as a slab because it WAS one.

     There is no tap path. That is the point, and it is why _handleTap bails
     above: a control whose whole job is to be hard to fire by accident must not
     also fire on a stray tap. */

  get _confirmMode() {
    const c = this.config?.confirm;
    const mode = c === "hold" || c === true ? "hold" : c === "slide" ? "slide" : null;
    if (!mode) return null;
    /* THE ASYMMETRY, and it belongs here rather than in a card wrapping this.
       A gesture exists to guard the direction that is expensive, and by default
       that is only turning something ON: switching an override off returns the
       system to normal, costs nothing, and is undone by doing it again. Making
       the cheap direction ceremonial teaches the reader the hold is a
       formality, which is exactly how a safety gesture stops working.

       So while the entity reads ACTIVE the button is an ordinary tap — using
       the same _isActive the shape morph already uses, so there is no second
       notion of "on" to keep in step. confirm_direction: both puts the gesture
       on the way out too, for a control that disables a protection rather than
       enabling a cost. */
    if (this.config?.confirm_direction === "both") return mode;
    const st = this.config?.entity ? this.hass?.states?.[this.config.entity] : undefined;
    return st && this._isActive(st) ? null : mode;
  }

  get _gesture() {
    if (!this.__gesture) {
      this.__lastGestureArmed = false;
      this.__gesture = new CommitGesture({
        host: this,
        surface: () => this.shadowRoot?.querySelector(".btn"),
        onChange: () => this._onGestureChange(),
      });
    }
    // The fill spans the whole button — there is no handle to leave room for.
    this.__gesture.travel = "full";
    return this.__gesture;
  }

  _onGestureChange() {
    const armed = !!this.__gesture?.armed;
    if (armed !== this.__lastGestureArmed) {
      this.__lastGestureArmed = armed;
      this._playGestureSpring(armed);
    }
    this.requestUpdate();
  }

  _playGestureSpring(pressed) {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return;
    const el = this.shadowRoot?.querySelector(".btn");
    if (!el?.animate || this.config?.shape === "cookie") return;

    const spring = MOTION["expressive-fast-spatial"];
    const samples = springSamples("expressive-fast-spatial");

    const css = getComputedStyle(el);
    const height = el.getBoundingClientRect().height || parseFloat(css.height) || 56;
    const squareRadius = parseFloat(css.getPropertyValue("--mb-rsq")) || 16;
    const pressedRadius = parseFloat(css.getPropertyValue("--mb-rpress")) || 12;
    const baseRound = this.config?.shape !== "square";
    const stateObj = this.config?.entity ? this.hass?.states?.[this.config.entity] : undefined;
    const active = this._isActive(stateObj);
    const restingRound = this.config?.morph_on_active && active ? !baseRound : baseRound;
    const restingRadius = restingRound ? height / 2 : squareRadius;

    const fromRadius = parseFloat(css.borderTopLeftRadius) || (pressed ? restingRadius : squareRadius);
    const transform = css.transform;
    const fromScale = transform && transform !== "none"
      ? Number(transform.match(/^matrix\(([^,]+)/)?.[1]) || 1
      : 1;
    const toRadius = pressed ? pressedRadius : restingRadius;
    const toScale = pressed ? 0.96 : 1;

    this.__gestureSpring?.cancel();
    const last = samples.length - 1;
    const frames = samples.map((position, index) => ({
      offset: index / last,
      borderRadius: `${fromRadius + (toRadius - fromRadius) * position}px`,
      transform: `scale(${fromScale + (toScale - fromScale) * position})`,
    }));
    this.__gestureSpring = el.animate(frames, {
      duration: spring.ms,
      easing: "linear",
      fill: "none",
    });
  }

  _syncGesture() {
    const g = this._gesture;
    g.gesture = this._confirmMode ?? "hold";
    g.threshold = Number(this.config?.confirm_threshold ?? 0.55);
    g.holdMs = Number(this.config?.confirm_hold_ms ?? 800);
    g.disabled = this._disabled;
    g.pending = this._waitsFrom != null;
    return g;
  }

  _onConfirmDown(ev) {
    if (!this._confirmMode) return;
    this._syncGesture().pointerDown(ev);
  }

  _onConfirmKey(ev) {
    if (!this._confirmMode) return;
    this._syncGesture().keyDown(ev);
  }

  _onConfirmed() {
    this.__suppressNextClick = true;
    clearTimeout(this.__suppressClickTimer);
    // Fallback for cancelled pointer sequences that never generate a click.
    // A real tap must not be swallowed indefinitely.
    this.__suppressClickTimer = setTimeout(() => {
      this.__suppressNextClick = false;
    }, 3000);
    const from = this.hass?.states?.[this.config.entity]?.state;
    const result = this._handleAction(this._resolveTapAction());

    // Without an entity there is no state change to wait for.
    if (from === undefined) {
      this.__gesture?.finish();
      result?.then((answer) => answer?.ok === false && this.__gesture?.setProgress(0, true));
      return;
    }
    this._waitsFrom = from;
    clearTimeout(this.__waitTimer);
    this.__waitTimer = setTimeout(() => this._endWait(false), WAIT_MS);
    // Home Assistant refused the action.
    result?.then((answer) => answer?.ok === false && this._endWait(false));
  }

  /** The fill fades out when the entity answered. It runs back when nothing happened. */
  _endWait(done = true) {
    clearTimeout(this.__waitTimer);
    this._waitsFrom = null;
    if (done) this.__gesture?.finish();
    else this.__gesture?.setProgress(0, true);
  }

  connectedCallback() {
    super.connectedCallback();
    /* The controller dispatches `confirm` on this host, so the button listens
       to itself rather than the parent having to wire anything up — a confirm
       button stays a drop-in for a plain one. */
    this.__onConfirm ??= () => this._onConfirmed();
    this.addEventListener("confirm", this.__onConfirm);
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    clearTimeout(this.__cycleTimer);
    clearTimeout(this.__cycleRelease);
    this.removeEventListener("confirm", this.__onConfirm);
    clearTimeout(this.__suppressClickTimer);
    clearTimeout(this.__waitTimer);
    this._waitsFrom = null;
    this.__gesture?.setProgress(0, false);
    this.__morphAnimation?.cancel();
    this.__gestureSpring?.cancel();
    this.__gesture?.destroy();
  }

  render() {
    if (!this.config) return html``;

    const stateObj = this.config.entity ? this.hass?.states?.[this.config.entity] : undefined;
    const unavailable = this.config.entity ? this._isUnavailable(stateObj) : false;
    const disabled = this._disabled;

    const baseVariant = VARIANT_ALIAS[this.config.variant] || this.config.variant || "filled";
    // Color role — independent of variant, per the M3 expressive spec. Unset
    // means each variant's own spec default (see styles.js), NOT primary.
    const role = ["primary", "secondary", "tertiary", "error"].includes(this.config.role)
      ? this.config.role
      : "";
    // size may be a named token (xs/s/m/l/xl) or a custom height in px
    // (e.g. 72) for an in-between size.
    const sizeVal = this.config.size ?? "m";
    const numeric = typeof sizeVal === "number" || /^\d+$/.test(String(sizeVal));
    let sizeClass = "";
    let sizeStyle = "";
    if (numeric) {
      const h = Number(sizeVal);
      sizeStyle =
        `--mb-h:${h}px;--mb-icon:${Math.round(h * 0.43)}px;--mb-font:16px;` +
        `--mb-px:${Math.round(h * 0.42)}px;--mb-rsq:${Math.round(h * 0.28)}px;` +
        `--mb-rpress:${Math.max(8, Math.round(h * 0.2))}px;--mb-gap:8px;`;
    } else {
      sizeClass = `size-${sizeVal}`;
    }
    const cookie = this.config.shape === "cookie";
    const baseShape = this.config.shape === "square" ? "square" : "round";
    const active = this._isActive(stateObj);
    // Toggle buttons may use a different emphasis when checked. Keep color
    // and shape independent: a safety override can become filled/error while
    // remaining round, whereas an expressive preset can still morph shape.
    const configuredActiveVariant = this.config.active_variant;
    const variant = active && configuredActiveVariant
      ? (VARIANT_ALIAS[configuredActiveVariant] || configuredActiveVariant)
      : baseVariant;
    // M3 Expressive toggle rule: the selected resting shape is the inverse of
    // the configured unselected shape. Round becomes square; square becomes
    // round. Pressed geometry is shared by both (styles.js).
    const shape = cookie ? "cookie" : this.config.morph_on_active && active
      ? (baseShape === "round" ? "square" : "round")
      : baseShape;

    let icon = this._isTemplate(this.config.icon)
      ? (this._resolvedIcon || "")
      : this.config.icon;
    let label = this._isTemplate(this.config.label)
      ? (this._resolvedLabel || "")
      : this.config.label;
    const cycle = this._cycle;
    const option = cycle.length ? cycle[this._cycleShown] : null;
    // Optional second line. M3 buttons are single-line, so this is an opt-in
    // extra rather than something to reach for by default. The icon stays IN
    // FRONT of the text either way — only an explicit `layout: stacked` puts
    // it above, since a subtitle alone is not a reason to restack the button.
    const subtitle = this._isTemplate(this.config.subtitle)
      ? (this._resolvedSubtitle || "")
      : this.config.subtitle;
    if (option) {
      icon = option.icon || icon;
      label = option.label || label;
    }
    // Without its own icon and text, the button shows the icon of its entity.
    const ownContent = this.config.icon || this.config.label || icon || label || subtitle;
    const stacked = cookie || this.config.layout === "stacked";
    const iconOnly = !label && !subtitle;
    const confirm = this._confirmMode;
    // The fill still shows for a moment when the button needs no gesture any more.
    const g = confirm || this.__gesture?.p ? this._syncGesture() : null;
    const accessibleName = this.config.aria_label || label || subtitle ||
      stateObj?.attributes?.friendly_name || this.config.name || this._targetName || t("sched_action", this.hass);

    const waits = this._waitsFrom != null;
    const face = (shown) => html`
      ${icon ? html`<ha-icon .icon=${icon}></ha-icon>` : !ownContent && this.config.entity ? entityIcon(this.hass, stateObj) : nothing}
      ${label || subtitle
        ? html`<span class="text">
            ${shown ? html`<span class="label">${shown}</span>` : nothing}
            ${subtitle ? html`<span class="sub">${subtitle}</span>` : nothing}
          </span>`
        : nothing}
    `;

    // With much room, the icon of a hold stands above its button.
    const lifted = this.roomy && confirm && !cookie && icon;
    const turns = cookie && this.config.turn && !active && !disabled && !unavailable;

    return html`
      ${lifted ? html`<ha-icon class="lifted" .icon=${icon}></ha-icon>` : nothing}
      <button
        type="button"
        class="touch-target ${sizeClass}"
        style=${sizeStyle}${g ? `--mb-p:${g.p};` : ""}
        ?disabled=${disabled || unavailable}
        aria-disabled=${disabled || unavailable ? "true" : "false"}
        aria-busy=${waits ? "true" : nothing}
        aria-label=${iconOnly || this.config.aria_label ? accessibleName : nothing}
        aria-pressed=${(this.config.entity || this.config.active != null) && !option ? (active ? "true" : "false") : nothing}
        @click=${this._handleTap}
        @pointerdown=${confirm ? this._onConfirmDown : undefined}
        @keydown=${confirm ? this._onConfirmKey : undefined}
      >
        <span class="btn variant-${variant} ${role ? `role-${role}` : ""} shape-${shape} ${active ? "active" : "inactive"} ${this.config.connected ? `connected-${this.config.connected}` : ""} ${iconOnly ? "icon-only" : ""} ${stacked ? "stacked" : ""} ${disabled ? "disabled" : ""} ${unavailable ? "unavailable" : ""} ${confirm ? "confirming" : ""} ${g?.armed ? "armed" : ""} ${g && g.settling && !g.armed ? "settling" : ""}">
          ${cookie ? html`<svg class="blob ${turns ? "turn" : ""}" viewBox="0 0 100 100" aria-hidden="true"><path d=${COOKIE} /></svg>` : nothing}
          ${face(label)}
          ${g && (g.p || g.settling) ? html`<span class="commit-fill ${g.fading ? "fading" : ""}" aria-hidden="true">${face(waits && label ? t("btn_working", this.hass) : label)}</span>` : nothing}
        </span>
      </button>
    `;
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-button", MateriaButton);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-button",
  name: "Materia Button",
  description: "M3 button — icon and/or label, variants, sizes, shapes, and shape-morph on state.",
  preview: true,
});
