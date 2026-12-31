import { MateriaButtonGroupEditor } from "../../elements/button-group/editor.js";

/** The icon row is the old name of a button group with separate buttons. */
class MateriaIconRowEditor extends MateriaButtonGroupEditor {
  get _group() {
    return "standard";
  }

  get _kindField() {
    return [];
  }
}

customElements.define("materia-icon-row-editor", MateriaIconRowEditor);
