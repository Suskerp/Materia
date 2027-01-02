/**
 * Pure config transforms behind the media editors (unit-tested). Every
 * function leaves keys it does not own untouched, so YAML written by hand
 * round-trips unchanged unless the user edits that very part.
 */

/** Built-in toolbar buttons, in their canonical order. */
export const TOOLBAR_BUILTINS = ["shuffle", "repeat", "volume"];
export const DEFAULT_TOOLBAR = ["shuffle", "repeat", "volume"];

export const toolbarType = (b) => (typeof b === "string" ? b : b?.type);
export const isBuiltin = (b) => TOOLBAR_BUILTINS.includes(toolbarType(b));

/** The stored list, or the runtime default when `buttons` is absent. */
export function toolbarList(buttons) {
  return Array.isArray(buttons) ? buttons : DEFAULT_TOOLBAR;
}

/** Turns built-in `type` on or off; a new one goes after the built-ins that precede it. */
export function toggleToolbarBuiltin(buttons, type, on) {
  const list = [...toolbarList(buttons)];
  const at = list.findIndex((b) => toolbarType(b) === type);
  if (!on) {
    if (at >= 0) list.splice(at, 1);
    return list;
  }
  if (at >= 0) return list;
  const rank = TOOLBAR_BUILTINS.indexOf(type);
  let insert = 0;
  list.forEach((b, i) => {
    const r = TOOLBAR_BUILTINS.indexOf(toolbarType(b));
    if (r >= 0 && r < rank) insert = i + 1;
  });
  list.splice(insert, 0, type);
  return list;
}

export const toolbarCustoms = (buttons) => toolbarList(buttons).filter((b) => !isBuiltin(b));

/**
 * Writes the custom buttons back into the list: they refill the slots the
 * custom buttons held (so a hand-made order between built-ins survives),
 * extra ones are appended, removed ones leave their slot.
 */
export function setToolbarCustoms(buttons, customs) {
  const out = [];
  let next = 0;
  for (const b of toolbarList(buttons)) {
    if (isBuiltin(b)) out.push(b);
    else if (next < customs.length) out.push(customs[next++]);
  }
  while (next < customs.length) out.push(customs[next++]);
  return out;
}

/* ---- stations ----------------------------------------------------------- */

/** The short form `action: script.x` + `data` as the ui_action it means. */
export function legacyStationAction(st) {
  if (typeof st?.action !== "string" || !st.action.includes(".")) return undefined;
  return { action: "perform-action", perform_action: st.action, ...(st.data ? { data: st.data } : {}) };
}

/** What the station form shows: tap_action, or the short form translated. */
export function stationFormData(st) {
  const legacy = st.tap_action ? undefined : legacyStationAction(st);
  return legacy ? { ...st, tap_action: legacy } : st;
}

/**
 * Applies a station form result. An unedited short-form action stays short;
 * an edited action replaces it with tap_action.
 */
export function stationFromForm(st, value) {
  const next = { ...st, ...value };
  const legacy = st.tap_action ? undefined : legacyStationAction(st);
  if (legacy) {
    if (JSON.stringify(next.tap_action) === JSON.stringify(legacy)) delete next.tap_action;
    else {
      delete next.action;
      delete next.data;
    }
  }
  for (const k of ["name", "image"]) if (next[k] === "" || next[k] == null) delete next[k];
  if (!next.tap_action) delete next.tap_action;
  return next;
}

/* ---- the player of a panel host ------------------------------------------ */

export const isPlayer = (entity) => typeof entity === "string" && entity.startsWith("media_player.");

/** Cards that take the media player of the host when they name none themselves. */
const MEDIA_CARDS = new Set([
  "custom:materia-media",
  "custom:materia-media-progress",
  "custom:materia-media-header",
  "custom:materia-volume",
  "custom:materia-tile-grid",
]);
const MEDIA_GROUPS = new Set(["transport", "toolbar"]);

