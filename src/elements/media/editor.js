import { mediaAttributesSection } from "../../utils/media-attributes-editor.js";
import { choiceField } from "../../utils/choice-field.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

const bool = { boolean: {} };
const pixels = { number: { min: 100, max: 800, mode: "box", unit_of_measurement: "px" } };
const DEFAULT_SIZE = 240;

class MateriaMediaEditor extends SmartEditorBase {
  get _player() {
    return this._config?.variant === "player";
  }

  /** The kind of size in use:
   *  - `auto`
   *  - `fill`
   *  - a number of pixels */
  get _artFit() {
    const size = this._config?.art_size ?? (this._player ? "auto" : DEFAULT_SIZE);
    return size === "auto" || size === "fill" ? size : "px";
  }

  _formData() {
    const c = this._config;
    const data = { variant: "default", show_art: true, show_titles: true, scroll_title: true, show_app: true, live_logo: true, off_animation: true, ...c, art_fit: this._artFit };
    if (data.art_fit === "px") data.art_size = Number(c?.art_size) || DEFAULT_SIZE;
    return data;
  }

  get _sections() {
    const { show_art: art, show_titles: titles, art_fit: fit } = this._formData();
    const player = this._player;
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
          ...(player && !titles ? [] : [{ name: "name", label: "e_title", helper: "ed_me_title_help", template: true, selector: { text: {} } }]),
          ...(player ? [{ name: "show_titles", label: "e_title_row_player", selector: bool }] : []),
          ...(player && !titles ? [] : [{ name: "subtitle", helper: "ed_me_subtitle_help", sub: player, template: true, selector: { text: {} } }]),
          ...(player && titles
            ? [
                { name: "scroll_title", label: "e_scroll_title", sub: true, selector: bool },
                { name: "show_app", label: "e_app_chip_player", sub: true, selector: bool },
              ]
            : []),
          { name: "show_art", selector: bool },
          ...(art
            ? [
                { name: "image", label: "ed_me_image", helper: "e_defaul_entity_s2", sub: true, template: true, selector: { text: {} } },
                { name: "fallback_image", label: "ed_me_fallback", helper: "e_shown_when_there", sub: true, selector: { text: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_appearance",
        fields: art
          ? [
              choiceField(this, {
                name: "art_fit",
                label: "e_art_size_auto",
                options: [["auto", "e_auto_fits_space"], ["fill", "e_fill_width"], ["px", "ed_me_own_size"]],
                write: (value) => this._setFit(value),
              }),
              fit === "px"
                ? { name: "art_size", label: "e_larges_art_size", sub: true, selector: pixels }
                : { name: "art_max", label: "e_larges_art_size", sub: true, ...(fit === "auto" && { placeholder: "420" }), selector: pixels },
              ...(player
                ? [
                    { name: "live_logo", label: "e_live_radio_logo", selector: bool },
                    { name: "off_animation", label: "e_media_off_animation", selector: bool },
                  ]
                : []),
            ]
          : [],
      },
      {
        title: "e_actions",
        fields: [{ name: "tap_action", selector: { ui_action: { default_action: player ? "none" : "more-info" } } }],
      },
      mediaAttributesSection(this),
    ];
  }

  /** The size in pixels returns when the user chooses "Own size" again. */
  _setFit(fit) {
    if (this._artFit === "px") this._ownSize = this._config.art_size;
    this._setField("art_size", fit === "px" ? this._ownSize ?? DEFAULT_SIZE : fit);
  }
}

customElements.define("materia-media-editor", MateriaMediaEditor);
