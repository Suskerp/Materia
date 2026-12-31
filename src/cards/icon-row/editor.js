import { html } from "lit";
import { ref } from "lit/directives/ref.js";
import { SmartEditorBase, isTemplate } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { localize, t } from "../../utils/i18n.js";
import "../../elements/button/editor.js";

const MENU_POSITION = [{ name: "menu_position", label: "e_menu_alignm", selector: { select: { mode: "dropdown", options: [
  { value: "bottom-right", label: "e_below_right_aligne" },
  { value: "bottom-left", label: "e_below_left_aligne" },
  { value: "top-right", label: "e_above_right_aligne" },
  { value: "top-left", label: "e_above_left_aligne" },
] } } }];

class MateriaIconRowEditor extends SmartEditorBase {
  _formData() {
    return { gap: 8, padding: 4, ...this._config };
  }

  get _sections() {
    return [];
  }

  _renderExtra() {
    return itemListField(this, "buttons", this._config.buttons, {
      itemLabel: (btn, i) => [btn.label, btn.icon].find((text) => text && !isTemplate(text)) || t("e_button_n", this.hass, { n: i + 1 }),
      itemText: (btn) => (btn.options?.length ? t("e_split", this.hass) : ""),
      itemBody: (btn, update) => this._renderButton(btn, update),
      newItem: () => ({ icon: "mdi:star", variant: "filled", size: "default" }),
      keepEmpty: true,
      addLabel: "e_buttons",
      addText: "ed_add_button",
    });
  }

  _renderButton(btn, update) {
    return html`
      <materia-button-editor
        .hass=${this.hass}
        ${ref((el) => {
          if (!el || el.__item === btn) return;
          el.__item = btn;
          el.setConfig(btn);
        })}
        @config-changed=${(e) => {
          e.stopPropagation();
          update(e.detail.config);
        }}
      ></materia-button-editor>
      <materia-item-list-editor
        .hass=${this.hass}
        .items=${btn.options ?? []}
        .schema=${(opt) => this._optionSchema(opt)}
        .itemLabel=${(opt, j) => opt.label || (!isTemplate(opt.icon) && opt.icon) || t("e_option_n", this.hass, { n: j + 1 })}
        .newItem=${() => ({ icon: "mdi:circle-outline" })}
        addLabel="e_menu_options"
        addText="e_add_option"
        @value-changed=${(e) => {
          e.stopPropagation();
          const { options, ...rest } = btn;
          update(e.detail.value.length ? { ...rest, options: e.detail.value } : rest);
        }}
      ></materia-item-list-editor>
      ${btn.options?.length
        ? html`<materia-form
            .hass=${this.hass}
            .data=${{ menu_position: btn.menu_position || "bottom-right" }}
            .schema=${localize(MENU_POSITION, this.hass)}
            @value-changed=${(e) => {
              e.stopPropagation();
              update({ ...btn, menu_position: e.detail.value.menu_position });
            }}
          ></materia-form>`
        : ""}
    `;
  }

  /* ---- per-button split-menu options ---- */

  _optionSchema(opt) {
    return [
      isTemplate(opt?.icon)
        ? { name: "icon", selector: { template: {} } }
        : { name: "icon", selector: { icon: {} } },
      { name: "label", selector: { text: {} } },
      { name: "tap_action", label: "sched_action", selector: { ui_action: {} } },
    ];
  }

}

customElements.define("materia-icon-row-editor", MateriaIconRowEditor);
