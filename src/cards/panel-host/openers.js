import { isPanelAction } from "../../utils/action-model.js";
import { hasPanelContent } from "../../primitives/panel-protocol.js";
import { panelList } from "../../utils/panels-model.js";

/** The buttons that open a panel of the host, for the visual editor (no Lit, no DOM). */

const HOSTS = ["custom:materia-panel-host", "custom:materia-art-scope"];

const isObject = (value) => !!value && typeof value === "object";

/** An action that opens a panel, or a media button with a card and a panel. */
const isRequest = (node) => typeof node.panel === "string" && (isPanelAction(node) || (!("action" in node) && isObject(node.card)));

/** A host inside this host shows its own panel with this name. */
const showsItself = (node, id) => HOSTS.includes(node.type) && hasPanelContent(node.panels?.[id]);

/**
 * The value, with panel `from` changed to `to` in each action that opens it.
 * A part without such an action stays the same object.
 */
export function renameRequests(value, from, to) {
  if (!isObject(value) || showsItself(value, from)) return value;
  let changed = false;
  const entries = Object.entries(value).map(([key, old]) => {
    const next = renameRequests(old, from, to);
    changed ||= next !== old;
    return [key, next];
  });
  if (!Array.isArray(value) && value.panel === from && isRequest(value)) {
    changed = true;
    entries.find(([key]) => key === "panel")[1] = to;
  }
  if (!changed) return value;
  return Array.isArray(value) ? entries.map(([, item]) => item) : Object.fromEntries(entries);
}

/** The new name of a panel as { from, to }, when that is the only change. Otherwise null. */
export function renamedPanel(before, after) {
  const old = panelList(before);
  const list = panelList(after);
  const gone = old.filter(({ id }) => !list.some((panel) => panel.id === id));
  const added = list.filter(({ id }) => !old.some((panel) => panel.id === id));
  if (old.length !== list.length || gone.length !== 1 || added.length !== 1 || gone[0].entry !== added[0].entry) return null;
  return { from: gone[0].id, to: added[0].id };
}

/** The config with other panels. After a new name of a panel, its buttons open that name. */
export function withPanels(config, panels) {
  const { panels: before, ...rest } = config;
  if (!panels) return rest;
  const next = { ...config, panels };
  const renamed = renamedPanel(before, panels);
  if (!renamed) return next;
  const { from, to } = renamed;
  return { ...next, cards: renameRequests(config.cards, from, to), panels: renameRequests(panels, from, to) };
}

/** The cards and buttons that open panel `id`. */
export function openersOf(config, id) {
  const found = [];
  const walk = (value, owner) => {
    if (!isObject(value) || showsItself(value, id)) return;
    if (!Array.isArray(value) && value.panel === id && isRequest(value)) {
      const opener = isPanelAction(value) ? owner : value;
      if (opener && !found.includes(opener)) found.push(opener);
    }
    for (const child of Object.values(value)) walk(child, Array.isArray(value) ? owner : value);
  };
  walk(config?.cards, null);
  for (const { entry } of panelList(config?.panels)) walk(entry, null);
  return found;
}
