import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import { secondsChange, secondsData, secondsField } from "../../utils/seconds-field.js";
import { SmartEditorBase, DISABLED_FIELD, isTemplate } from "../../utils/smart-editor.js";

const text = { text: {} };
const action = { ui_action: { default_action: "none" } };

class MateriaConfirmEditor extends SmartEditorBase {
  /* The defaults of the card. Without them a switch shows off and a number shows
     its lowest value. */
  _formData() {
    return {
      gesture: "hold",
      require_gesture: "activate",
      hold_ms: 800,
      threshold: 0.55,
      caption_warn: true,
      ...this._config,
      ...secondsData(this._config, { pending_timeout_ms: 10000 }),
    };
  }

  _setField(name, value) {
    super._setField(...(secondsChange(name, value) ?? [name, value]));
  }

  _choice(name, label, options) {
    return choiceField(this, { name, label, options, write: (value) => this._setField(name, value) });
  }

  /** A text field that shows the text that the card uses without it. */
  _text(name, label, fallback, more) {
    return { name, label, ...(fallback && !isTemplate(fallback) ? { placeholder: fallback } : {}), selector: text, ...more };
  }

  /* Without an entity the card is never on, so only the gesture and its action work. */
  get _sections() {
    const c = this._config ?? {};
    const h = this.hass;
    const slide = c.gesture === "slide";
    const both = c.require_gesture === "both";
    const label = c.label || t("cf_hold_to_confirm", h);
    const own = (fields) => (c.entity ? fields : []);

    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_cf_entity", helper: "ed_cf_entity_help", selector: { entity: {} } },
          this._text("label", "ed_cf_label", t("cf_hold_to_confirm", h), { top: true, template: true }),
          { name: "eyebrow", label: "ed_cf_above", template: true, selector: text },
          { name: "caption", label: "ed_cf_warning", helper: "ed_cf_warning_help", template: true, selector: text },
          ...(c.caption ? [{ name: "caption_warn", label: "ed_cf_warning_color", sub: true, selector: { boolean: {} } }] : []),
        ],
      },
      {
        title: "e_gesture",
        icon: "mdi:gesture-tap-hold",
        fields: [
          this._choice("gesture", "e_gesture", [["hold", "e_press_hold"], ["slide", "ed_lk_slide"]]),
          slide
            ? { name: "threshold", label: "ed_lk_distance", helper: "ed_lk_distance_help", sub: true, selector: { number: { min: 0.2, max: 1, step: 0.05, mode: "box" } } }
            : { name: "hold_ms", label: "ed_al_hold", helper: "e_keep_above_500ms", sub: true, selector: { number: { min: 300, max: 5000, step: 50, mode: "box", unit_of_measurement: "ms" } } },
          ...own([this._choice("require_gesture", "ed_cf_ask", [["activate", "ed_cf_ask_on"], ["both", "ed_cf_ask_both"]])]),
        ],
      },
      ...own([
        {
          title: "e_when_on",
          icon: "mdi:toggle-switch-outline",
          fields: [
            { name: "active_state", label: "e_counts_as_on", helper: "ed_cf_on_help", selector: { state: { entity_id: c.entity } } },
            this._text("active_label", "e_text", label, { template: true }),
            ...(both ? [] : [this._text("deactivate_hint", "e_second_text_templa", t("cf_tap_to_stop", h))]),
            this._text("active_caption", "ed_cf_warning", c.caption, { template: true }),
            ...(both ? [] : [{ name: "active_icon", label: "f_icon", selector: { icon: {} } }]),
            ...(both
              ? []
              : [
                  { name: "active_color", label: "e_background", color: true, selector: text },
                  { name: "active_color_on", label: "e_text_icon_color", color: true, selector: text },
                ]),
          ],
        },
      ]),
      {
        title: "e_appearance",
        fields: [
          { name: "track_color", label: "ed_cf_track", color: true, selector: text },
          { name: "track_color_on", label: "ed_cf_track_text", color: true, selector: text },
          { name: "handle_color", label: slide ? "ed_cf_handle" : "ed_cf_fill", color: true, selector: text },
          ...(slide
            ? [
                { name: "handle_color_on", label: "ed_cf_handle_icon_color", color: true, selector: text },
                { name: "gesture_icon", label: "ed_cf_handle_icon", selector: { icon: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_actions",
        fields: [
          { name: "action", label: "ed_cf_action", helper: c.entity ? "ed_cf_action_help" : undefined, selector: action },
          ...own([{ name: "deactivate_action", label: "ed_cf_off_action", helper: "ed_cf_off_action_help", selector: action }]),
        ],
      },
      {
        title: "e_advanced",
        fields: [
          ...own([secondsField("pending_timeout_ms", "ed_cf_wait", 1, 60), this._text("busy_label", "ed_cf_wait_text", t("cf_working", h))]),
          DISABLED_FIELD,
        ],
      },
    ];
  }
}

customElements.define("materia-confirm-editor", MateriaConfirmEditor);
