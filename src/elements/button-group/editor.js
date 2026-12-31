import { playerField } from "../../utils/player-field.js";
import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import "../button/editor.js";
import "../split-button/editor.js";
import { groupSize, nameField, option } from "../button/fields.js";
import { SmartEditorBase, DISABLED_FIELD, isTemplate } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { toneField } from "../../utils/tone-field.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { colorInUse, isMediaGroup, toGroup, toKind, withPreset } from "./convert.js";
import { isSplitButton } from "./kind.js";
import { PRESETS } from "./styles.js";

const text = { text: {} };
const pixels = { number: { min: 0, max: 48, mode: "box", unit_of_measurement: "px" } };

/** The names of the colors for the active option. */
const COLOR_NAMES = {
  primary: "e_primary",
  secondary: "e_secondary",
  tertiary: "e_tertiary",
  "climate-heat": "ed_mode_heat",
  "climate-cool": "ed_mode_cool",
  "climate-auto": "ed_mode_auto",
  light: "ed_bg_light",
  device: "ed_bg_device",
};

const MEDIA_NAMES = { transport: "ed_bg_transport", toolbar: "ed_bg_toolbar" };

const readable = (value) => typeof value === "string" && value && !isTemplate(value);

export class MateriaButtonGroupEditor extends SmartEditorBase {
  setConfig(config) {
    super.setConfig(config);
    // A media group stays in the list of kinds while the editor is open.
    if (isMediaGroup(config.group)) this._media = config;
  }

  get _group() {
    return this._config?.group || "connected";
  }

  _formData() {
    const c = this._config ?? {};
    if (isMediaGroup(this._group)) return { align: "center", size: "", ...c };
    if (this._group === "standard") return { size: "m", gap: c.bar ? 4 : 8, padding: 4, align: "center", ...c };
    return { size: "m", variant: "tonal", active_shape: "round", ...c, preset: colorInUse(c) };
  }

  get _kindField() {
    const kinds = [["connected", "ed_bg_connected"], ["standard", "ed_bg_separate"]];
    if (this._media) kinds.push([this._media.group, MEDIA_NAMES[this._media.group]]);
    return [
      {
        name: "group",
        top: true,
        render: () =>
          choiceField(this, {
            name: "group",
            label: "ed_bg_kind",
            options: kinds,
            wrap: kinds.length > 2,
            write: (group) => this._commit(isMediaGroup(group) ? this._media : toGroup(this._config, group)),
          }).render(this._group),
      },
    ];
  }

  get _sections() {
    const fields = isMediaGroup(this._group) ? this._mediaSections : this._group === "standard" ? this._standardSections : this._connectedSections;
    const [first, ...rest] = fields;
    return [{ ...first, fields: [...this._kindField, ...first.fields] }, ...rest];
  }

  /* ---- separate buttons ---- */

  get _standardSections() {
    return [
      { title: "e_content", fields: [{ name: "buttons", render: (value) => this._buttonList(value) }] },
      {
        title: "e_appearance",
        fields: [
          groupSize(this),
          { pair: [
            { name: "gap", label: "e_group_gap", selector: pixels },
            { name: "padding", label: "e_group_padding", selector: pixels },
          ] },
          option(this, "align", "ed_bg_place", [["start", "e_left"], ["center", "e_centre"]]),
          { name: "bar", label: "ed_bg_bar", selector: { boolean: {} } },
        ],
      },
      { title: "e_advanced", fields: [DISABLED_FIELD] },
    ];
  }

  _buttonList(buttons) {
    return itemListField(this, "buttons", buttons, {
      itemLabel: (button, i) => [button.label, button.aria_label, button.name].find(readable) || t("e_button_n", this.hass, { n: i + 1 }),
      itemText: (button) => (isSplitButton(button) ? t("ed_btn_split", this.hass) : ""),
      itemBody: (button, update) => this._renderButton(button, update),
      newItem: () => ({ variant: "tonal" }),
      onOpen: () => (this._menuOptions = undefined),
      keepEmpty: true,
      addLabel: "e_buttons",
      addText: "ed_add_button",
    });
  }

  /** The page of a button is the editor of the button or of the split button. */
  _renderButton(button, update) {
    const setup = ref((el) => {
      if (!el) return;
      el.inGroup = true;
      // The menu of a split button returns when the user changes the kind back.
      el.changeKind = (split) => {
        if (button.options?.length) this._menuOptions = button.options;
        update(toKind(button, split, this._menuOptions));
      };
      if (el.__item === button) return;
      el.__item = button;
      el.setConfig(button);
    });
    const changed = (e) => {
      e.stopPropagation();
      update(e.detail.config);
    };
    return isSplitButton(button)
      ? html`<materia-split-button-editor .hass=${this.hass} .lovelace=${this.lovelace} ${setup} @config-changed=${changed}></materia-split-button-editor>`
      : html`<materia-button-editor .hass=${this.hass} .lovelace=${this.lovelace} ${setup} @config-changed=${changed}></materia-button-editor>`;
  }

