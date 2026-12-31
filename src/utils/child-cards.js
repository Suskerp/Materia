import { createCardsNow, loadCardHelpers } from "../styles/shared.js";

const made = new WeakMap(); // card element -> { type, json } of its config

/**
 * Gives the elements for the cards inside `host` to `done`. An old element stays when its
 * config did not change, and takes the new config when its type is the same.
 * So a change in the editor does not empty the card for a moment, and the page
 * does not move. `done` runs at once, except when a new element is a card that
 * Home Assistant must load first.
 */
export function updateCards(host, old, configs, done) {
  const left = new Set((old ?? []).filter(Boolean));
  const jsons = configs.map((config) => JSON.stringify(config));
  const els = jsons.map((json) => {
    for (const el of left) {
      if (made.get(el)?.json !== json) continue;
      left.delete(el);
      return el;
    }
    return null;
  });
  const remember = (el, i) => {
    made.set(el, { type: configs[i].type, json: jsons[i] });
    if (host.hass) el.hass = host.hass;
    return (els[i] = el);
  };
  configs.forEach((config, i) => {
    const el = els[i] ?? old?.[i];
    if (els[i]) {
      if (host.hass) el.hass = host.hass;
      return;
    }
    // An error card cannot become the card again.
    if (!left.has(el) || made.get(el)?.type !== config?.type || /error/.test(el.localName)) return;
    try {
      el.setConfig(config);
      left.delete(el);
      remember(el, i);
    } catch {
      /* a new element shows the error */
    }
  });
  const missing = els.flatMap((el, i) => (el ? [] : [i]));
  const fresh = missing.length ? createCardsNow(missing.map((i) => configs[i]), host.hass) : null;
  fresh?.forEach((el, n) => remember(el, missing[n]));
  if (fresh || !missing.length) return done(els);
  loadCardHelpers()
    .then((helpers) => Promise.all(missing.map(async (i) => remember(await helpers.createCardElement(configs[i]), i))))
    .then(() => done(els));
}
