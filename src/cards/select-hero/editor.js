import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { itemFields, noteField } from "../../utils/item-fields.js";
import { choiceField } from "../../utils/choice-field.js";
import { alertList, alertsField } from "../hero/editor-fields.js";

const text = { text: {} };

const sizeField = (editor) =>
  choiceField(editor, {
    name: "variant",
    label: "f_size",
    options: [["hero", "e_large"], ["sidekick", "e_small"]],
    write: (value) => editor._setField("variant", value),
  });

/** Only the large card has the shape. */
const burstField = (editor) =>
  editor._config?.variant === "sidekick" ? [] : [{ name: "burst", label: "e_show_decora_shape", selector: { boolean: {} } }];

const alertColorField = { name: "alert_tints_hero", label: "ed_alert_tints", selector: { boolean: {} } };

class MateriaSelectHeroEditor extends SmartEditorBase {
  /* Mirror the card's own defaults so the form shows what it is ACTUALLY
     doing. Absent-means-true options are the dangerous ones: ha-form draws
     `undefined` as OFF, so the toggle would claim a live feature is disabled
     and merely opening the editor and saving would turn it off for real.
     Config still wins, so an explicit false survives. */
  _formData() {
    return { variant: "hero", burst: true, alert_tints_hero: true, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: ["select", "input_select"] } } },
          { name: "name", selector: text },
          { name: "options", render: (value) => this._optionList(value) },
        ],
      },
      {
        title: "e_appearance",
        fields: [
          sizeField(this),
          ...burstField(this),
          { name: "color", label: "e_background", color: true, selector: text },
          { name: "color_on", label: "e_text_color", color: true, selector: text },
        ],
      },
      {
        title: "e_alerts",
        icon: "mdi:alert-circle-outline",
        fields: [alertsField(this), ...(alertList(this._config).length ? [alertColorField] : [])],
      },
      { title: "e_disabled", fields: [DISABLED_FIELD] },
    ];
  }

  /* `glyph`, a drawing for the option, has no field: it is a path on a grid of
     48 by 34. The editor keeps it, and the row says that the option has one. */
  _optionFields(form) {
    const options = this.hass.states?.[this._config.entity]?.attributes?.options ?? [];
    return [
      { name: "label", label: "e_name", required: true, selector: text },
      { name: "short", label: "ed_sh_short", helper: "ed_sh_short_help", ...(form.label && { placeholder: form.label }), selector: text },
      { name: "value", label: "ed_sh_option", helper: "ed_sh_option_help", selector: { select: { mode: "dropdown", custom_value: true, options } } },
      { name: "secondary", label: "e_extra_text", selector: text },
      ...(form.glyph ? [] : [{ name: "icon", selector: { icon: {} } }]),
      { name: "tap_action", label: "e_overri_servic_domain", helper: "ed_sh_action_help", selector: { ui_action: { default_action: "none" } } },
    ];
  }

  _optionList(options) {
    return html`${itemListField(this, "options", options, {
      itemLabel: (opt, i) => opt.label || opt.value || t("e_option_n", this.hass, { n: i + 1 }),
      itemText: (opt) => (opt.glyph ? t("e_route_glyph_yaml", this.hass) : opt.secondary),
      itemBody: itemFields(this, { fields: (form) => this._optionFields(form) }),
      newItem: () => ({ label: "" }),
      addLabel: "e_options",
      addText: "e_add_option",
    })}
    ${options?.length ? "" : noteField(this, "e_options_help").render()}`;
  }
}

customElements.define("materia-select-hero-editor", MateriaSelectHeroEditor);
