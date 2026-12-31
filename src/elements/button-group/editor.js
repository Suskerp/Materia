import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import "../button/editor.js";
import "../split-button/editor.js";
import { SmartEditorBase, DISABLED_FIELD, isTemplate } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { PRESETS } from "./styles.js";
import { t } from "../../utils/i18n.js";

class MateriaButtonGroupEditor extends SmartEditorBase {
  /* gap and padding only reach the DOM in the standard group, which is also the
     only group that shows those fields. Max columns stays out: the card reads a missing value as 0 ("as many
     as fit"), which the 1–8 selector cannot represent. */
  _formData() {
    // The media groups size themselves; seeding size/variant would write
    // config they never read.
    if (["transport", "toolbar"].includes(this._config?.group)) return { ...this._config };
    if (this._config?.group === "standard") return { size: "m", gap: 8, padding: 4, ...this._config };
    return { group: "connected", size: "m", variant: "tonal", active_shape: "round", ...this._config };
  }

  _sectionsSignature() {
    return `${this._config?.group || ""}|${this._config?.preset || ""}|${this._config?.multi_select ? 1 : 0}`;
  }

  /** transport / toolbar: a media player's controls, not an options list. */
  get _mediaSections() {
    const group = this._config?.group;
    return [
      {
        title: "e_setup",
        icon: "mdi:tune",
        fields: [
          this._groupField,
          {
            name: "entity",
            label: "e_player_in_art",
            selector: { entity: { domain: "media_player" } },
          },
          ...(group === "transport"
            ? [{ name: "size", label: "e_height_defaul_88", selector: { select: { mode: "dropdown", options: [
                { value: "m", label: "M (56dp)" },
                { value: "l", label: "L (96dp)" },
                { value: "xl", label: "XL (136dp)" },
              ] } } }]
            : [
                { name: "align", label: "e_alignment", selector: { select: { mode: "dropdown", options: [
                  { value: "center", label: "e_centre" },
                  { value: "start", label: "e_left" },
                ] } } },
              ]),
        ],
      },
      ...(group === "toolbar"
        ? [
            {
              title: "e_buttons",
              icon: "mdi:gesture-tap-button",
              fields: [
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
          ]
        : []),
    ];
  }

  get _groupField() {
    return { name: "group", label: "e_configuratio", selector: { select: { mode: "dropdown", options: [
      { value: "connected", label: "e_connec_segmen_entity" },
      { value: "standard", label: "e_standa_spaced_row" },
      { value: "transport", label: "e_media_transp_prev" },
      { value: "toolbar", label: "e_media_toolba_shuffl" },
    ] } } };
  }

  get _isMediaGroup() {
    return ["transport", "toolbar"].includes(this._config?.group);
  }

  get _sections() {
    if (this._isMediaGroup) return this._mediaSections;
    const standard = this._config?.group === "standard";
    const presetOptions = [
      ...Object.keys(PRESETS).map((k) => ({
        value: k,
        label: k.charAt(0).toUpperCase() + k.slice(1).replace(/-/g, " "),
      })),
      { value: "custom", label: "al_mode_custom" },
    ];

    const setup = {
      title: "e_setup",
      icon: "mdi:tune",
      fields: [
        this._groupField,
        ...(standard ? [] : [
          { name: "entity", selector: { entity: {} } },
          { name: "attribute", selector: { text: {} } },
          { name: "preset", label: "e_color_preset", selector: { select: { mode: "dropdown", options: presetOptions } } },
          { name: "equal_width", label: "e_equal_width", selector: { boolean: {} } },
        ]),
        { name: "size", label: "e_size_applie_whole", selector: { select: { mode: "dropdown", options: [
          { value: "xs", label: "XS (32dp)" },
          { value: "s", label: "S (40dp)" },
          { value: "m", label: "M (56dp)" },
          { value: "l", label: "L (96dp)" },
          { value: "xl", label: "XL (136dp)" },
        ] } } },
        ...(standard ? [] : [{ name: "variant", label: "e_style", selector: { select: { mode: "dropdown", options: [
          { value: "filled", label: "e_filled" },
          { value: "tonal", label: "e_tonal" },
        ] } } }]),
        ...(standard ? [
          { name: "gap", label: "e_group_gap", selector: { number: { min: 0, max: 48, mode: "box", unit_of_measurement: "px" } } },
          { name: "padding", label: "e_group_padding", selector: { number: { min: 0, max: 48, mode: "box", unit_of_measurement: "px" } } },
        ] : [
          { name: "active_shape", label: "e_active_shape", selector: { select: { mode: "dropdown", options: [
            { value: "round", label: "e_round_pill" },
            { value: "square", label: "e_square" },
          ] } } },
          { name: "aria_label", label: "e_accessible_name", helper: "e_accessible_name_help", selector: { text: {} } },
        ]),
        ...(standard ? [] : [{ name: "multi_select", label: "e_multi_select", selector: { boolean: {} } }]),
        ...(!standard && this._config?.multi_select
          ? [{ name: "columns", label: "e_max_column", selector: { number: { min: 1, max: 8, mode: "box" } } }]
          : []),
      ],
    };

    const sections = [setup];

    sections.push({
      title: "e_disabled",
      icon: "mdi:cancel",
      expanded: false,
      fields: [DISABLED_FIELD],
    });

    if (this._config?.preset === "custom") {
      sections.push({
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "color_active", label: "e_active_color", color: true, template: true, selector: { text: {} } },
          { name: "color_on_active", label: "e_active_text_color", color: true, template: true, selector: { text: {} } },
        ],
      });
    }

    return sections;
  }

