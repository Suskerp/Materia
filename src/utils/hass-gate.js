/**
 * HassGateMixin skips the update of a card that does not use the changed
 * entity. This is necessary because Home Assistant gives every card a new
 * `hass` object when any entity in the home changes.
 *
 * The card keeps no list of its entities. `hass.states` is a proxy that records
 * each entity the card reads during an update.
 */

/** A card updates at least once in this time, for text such as "5 minutes ago".
 *  Each card adds a random part, so the cards do not all update together. */
const MAX_AGE_MS = 30_000;

/** Set entry for a card that read the list of all entities. */
const ALL = Symbol("all entities");

const proxies = new WeakMap(); // states -> proxy
const originals = new WeakMap(); // proxy -> states
const views = new WeakMap(); // hass -> hass with the proxy

/** The entities that the card in update has read. */
let reads = null;

const handler = {
  get(states, id) {
    if (typeof id === "string") reads?.add(id);
    return states[id];
  },
  has(states, id) {
    if (typeof id === "string") reads?.add(id);
    return id in states;
  },
  ownKeys(states) {
    reads?.add(ALL);
    return Reflect.ownKeys(states);
  },
};

const rawStates = (hass) => originals.get(hass?.states) ?? hass?.states;

/** `hass` with recorded reads. One `hass` always gives the same object. */
export function trackedHass(hass) {
  const states = hass?.states;
  if (!states || typeof states !== "object" || originals.has(states)) return hass;
  let view = views.get(hass);
  if (!view) {
    let proxy = proxies.get(states);
    if (!proxy) {
      proxy = new Proxy(states, handler);
      proxies.set(states, proxy);
      originals.set(proxy, states);
    }
    view = { ...hass, states: proxy };
    views.set(hass, view);
  }
  return view;
}

/** True when a card that read `used` must update for the change from `prev` to `next`. */
export function hassChanged(prev, next, used) {
  if (!prev || !next || !used) return true;
  const before = rawStates(prev);
  const after = rawStates(next);
  // A new hass with the same states means that the card must update.
  if (before === after) return true;
  for (const key in next) if (key !== "states" && next[key] !== prev[key]) return true;
  if (used.has(ALL)) return true;
  for (const id of used) if (before?.[id] !== after?.[id]) return true;
  return false;
}

export const HassGateMixin = (superClass) =>
  class extends superClass {
    static getPropertyDescriptor(name, key, options) {
      const descriptor = super.getPropertyDescriptor(name, key, options);
      if (name !== "hass" || !descriptor?.set) return descriptor;
      return {
        ...descriptor,
        set(value) {
          descriptor.set.call(this, trackedHass(value));
        },
      };
    }

    /** True for a card that must get every `hass`. An example is a card that
     *  gives `hass` to cards outside its own DOM. */
    get _needsEveryHass() {
      return false;
    }

    connectedCallback() {
      super.connectedCallback?.();
      // Template subscriptions stop on disconnect and start again on the next hass.
      this.__hassDue = true;
    }

    requestUpdate(name, ...rest) {
      // An update without a property name is not in `changed`.
      if (name === undefined) this.__updateAsked = true;
      return super.requestUpdate(name, ...rest);
    }

    performUpdate() {
      const outer = reads;
      const own = (reads = new Set());
      this.__updates = false;
      try {
        return super.performUpdate();
      } finally {
        reads = outer;
        if (this.__updates) this.__reads = own;
      }
    }

    shouldUpdate(changed) {
      const run = this.__mustUpdate(changed) && super.shouldUpdate(changed);
      if (run) {
        this.__updates = true;
        this.__updateAsked = false;
        // Cards subscribe to templates only in an update with a new hass. After
        // another update, for example of the config, the next hass must update
        // the card.
        this.__hassDue = !changed.has("hass");
        this.__updateBefore = Date.now() + MAX_AGE_MS * (1 + Math.random());
      } else {
        this.__passHass();
      }
      return run;
    }

    __mustUpdate(changed) {
      if (changed.size !== 1 || !changed.has("hass")) return true;
      if (this.__updateAsked || this.__hassDue || this._needsEveryHass) return true;
      // An open sheet or panel gets its hass from this card's updates.
      if (this.__actionSheet?.open || this.__sheet?.open || this.__panelSheet?.open || this._panelEl) return true;
      if (Date.now() >= this.__updateBefore) return true;
      return hassChanged(changed.get("hass"), this.hass, this.__reads);
    }

    /** Gives the new hass to the elements in this card, because they can show
     *  other entities. Each element then decides whether to update.
     *  ha-state-icon is an exception: it draws from its state object. */
    __passHass() {
      for (const el of this.renderRoot?.querySelectorAll?.("*") ?? []) {
        if (el.localName.includes("-") && el.localName !== "ha-state-icon" && el.hass) el.hass = this.hass;
      }
    }
  };
