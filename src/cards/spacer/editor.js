import { SmartEditorBase } from "../../utils/smart-editor.js";
import { DEFAULT_HEIGHT } from "./size.js";

class MateriaSpacerEditor extends SmartEditorBase {
  _formData() {
    return { height: DEFAULT_HEIGHT, ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_spacer",
        icon: "mdi:arrow-expand-vertical",
        fields: [
          {
            name: "height",
            label: "e_spacer_height",
            helper: "e_spacer_height_help",
            selector: { number: { min: 0, max: 200, step: 1, mode: "slider", unit_of_measurement: "px" } },
          },
        ],
      },
    ];
  }
}

customElements.define("materia-spacer-editor", MateriaSpacerEditor);
