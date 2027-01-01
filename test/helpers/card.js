/** Opens a card without a browser, and reads what it draws as a tree of plain objects. */
globalThis.window ??= globalThis;
globalThis.removeEventListener ??= () => {};
globalThis.requestAnimationFrame ??= (run) => setTimeout(run, 0);
globalThis.cancelAnimationFrame ??= clearTimeout;

const VOID = ["br", "img", "input"];
const TAG = /<!--[\s\S]*?-->|<(\/?)([\w-]+)((?:"[^"]*"|'[^']*'|[^>"'])*)>/g;
const ATTRIBUTE = /([.@?]?[\w:-]+)(?:=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
const HOLE = /\u0001(\d+)\u0001/;

/** A lit template as a tree. A node has `tag`, `attrs`, `props`, `on` (its listeners) and `children`. */
export function tree(template) {
  const root = { tag: "", attrs: {}, props: {}, on: {}, children: [] };
  add(root, template);
  return root;
}

function add(parent, value) {
  if (value == null || value === false || typeof value === "symbol") return;
  if (Array.isArray(value)) value.forEach((one) => add(parent, one));
  else if (value.strings) parse(parent, value);
  else if (value._$litDirective$) {
    // repeat(items, key, draw), guard(values, draw) and keyed(key, template)
    const [first, ...rest] = value.values;
    const draw = rest.findLast((one) => typeof one === "function");
    if (rest.length === 2) add(parent, [...first].map(draw));
    else add(parent, draw ? draw() : rest[0]);
  } else parent.children.push(String(value));
}

function parse(parent, { strings, values }) {
  const source = strings.reduce((text, part, i) => `${text}\u0001${i - 1}\u0001${part}`);
  const open = [parent];
  const text = (part) => part.split(HOLE).forEach((piece, i) => (i % 2 ? add(open.at(-1), values[piece]) : piece.trim() && open.at(-1).children.push(piece)));
  let at = 0;
  for (const match of source.matchAll(TAG)) {
    text(source.slice(at, match.index));
    at = match.index + match[0].length;
    const [, end, tag, attributes] = match;
    if (!tag) continue;
    if (end) {
      open.pop();
      continue;
    }
    const node = { tag, attrs: {}, props: {}, on: {}, children: [] };
    for (const [, name, a, b, c] of attributes.matchAll(ATTRIBUTE)) setAttribute(node, name, a ?? b ?? c ?? "", values);
    open.at(-1).children.push(node);
    if (!VOID.includes(tag) && !attributes.endsWith("/")) open.push(node);
  }
  text(source.slice(at));
}

function setAttribute(node, name, raw, values) {
  const only = /^\u0001(\d+)\u0001$/.exec(raw);
  const value = only ? values[only[1]] : raw.replace(new RegExp(HOLE, "g"), (_, i) => values[i] ?? "");
  if (name[0] === ".") node.props[name.slice(1)] = value;
  else if (name[0] === "@") node.on[name.slice(1)] = value;
  else if (name[0] === "?") value && (node.attrs[name.slice(1)] = "");
  else if (typeof value !== "symbol" && value != null) node.attrs[name] = String(value);
}

/** All parts of a tree with this tag, or with this class (".name"). */
export const findAll = (node, selector) =>
  node.children.flatMap((child) => (typeof child === "string" ? [] : [...(matches(child, selector) ? [child] : []), ...findAll(child, selector)]));
export const find = (node, selector) => findAll(node, selector)[0];
const matches = (node, selector) => (selector[0] === "." ? (node.attrs.class ?? "").split(/\s+/).includes(selector.slice(1)) : node.tag === selector);

/** The text of a part, without its style sheets. */
export const text = (node) =>
  node.children.map((child) => (typeof child === "string" ? child : child.tag === "style" ? "" : text(child))).join(" ").replace(/\s+/g, " ").trim();

/** Clicks a part. Lit calls a listener with the card as `this`. */
export const click = (node, card) => node.on.click.call(card, { type: "click", stopPropagation() {}, preventDefault() {}, currentTarget: null, target: null });

/** The states of a made-up home: `{ "switch.fan": "off", "sensor.a": ["5", { unit_of_measurement: "W" }] }`. */
export const statesOf = (home) =>
  Object.fromEntries(Object.entries(home).map(([entity_id, value]) => {
    const [state, attributes = {}] = [value].flat();
    return [entity_id, { entity_id, state, attributes: { friendly_name: entity_id, ...attributes } }];
  }));

export const homeAssistant = (home, more) => ({
  language: "en",
  locale: { language: "en", time_format: "24" },
  config: { unit_system: { temperature: "°C" } },
  user: { id: "1" },
  states: statesOf(home),
  formatEntityState: ({ state, attributes }, other) => [other ?? state, attributes.unit_of_measurement].filter(Boolean).join(" "),
  ...more,
});

/** A card with:
 *  - `calls`: the actions that it ran, with the entity
 *  - `opened`: the entities of its more-info dialogs
 *  - `drawn()`: what it draws now
 *  `refuse`: Home Assistant refuses its actions. */
export function openCard(name, config, home, { refuse, ...more } = {}) {
  const card = new (customElements.get(`materia-${name}`))();
  card.calls = [];
  card.toggleAttribute = () => {};
  card.classList ??= { toggle() {} };
  card.opened = [];
  card.dispatchEvent = (event) => {
    if (event.type === "hass-more-info") card.opened.push(event.detail.entityId);
    return true;
  };
  card.setConfig({ type: `custom:materia-${name}`, ...config });
  card.hass = homeAssistant(home, {
    callService: async (domain, service, data, target) => {
      card.calls.push({ service: `${domain}.${service}`, data, entity: data?.entity_id ?? target?.entity_id });
      if (refuse) throw new Error("refused");
    },
    ...more,
  });
  card.drawn = () => {
    card.willUpdate(new Map([["hass"], ["config"]]));
    return tree(card.render());
  };
  return card;
}

/** The entity on which the card acted, from its actions and its dialogs. */
export const actedOn = (card) => [...card.opened, ...card.calls.map((call) => call.entity)].join(" and ");
