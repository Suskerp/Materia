import { LitElement, html, nothing } from "lit";
import { ActionMixin, BLANK } from "../../utils/action-handler.js";
import { RulesMixin } from "../../utils/rules.js";
import { DisabledMixin, disabledConditionStyles } from "../../utils/conditions.js";
import { t } from "../../utils/i18n.js";
import { styles } from "./styles.js";
import { loadEditors } from "../../utils/load-editors.js";
import { PressController } from "../../utils/press.js";

/**
 * Generic toggle row (materia-switch): icon + name + secondary line + a spec
 * M3 switch. One entity per card — compose lists (heating zones, plugs…) from
 * several of these.
 *
 * secondary, color and color_on take templates, so the row can escalate its
 * emphasis from state (e.g. heat-container fill while a zone is calling).
 * Default secondary is the localized entity state. Only the switch toggles
 * (domain-aware). The rest of the row does nothing without a tap_action, so a
 * touch during a scroll changes nothing.
 * Beside the title of a panel (attribute in-title), only the name and the
 * switch show.
 * flat: true drops the card chrome for nesting inside other cards.
 * color: transparent removes the surface, and the inset that went with it: the
 * row then lines up with a subtitle materia-heading in the same card.
 */
class MateriaSwitch extends DisabledMixin(RulesMixin(ActionMixin(LitElement))) {
  /** Holds the pressed shape on touch (see utils/press.js). */
  _pressController = new PressController(this, ".switch-target");
  static properties = {
    hass: { attribute: false },
    config: { state: true },
    _resolvedName: { state: true },
    _resolvedSecondary: { state: true },
    _resolvedColor: { state: true },
    _resolvedColorOn: { state: true },
    _resolvedSwitchColor: { state: true },
    _resolvedSwitchColorOn: { state: true },
  };

  static styles = [styles, disabledConditionStyles];

  static async getConfigElement() {
    await loadEditors();
    return document.createElement("materia-switch-editor");
  }

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find(
      (e) => e.startsWith("switch.") || e.startsWith("input_boolean.")
    ) || "";
    return { entity };
  }

  setConfig(config) {
    if (!config.entity) throw new Error("Materia Switch: entity is required");
    this.config = config;
  }

  updated(changedProps) {
    if (changedProps.has("hass") && this.hass) {
      this._resolveField("name", "_resolvedName");
      this._resolveField("secondary", "_resolvedSecondary");
      this._resolveField("color", "_resolvedColor");
      this._resolveField("color_on", "_resolvedColorOn");
      this._resolveField("switch_color", "_resolvedSwitchColor");
      this._resolveField("switch_color_on", "_resolvedSwitchColorOn");
    }
  }

  get _stateObj() {
    return this.hass?.states[this.config.entity];
  }

  get _on() {
    return this._stateObj?.state === "on";
  }

  _toggle() {
    this._handleAction({ action: "toggle", entity: this.config.entity });
    this._fireHaptic("light");
  }

  _tap() {
    this._handleAction(this.config.tap_action);
    this._fireHaptic("light");
  }

  render() {
    if (!this.hass || !this.config) return html``;
    const st = this._stateObj;
    if (!st) return html`<ha-card class="row off">${t("entity_not_found_with_id", this.hass, { entity: this.config.entity })}</ha-card>`;
    const on = this._on;
    const unavailable = this._isUnavailable(st);
    const ownName = this._templatePending("name", "_resolvedName") ? BLANK : this._isTemplate(this.config.name) ? this._resolvedName : this.config.name;
    const name = ownName || st.attributes.friendly_name || this.config.entity;
    const icon = this.config.icon || st.attributes.icon || (on ? "mdi:toggle-switch" : "mdi:toggle-switch-off-outline");
    // Without the entity, its own text can be out of date.
    const secondary = this.config.secondary && !unavailable
      ? (this._templatePending("secondary", "_resolvedSecondary") ? BLANK
        : this._isTemplate(this.config.secondary) ? this._resolvedSecondary : this.config.secondary)
      : (this.hass.formatEntityState?.(st) ?? st.state);
    const bg = this._isTemplate(this.config.color) ? (this._resolvedColor || "").trim() : this.config.color;
    const fg = this._isTemplate(this.config.color_on) ? (this._resolvedColorOn || "").trim() : this.config.color_on;
    // Switch-only colors (selected track / thumb) — the row stays neutral.
    const track = this._isTemplate(this.config.switch_color) ? (this._resolvedSwitchColor || "").trim() : this.config.switch_color;
    const thumb = this._isTemplate(this.config.switch_color_on) ? (this._resolvedSwitchColorOn || "").trim() : this.config.switch_color_on;
    const tappable = (this.config.tap_action?.action ?? "none") !== "none";
    return html`
      <ha-card
        class="row ${tappable ? "tappable" : ""} ${on ? "on" : "off"} ${bg ? "colored" : ""} ${fg || (bg && bg !== "transparent") ? "" : "quiet"} ${bg === "transparent" ? "bare" : ""} ${this.config.flat ? "flat" : ""} ${unavailable ? "unavailable" : ""}"
        style="${bg ? `background:${bg};` : ""}${fg ? `color:${fg};` : ""}"
      >
        <ha-icon class="r-icon" icon=${icon}></ha-icon>
        <div class="r-text">
          <span class="r-name">${name}</span>
          ${secondary ? html`<span class="r-sub">${secondary}</span>` : ""}
        </div>
        ${tappable
          ? html`<button type="button" class="row-target" aria-label=${name} ?disabled=${unavailable} @click=${this._tap}></button>`
          : nothing}
        <button
          type="button"
          class="switch-target"
          role="switch"
          aria-checked=${on ? "true" : "false"}
          aria-label=${name}
          ?disabled=${unavailable}
          @click=${this._toggle}
        ><span
            class="m3-switch ${on ? "on" : ""}"
            style="${track ? `--ms-track:${track};` : ""}${thumb ? `--ms-thumb:${thumb};` : ""}"
          ><i></i></span></button>
      </ha-card>
    `;
  }

  getGridOptions() {
    return { columns: 12, rows: 1 };
  }

  getCardSize() {
    return 1;
  }
}

customElements.define("materia-switch", MateriaSwitch);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "materia-switch",
  name: "Materia Switch",
  description: "Toggle row with a spec M3 switch — templatable secondary text and state-driven colors.",
  preview: true,
});
