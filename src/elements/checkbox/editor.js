import { SmartEditorBase } from "../../utils/smart-editor.js";

class MateriaCheckboxEditor extends SmartEditorBase {
  /** An old single value shows as a list of one. The list has priority in the card. */
  _formData() {
    const { checked_value: old, checked_values: list } = this._config ?? {};
    return !list && old ? { ...this._config, checked_values: [String(old)] } : this._config || {};
  }

  _setField(name, value) {
    if (name !== "checked_values") return super._setField(name, value);
    const next = { ...this._config };
    delete next.checked_value;
    // With an empty list, the card always shows the checkbox as checked.
    if (value?.length) next.checked_values = value;
    else delete next.checked_values;
    this._commit(next);
  }

  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: { text: {} } },
          { name: "checked_entity", selector: { entity: {} } },
          ...(this._config?.checked_entity
            ? [{ name: "checked_values", label: "e_checked_all_values", helper: "e_checked_all_help", sub: true, selector: { text: { multiple: true } } }]
            : []),
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        fields: [
          { name: "tap_action", selector: { ui_action: { default_action: "toggle" } } },
          { name: "tap_action_checked", label: "e_action_checke", selector: { ui_action: {} } },
          { name: "tap_action_unchecked", label: "e_action_unchec", selector: { ui_action: {} } },
        ],
      },
    ];
  }
}

customElements.define("materia-checkbox-editor", MateriaCheckboxEditor);