  /* ---- connected options ---- */

  get _connectedSections() {
    const { entity, multi_select: several } = this._config ?? {};
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", selector: { entity: {} } },
          ...(entity ? [{ name: "attribute", top: true, sub: true, helper: "ed_btn_attribute_help", selector: { attribute: { entity_id: entity } } }] : []),
          { name: "options", render: (value) => this._optionList(value) },
          { name: "multi_select", label: "ed_bg_several", selector: { boolean: {} } },
          ...(several ? [{ name: "columns", label: "ed_bg_columns", placeholder: "4", sub: true, selector: { number: { min: 1, max: 8, mode: "box" } } }] : []),
        ],
      },
      {
        title: "e_appearance",
        fields: [
          toneField(this, {
            name: "preset",
            label: "ed_bg_color",
            options: [...Object.entries(PRESETS).map(([name, { active }]) => [name, COLOR_NAMES[name] ?? name, active]), ["custom", "e_buttons_own", undefined, "mdi:palette-outline"]],
            write: (preset) => this._setPreset(preset),
          }),
          ...(colorInUse(this._config) === "custom"
            ? [
                { name: "color_active", label: "e_color", color: true, template: true, sub: true, selector: text },
                { name: "color_on_active", label: "e_text_color", helper: "ed_bg_both_colors", color: true, template: true, sub: true, selector: text },
              ]
            : []),
          option(this, "variant", "e_style", [["filled", "e_filled"], ["tonal", "e_tonal"]]),
          groupSize(this),
          option(this, "active_shape", "e_active_shape", [["round", "ed_btn_round"], ["square", "e_square"]]),
          { name: "equal_width", label: "ed_bg_equal", selector: { boolean: {} } },
        ],
      },
      { title: "e_advanced", fields: [nameField(this), DISABLED_FIELD] },
    ];
  }

  /** The own colors return when the user chooses "My own" again. */
  _setPreset(preset) {
    const { color_active, color_on_active } = this._config;
    if (color_active || color_on_active) this._ownColors = { ...(color_active && { color_active }), ...(color_on_active && { color_on_active }) };
    this._commit(withPreset(this._config, preset, this._ownColors));
  }

  _optionSchema(option) {
    const { entity, attribute, multi_select: several } = this._config;
    // With more than one choice, the state is a list of values.
    const value = option?.entity ? stateSelector(option.entity) : several ? text : stateSelector(entity, { attribute });
    return [
      { name: "label", label: "ed_btn_text", selector: text },
      { name: "icon", selector: { icon: {} } },
      { name: "value", label: "ed_btn_active_value", selector: value },
      { name: "entity", label: "ed_bg_own_entity", helper: "ed_bg_own_entity_help", selector: { entity: {} } },
      { name: "tap_action", label: "ed_btn_tap", selector: { ui_action: {} } },
      { name: "active", label: "ed_bg_active_template", selector: { template: {} } },
      { name: "aria_label", label: "ed_btn_reader", selector: text },
      { name: "disabled", label: "ed_bg_option_off", selector: { boolean: {} } },
    ];
  }

  _optionList(options) {
    return html`${itemListField(this, "options", options, {
      schema: (option) => this._optionSchema(option),
      itemLabel: (opt, i) => [opt.label, opt.aria_label, opt.value].find(readable) || t("e_option_n", this.hass, { n: i + 1 }),
      itemText: (opt) => opt.entity || (opt.label ? opt.value : ""),
      newItem: () => ({}),
      keepEmpty: true,
      addLabel: "e_options",
      addText: "e_add_option",
    })}
    ${/^(input_)?select\./.test(this._config.entity ?? "") && !this._config.options?.length
      ? html`<div class="field-helper" style="margin-top:0">${t("e_options_help", this.hass)}</div>`
      : ""}`;
  }

  /* ---- media groups in an existing config ---- */

  get _mediaSections() {
    const entity = playerField(this);
    if (this._group === "transport") {
      return [
        { title: "e_content", fields: [entity] },
        {
          title: "e_appearance",
          fields: [option(this, "size", "f_size", [["", "ed_btn_usual"], ["m", "M"], ["l", "L"], ["xl", "XL"]])],
        },
      ];
    }
    return [
      {
        title: "e_content",
        fields: [
          entity,
          {
            name: "buttons",
            render: (value) => html`<materia-toolbar-buttons-editor
              .hass=${this.hass}
              .value=${value}
              @value-changed=${(e) => {
                e.stopPropagation();
                this._setField("buttons", e.detail.value);
              }}
            ></materia-toolbar-buttons-editor>`,
          },
        ],
      },
      { title: "e_appearance", fields: [option(this, "align", "ed_bg_place", [["start", "e_left"], ["center", "e_centre"]])] },
    ];
  }
}

customElements.define("materia-button-group-editor", MateriaButtonGroupEditor);
