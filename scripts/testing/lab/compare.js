// Draws and clicks the cards for scripts/testing/compare.mjs.
const { situation, entities, cards } = await (await fetch("/data.json")).json();

// Both builds get the same time, so a clock or a graph gives no difference.
const RealDate = Date;
const NOW = new RealDate(2026, 5, 17, 14, 10).getTime();
globalThis.Date = class extends RealDate {
  constructor(...args) {
    if (args.length) super(...args);
    else super(NOW);
  }
  static now() {
    return NOW;
  }
};
const { calls, clear, done, home, inside, make, out, root, states, wait } = await import("/lab/lab.js");

const ON = { binary_sensor: "on", climate: "heat", device_tracker: "home", fan: "on", input_boolean: "on", light: "on", lock: "locked", person: "home", sun: "above_horizon", switch: "on", timer: "idle", update: "on" };
const OFF = { alarm_control_panel: "armed_away", climate: "off", cover: "closed", device_tracker: "not_home", lock: "unlocked", media_player: "idle", person: "not_home", sensor: "0", sun: "below_horizon", vacuum: "docked", weather: "rainy" };
const SWITCHED = ["automation", "binary_sensor", "fan", "humidifier", "input_boolean", "light", "schedule", "script", "siren", "switch", "update"];
const SENSORS = [[/temp/, "°C", "temperature", 20.4], [/humid|moist/, "%", "humidity", 58], [/batt/, "%", "battery", 76], [/energy|kwh|today|month/, "kWh", "energy", 12.5], [/power|watt/, "W", "power", 820], [/./, "%", undefined, 42]];

const examples = {};
for (const state of Object.values(states)) examples[state.entity_id.split(".")[0]] ??= state;
const at = new RealDate(NOW - 600_000).toISOString();
for (const id of entities) {
  const [domain, name] = id.split(".");
  const friendly_name = name.replaceAll("_", " ");
  let state = ON[domain] ?? examples[domain]?.state ?? "42";
  let attributes = { ...examples[domain]?.attributes, friendly_name };
  if (domain === "sensor") {
    const [, unit_of_measurement, device_class, value] = SENSORS.find(([pattern]) => pattern.test(name));
    state = String(value);
    attributes = { friendly_name, unit_of_measurement, device_class, state_class: "measurement" };
  }
  if (situation === "off") state = OFF[domain] ?? (SWITCHED.includes(domain) ? "off" : state);
  if (situation === "unavailable") {
    state = "unavailable";
    attributes = { friendly_name };
  }
  states[id] = { entity_id: id, state, attributes, last_changed: at, last_updated: at, context: { id: "1", parent_id: null, user_id: null } };
}

const CONTROL = "button,[role=button],[role=switch],[role=slider],[role=radio],[role=tab]";
const CLICKABLE = "ha-card,button,a[href],[role=button],[role=switch],[role=radio],[role=tab]";
const nameOf = (element) => element.getAttribute("aria-label") || element.textContent.replace(/\s+/g, " ").trim().slice(0, 30) || element.className || element.localName;
/** An area without a role is clickable when it shows another mouse cursor than the area around it. */
const hasCursor = (element) => {
  const cursor = getComputedStyle(element).cursor;
  const parent = element.assignedSlot ?? element.parentElement ?? element.getRootNode().host;
  return ["pointer", "grab"].includes(cursor) && getComputedStyle(parent).cursor !== cursor;
};

/** What a user sees of a card. */
function seen(card) {
  const lines = [];
  for (const element of [card, ...inside(card)]) {
    if (element.localName === "style" || !element.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    const style = getComputedStyle(element);
    const size = `${Math.round(box.width)}x${Math.round(box.height)}`;
    const text = [...element.childNodes].filter((node) => node.nodeType === Node.TEXT_NODE).map((node) => node.data.trim()).join("");
    const icon = element.icon || element.getAttribute("icon");
    if (text) lines.push(`text "${text}" ${style.fontSize} ${style.color}`);
    if (typeof icon === "string" && element.localName.includes("icon")) lines.push(`icon ${icon} ${style.color}`);
    if (!/, 0\)$|^transparent$/.test(style.backgroundColor)) lines.push(`area ${style.backgroundColor} ${size} radius ${style.borderRadius}`);
    if (element.matches(CONTROL)) lines.push(`control "${nameOf(element)}"${element.disabled ? " disabled" : ""} ${size}`);
  }
  return lines;
}

let log = () => {};
// The test replaces dialogs and navigation: a dialog stops the page, and a new
// address ends the test.
window.confirm = (text) => {
  log(`question "${text}"`);
  return true;
};
window.alert = () => {};
window.prompt = () => null;
window.open = (url) => void log(`opens ${url}`);
history.pushState = history.replaceState = (_state, _title, url) => log(`navigates to ${url}`);
addEventListener("click", (event) => {
  const link = event.composedPath().find((element) => element.localName === "a" && element.hasAttribute("href"));
  if (!link || event.defaultPrevented) return;
  event.preventDefault();
  log(`link ${link.getAttribute("href")}`);
});
for (const name of ["hass-more-info", "ll-custom"]) addEventListener(name, ({ detail }) => log(`${name} ${JSON.stringify(detail)}`), true);
const callText = ({ domain, service, data, target }) => `${domain}.${service} ${JSON.stringify({ ...data, ...target })}`;

/** What happens when a user clicks each control of a card. */
async function clicked(card) {
  const lines = [];
  calls.length = 0;
  const targets = [...inside(card)].filter((element) => element.checkVisibility() && (element.matches(CLICKABLE) || hasCursor(element)));
  for (const element of targets) {
    if (!element.isConnected) continue;
    const name = nameOf(element);
    log = (line) => lines.push(`click "${name}": ${line}`);
    const box = element.getBoundingClientRect();
    const event = { bubbles: true, cancelable: true, composed: true, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2, button: 0, isPrimary: true, pointerId: 1 };
    element.dispatchEvent(new PointerEvent("pointerdown", event));
    element.dispatchEvent(new PointerEvent("pointerup", event));
    element.dispatchEvent(new MouseEvent("click", event));
    await wait(0);
    for (const sheet of document.querySelectorAll("materia-sheet")) {
      log(`pop-up ${sheet.heading ?? ""}`);
      sheet.remove();
    }
  }
  await wait(320); // Some controls send their call later.
  log = () => {};
  return [...lines, ...calls.splice(0).map((call) => `calls ${callText(call)}`)];
}

const AT_ONCE = 12;
for (let from = 0; from < cards.length; from += AT_ONCE) {
  const made = cards.slice(from, from + AT_ONCE).map((config) => {
    const box = document.createElement("div");
    box.style.width = "400px";
    root.append(box);
    try {
      const card = make(structuredClone(config));
      card.hass = home();
      box.append(card);
      return { card };
    } catch (error) {
      return { error: error.message };
    }
  });
  await wait(1100); // The animations end.
  const results = made.map(({ card, error }) => {
    if (!card) return { error, size: [0, 0], see: [], do: [] };
    const box = card.getBoundingClientRect();
    return { card, size: [Math.round(box.width), Math.round(box.height)], grid: card.getGridOptions?.(), see: seen(card) };
  });
  for (const { card, ...result } of results) {
    if (card) result.do = await clicked(card);
    await out(result);
  }
  clear();
}
await done();
