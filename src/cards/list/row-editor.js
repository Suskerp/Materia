import { SmartEditorBase } from "../../utils/smart-editor.js";
import { isTextRow } from "./rows.js";

const text = { text: {} };

/** The page of one row of the list. `row` is the item of `rows`. */
class MateriaListRowEditor extends SmartEditorBase {
  static properties = {
    row: { attribute: false },
  };

  willUpdate(changed) {
    super.willUpdate?.(changed);
    if (changed.has("row")) this.setConfig(this.row);
  }

  get _sections() {
    const icon = { name: "icon", label: "e_icon", template: true, selector: { icon: {} } };
    const tap = { name: "tap_action", selector: { ui_action: { default_action: "more-info" } } };
    const fields = isTextRow(this._config)
      ? [{ name: "text", label: "e_text", template: true, selector: text }, icon, { name: "entity", top: false, label: "ed_li_tap_entity", selector: { entity: {} } }, tap]
      : [
          { name: "entity", required: true, selector: { entity: {} } },
          { name: "name", template: true, selector: text },
          icon,
          { name: "attribute", helper: "ed_li_attribute_help", selector: { attribute: {} }, context: { filter_entity: "entity" } },
          { name: "unit", helper: "ed_li_unit_help", selector: text },
          tap,
        ];
    return [{ title: "e_content", fields }];
  }

  /** An empty text stays: without it, the row becomes a row for an entity. */
  _setField(name, value) {
    if (name === "text") this._commit({ ...this._config, text: value ?? "" });
    else super._setField(name, value);
  }
}

customElements.define("materia-list-row-editor", MateriaListRowEditor);
