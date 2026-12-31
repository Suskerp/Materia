import { html, css } from "lit";
import { computeHelper, computeLabel } from "../../utils/editor-helpers.js";
import { BRAND_FIELD, USE_CARD_FIELD, vacuumDefaults, vacuumEntitySection, vacuumStateSection, vacuumValue } from "../vacuum-hero/fields.js";
import { followsVacuumCard } from "../../utils/vacuum-status.js";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { localize, t } from "../../utils/i18n.js";
import { subButtonSchema, cleanSubButton } from "./sub-button-schema.js";

const DOMAINS_WITH_SUB_BUTTONS = new Set(["cover"]);

/** Apply implicit defaults so the form reflects runtime behavior. */
export function applyCardFormDefaults(config) {
  if (!config?.entity) return { ...config };
  const domain = config.entity.split(".")[0];
  const defaults = { show_sub_buttons: false, show_stop: true, show_state: true, subtitle_inline: true };
  if (DOMAINS_WITH_SUB_BUTTONS.has(domain)) defaults.show_sub_buttons = true;
  // Mirror the runtime's auto-slider (dimmable light / cover) so the toggle
  // reflects what actually renders.
  if (domain === "light" || domain === "cover") defaults.show_slider = true;
  return { ...defaults, ...config };
}

export class MateriaCardEditor extends SmartEditorBase {
  static properties = {
    _expandedButton: { state: true },
  };

  static styles = [
    SmartEditorBase.styles,
    css`
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin: 16px 0 4px;
        font-weight: 600;
        font-size: 14px;
      }
      .button-card {
        border: 1px solid var(--divider-color, rgba(0, 0, 0, 0.12));
        border-radius: 12px;
        margin-top: 8px;
        overflow: hidden;
      }
      .button-header {
        display: flex;
        align-items: center;
        gap: 4px;
        padding: 4px 4px 4px 12px;
        background: var(--secondary-background-color, rgba(0, 0, 0, 0.04));
        cursor: pointer;
      }
      .button-header span {
        flex: 1;
        font-size: 13px;
        font-weight: 500;
      }
      .button-body {
        padding: 8px 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
    `,
  ];

  static getStubConfig(hass) {
    const entity = Object.keys(hass?.states || {}).find((e) => e.startsWith("light.")) || "light.example";
    return { entity };
  }

  setConfig(config) {
    super.setConfig(config);
    this._expandedButton ??= null;
  }

  /** A vacuum with the options of its vacuum card. */
  get _followsVacuum() {
    return !!this._config?.entity?.startsWith("vacuum.") && followsVacuumCard(this._config, this.hass, this);
  }

  _formData() {
    const energy = this._config?.variant === "energy" ? { max: 5000 } : {};
    const vacuum = this._config?.entity?.startsWith("vacuum.") ? { ...vacuumDefaults(this._config), use_vacuum_card: this._followsVacuum } : {};
    return { variant: "default", ...energy, ...vacuum, ...applyCardFormDefaults(this._config) };
  }

  _sectionsSignature() {
    return `${this._config?.entity?.split(".")[0] || ""}|${this._config?.variant || ""}|${this._followsVacuum}`;
  }

