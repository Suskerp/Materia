/* Pure helpers for the visual action field (no Lit, no DOM): node-testable. */

export const PANEL_ACTION = "materia-panel";

export const isPanelAction = (action) => action?.action === PANEL_ACTION;

/** Actions the card itself runs on a touch; the others are handed to something that opens no panel. */
const TOUCH_ACTION = /(^|_)(tap|hold)_action(_(un)?checked)?$|^action2?$/;

/** Whether a form field's action may open a panel (a selector limited to some actions may not). */
export function offersPanel(field) {
  const ui = field?.selector?.ui_action;
  return !!ui && !ui.actions && TOUCH_ACTION.test(field.name || "");
}

const formParts = new WeakMap();

/**
 * A form schema as the runs of plain fields between its action fields:
 * [{ schema: [...] } | { field }]. Kept per schema, so ha-form keeps its
 * controls across renders.
 */
export function splitActionFields(schema) {
  const list = Array.isArray(schema) ? schema : [];
  if (formParts.has(list)) return formParts.get(list);
  const parts = [];
  for (const field of list) {
    if (offersPanel(field)) parts.push({ field });
    else if (parts.at(-1)?.schema) parts.at(-1).schema.push(field);
    else parts.push({ schema: [field] });
  }
  formParts.set(list, parts);
  return parts;
}
