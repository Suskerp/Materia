import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

class MateriaVolumeRingEditor extends SmartEditorBase {
  get _sections() {
    return [
      {
        title: "e_content",
        icon: "mdi:card-text-outline",
        fields: [
          {
            name: "entity",
            label: "ed_power_player",
            helper: "e_player_help",
            selector: { entity: { domain: "media_player" } },
          },
        ],
      },
      mediaAttributesSection(this),
    ];
  }
}

customElements.define("materia-volume-ring-editor", MateriaVolumeRingEditor);
