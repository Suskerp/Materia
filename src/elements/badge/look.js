/** The colors of a badge, for the visual editor (no Lit, no DOM). */

export const TONES = ["primary", "secondary", "tertiary", "error", "device", "battery"];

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

export function variantFor({ tone, when, soft }) {
  if (tone === "battery") return "battery";
  return tone === "error" && when === "always" && soft ? "error-container" : SAVED[tone][when];
}
