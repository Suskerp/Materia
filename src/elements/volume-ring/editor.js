import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { playerField } from "../../utils/player-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

class MateriaVolumeRingEditor extends SmartEditorBase {
  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [playerField(this)],
      },
      mediaAttributesSection(this),
    ];
  }
}

customElements.define("materia-volume-ring-editor", MateriaVolumeRingEditor);
