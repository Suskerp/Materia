import { css } from "lit";
import { PendingStates, pendingState } from "./pending-states.js";

/** Seconds since midnight for "HH:MM" or "HH:MM:SS". */
const seconds = (time) => String(time).split(":").reduce((sum, part, i) => sum + Number(part) * [3600, 60, 1][i], 0);

/** The day and the seconds since midnight, in the time zone that the user chose. */
function clock(hass) {
  const timeZone = hass?.locale?.time_zone === "server" ? hass.config?.time_zone : undefined;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return { day: parts.weekday.toLowerCase(), now: seconds(`${parts.hour}:${parts.minute}:${parts.second}`) };
}

/**
 * HA dashboard conditions, evaluated Materia-side.
 *
 * The schema is EXACTLY Home Assistant's card-visibility / conditional-card
 * condition list (condition: state | numeric_state | screen | user | location |
 * time | and | or | not), so a user who knows the visibility UI already knows this — and the
 * editor renders HA's own ha-card-conditions-editor against the same shape.
 * Materia only adds a different CONSEQUENCE: where visibility hides the card,
 * `disabled:` keeps it visible at 38% and inert (the M3 disabled treatment).
 *
 * An empty or missing list is NOT met — nothing is disabled by default. An
 * unrecognised condition is not met either: failing open (enabled) beats a
 * config typo freezing a control.
 */
export function conditionsMet(conditions, hass) {
  if (!Array.isArray(conditions) || conditions.length === 0) return false;
  return conditions.every((c) => met(c, hass));
}

function toArray(v) {
  return Array.isArray(v) ? v : v == null ? [] : [v];
}

/**
 * The entities that make a condition list hold right now: the leaves
 * (state / numeric_state) that are met, walking into and/or. A `not` says
 * nothing about which entity is to blame, so it contributes none.
 * `all`: every entity the list watches, met or not.
 */
export function triggeringEntities(conditions, hass, all = false) {
  const out = [];
  const walk = (c) => {
    if (!c || typeof c !== "object") return;
    const type = c.condition ?? "state";
    if (type === "and" || type === "or") return toArray(c.conditions).forEach(walk);
    if ((type === "state" || type === "numeric_state") && c.entity && (all || met(c, hass)) && !out.includes(c.entity)) out.push(c.entity);
  };
  toArray(conditions).forEach(walk);
  return out;
}

function met(c, hass) {
  if (!c || typeof c !== "object") return false;
  switch (c.condition ?? "state") {
    case "state": {
      if (!c.entity) return false;
      const st = hass?.states?.[c.entity];
      const value = c.attribute ? st?.attributes?.[c.attribute] : pendingState(c.entity) ?? st?.state;
      const v = value == null ? "" : String(value);
      if (c.state != null) return toArray(c.state).map(String).includes(v);
      if (c.state_not != null) return !toArray(c.state_not).map(String).includes(v);
      return false;
    }
    case "numeric_state": {
      if (!c.entity) return false;
      const st = hass?.states?.[c.entity];
      const n = Number(c.attribute ? st?.attributes?.[c.attribute] : st?.state);
      if (!Number.isFinite(n)) return false;
      // HA allows the bound itself to be an entity id.
      const bound = (b) =>
        typeof b === "string" && hass?.states?.[b] ? Number(hass.states[b].state) : Number(b);
      if (c.above != null && !(n > bound(c.above))) return false;
      if (c.below != null && !(n < bound(c.below))) return false;
      return c.above != null || c.below != null;
    }
    case "screen":
      return c.media_query ? window.matchMedia(c.media_query).matches : false;
    case "user":
      return toArray(c.users).includes(hass?.user?.id);
    case "location": {
      const person = Object.keys(hass?.states ?? {}).find((id) => id.startsWith("person.") && hass.states[id].attributes?.user_id === hass.user?.id);
      return !!person && toArray(c.locations).includes(hass.states[person].state);
    }
    case "time": {
      const { day, now } = clock(hass);
      if (c.weekdays?.length && !c.weekdays.includes(day)) return false;
      const after = c.after == null || now >= seconds(c.after);
      const before = c.before == null || now < seconds(c.before);
      // A period over midnight, such as 22:00 to 06:00.
      if (c.after != null && c.before != null && seconds(c.after) > seconds(c.before)) return after || before;
      return after && before;
    }
    case "and":
      return toArray(c.conditions).every((x) => met(x, hass));
    case "or":
      return toArray(c.conditions).some((x) => met(x, hass));
    case "not":
      return toArray(c.conditions).length > 0 && !toArray(c.conditions).some((x) => met(x, hass));
    default:
      return false;
  }
}

/**
 * Mixin: disabled_when — a CONDITION LIST on any card.
 *
 * The key is disabled_when and NOT disabled, and that is load-bearing:
 * hui-card treats a truthy `disabled` in ANY card's config as "hide this
 * card" (editor previews skip the check), so a condition array under that
 * name made the card vanish in view mode while looking fine in the editor.
 * That was the unexplained v0.19.0 carousel bug, twice. `disabled` is
 * HA's key; it is still read for back-compat but must never be written.
 *
 * Reflects the verdict onto a host attribute so the treatment is pure CSS.
 * Cards with structural needs (the carousel must keep scrolling) skip the
 * shared stylesheet and target [card-disabled] descendants themselves.
 * Re-evaluated on every hass tick, which is what drives renders anyway.
 */
export const DisabledMixin = (Base) =>
  class extends Base {
    _pendingStates = new PendingStates(this);

    get _disabledByCondition() {
      const d = this.config?.disabled_when ?? this.config?.disabled;
      return Array.isArray(d) && conditionsMet(d, this.hass);
    }

    willUpdate(changed) {
      super.willUpdate?.(changed);
      this.toggleAttribute("card-disabled", this._disabledByCondition);
    }
  };

/** The shared consequence: M3 disabled — 38% content, no interaction. */
export const disabledConditionStyles = css`
  :host([card-disabled]) {
    opacity: 0.38;
    pointer-events: none;
  }
`;
