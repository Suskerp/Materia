import { html } from "lit";
import { STRINGS, t, tr } from "./i18n.js";
import "./i18n-editor.js";

/**
 * Field label: the schema's own label (an i18n key or literal text), else the
 * field name's shared translation (`f_<name>`), else the name made readable.
 * SmartEditorBase calls computeLabel(field, hass); ha-form calls it as a
 * method of the form element (data as 2nd arg), so `this.hass` is the source.
 */
export function computeLabel(schema, hass) {
  const h = hass?.locale || hass?.language ? hass : this?.hass;
  if (schema.label != null) return tr(schema.label, h);
  const name = schema.name || "";
  if (STRINGS[`f_${name}`]) return t(`f_${name}`, h);
  return name.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

const kept = new Map();

/**
 * The same object for the same content. A new selector or schema object makes
 * Home Assistant build the control again, which closes an open list.
 */
export function stable(value) {
  const key = JSON.stringify(value);
  if (!kept.has(key)) kept.set(key, value);
  return kept.get(key);
}

/** The selector for a state: a list with the states of the entity, or text without an entity. */
export const stateSelector = (entity, { attribute, ...more } = {}) =>
  entity ? { state: { entity_id: entity, ...(attribute && { attribute }), ...more } } : { text: {} };

/** Help text of a field in an ha-form. The schema is already translated. */
export const computeHelper = (schema) => schema.helper;

/**
 * Wrap a list of rows in HA's drag-and-drop sortable. Each row must contain a
 * `.drag-handle` element. `onMove(oldIndex, newIndex)` receives the move.
 */
export const sortableList = (onMove, rows) => html`
  <ha-sortable
    handle-selector=".drag-handle"
    @item-moved=${(e) => {
      e.stopPropagation();
      const { oldIndex, newIndex } = e.detail;
      if (oldIndex !== newIndex) onMove(oldIndex, newIndex);
    }}
  >
    <div>${rows}</div>
  </ha-sortable>
`;
