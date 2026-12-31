import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { playerField } from "../../utils/player-field.js";

/* "materia-volume-editor" is the volume block editor in utils/media-editors.js. */
class MateriaVolumeCardEditor extends SmartEditorBase {
  _formData() {
    return { style: "knob", show_name: true, ...this._config };
  }

  _sectionsSignature() {
    return `${this._config?.style}|${!!this._config?.column}|${this._config?.show_name}`;
  }

  get _sections() {
    const column = this._config?.style === "tap" && this._config?.column;
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          playerField(this),
          // Only the narrow column shows the name.
          { name: "name", label: column && this._config.show_name !== false ? "e_name" : "ed_btn_reader", selector: { text: {} } },
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          choiceField(this, {
            name: "style",
            label: "e_style",
            options: [["knob", "e_knob"], ["arc", "e_arc"], ["tap", "e_tap_vertic_slider"]],
            write: (value) => this._setField("style", value),
          }),
          ...(this._config?.style === "tap"
            ? [{ name: "column", label: "e_narrow_column", sub: true, selector: { boolean: {} } }]
            : []),
          ...(column ? [{ name: "show_name", label: "e_show_name", sub: true, selector: { boolean: {} } }] : []),
        ],
      },
      mediaAttributesSection(this),
    ];
  }
}

customElements.define("materia-volume-card-editor", MateriaVolumeCardEditor);
