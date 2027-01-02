import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { menuItemsField } from "../../utils/media-editors.js";
import { stateColorsField } from "./state-colors-field.js";

const text = { text: {} };
const DISABLED = { title: "e_disabled", fields: [DISABLED_FIELD] };
const readable = (value) => typeof value === "string" && value && !isTemplate(value);

class MateriaMenuEditor extends SmartEditorBase {
  /** List mode: `mode: list`, or `items` without a mode (same rule as the card). */
  get _isList() {
    return this._config?.mode === "list" || (this._config?.mode == null && Array.isArray(this._config?.items));
  }

  _formData() {
    const c = this._config ?? {};
    // "error" is a short name for the error color of the theme.
    return this._isList ? { variant: "default", ...c, ...(c.color === "error" && { color: "var(--md-sys-color-error)" }), mode: "list" } : { position: "auto", ...c, menu_variant: ["surface", "standard"].includes(c.menu_variant) ? "standard" : "vibrant", mode: "select" };
  }

  /** The two kinds share their other options. */
  _setMode(mode) {
    const { mode: _mode, items, ...rest } = this._config;
    // The rows return when the user changes the kind back.
    if (items) this._items = items;
    this._commit(mode === "list" ? { ...rest, mode, items: this._items ?? (rest.entity ? [rest.entity] : []) } : { ...rest, mode });
  }

  _choice(name, label, options, more) {
    return choiceField(this, { name, label, options, write: (value) => this._setField(name, value), ...more });
  }

  get _modeField() {
    return choiceField(this, {
      name: "mode",
      top: true,
      label: "ed_mn_kind",
      options: [["select", "ed_mn_pick"], ["list", "ed_mn_switches"]],
      write: (mode) => this._setMode(mode),
    });
  }

  get _sections() {
    return this._isList ? this._listSections : this._selectSections;
  }

  get _listSections() {
    return [
      { title: "e_content", fields: [
        this._modeField,
        // Without rows, the menu switches this entity.
        ...(this._config.items?.length ? [] : [{ name: "entity", selector: { entity: {} } }]),
        { name: "icon", selector: { icon: {} } },
      ] },
      {
        title: "e_appearance",
        fields: [
          { name: "color", label: "ed_mn_icon_color", template: true, color: true, selector: text },
          this._choice("variant", "f_size", [["default", "ed_mn_48"], ["kiosk", "ed_mn_44"]]),
        ],
      },
      { title: "e_advanced", fields: [{ name: "name", top: false, label: "ed_btn_reader", selector: text }] },
      DISABLED,
    ];
  }

  get _selectSections() {
    const { substate, substate_entity: source, menu_variant: look } = this._config ?? {};
    return [
      {
        title: "e_content",
        fields: [
          this._modeField,
          { name: "entity", selector: { entity: {} } },
          { name: "name", template: true, selector: text },
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
        ],
      },
      {
        title: "e_extra_text",
        icon: "mdi:format-text-variant-outline",
        fields: [
          { name: "substate", label: "e_text", helper: "ed_mn_extra_help", template: true, selector: text },
          ...(substate
            ? []
            : [
                { name: "substate_entity", label: "ed_mn_extra_entity", selector: { entity: {} } },
                ...(source ? [{ name: "substate_attribute", label: "f_attribute", helper: "ed_btn_attribute_help", sub: true, selector: { attribute: { entity_id: source } } }] : []),
              ]),
          ...(substate || source
            ? [{ name: "substate_separator", label: "ed_mn_separator", helper: "ed_mn_separator_help", selector: { select: { mode: "dropdown", custom_value: true, options: [
                { value: "·", label: "e_dot" },
                { value: "–", label: "e_dash" },
                { value: "/", label: "e_slash" },
              ] } } }]
            : []),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          { name: "color", label: "e_background", color: true, template: true, selector: text },
          { name: "color_on", label: "e_text_icon_color", color: true, template: true, selector: text },
          this._choice("position", "ed_mn_place", [["auto", "e_pal_auto"], ["below", "ed_mn_below"], ["above", "ed_mn_above"]]),
          this._choice("menu_variant", "ed_mn_style", [["vibrant", "ed_mn_vibrant"], ["standard", "ed_mn_standard"]]),
          ...(["surface", "standard"].includes(look)
            ? []
            : [
                { name: "menu_color", label: "ed_mn_menu_color", sub: true, color: true, selector: text },
                { name: "menu_color_on", label: "ed_mn_menu_text", sub: true, color: true, selector: text },
              ]),
        ],
      },
      DISABLED,
    ];
  }

  get _optionSchema() {
    return [
      { name: "label", label: "e_text", selector: text },
      { name: "value", required: true, selector: stateSelector(this._config.entity) },
      { name: "secondary", label: "e_second_text_templa", selector: { template: {} } },
      { name: "icon", selector: { icon: {} } },
    ];
  }

  _renderExtra() {
    if (this._isList) return menuItemsField(this, this._config.items, (items) => this._commit({ ...this._config, items: items ?? [] }));
    const { entity, options } = this._config;
    return html`${itemListField(this, "options", options, {
      schema: this._optionSchema,
      itemLabel: (opt, i) => opt.label || opt.value || t("e_option_n", this.hass, { n: i + 1 }),
      itemText: (opt) => (readable(opt.secondary) ? opt.secondary : ""),
      newItem: () => ({ label: "", value: "" }),
      keepEmpty: true,
      addLabel: "e_options",
      addText: "e_add_option",
    })}
      ${/^((input_)?select|water_heater)\./.test(entity ?? "") && !options?.length
        ? html`<div class="field-helper" style="margin-top:0">${t("e_options_help", this.hass)}</div>`
        : ""}
      ${stateColorsField(this)}
    `;
  }
}

customElements.define("materia-menu-editor", MateriaMenuEditor);
