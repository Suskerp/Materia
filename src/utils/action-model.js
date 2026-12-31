/* Pure helpers for the visual action field (no Lit, no DOM): node-testable. */

export const PANEL_ACTION = "materia-panel";

export const isPanelAction = (action) => action?.action === PANEL_ACTION;

const HA_ACTIONS = ["more-info", "toggle", "navigate", "url", "perform-action", "assist", "none"];

const OLD_NAME = { "call-service": "perform-action" };

/** The choice in the list for an action: "default" without one, "panel" for a panel. */
export function actionKind(action) {
  if (!action?.action) return "default";
  return isPanelAction(action) ? "panel" : OLD_NAME[action.action] ?? action.action;
}

/** A new action for a choice in the list. */
export function actionOfKind(kind) {
  if (kind === "default") return undefined;
  if (kind === "panel") return { action: PANEL_ACTION };
  if (kind === "navigate") return { action: kind, navigation_path: "" };
  if (kind === "url") return { action: kind, url_path: "" };
  return { action: kind };
}

/** The config without the actions in `names` that do nothing ("Nothing" in the
 *  editor). For a button that the card shows only when it has an action. */
export function withoutEmptyActions(config, names) {
  const next = { ...config };
  for (const name of names) if (next[name]?.action === "none") delete next[name];
  return next;
}

/** The value of ha-service-control for a "perform-action", also in the old form. */
export const callOfAction = (action) => ({
  action: action.perform_action ?? action.service ?? "",
  data: action.data ?? action.service_data,
  target: action.target,
});

/** The action with a changed value of ha-service-control. Other keys, such as `confirmation`, stay. */
export function actionOfCall(action, call) {
  const { service, service_data, data, target, ...rest } = action;
  return {
    ...rest,
    action: "perform-action",
    perform_action: call?.action ?? "",
    ...(call?.target ? { target: call.target } : {}),
    ...(call?.data ? { data: call.data } : {}),
  };
}

/** The choices in the order of Home Assistant, with the panel after "navigate". An
 *  action that is not in the list, such as fire-dom-event, stays visible. */
export function actionOptions(kind, fallback, label, panelLabel) {
  const name = OLD_NAME[fallback] ?? fallback;
  const list = [{ value: "default", label: name ? `${label("default_action")} (${label(name)})` : label("default_action") }];
  for (const action of HA_ACTIONS) {
    list.push({ value: action, label: label(action) });
    if (action === "navigate") list.push({ value: "panel", label: panelLabel });
  }
  if (!list.some((option) => option.value === kind)) list.push({ value: kind, label: kind });
  return list;
}

/** Actions the card itself runs on a touch; the others are handed to something that opens no panel. */
const TOUCH_ACTION = /(^|_)(tap|hold)_action(_(un)?checked)?$|^(deactivate_action|action2?)$/;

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
