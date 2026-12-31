/** The colors of a badge, for the visual editor (no Lit, no DOM). */

const COLORS = ["primary", "secondary", "tertiary", "error", "device"];

/** The colors to choose from. Without an entity, a badge is never on and has no battery level, but it can have no color. */
export const tonesFor = (entity) => (entity ? [...COLORS, "battery"] : ["none", ...COLORS]);

/** What the card shows for each `variant`: [tone, when, soft]. */
const LOOKS = {
  primary: ["primary", "always"],
  "primary-container": ["primary", "always"],
  "primary-state": ["primary", "active"],
  secondary: ["secondary", "active"],
  "secondary-container": ["secondary", "always"],
  "secondary-state": ["secondary", "active"],
  tertiary: ["tertiary", "always"],
  // The card does not show this one all the time, although its name ends with "container".
  "tertiary-container": ["tertiary", "active"],
  "tertiary-state": ["tertiary", "active"],
  error: ["error", "always"],
  "error-container": ["error", "always", true],
  "error-state": ["error", "active"],
  device: ["device", "active"],
  "device-container": ["device", "always"],
  "device-state": ["device", "active"],
  battery: ["battery", "active"],
};

/** The `variant` that the editor saves for a tone. */
const SAVED = {
  primary: { always: "primary", active: "primary-state" },
  secondary: { always: "secondary-container", active: "secondary" },
  tertiary: { always: "tertiary", active: "tertiary-state" },
  error: { always: "error", active: "error-state" },
  device: { always: "device-container", active: "device" },
};

/** A variant as { tone, when, soft }. The card shows an unknown variant as "secondary". */
export function lookOf(variant) {
  const [tone, when, soft = false] = LOOKS[variant] ?? LOOKS.secondary;
  return { tone, when, soft };
}

/** What the badge shows: "none" when it has no entity and its variant shows only when on. */
export function shownLook({ entity, variant }) {
  const look = lookOf(variant);
  return entity || look.when === "always" ? look : { ...look, tone: "none" };
}

/**
 * The look after a choice. `kept`: the last `when` and `soft`, because not each
 * tone has them.
 */
export function changedLook(config, change, kept = {}) {
  const now = shownLook(config);
  const hasWhen = now.tone !== "none" && now.tone !== "battery";
  const hasSoft = now.tone === "error" && now.when === "always";
  const look = { tone: now.tone, when: hasWhen ? now.when : kept.when ?? now.when, soft: hasSoft ? now.soft : kept.soft ?? false, ...change };
  return config.entity ? look : { ...look, when: "always" };
}

export function variantFor({ tone, when, soft }) {
  if (tone === "none") return undefined;
  if (tone === "battery") return "battery";
  return tone === "error" && when === "always" && soft ? "error-container" : SAVED[tone][when];
}
