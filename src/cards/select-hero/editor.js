import { html } from "lit";
import { SmartEditorBase, DISABLED_FIELD } from "../../utils/smart-editor.js";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { alertsField } from "../../utils/media-editors.js";

class MateriaSelectHeroEditor extends SmartEditorBase {
  /* Mirror the card's own defaults so the form shows what it is ACTUALLY
     doing. Absent-means-true options are the dangerous ones: ha-form draws
     `undefined` as OFF, so the toggle would claim a live feature is disabled
     and merely opening the editor and saving would turn it off for real.
     Config still wins, so an explicit false survives. */
  _formData() {
    return { variant: "hero", burst: true, alert_tints_hero: true, ...this._config };
  }

  _sectionsSignature() {
    // The burst toggle exists only on the hero tier — rebuild when it flips.
    return this._config?.variant || "";
  }

  get _sections() {
    return [
      {
        title: "e_setup",
        icon: "mdi:tune",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: ["select", "input_select"] } } },
          { name: "name", label: "e_eyebro_above_option", selector: { text: {} } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          {
            name: "variant",
            label: "e_emphasis",
            helper: "e_hero_filled_statem",
            selector: { select: { mode: "dropdown", options: [
              { value: "hero", label: "e_hero_filled_owns" },
              { value: "sidekick", label: "e_sideki_quiet_peer2" },
            ] } },
          },
          // The shell hides the burst on sidekicks unconditionally — the
          // decoration is the hero's statement mark — so on a sidekick this
          // toggle is a no-op and offering it just breaks trust in the form.
          ...(this._config?.variant === "sidekick"
            ? []
            : [{ name: "burst", label: "e_show_decora_shape", selector: { boolean: {} } }]),
          { name: "color", label: "e_block_backgr", color: true, selector: { text: {} } },
          { name: "color_on", label: "e_block_text", color: true, selector: { text: {} } },
        ],
      },
      {
        // Inherited from the hero shell, so a mode card can carry the same
        // connected strip as its hero — e.g. "Mop pad still drying".
        title: "e_alerts",
        icon: "mdi:alert-circle-outline",
        expanded: false,
        fields: [
          { name: "alerts", render: (value) => alertsField(this, value ?? this._config?.alert) },
          { name: "alert_tints_hero", label: "e_alert_recolo_whole", selector: { boolean: {} } },
        ],
      },
      {
        title: "e_disabled",
        icon: "mdi:cancel",
        expanded: false,
        fields: [DISABLED_FIELD],
      },
    ];
  }

  /* Icons in the form, on purpose. The design's route `glyph` (an SVG path on
     a 48x34 grid) stays a YAML-only power feature: a path string in a form
     field is authoring, not configuring. An option that has one keeps it —
     the form leaves unknown keys alone and the header shows a small note so
     nobody wonders where the drawing comes from. */
  get _optionSchema() {
    return [
      { name: "label", label: "e_name_big_title", selector: { text: {} } },
      { name: "short", label: "e_pill_label_defaul", selector: { text: {} } },
      { name: "value", label: "e_select_option_value", selector: { text: {} } },
      { name: "secondary", label: "e_one_line_conseq", selector: { text: {} } },
      { name: "icon", label: "e_icon_shown_when", selector: { icon: {} } },
      { name: "tap_action", label: "e_action_overri_select", selector: { ui_action: {} } },
    ];
  }

  _renderExtra() {
    return itemListField(this, "options", this._config.options, {
      schema: this._optionSchema,
      itemLabel: (opt, i) => opt.label || opt.value || t("e_option_n", this.hass, { n: i + 1 }),
      itemText: (opt) => (opt.glyph ? t("e_route_glyph_yaml", this.hass) : opt.secondary),
      newItem: () => ({ label: "", value: "" }),
      keepEmpty: true,
      addLabel: "e_options",
      addText: "e_add_option",
    });
  }

}

customElements.define("materia-select-hero-editor", MateriaSelectHeroEditor);
