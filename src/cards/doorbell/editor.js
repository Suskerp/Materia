import { choiceField } from "../../utils/choice-field.js";
import { t } from "../../utils/i18n.js";
import { SmartEditorBase } from "../../utils/smart-editor.js";

const text = { text: {} };
const seconds = (min) => ({ number: { min, max: 300, mode: "box", unit_of_measurement: "s" } });
const action = { ui_action: { default_action: "none" } };

class MateriaDoorbellEditor extends SmartEditorBase {
  _formData() {
    return { open_gesture: "slide", timeout: 30, ...this._config };
  }

  get _sections() {
    const { timeout, buzz_action: buzz, buzz_entity: buzzEntity, lock } = this._formData();
    const usual = (key) => t(key, this.hass);
    return [
      {
        title: "db_eyebrow",
        fields: [
          {
            name: "entity",
            label: "db_eyebrow",
            helper: "e_on_ringin_countd",
            required: true,
            selector: { entity: { domain: ["input_boolean", "binary_sensor", "switch"] } },
          },
          { name: "name", top: false, label: "e_eyebro_while_ringin", placeholder: usual("db_eyebrow"), selector: text },
          { name: "place", label: "e_where_ring_from", placeholder: usual("db_eyebrow_front"), selector: text },
          { name: "timeout", label: "e_popup_timeou_second", helper: "e_match_popup_timeou", selector: seconds(5) },
          { name: "ring_seconds", label: "e_ring_length_second", helper: "e_how_long_chime", placeholder: String(timeout), selector: seconds(1) },
        ],
      },
      {
        title: "db_eyebrow_street",
        icon: "mdi:bullhorn",
        fields: [
          { name: "buzz_action", label: "e_tap_buzz_action", helper: "e_empty_hides_button2", selector: action },
          // The card also reads this entity without an action.
          ...(buzz || buzzEntity ? [{ name: "buzz_entity", label: "e_buzzin_indica", helper: "e_on_buzzin_usuall", sub: true, selector: { entity: {} } }] : []),
          ...(buzz
            ? [
                { name: "buzz_title", label: "e_title", sub: true, placeholder: usual("db_buzz_title"), selector: text },
                { name: "buzz_sub", label: "e_cp_substate", sub: true, placeholder: usual("db_buzz_sub"), selector: text },
              ]
            : []),
        ],
      },
      {
        title: "db_eyebrow_front",
        icon: "mdi:lock-open-variant-outline",
        fields: [
          { name: "lock", label: "e_lock", helper: "e_gestur_unlock_leave", selector: { entity: { domain: "lock" } } },
          ...(lock
            ? [
                choiceField(this, {
                  name: "open_gesture",
                  label: "e_gesture",
                  sub: true,
                  options: [["slide", "e_slide"], ["hold", "e_press_hold"]],
                  write: (gesture) => this._setField("open_gesture", gesture),
                }),
                { name: "open_action", label: "e_open_action_replac", helper: "e_for_let_them", sub: true, selector: action },
                { name: "open_title", label: "e_title", sub: true, placeholder: usual("db_open_title"), selector: text },
                { name: "open_sub", label: "e_cp_substate", sub: true, placeholder: usual("db_open_sub"), selector: text },
              ]
            : []),
        ],
      },
      {
        title: "e_bottom_row",
        icon: "mdi:dots-horizontal",
        fields: [
          { name: "ignore_action", label: "db_ignore", helper: "e_empty_hides_button2", selector: action },
          { name: "mute_entity", label: "e_mute_toggle_entity", helper: "e_empty_hides_button2", selector: { entity: { domain: "input_boolean" } } },
          { name: "replay_action", label: "db_replay", helper: "e_empty_hides_button2", selector: action },
        ],
      },
      {
        title: "e_advanced",
        fields: [
          {
            name: "demo",
            label: "e_previe_phase_demo",
            helper: "e_forces_card_s",
            selector: { select: { mode: "dropdown", options: [
              { value: "ringing", label: "e_ringing" },
              { value: "buzzing", label: "db_buzz_busy" },
              { value: "buzzed", label: "db_buzz_done" },
              { value: "opened", label: "e_opened" },
              { value: "lapsed", label: "db_title_lapsed" },
            ] } },
          },
        ],
      },
    ];
  }
}

customElements.define("materia-doorbell-editor", MateriaDoorbellEditor);
