import { choiceField } from "../../utils/choice-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

class MateriaMediaSourceEditor extends SmartEditorBase {
  _formData() {
    return { mode: "cycle", ...this._config };
  }

  get _sections() {
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", label: "ed_power_player", helper: "e_player_help", selector: { entity: { domain: "media_player" } } },
          choiceField(this, {
            name: "mode",
            label: "ed_ms_tap",
            options: [["cycle", "e_cycle_tap_next"], ["menu", "e_menu_pick_from"]],
            write: (mode) => this._setField("mode", mode),
          }),
        ],
      },
    ];
  }
}

customElements.define("materia-media-source-editor", MateriaMediaSourceEditor);
