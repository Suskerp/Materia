import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

class MateriaMediaProgressEditor extends SmartEditorBase {
  // These default to on in the card; reflect that in the toggles.
  _formData() {
    return { variant: "default", show_times: true, seekable: true, ...this._config };
  }

  get _sections() {
    const player = this._config?.variant === "player";
    return [
      {
        title: "e_content",
        fields: [
          { name: "entity", required: true, selector: { entity: { domain: "media_player" } } },
          choiceField(this, {
            name: "variant",
            top: true,
            label: "e_style",
            options: [["default", "ed_me_simple"], ["player", "ed_power_player"]],
            write: (variant) => this._setField("variant", variant),
          }),
          { name: "show_times", selector: { boolean: {} } },
          { name: "seekable", ...(player && { helper: "ed_mp_seek_help" }), selector: { boolean: {} } },
          { name: "live", label: "ed_mp_live", helper: "e_keep_track_full", selector: { boolean: {} } },
        ],
      },
      {
        title: "e_appearance",
        fields: [{ name: "color", label: "e_wave_color", color: true, template: true, selector: { text: {} } }],
      },
      mediaAttributesSection(this),
    ];
  }
}

customElements.define("materia-media-progress-editor", MateriaMediaProgressEditor);
