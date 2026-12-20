/**
 * When a vacuum last finished cleaning, read from its own recorded states.
 *
 * Roborock has a sensor for this. The core Ecovacs integration offers a "last
 * job" event entity instead, and on some models it never fires: a Deebot that
 * cleaned five times in a week still reported "unknown". The robot's own state
 * is the one thing every integration keeps, so the card falls back to it and
 * asks the recorder when the vacuum last left "cleaning".
 */

const CLEANING = "cleaning";

/** HA sends `lu` in float seconds; be tolerant of ms and ISO strings too. */
function timeOf(row) {
  const raw = row?.lu ?? row?.lc ?? row?.last_updated ?? row?.last_changed;
  if (raw == null) return null;
  if (typeof raw === "number") return raw < 1e12 ? raw * 1000 : raw;
  const t = Date.parse(raw);
  return Number.isFinite(t) ? t : null;
}

/**
 * The moment the vacuum most recently stopped cleaning, in ms, or null.
 * Takes recorder rows in either shape (`{ s, lu }` or `{ state, last_changed }`)
 * and in any order. A clean still in progress has no end yet, so the end of
 * the one before it is returned.
 */
export function lastCleanEnd(rows) {
  const ordered = (rows || [])
    .map((row) => ({ t: timeOf(row), s: String(row?.s ?? row?.state ?? "").toLowerCase() }))
    .filter((row) => row.t != null)
    .sort((a, b) => a.t - b.t);
  let end = null;
  for (let i = 1; i < ordered.length; i++) {
    if (ordered[i - 1].s === CLEANING && ordered[i].s !== CLEANING) end = ordered[i].t;
  }
  return end;
}

/**
 * Ask the recorder. Never throws: no recorder, no history kept that long and
 * an entity that never cleaned all come back as null.
 */
export async function fetchLastCleanEnd(hass, entityId, days = 30, now = Date.now()) {
  if (!hass?.connection || !entityId) return null;
  try {
    const result = await hass.connection.sendMessagePromise({
      type: "history/history_during_period",
      start_time: new Date(now - days * 86400 * 1000).toISOString(),
      end_time: new Date(now).toISOString(),
      entity_ids: [entityId],
      minimal_response: true,
      no_attributes: true,
    });
    return lastCleanEnd(result?.[entityId]);
  } catch (_) {
    return null;
  }
}
