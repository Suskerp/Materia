import { html } from "lit";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { applyCardFormDefaults, subButtonsField } from "../card/editor.js";
import "../../utils/card-list-editor.js";
import { rulesField } from "../../utils/rules-editor.js";

class MateriaRoomEditor extends SmartEditorBase {
  _formData() {
    return { columns: 2, ...applyCardFormDefaults(this._config) };
  }

  _sectionsSignature() {
    return this._config?.entity?.split(".")[0] || "";
  }

  get _sections() {
    const domain = this._config?.entity?.split(".")[0];
    const isCover = domain === "cover";
    const isLight = domain === "light";
    const hasSlider = isLight || isCover;

    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: { text: {} } },
          { name: "subtitle", template: true, selector: { text: {} } },
          {
            name: "icon",
            template: true,
            selector: { icon: {} },
            context: { icon_entity: "entity" },
          },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "columns", selector: { number: { min: 1, max: 6, mode: "slider" } } },
          { name: "color", label: "e_active_backgr", color: true, template: true, selector: { text: {} } },
          { name: "color_on", label: "e_active_text_icon", color: true, template: true, selector: { text: {} } },
          rulesField(this),
          { name: "show_state", selector: { boolean: {} } },
          { name: "show_last_changed", label: "e_show_last_change", selector: { boolean: {} } },
          { name: "subtitle_inline", label: "e_subtit_inline_with", selector: { boolean: {} } },
          ...(hasSlider ? [{ name: "show_slider", selector: { boolean: {} } }] : []),
          ...(isLight ? [{ name: "slider_turn_off", label: "e_slider_can_turn", selector: { boolean: {} } }] : []),
          { name: "show_sub_buttons", selector: { boolean: {} } },
          ...(isCover ? [{ name: "show_stop", label: "e_show_stop", selector: { boolean: {} } }] : []),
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

  /* ---- Sub-buttons + nested cards ------------------------------- */

  _renderExtra() {
    return html`
      ${subButtonsField(this)}
      <materia-card-list-editor
        .hass=${this.hass}
        .lovelace=${this.lovelace}
        .label=${"e_cards"}
        .cards=${this._config.cards}
        @value-changed=${(e) => {
          e.stopPropagation();
          this._commit({ ...this._config, cards: e.detail.value });
        }}
      ></materia-card-list-editor>
    `;
  }

}

customElements.define("materia-room-editor", MateriaRoomEditor);
