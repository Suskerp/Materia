import { html } from "lit";
import { computeHelper, computeLabel } from "./editor-helpers.js";
import { localize, t } from "./i18n.js";
import { DEFAULT_ATTRIBUTES } from "./media.js";

const SCHEMA = [
  { name: "volume_steps", label: "e_ma_volume_steps", selector: { text: {} } },
  { name: "steps", label: "e_ma_steps", selector: { number: { min: 1, max: 1000, mode: "box" } } },
  { name: "limit", label: "e_ma_limit", selector: { text: {} } },
  { name: "controls", label: "e_ma_controls", selector: { text: {} } },
  { name: "live", label: "e_live_stream", selector: { text: {} } },
  { name: "transition", label: "e_ma_transition", selector: { text: {} } },
  { name: "input", label: "e_ma_input", selector: { text: {} } },
];

const STEPS = "attributes.steps";

/** `false` turns an attribute off. The field shows it as an empty text. */
const toForm = (value) => Object.fromEntries(Object.entries({ ...DEFAULT_ATTRIBUTES, ...value }).map(([key, name]) => [key, name === false || name === null ? "" : name]));

/** Keeps the names that the config has, and those that differ from the default. */
const fromForm = (form, old = {}) => {
  const next = {};
  for (const [key, standard] of Object.entries(DEFAULT_ATTRIBUTES)) {
    const name = form[key];
    if (name === standard && !(key in old)) continue;
    if (name === "" || name == null) {
      if (key !== "steps") next[key] = false;
    } else next[key] = name;
  }
  return Object.keys(next).length ? next : undefined;
};

/** Section for `attributes`: the names of the attributes that the player uses. */
export const mediaAttributesSection = (editor) => ({
  title: "e_ma_title",
  icon: "mdi:tag-text-outline",
  fields: [{
    name: "attributes",
    render: (value) => html`<div class="field-caption" style="margin-bottom:12px">${t("e_ma_title", editor.hass)}</div><ha-form
      .hass=${editor.hass}
      .data=${editor._emptied === STEPS ? { ...toForm(value), steps: undefined } : toForm(value)}
      .schema=${localize(SCHEMA, editor.hass)}
      .computeLabel=${computeLabel}
      .computeHelper=${computeHelper}
      @value-changed=${(e) => {
        e.stopPropagation();
        // The default number returns only after the user leaves the empty field.
        editor._emptied = e.detail.value.steps == null ? STEPS : undefined;
        editor._setField("attributes", fromForm(e.detail.value, value ?? undefined));
      }}
      @focusout=${() => editor._fieldLeft(STEPS)}
    ></ha-form>`,
  }],
});
