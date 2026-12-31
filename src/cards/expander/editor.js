import { html, css } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import "../../utils/card-list-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { rulesField } from "../../utils/rules-editor.js";

export class MateriaExpanderEditor extends SmartEditorBase {
  static styles = [
    SmartEditorBase.styles,
    css`
      materia-card-list-editor {
        margin-top: 8px;
      }
    `,
  ];

  /** The defaults of the card. Without them a switch shows off. */
  _formData() {
    return { collapsible: true, expanded: false, show_switch: true, flat: false, size: "default", ...this._config };
  }

  get _sections() {
    const { entity, collapsible, show_switch: showSwitch, progress } = this._config ?? {};
    // Only the switch uses the entity and the tap action.
    const hasSwitch = entity && showSwitch !== false;
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", helper: "ed_ex_entity_help", selector: { entity: {} } },
          { name: "name", required: !entity, template: true, selector: { text: {} } },
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          { name: "secondary", label: "e_second_text_templa", template: true, selector: { text: {} } },
          ...(entity ? [{ name: "show_switch", label: "ed_ex_switch", selector: { boolean: {} } }] : []),
          { name: "collapsible", label: "ed_ex_close", selector: { boolean: {} } },
          ...(collapsible === false ? [] : [{ name: "expanded", label: "ed_ex_open", sub: true, selector: { boolean: {} } }]),
          {
            name: "progress",
            label: "ed_ex_progress",
            helper: "ed_ex_progress_help",
            template: true,
            selector: { entity: { filter: { domain: ["sensor", "number", "input_number"] } } },
          },
        ],
      },
      {
        title: "e_appearance",
        fields: [
          choiceField(this, {
            name: "size",
            label: "f_size",
            options: [["default", "ed_cp_normal"], ["large", "e_large"]],
            write: (value) => this._setField("size", value),
          }),
          { name: "color", label: "e_row_color_escala", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_text_icon_color", color: true, template: true, selector: { text: {} } },
          rulesField(this),
          ...(progress ? [{ name: "progress_color", label: "ed_expander_progress_color", color: true, template: true, selector: { text: {} } }] : []),
          ...(hasSwitch
            ? [
                { name: "switch_color", label: "e_switch_track_color", color: true, template: true, selector: { text: {} } },
                { name: "switch_color_on", label: "e_switch_thumb_color", color: true, template: true, selector: { text: {} } },
              ]
            : []),
          { name: "flat", label: "e_flat_no_card", selector: { boolean: {} } },
        ],
      },
      ...(hasSwitch
        ? [{ title: "e_actions", fields: [{ name: "tap_action", label: "ed_ex_action", selector: { ui_action: { default_action: "toggle" } } }] }]
        : []),
      { title: "e_advanced", fields: [DISABLED_FIELD] },
    ];
  }

  _cards() {
    return Array.isArray(this._config?.cards) ? this._config.cards : [];
  }

  _renderExtra() {
    return html`<materia-card-list-editor
      .hass=${this.hass}
      .lovelace=${this.lovelace}
      .cards=${this._cards()}
      .label=${"e_behind_chevron"}
      .hint=${this._config?.collapsible === false ? "" : "e_behind_chevron_hint"}
      @value-changed=${(e) => {
        e.stopPropagation();
        this._commit({ ...this._config, cards: e.detail.value });
      }}
    ></materia-card-list-editor>`;
  }
}

customElements.define("materia-expander-editor", MateriaExpanderEditor);
