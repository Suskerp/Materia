import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { withColor } from "../../utils/palette.js";
import { menuItemsField } from "../../utils/media-editors.js";
import { colorControl, colorName } from "../../utils/rules-editor.js";

const STATE_SCHEMA = [{ name: "state", label: "e_state_csv", selector: { text: {} } }];

class MateriaMenuEditor extends SmartEditorBase {
  /** List mode: `mode: list`, or `items` without a mode (same rule as the card). */
  get _isList() {
    return this._config?.mode === "list" || (this._config?.mode == null && Array.isArray(this._config?.items));
  }

  _formData() {
    return { position: "auto", menu_variant: "surface", ...this._config, mode: this._isList ? "list" : "select" };
  }

  _sectionsSignature() {
    return this._isList ? "list" : "select";
  }

  /** Switching mode keeps the shared keys; "select" is the default and isn't written. */
  _setField(name, value) {
    if (name !== "mode") return super._setField(name, value);
    const next = { ...this._config };
    if (value === "list") {
      next.mode = "list";
      next.items ??= next.entity ? [next.entity] : [];
    } else {
      delete next.mode;
      delete next.items;
    }
    this._commit(next);
  }

  get _modeField() {
    return {
      name: "mode",
      top: true,
      label: "ed_menu_mode",
      selector: { select: { mode: "dropdown", options: [
        { value: "select", label: "ed_menu_mode_select" },
        { value: "list", label: "ed_menu_mode_list" },
      ] } },
    };
  }

  get _sections() {
    if (this._isList)
      return [
        {
          title: "e_content",
          icon: "mdi:card-text-outline",
          fields: [
            this._modeField,
            { name: "icon", selector: { icon: {} } },
            { name: "name", label: "ed_menu_button_label", selector: { text: {} } },
            { name: "color", label: "ed_menu_icon_color", selector: { select: { mode: "dropdown", custom_value: true, options: [
              { value: "error", label: "ed_menu_color_error" },
            ] } } },
            { name: "variant", selector: { select: { mode: "dropdown", options: [
              { value: "default", label: "e_defaul_48_px" },
              { value: "kiosk", label: "e_kiosk_44_px" },
            ] } } },
          ],
        },
      ];
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          this._modeField,
          { name: "entity", selector: { entity: {} } },
          { name: "name", template: true, selector: { text: {} } },
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
          {
            name: "position",
            selector: { select: { mode: "dropdown", options: [
              { value: "auto", label: "e_auto_flips_fit" },
              { value: "below", label: "e_below" },
              { value: "above", label: "e_above" },
            ] } },
          },
        ],
      },
      {
        title: "e_substate",
        icon: "mdi:format-text-variant-outline",
        fields: [
          { name: "substate", label: "e_substa_text_templa", template: true, selector: { text: {} } },
          { name: "substate_entity", label: "e_from_entity", selector: { entity: {} } },
          { name: "substate_attribute", label: "e_entity_attrib_option", selector: { text: {} } },
          { name: "substate_separator", label: "e_separator", selector: { select: { mode: "dropdown", custom_value: true, options: [
            { value: "•", label: "e_dot" },
            { value: "–", label: "e_dash" },
            { value: "/", label: "e_slash" },
          ] } } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "color", label: "e_background", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_icon", color: true, template: true, selector: { text: {} } },
          { name: "menu_variant", label: "e_menu_style", selector: { select: { mode: "dropdown", options: [
            { value: "surface", label: "e_surfac_classi" },
            { value: "expressive", label: "e_expres_contai_tone" },
          ] } } },
          { name: "menu_color", label: "e_menu_panel_color", color: true, selector: { text: {} } },
          { name: "menu_color_on", label: "e_menu_text_color", color: true, selector: { text: {} } },
        ],
      },
    ];
  }

  get _optionSchema() {
    return [
      { name: "label", selector: { text: {} } },
      { name: "value", required: true, selector: { text: {} } },
      { name: "secondary", label: "e_second_text_templa", selector: { template: {} } },
      { name: "icon", selector: { icon: {} } },
    ];
  }

  _renderExtra() {
    if (this._isList) return menuItemsField(this, this._config.items, (items) => this._commit({ ...this._config, items: items ?? [] }));
    return html`${itemListField(this, "options", this._config.options, {
      schema: this._optionSchema,
      itemLabel: (opt, i) => opt.label || opt.value || t("e_option_n", this.hass, { n: i + 1 }),
      itemText: (opt) => opt.secondary,
      newItem: () => ({ label: "", value: "", icon: "" }),
      keepEmpty: true,
      addLabel: "e_options",
      addText: "e_add_option",
    })}
      ${this._renderStateColors()}
    `;
  }

  _renderStateColors() {
    return itemListField(this, "state_colors", this._config.state_colors, {
      addLabel: "e_state_colors",
      addText: "e_state_add",
      schema: STATE_SCHEMA,
      toForm: (item) => ({ state: Array.isArray(item.state) ? item.state.join(", ") : item.state }),
      fromForm: (item, { state = "" }) => {
        const states = state.split(",").map((part) => part.trim());
        return { ...item, state: states.length > 1 ? states : states[0] };
      },
      newItem: () => ({ state: "" }),
      itemLabel: (item, i) => [item.state].flat().filter(Boolean).join(", ") || t("e_state_n", this.hass, { n: i + 1 }),
      itemText: (item) => colorName(item.color, this.hass),
      itemColor: (item) => item.color,
      itemExtra: (item, update) => html`
        ${colorControl(this, item, (next) => update(withColor(item, "color", next.color)), { label: "e_background" })}
        ${colorControl(this, item, update, { name: "color_on", label: "e_text_icon", ink: true })}
      `,
    });
  }
}

customElements.define("materia-menu-editor", MateriaMenuEditor);
