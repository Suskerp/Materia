/**
 * What someone chose to look at (a tab), kept for this browser session.
 *
 * Home Assistant fetches the dashboard again after every reconnect and builds
 * all its cards again, so a choice that the card holds is lost each time a
 * phone returns from the background. The page and the card's configuration
 * together say which card it was.
 */
const storage = () => {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null; // blocked by the browser
  }
};

/** Storage key of a card on this page. */
export function viewKey(config, path = globalThis.location?.pathname ?? "") {
  let hash = 5381;
  for (const c of JSON.stringify(config)) hash = ((hash * 33) ^ c.codePointAt(0)) >>> 0;
  return `materia-view:${path}:${hash.toString(36)}`;
}

export function keepView(key, value, store = storage()) {
  try {
    store?.setItem(key, value);
  } catch {
    /* full: the choice then lasts as long as the card */
  }
}

/** The kept choice, or null when there is none or the card no longer offers it. */
export function keptView(key, offered, store = storage()) {
  const value = store?.getItem(key) ?? null;
  return offered.includes(value) ? value : null;
}
