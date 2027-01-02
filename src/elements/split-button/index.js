import { LitElement, html, nothing } from "lit";
import { t } from "../../utils/i18n.js";
import { ActionMixin } from "../../utils/action-handler.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import "../button/index.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";

/** Container heights / inner-corner / trailing-icon per size — matched to materia-button. */
const HEIGHTS = { xs: 32, s: 40, m: 56, l: 96, xl: 136, default: 48, large: 56 };
const INNER = { xs: 12, s: 12, m: 16, l: 28, xl: 28, default: 14, large: 16 };
const TICON = { xs: 20, s: 20, m: 24, l: 32, xl: 40, default: 24, large: 24 };

class MateriaSplitButton extends DisabledMixin(ActionMixin(LitElement)) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".trailing, .menu-item");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _open: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedLabel: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-split-button-editor");
  }

  static getStubConfig(hass) {
    return {
      label: t("sched_action", hass),
      icon: "mdi:play",
      options: [
        { label: t("stub_option", hass, { n: 1 }), icon: "mdi:numeric-1-circle-outline" },
        { label: t("stub_option", hass, { n: 2 }), icon: "mdi:numeric-2-circle-outline" },
      ],
    };
  }

  setConfig(config) {
    this.config = { variant: "tonal", size: "s", ...config };
    this._open = false;
    this.toggleAttribute("wide", !!config.wide);
  }

  updated(changed) {
    if (this.hass && this.config) {
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("label", "_resolvedLabel");
      const options = this.config.options || [];
      // Also past the end of a shorter list, so that removed options stop.
      this._iconCount = Math.max(this._iconCount ?? 0, options.length);
      for (let i = 0; i < this._iconCount; i++) this._resolveTemplateValue(`icon${i}`, options[i]?.icon);
    }
    // a button group sets `.config` directly (bypassing setConfig), so reflect `wide`
    // on every config change too.
    if (changed.has("config")) {
      this.toggleAttribute("wide", !!this.config?.wide);
      // Uneven row shares — see materia-button's note.
      if (this.config?.flex != null) this.style.flex = String(this.config.flex);
    }
    if (changed.has("_open") && this._open) {
      requestAnimationFrame(() => {
        this._clampMenu();
        if (this.__focusMenuOnOpen) {
          this.__focusMenuOnOpen = false;
          this.shadowRoot?.querySelector(".menu-item")?.focus();
        }
      });
    }
  }

  /** Flip the menu's horizontal anchor if it would spill off the viewport. */
  _clampMenu() {
    const menu = this.shadowRoot?.querySelector(".menu");
    if (!menu || !this._open) return;
    menu.classList.remove("clamp-left", "clamp-right");
    const rect = menu.getBoundingClientRect();
    const m = 8;
    if (rect.left < m) menu.classList.add("clamp-left");
    else if (rect.right > window.innerWidth - m) menu.classList.add("clamp-right");
  }

  connectedCallback() {
    super.connectedCallback();
    this._outsideClick = (e) => {
      if (!this._open) return;
      if ((e.composedPath?.() || []).includes(this)) return;
      this._open = false;
    };
    document.addEventListener("click", this._outsideClick);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    document.removeEventListener("click", this._outsideClick);
  }

  _toggle(e) {
    e.stopPropagation();
    this._open = !this._open;
  }

  _triggerKeydown(e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      this.__focusMenuOnOpen = true;
      this._open = true;
    } else if (e.key === "Escape" && this._open) {
      e.preventDefault();
      this._open = false;
    }
  }

  _menuKeydown(e) {
    const items = [...(this.shadowRoot?.querySelectorAll(".menu-item") || [])];
    const current = items.indexOf(e.target);
    if (e.key === "Escape") {
      e.preventDefault();
      this._open = false;
      this.shadowRoot?.querySelector(".trailing")?.focus();
      return;
    }
    let next;
    if (e.key === "ArrowDown") next = (current + 1) % items.length;
    else if (e.key === "ArrowUp") next = (current - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next != null && items.length) {
      e.preventDefault();
      items[next].focus();
    }
  }

  _selectOption(opt, e) {
    e.stopPropagation();
    this._open = false;
    if (opt.tap_action) this._handleAction(opt.tap_action);
  }

  /** Which menu option is currently in effect. An option is selected when its
   *  `value` matches the tracked entity's state (or `attribute`) — the same
   *  matching materia-button-group/menu use — so a split button can present a
   *  set of presets and show which one is live.
   *
   *  `preset_entity` exists because the two halves usually watch DIFFERENT
   *  things: the leading button follows the thing being controlled (a vacuum's
   *  cleaning state, for play/pause), while the menu follows whatever holds the
   *  chosen preset (a mop-intensity select). Falls back to `entity`. */
  _isSelected(opt) {
    const entityId = this.config.preset_entity || this.config.entity;
    if (opt.value == null || !entityId) return false;
    const st = this.hass?.states?.[entityId];
    if (!st) return false;
    const attr = this.config.preset_attribute
      || (this.config.preset_entity ? null : this.config.attribute);
    const current = attr ? st.attributes?.[attr] : st.state;
    const vals = Array.isArray(opt.value) ? opt.value : [opt.value];
    return vals.some((v) => String(v) === String(current));
  }

  render() {
    if (!this.config) return html``;
    const variant = this.config.variant || "tonal";
    // size is a named token (xs/s/m/l/xl) or a custom height in px — the same
    // contract materia-button honours. Without the numeric branch a custom
    // height sized the inner button correctly but left this wrapper at 40px.
    const size = this.config.size || "s";
    const numeric = typeof size === "number" || /^\d+$/.test(String(size));
    const h = numeric ? Number(size) : HEIGHTS[size] || 40;
    const inner = numeric ? Math.round(h * 0.28) : INNER[size] ?? 12;
    const ticon = numeric ? Math.round(h * 0.32) : TICON[size] ?? 20;
    const options = this.config.options || [];

    // The leading button is a full materia-button — it inherits ALL button
    // behaviour (templated icon/label, tap_action_map, active_state,
    // morph_on_active, disabled, …). `connected` squares its inner edge.
    const { options: _o, type: _t, ...leading } = this.config;
    const leadingConfig = { ...leading, connected: "leading" };

    const bg = this._isTemplate(this.config.color) ? this._resolvedColor : this.config.color;
    const fg = this._isTemplate(this.config.color_on) ? this._resolvedColorOn : this.config.color_on;
    const label = this._isTemplate(this.config.label) ? this._resolvedLabel : this.config.label;
    const vars =
      `--sb-h:${h}px;--sb-inner:${inner}px;--sb-ticon:${ticon}px;` +
      `${bg ? `--sb-bg:${bg};` : ""}${fg ? `--sb-fg:${fg};` : ""}`;

    return html`
      <div class="wrap" style=${vars}>
        <div class="split ${variant} ${label ? "labeled" : ""}">
          <materia-button class="leading" .hass=${this.hass} .config=${leadingConfig}></materia-button>
          <button
            type="button"
            class="trailing ${this._open ? "open" : ""}"
            @click=${this._toggle}
            @keydown=${this._triggerKeydown}
            aria-haspopup="menu"
            aria-expanded=${this._open ? "true" : "false"}
            aria-label=${t("e_x_options", this.hass, { x: label || t("sched_action", this.hass) })}
            ?disabled=${this._disabledByCondition}
          >
            <span class="trailing-surface">
              <ha-icon class="chev" icon="m3of:arrow-drop-down"></ha-icon>
            </span>
          </button>
        </div>

        <div
          class="menu dir-${this.config.menu_position || "bottom-right"} ${this._open ? "open" : ""}"
          role="menu"
          aria-hidden=${this._open ? "false" : "true"}
          @keydown=${this._menuKeydown}
        >
          ${options.map((opt, i) => {
            const icon = this._isTemplate(opt.icon) ? this._tplResults?.[`icon${i}`] : opt.icon;
            const sel = this._isSelected(opt);
            return html`
              <button
                type="button"
                class="menu-item ${sel ? "selected" : ""}"
                role=${opt.value != null ? "menuitemradio" : "menuitem"}
                aria-checked=${opt.value != null ? (sel ? "true" : "false") : nothing}
                tabindex="-1"
                @click=${(e) => this._selectOption(opt, e)}
              >
                ${icon ? html`<ha-icon .icon=${icon}></ha-icon>` : ""}
                <span class="item-text">${opt.label || ""}</span>
                ${sel ? html`<ha-icon class="item-check" icon="m3of:check"></ha-icon>` : ""}
              </button>
            `;
          })}
        </div>
      </div>
    `;
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-split-button", MateriaSplitButton);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-split-button",
  name: "Materia Split Button",
  description: "M3 Expressive split button — a main action plus a menu of related actions.",
  preview: true,
});