  get _optionSchema() {
    return [
      { name: "label", selector: { text: {} } },
      { name: "entity", label: "e_entity_option_button", selector: { entity: {} } },
      { name: "value", label: "e_value_state_active", selector: { text: {} } },
      { name: "active", label: "e_active_templa_overri", template: true, selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { name: "tap_action", label: "sched_action", selector: { ui_action: { default_action: "call-service" } } },
    ];
  }

  /** A button of a standard group has the editor of the button or the split button. */
  _renderButton(button, update) {
    const setup = ref((el) => {
      if (!el || el.__item === button) return;
      el.__item = button;
      el.inGroup = true;
      el.setConfig(button);
    });
    const changed = (e) => {
      e.stopPropagation();
      update(e.detail.config);
    };
    return button.type?.endsWith("split") || button.type?.endsWith("split-button") || button.options?.length
      ? html`<materia-split-button-editor .hass=${this.hass} ${setup} @config-changed=${changed}></materia-split-button-editor>`
      : html`<materia-button-editor .hass=${this.hass} ${setup} @config-changed=${changed}></materia-button-editor>`;
  }

  /** Which list this group actually reads: standard renders `buttons`,
   *  connected renders `options`. Editing the other one edits dead config. */
  get _listKey() {
    return this._config?.group === "standard" ? "buttons" : "options";
  }

  _renderExtra() {
    if (this._isMediaGroup) return html``;
    const key = this._listKey;
    const standard = key === "buttons";
    return itemListField(this, key, this._config[key], {
      schema: this._optionSchema,
      itemLabel: (opt, i) =>
        [opt.label, opt.value, opt.icon].find((text) => text && !isTemplate(text)) || t(standard ? "e_button_n" : "e_option_n", this.hass, { n: i + 1 }),
      itemBody: standard ? (button, update) => this._renderButton(button, update) : undefined,
      newItem: () => (standard ? { icon: "", variant: "tonal" } : { label: "", value: "", icon: "" }),
      keepEmpty: true,
      addLabel: standard ? "e_buttons" : "e_options",
      addText: standard ? "ed_add_button" : "e_add_option",
    });
  }

}

customElements.define("materia-button-group-editor", MateriaButtonGroupEditor);
