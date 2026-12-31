import { SmartEditorBase } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { itemListField } from "../../utils/item-list.js";

const remapOf = (rows) => {
  const map = {};
  for (const { from, to } of rows) if (from) map[from] = to ?? "";
  return map;
};

const REMAP_SCHEMA = [
  { name: "from", label: "e_from_raw", selector: { text: {} } },
  { name: "to", label: "e_to", helper: "e_state_skips_note", selector: { text: {} } },
];

class MateriaLockEditor extends SmartEditorBase {
  /* Switches must be seeded with the card's own defaults. An option that
     defaults to TRUE but is absent from config arrives as `undefined`, which
     ha-form draws as OFF — so the toggle claims the feature is disabled when it
     is actually on, and merely opening the editor and saving would turn it off
     for real. Config still wins, so an explicit false survives. */
  _formData() {
    return { gesture: "slide", shape: true, shape_style: "cookie9", initial_locked: true, unlock_service: "unlock", hold_ms: 800, threshold: 0.55, pending_timeout_ms: 10000, ...this._config };
  }

  /* Fields appear and disappear with the gesture and with whether an entity is
     set, so the memoized sections have to be invalidated on both. */
  _sectionsSignature() {
    return `${this._config?.gesture || "slide"}|${this._config?.entity?.split(".")[0] || ""}|${this._config?.open_action ? "o" : ""}|${this._config?.shape !== false}`;
  }

