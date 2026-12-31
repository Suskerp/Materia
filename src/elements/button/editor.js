import { SmartEditorBase, DISABLED_TEMPLATE_FIELD } from "../../utils/smart-editor.js";
import { ActionMapMixin } from "../../utils/action-map-editor.js";
import { t } from "../../utils/i18n.js";

class MateriaButtonEditor extends ActionMapMixin(SmartEditorBase) {
  static styles = [SmartEditorBase.styles, this.mapStyles];

  /** In a button group: the group sets the size. */
  inGroup = false;

  _formData() {
    const c = { variant: "filled", size: "m", shape: "round", layout: "inline", ...this._config };
    if (this._config?.confirm_direction === "both") c.confirm_both = true;
    if (c.confirm === true) c.confirm = "hold";
    c.disabled_when ??= c.disabled;
    return c;
  }

  _sectionsSignature() {
    return `${this._config?.confirm || ""}|${this.hass?.locale?.language ?? ""}`;
  }

  /** `confirm_direction: both` is shown as a switch. */
  _setField(name, value) {
    if (name === "confirm_both") return super._setField("confirm_direction", value ? "both" : undefined);
    // `disabled` is the old name of disabled_when.
    if (name === "disabled_when" && "disabled" in this._config) {
      const { disabled, ...config } = this._config;
      this._config = config;
    }
    super._setField(name, value);
  }

  get _confirmFields() {
    const h = this.hass;
    const mode = this._config?.confirm === true ? "hold" : this._config?.confirm;
    return [
      {
        name: "confirm",
        label: t("ed_btn_confirm", h),
        selector: { select: { mode: "dropdown", options: [
          { value: "hold", label: t("ed_btn_confirm_hold", h) },
          { value: "slide", label: t("ed_btn_confirm_slide", h) },
        ] } },
      },
      ...(mode === "hold" || mode === "slide"
        ? [
            { name: "confirm_both", label: t("ed_btn_confirm_both", h), selector: { boolean: {} } },
            mode === "slide"
              ? { name: "confirm_threshold", label: t("ed_btn_confirm_threshold", h), selector: { number: { min: 0.1, max: 1, step: 0.05, mode: "slider" } } }
              : { name: "confirm_hold_ms", label: t("ed_btn_confirm_hold_ms", h), selector: { number: { min: 200, max: 3000, step: 50, mode: "box", unit_of_measurement: "ms" } } },
          ]
        : []),
    ];
  }

  get _sections() {
    return [
      {
        title: "e_button",
        icon: "mdi:gesture-tap-button",
        fields: [
          { name: "icon", template: true, selector: { icon: {} }, context: { icon_entity: "entity" } },
          { name: "label", template: true, selector: { text: {} } },
          { name: "subtitle", label: "e_subtitle", template: true, selector: { text: {} } },
          {
            name: "layout",
            label: "e_button_layout",
            selector: { select: { mode: "dropdown", options: [
              { value: "inline", label: "e_layout_inline" },
              { value: "stacked", label: "e_layout_stacked" },
            ] } },
          },
          {
            name: "variant",
            selector: { select: { mode: "dropdown", options: [
              { value: "elevated", label: "e_elevated" },
              { value: "filled", label: "e_filled" },
              { value: "tonal", label: "e_tonal" },
              { value: "outlined", label: "e_outlined" },
              { value: "text", label: "e_text" },
            ] } },
          },
          {
            name: "role",
            label: "e_color_role",
            helper: "e_unset_each_varian",
            selector: { select: { mode: "dropdown", options: [
              { value: "primary", label: "e_primary" },
              { value: "secondary", label: "e_secondary" },
              { value: "tertiary", label: "e_tertiary" },
              { value: "error", label: "gt_state_error" },
            ] } },
          },
          ...(this.inGroup ? [] : [{
            name: "size",
            selector: { select: { mode: "dropdown", options: [
              { value: "xs", label: "XS (32)" },
              { value: "s", label: "S (40)" },
              { value: "m", label: "M (56)" },
              { value: "l", label: "L (96)" },
              { value: "xl", label: "XL (136)" },
            ] } },
          }]),
          {
            name: "shape",
            selector: { select: { mode: "dropdown", options: [
              { value: "round", label: "e_round_pill" },
              { value: "square", label: "e_square" },
            ] } },
          },
          { name: "wide", selector: { boolean: {} } },
          { name: "flex", label: t("ed_flex", this.hass), selector: { number: { min: 0, max: 12, step: 0.5, mode: "box" } } },
          { name: "entity", selector: { entity: {} } },
          DISABLED_TEMPLATE_FIELD,
        ],
      },
      {
        title: "e_behavior",
        icon: "mdi:tune",
        fields: [
          { name: "aria_label", label: "e_accessible_name", helper: "e_accessible_name_help", selector: { text: {} } },
          { name: "active_state", label: "e_active_state", helper: "e_state_s_consid", selector: { text: {} } },
          { name: "active", label: "e_active_templa_overri", template: true, selector: { text: {} } },
          { name: "morph_on_active", label: "e_morph_shape_when", selector: { boolean: {} } },
          {
            name: "active_variant",
            label: "e_varian_when_active",
            selector: {
              select: {
                mode: "dropdown",
                options: ["filled", "tonal", "outlined", "elevated", "text"],
              },
            },
          },
          ...this._confirmFields,
        ],
      },
      {
        title: "e_sub_type_cycle",
        icon: "mdi:rotate-right",
        fields: [
          {
            name: "cycle",
            label: "e_cycle_options",
            selector: { object: { multiple: true, label_field: "label", description_field: "icon", fields: {
              label: { label: t("e_sub_label", this.hass), selector: { text: {} } },
              icon: { label: t("e_icon", this.hass), selector: { icon: {} } },
              value: { label: t("e_cycle_value", this.hass), selector: { text: {} } },
              tap_action: { label: t("sched_action", this.hass), selector: { ui_action: {} } },
            } } },
          },
          { name: "cycle_attribute", label: "e_cycle_attribute", helper: "e_cycle_attribute_help", selector: { text: {} } },
          { name: "cycle_delay", label: "e_cycle_delay", selector: { number: { min: 0, max: 5000, step: 100, mode: "box", unit_of_measurement: "ms" } } },
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", label: "e_defaul_action", selector: { ui_action: {} } },
        ],
      },
    ];
  }

  _renderExtra() {
    return this._renderActionMap();
  }
}

customElements.define("materia-button-editor", MateriaButtonEditor);
