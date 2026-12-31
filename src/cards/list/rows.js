/** The rows of a list, for the visual editor (no Lit, no DOM). */

const filled = (rows) => Array.isArray(rows) && rows.length > 0;

/** The rows that the card shows, each as an object. `rows` has priority over the older `entities`. */
export function listRows(config) {
  const rows = filled(config?.rows) ? config.rows : filled(config?.entities) ? config.entities : [];
  return rows.map((row) => (typeof row === "string" ? { entity: row } : row));
}

/** The config with other rows. They replace the older `entities` too. */
export function withRows(config, rows) {
  const { entities, ...rest } = config;
  return { ...rest, rows };
}

/** True for a row with text. An empty text is a new row that has no text yet. */
export const isTextRow = (row) => row?.text != null;
