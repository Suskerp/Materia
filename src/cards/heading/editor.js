import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";

class MateriaHeadingEditor extends SmartEditorBase {
  _formData() {
    return { heading_style: "title", ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_heading",
        icon: "mdi:format-title",
        fields: [
          { name: "heading", required: true, selector: { text: {} } },
          choiceField(this, {
            name: "heading_style",
            label: "e_style",
            options: [["title", "e_title"], ["subtitle", "e_subtitle"]],
            write: (value) => this._setField("heading_style", value),
          }),
          { name: "icon", selector: { icon: {} } },
          {
            name: "secondary",
            label: "e_right_aligne_meta",
            template: true,
            selector: { text: {} },
          },
          { name: "tap_action", selector: { ui_action: { default_action: "none" } } },
        ],
      },
    ];
  }
}

customElements.define("materia-heading-editor", MateriaHeadingEditor);
