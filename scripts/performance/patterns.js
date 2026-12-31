// Checks for faults that can occur in every card. They work with the cases in
// cases.js, so they include a new card without more work. A fault of one card
// is a unit test in test/.
const STYLES = ["display", "visibility", "opacity", "color", "background-color", "background-image", "fill", "stroke", "stroke-width", "stroke-dasharray", "font-size", "width", "height", "border-radius", "transform", "flex-direction", "flex-wrap", "order", "gap", "justify-content", "overflow"];

/** The states in which an option can have its effect. */
export const OTHER_STATES = {
  alarm_control_panel: ["armed_away", "arming", "triggered"],
  binary_sensor: ["on", "off", "unavailable"],
  climate: ["off", "heat", "unavailable"],
  humidifier: ["off", "on", "unavailable"],
  light: ["off", "unavailable"],
  lock: ["unlocked", "open", "locking", "unlocking", "jammed", "unavailable"],
  media_player: ["paused", "off", "unavailable"],
  sensor: ["0", "95", "unavailable"],
  switch: ["off", "on", "unavailable"],
  vacuum: ["cleaning", "docked", "idle", "returning", "error", "unavailable"],
};

/** Everything of a card that a user or a screen reader can notice. */
export function look(card, elementsIn) {
  return [card, ...elementsIn(card)].filter((element) => element.localName !== "style").map((element) => {
    const style = getComputedStyle(element);
    const text = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.data.trim()).join("");
    const names = [...element.attributes].filter(({ name, value }) => !/^(id|aria-labelledby|aria-controls|aria-describedby|for|clip-path|mask)$/.test(name) && !value.includes("url(#")).map(({ name, value }) => `${name}=${value}`);
    return [element.localName, text, element.icon ?? "", ...names, ...STYLES.map((name) => style.getPropertyValue(name))].join("|");
  }).join("\n");
}

/** Texts and attributes that come from a value that is not there. */
export function brokenValues(card, elementsIn) {
  const found = new Set();
  for (const element of elementsIn(card)) {
    if (element.localName === "style") continue;
    const texts = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.data);
    const values = [...element.attributes].map(({ value }) => value);
    for (const text of [...texts, ...values]) if (/\b(undefined|NaN)\b|\[object |\b(unavailable|unknown|null) ?[%°]/.test(text)) found.add(`<${element.localName}> ${text.trim().slice(0, 60)}`);
  }
  return [...found].slice(0, 3).join("; ");
}

/** Other values for a field of an editor. An empty list: this kind of field is not in the check. */
export function otherValues(field, value) {
  const [kind, options] = Object.entries(field.selector ?? {})[0] ?? [];
  if (kind === "boolean") return [!value];
  if (kind === "text" || kind === "template") return options?.multiple ? [] : ["Zz"];
  if (kind === "icon") return ["mdi:test-tube"];
  if (kind === "number") {
    const { min = 0, max = 100, step = 1 } = options ?? {};
    const size = step === "any" ? 1 : step;
    return [min, max, (value ?? min) + size].filter((next) => next !== value && next >= min && next <= max);
  }
  if (kind === "select" && !options.multiple) return options.options.map((option) => option.value ?? option).filter((next) => next !== value && next !== "").slice(0, 4);
  return [];
}