  get _sections() {
    const hold = this._config?.gesture === "hold";
    const hasEntity = !!this._config?.entity;
    const isLock = !!this._config?.entity?.startsWith("lock.");
    const hasOpenButton = !!this._config?.open_action;

    return [
      {
        title: "e_setup",
        icon: "mdi:tune",
        fields: [
          {
            name: "entity",
            label: "e_lock_option",
            helper: "e_leave_empty_run",
            selector: { entity: { domain: ["lock", "switch", "input_boolean"] } },
          },
          ...(isLock
            ? [{
                name: "unlock_service",
                label: "e_unlatc_servic",
                helper: "e_open_for_strike",
                selector: { select: { mode: "dropdown", options: [
                  { value: "unlock", label: "e_unlock_lock_unlock" },
                  { value: "open", label: "e_open_lock_open" },
                ] } },
              }]
            : []),
          {
            name: "gesture",
            label: "e_commit_gestur",
            selector: { select: { mode: "dropdown", options: [
              { value: "slide", label: "e_slide_handle_across" },
              { value: "hold", label: "e_press_hold" },
            ] } },
          },
          { name: "shape", label: "e_show_morphi_lock", selector: { boolean: {} } },
          ...(this._config?.shape === false ? [] : [{
            name: "shape_style",
            label: "e_lock_shape",
            selector: { select: { mode: "dropdown", options: [
              { value: "cookie9", label: "e_lock_shape_cookie" },
              { value: "squircle", label: "e_lock_shape_square" },
              { value: "pill", label: "e_lock_shape_concave" },
              { value: "gem", label: "e_lock_shape_gem" },
            ] } },
          }]),
        ],
      },
      {
        title: "e_open_button",
        icon: "mdi:door-open",
        fields: [
          {
            name: "open_action",
            label: "e_open_action",
            helper: "e_separa_extra_action",
            selector: { ui_action: { default_action: "none" } },
          },
          ...(hasOpenButton
            ? [
                { name: "open_button_icon", label: "e_icon_defaul_door", selector: { icon: {} } },
                { name: "open_button_label", label: "e_label_defaul_open", selector: { text: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_behaviour",
        icon: "mdi:cog-outline",
        fields: [
          ...(hold
            ? [{
                name: "hold_ms",
                label: "e_hold_for_ms",
                helper: "e_keep_above_500ms",
                selector: { number: { min: 300, max: 5000, step: 50, mode: "box" } },
              }]
            : [{
                name: "threshold",
                label: "e_fracti_track_cross",
                selector: { number: { min: 0.2, max: 1, step: 0.05, mode: "box" } },
              }]),
          ...(hasEntity
            ? [
                {
                  name: "locked_state",
                  label: "e_state_means_locked",
                  helper: "e_defaul_locked_for",
                  selector: { text: {} },
                },
                {
                  name: "pending_timeout_ms",
                  label: "e_give_up_waitin3",
                  selector: { number: { min: 1000, max: 60000, step: 500, mode: "box" } },
                },
              ]
            : [{
                name: "initial_locked",
                label: "e_start_out_locked",
                selector: { boolean: {} },
              }]),
          { name: "state_remap", render: () => this._renderRemap() },
        ],
      },
      {
        title: "e_labels",
        icon: "mdi:text-short",
        fields: [
          ...(hold
            ? [
                { name: "unlock_hold_hint", label: "e_while_locked_defaul", selector: { text: {} } },
                { name: "lock_hold_hint", label: "e_while_unlock_defaul", selector: { text: {} } },
              ]
            : [
                { name: "unlock_hint", label: "e_while_locked_defaul2", selector: { text: {} } },
                { name: "lock_hint", label: "e_while_unlock_defaul2", selector: { text: {} } },
              ]),
          ...(hasEntity
            ? [
                { name: "locking_label", label: "e_while_lockin_defaul", selector: { text: {} } },
                { name: "unlocking_label", label: "e_while_unlock_defaul3", selector: { text: {} } },
                { name: "jammed_label", label: "e_when_jammed_defaul", selector: { text: {} } },
              ]
            : [{ name: "demo_label", label: "e_self_contai_note", selector: { text: {} } }]),
        ],
      },
      {
        title: "e_appearance",
        icon: "mdi:palette-outline",
        fields: [
          { name: "unlocked_color", label: "e_backgr_while_unlock", color: true, selector: { text: {} } },
          { name: "unlocked_color_on", label: "e_text_while_unlock", color: true, selector: { text: {} } },
          { name: "locked_color", label: "e_backgr_while_locked", color: true, selector: { text: {} } },
          { name: "locked_color_on", label: "e_text_while_locked", color: true, selector: { text: {} } },
          { name: "accent", label: "e_accent_locked_glyph", color: true, selector: { text: {} } },
          { name: "accent_on", label: "e_ink_on_accent2", color: true, selector: { text: {} } },
          { name: "locked_icon", label: "e_icon_while_locked", selector: { icon: {} } },
          { name: "unlocked_icon", label: "e_icon_while_unlock", selector: { icon: {} } },
          ...(hasEntity
            ? [
                {
                  name: "open_icon",
                  label: "e_icon_while_litera",
                  helper: "e_rides_on_top",
                  selector: { icon: {} },
                },
                { name: "jammed_color", label: "e_backgr_while_jammed", color: true, selector: { text: {} } },
                { name: "jammed_color_on", label: "e_text_while_jammed", color: true, selector: { text: {} } },
                { name: "jammed_icon", label: "e_icon_while_jammed", selector: { icon: {} } },
              ]
            : []),
        ],
      },
      {
        title: "e_actions",
        icon: "mdi:gesture-tap",
        // Only the SHAPE takes a tap. The gesture track deliberately has none —
        // a lock that can be thrown by a stray tap defeats the whole control.
        fields: [{ name: "tap_action", label: "e_tappin_shape", selector: { ui_action: { default_action: hasEntity ? "more-info" : "none" } } }],
      },
    ];
  }

  _remapEntries() {
    const map = this._config?.state_remap || {};
    // A new row has no key yet, so the config cannot hold it. The rows stay
    // here for as long as they still match the config.
    if (!this._remap || JSON.stringify(remapOf(this._remap)) !== JSON.stringify(map)) {
      this._remap = Object.entries(map).map(([from, to]) => ({ from, to }));
    }
    return this._remap;
  }

  _commitRemap(entries) {
    this._remap = entries;
    const map = remapOf(entries);
    const next = { ...this._config, state_remap: map };
    if (!Object.keys(map).length) delete next.state_remap;
    this._commit(next);
    this.requestUpdate();
  }

  _renderRemap() {
    if (!this._config?.entity) return "";
    const list = { hass: this.hass, _setField: (_, rows = []) => this._commitRemap(rows) };
    return itemListField(list, "state_remap", this._remapEntries(), {
      addLabel: "e_state_skips",
      addText: "e_state_add",
      schema: REMAP_SCHEMA,
      newItem: () => ({ from: "", to: "" }),
      itemLabel: (row) => (row.from || row.to ? `${row.from || "…"} → ${row.to || "…"}` : t("e_state_n", this.hass, { n: this._remapEntries().indexOf(row) + 1 })),
    });
  }
}

customElements.define("materia-lock-editor", MateriaLockEditor);