  get _sections() {
    const domain = this._config?.entity?.split(".")[0];
    const isCover = domain === "cover";
    const isLight = domain === "light";
    const hasSlider = isLight || isCover;
    const variant = {
      name: "variant",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "default", label: "e_default" },
            { value: "energy", label: "e_energy" },
          ],
        },
      },
    };
    if (this._config?.variant === "energy") return this._energySections(variant);

    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          variant,
          { name: "entity", selector: { entity: {} } },
          ...(domain === "vacuum"
            ? [USE_CARD_FIELD, ...(this._followsVacuum ? [] : [BRAND_FIELD])]
            : []),
          { name: "name", template: true, selector: { text: {} } },
          { name: "subtitle", template: true, selector: { text: {} } },
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          { name: "image", label: "e_image_replac_icon", template: true, selector: { text: {} } },
          { name: "fallback_image", label: "e_fallba_image_shown", selector: { text: {} } },
        ],
      },
      ...(domain === "vacuum" && !this._followsVacuum ? [vacuumEntitySection({ status: true }), vacuumStateSection({ status: true })] : []),
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "active_state", label: "e_active_state", helper: "e_state_s_consid", selector: { text: {} } },
          { name: "color", label: "e_active_backgr", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_active_text_icon", color: true, template: true, selector: { text: {} } },
          { name: "show_state", template: true, selector: { boolean: {} } },
          { name: "show_last_changed", label: "e_show_last_change", selector: { boolean: {} } },
          { name: "subtitle_inline", label: "e_subtit_inline_with", selector: { boolean: {} } },
          ...(hasSlider ? [{ name: "show_slider", selector: { boolean: {} } }] : []),
          ...(isLight ? [{ name: "slider_turn_off", label: "e_slider_can_turn", selector: { boolean: {} } }] : []),
          { name: "show_sub_buttons", selector: { boolean: {} } },
          ...(isCover ? [{ name: "show_stop", label: "e_show_stop", selector: { boolean: {} } }] : []),
        ],
      },
      {
        title: "e_custom_styles",
        icon: "mdi:code-braces",
        fields: [
          { name: "styles", label: "e_custom_styles_css", helper: "e_custom_styles_help", selector: { template: {} } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
        ],
      },
    ];
  }

  /** The energy variant makes its own content. */
  _energySections(variant) {
    const power = { entity: { filter: { domain: "sensor", device_class: "power" } } };
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          variant,
          { name: "grid_entity", label: "e_energy_grid", helper: "e_energy_grid_help", required: true, selector: power },
          { name: "grid_export_entity", label: "e_energy_export", helper: "e_energy_export_help", selector: power },
          { name: "solar_entity", label: "e_energy_solar", selector: power },
          { name: "battery_entity", label: "e_energy_battery", helper: "e_energy_battery_help", selector: power },
          { name: "car_entity", label: "e_energy_car", selector: power },
          { name: "max", label: "e_energy_max", selector: { number: { min: 100, step: 100, mode: "box", unit_of_measurement: "W" } } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "name", template: true, selector: { text: {} } },
          { name: "subtitle", template: true, selector: { text: {} } },
          { name: "icon", template: true, selector: { icon: {} } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [{ name: "tap_action", selector: { ui_action: {} } }],
      },
    ];
  }

  /* ---- Sub-buttons manager (appended after sections) ------------ */

  _subButtonSchema(btn) {
    return subButtonSchema(btn, this.hass);
  }

  _renderExtra() {
    if (this._config.variant === "energy") return "";
    const subButtons = Array.isArray(this._config.sub_buttons) ? this._config.sub_buttons : [];
    return html`
      <div class="section-header">
        <span>${t("e_custom_subbuttons", this.hass)}</span>
        <ha-icon-button @click=${this._addButton}>
          <ha-icon icon="mdi:plus"></ha-icon>
        </ha-icon-button>
      </div>

      ${subButtons.map(
        (btn, i) => html`
          <div class="button-card">
            <div class="button-header" @click=${() => this._toggleButton(i)}>
              <span>${btn.name || btn.label || (btn.type && btn.type !== "button" ? t(`e_sub_type_${btn.type}`, this.hass) : "") || (btn.icon && !isTemplate(btn.icon) ? btn.icon : t("e_button_n", this.hass, { n: i + 1 }))}</span>
              <ha-icon-button @click=${(e) => { e.stopPropagation(); this._toggleButton(i); }}>
                <ha-icon icon=${this._expandedButton === i ? "mdi:chevron-up" : "mdi:chevron-down"}></ha-icon>
              </ha-icon-button>
              <ha-icon-button @click=${(e) => { e.stopPropagation(); this._removeButton(i); }}>
                <ha-icon icon="mdi:delete"></ha-icon>
              </ha-icon-button>
            </div>
            ${this._expandedButton === i
              ? html`
                  <div class="button-body">
                    <materia-form
                      .hass=${this.hass}
                      .data=${btn}
                      .schema=${localize(this._subButtonSchema(btn), this.hass)}
                      .computeLabel=${computeLabel}
                      .computeHelper=${computeHelper}
                      @value-changed=${(e) => this._subButtonChanged(i, e.detail.value)}
                    ></materia-form>
                  </div>
                `
              : ""}
          </div>
        `
      )}
    `;
  }

  _setField(name, value) {
    super._setField(name, name === "variant" && value === "default" ? undefined : vacuumValue(name, value));
  }

  _toggleButton(i) {
    this._expandedButton = this._expandedButton === i ? null : i;
  }

  _addButton() {
    const buttons = [...(this._config.sub_buttons || []), { icon: "mdi:star" }];
    this._commit({ ...this._config, sub_buttons: buttons });
    this._expandedButton = buttons.length - 1;
  }

  _removeButton(i) {
    const buttons = [...(this._config.sub_buttons || [])];
    buttons.splice(i, 1);
    if (this._expandedButton === i) this._expandedButton = null;
    const next = { ...this._config };
    if (buttons.length === 0) delete next.sub_buttons;
    else next.sub_buttons = buttons;
    this._commit(next);
  }

  _subButtonChanged(i, value) {
    const buttons = [...(this._config.sub_buttons || [])];
    const next = cleanSubButton({ ...buttons[i], ...value });
    buttons[i] = next;
    this._commit({ ...this._config, sub_buttons: buttons });
  }
}

customElements.define("materia-card-editor", MateriaCardEditor);
