import { html } from "lit";
import { activeStateOptions, chosenStates } from "../../utils/active-state-options.js";
import { choiceField } from "../../utils/choice-field.js";
import { stable, stateSelector } from "../../utils/editor-helpers.js";
import { t } from "../../utils/i18n.js";
import { DOMAIN_ACTIVE } from "./active.js";

/* The fields that the button and the split button have in common. */

const text = { text: {} };

/** In a button group, the first field of a button is its kind. */
export const kindField = (editor, value) =>
  editor.changeKind
    ? [
        choiceField(editor, {
          name: "kind",
          top: true,
          label: "ed_btn_kind",
          options: [["button", "e_button"], ["split", "ed_btn_split"]],
          write: (kind) => editor.changeKind(kind === "split"),
        }),
      ].map((field) => ({ ...field, render: () => field.render(value) }))
    : [];

/** A choice that writes its own option. */
export const option = (editor, name, label, options, more) =>
  choiceField(editor, { name, label, options, write: (value) => editor._setField(name, value), ...more });

export const VARIANTS = [["elevated", "e_elevated"], ["filled", "e_filled"], ["tonal", "e_tonal"], ["outlined", "e_outlined"]];

/** In a button group, the group sets the size. */
export const sizeField = (editor) => (editor.inGroup ? [] : [groupSize(editor)]);

export const groupSize = (editor) => option(editor, "size", "f_size", [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]]);

/** The width of the button, beside other buttons. */
export const widthFields = [
  { name: "wide", label: "ed_btn_wide", selector: { boolean: {} } },
  { name: "flex", label: "ed_btn_share", placeholder: "1", selector: { number: { min: 0, max: 12, step: 0.5, mode: "box" } } },
];

/** When the button is active. */
export const activeFields = (editor) => [
  ...(editor._config?.entity ? [{ name: "active_state", render: () => activeStates(editor) }] : []),
  { name: "active", label: "ed_btn_on_template", template: true, selector: text },
  { name: "morph_on_active", label: "ed_btn_morph", selector: { boolean: {} } },
];

/** The states to choose from, and those that count as on. `defaults`: the states for each type of entity. */
export function activeChoice({ entity, active_state: own }, state, defaults = DOMAIN_ACTIVE) {
  const set = own != null && own !== "";
  const options = activeStateOptions(state, own);
  return { set, options, chosen: chosenStates(state, set ? own : defaults[entity.split(".")[0]] ?? "on", options) };
}

/** The field for the states in which the card is on. */
export function activeStates(editor, defaults) {
  const { entity } = editor._config;
  const state = editor.hass.states?.[entity];
  const { set, options, chosen } = activeChoice(editor._config, state, defaults);
  const save = (e) => {
    e.stopPropagation();
    const states = e.detail.value ?? [];
    editor._setField("active_state", states.length > 1 ? states : states[0]);
  };
  const label = t("e_counts_as_on", editor.hass);
  return options
    ? html`<materia-choice-field
        multiple
        .label=${label}
        .options=${options.map((value) => ({ value, label: editor.hass.formatEntityState?.(state, value) || value }))}
        .value=${chosen}
        @value-changed=${save}
      ></materia-choice-field>`
    : html`<ha-selector
        .hass=${editor.hass}
        .selector=${stable(stateSelector(entity, { multiple: true }))}
        .label=${label}
        .value=${set ? chosen : []}
        .required=${false}
        @value-changed=${save}
      ></ha-selector>`;
}

/** The conditions that turn the button off. */
export const offField = (field) => ({ ...field, label: "ed_btn_off", helper: "ed_btn_off_help" });

/** The name for a screen reader. Without it, the label is the name. */
export const nameField = (editor) => {
  const label = editor._config?.label;
  return { name: "aria_label", label: "ed_btn_reader", ...(label && !/\{[{%]/.test(label) ? { placeholder: label } : {}), selector: text };
};
