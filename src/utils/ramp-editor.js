import { html, nothing } from "lit";
import { t } from "./i18n.js";
import { isTemplate } from "./smart-editor.js";
import { itemListField } from "./item-list.js";
import { rampToSave, sortRamp } from "./ramp.js";
import { findColor } from "./palette.js";
import { colorControl, colorName } from "./rules-editor.js";

/** One object for each unit, so the selector keeps its identity (and focus) across renders. */
const LIMIT = [{ name: "below", label: "e_ramp_to", selector: { number: { min: 0, max: 100, step: 1, mode: "box", unit_of_measurement: "%" } } }];
const VALUE = [{ name: "below", label: "e_ramp_to", selector: { number: { step: "any", mode: "box" } } }];

/** A scale also names its steps. */
const LABEL = [...LIMIT, { name: "label", label: "e_ramp_text", selector: { template: {} } }];

const palette = (key) => findColor(`var(--md-sys-cust-color-${key})`).value;
/** What a new list starts from: low is cool, high is warm. */
const START = [
  { below: 30, color: palette("weather-rain") },
  { below: 60, color: palette("scale-yellow") },
  { below: 85, color: palette("weather-sun") },
  { color: palette("scale-orange") },
];

const hasLimit = (step) => step.below != null && step.below !== "";

/**
 * The editor of a `ramp`: a color for each limit. The step without a limit is
 * the color for all higher values. `commit(steps)` gets the list.
 *
 * @param byValue the limits are values of the entity, not percentages
 * @param named a step can have a text
 * @param title key of the title
 * @param extra a control above the list
 */
export function rampField(editor, { ramp, commit, byValue = false, named = false, title, extra = nothing }) {
  const steps = Array.isArray(ramp) ? ramp : [];
  let added;
  const list = {
    hass: editor.hass,
    _setField: (_, next = []) => commit(rampToSave(next, added, START)),
  };
  return html`
    ${steps.length ? extra : nothing}
    ${itemListField(list, "ramp", steps, {
      addLabel: title,
      addText: "e_ramp_add",
      schema: byValue ? VALUE : named ? LABEL : LIMIT,
      fromForm: (step, { below, label }) => {
        const next = { ...step, below, label };
        if (!label) delete next.label;
        if (!hasLimit(next)) delete next.below;
        return next;
      },
      newItem: () => (added = { below: 10, color: steps[0]?.color ?? START[0].color }),
      itemLabel: (step) => (hasLimit(step) ? `${t("e_ramp_to", editor.hass)} ${step.below}${byValue ? "" : " %"}` : t("e_ramp_rest", editor.hass)),
      itemText: (step) => (isTemplate(step.label) ? "" : step.label) || colorName(step.color, editor.hass),
      itemColor: (step) => step.color,
      itemExtra: (step, update) => colorControl(editor, step, update),
      // The order changes only after the user closes the page of the step.
      onOpen: (index) => {
        const sorted = sortRamp(steps);
        if (index == null && sorted.some((step, i) => step !== steps[i])) commit(sorted);
      },
    })}
  `;
}