/**
 * Fills in the player of the host on media cards without one, at any depth: in lists
 * of cards, in tabs, in panels and in the panel of a tap action. A host
 * inside this one keeps its own player.
 */
export function inheritScopeEntity(part, entity) {
  if (!part || typeof part !== "object" || !entity) return part;
  if (part.type === "custom:materia-panel-host" && isPlayer(part.entity)) return part;
  const media = MEDIA_CARDS.has(part.type) || (part.type === "custom:materia-button-group" && MEDIA_GROUPS.has(part.group));
  let out = media && !part.entity ? { ...part, entity } : part;
  for (const [key, value] of Object.entries(part)) {
    const next = inheritScopeEntity(value, entity);
    if (next === value) continue;
    if (out === part) out = Array.isArray(part) ? [...part] : { ...part };
    out[key] = next;
  }
  return out;
}

/* ---- power entities ----------------------------------------------------- */

/* ---- list menu items ---------------------------------------------------- */

/** A menu item as form data: { type, entity, name, in_all }. */
export function menuItemForm(item) {
  if (typeof item === "string") return { type: "entity", entity: item, in_all: true };
  if (item?.type === "divider" || item?.type === "all") return { type: item.type };
  return { type: "entity", ...(item ?? {}), in_all: item?.in_all !== false };
}

/**
 * Applies a menu item form result: a divider / all row is just its type; a
 * switch row keeps a bare id until it gains a name or leaves "All".
 */
export function menuItemFromForm(old, value) {
  const f = { ...menuItemForm(old), ...value };
  if (f.type === "divider" || f.type === "all") return { type: f.type };
  const next = {};
  if (f.entity) next.entity = f.entity;
  if (f.name) next.name = f.name;
  if (f.in_all === false) next.in_all = false;
  for (const [k, v] of Object.entries(typeof old === "object" && old ? old : {}))
    if (!["type", "entity", "name", "in_all"].includes(k)) next[k] = v;
  const keys = Object.keys(next);
  if (typeof old === "string" && keys.length === 1 && keys[0] === "entity") return next.entity;
  return next;
}

/* ---- tile grid items ---------------------------------------------------- */

/** `key` (a value or a list) as a multi-value form field shows it. */
const listForm = (item, key) => (item?.[key] == null ? item : { ...item, [key]: [].concat(item[key]) });

/** A multi-value form result back: one value is written as it was (plain unless it was a list). */
function listFromForm(old, next, key) {
  if (Array.isArray(next[key])) {
    const m = next[key].filter((v) => v !== "" && v != null);
    if (!m.length) delete next[key];
    else next[key] = m.length === 1 && !Array.isArray(old?.[key]) ? m[0] : m;
  }
  return next;
}

const dropEmpty = (next, keys) => {
  for (const k of keys) if (next[k] === "" || next[k] == null) delete next[k];
  return next;
};

/** `match` (a string or a list) as the multi-value form field shows it. */
export function tileItemForm(item) {
  return listForm(stationFormData(item), "match");
}

/** Applies a tile form result: `match` with one value is written as a string. */
export function tileItemFromForm(item, value) {
  return dropEmpty(listFromForm(item, stationFromForm(item, value), "match"), ["icon"]);
}

/* ---- hero alerts -------------------------------------------------------- */

/** A hero alert ({ entity?, state?, text, icon?, color?, tap_action? }) as its form shows it. */
export function alertForm(alert) {
  return listForm(alert ?? {}, "state");
}

export function alertFromForm(alert, value) {
  return dropEmpty(listFromForm(alert, { ...alert, ...value }, "state"), ["entity", "text", "icon", "color", "color_on", "tap_action"]);
}

/** True when a materia-media-header for `entity` is anywhere in `cards`. That header
 *  already shows the source and the app. */
export function hasHeaderFor(cards, entity) {
  if (!cards || typeof cards !== "object") return false;
  if (cards.type === "custom:materia-media-header" && cards.entity === entity) return true;
  return Object.values(cards).some((value) => hasHeaderFor(value, entity));
}
