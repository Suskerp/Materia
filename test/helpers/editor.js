/** Opens a visual editor without a browser, and reads the fields that a user sees. */
import { isDeepStrictEqual } from "node:util";
import { HTMLElement } from "@lit-labs/ssr-dom-shim";
import { tree } from "./card.js";

globalThis.HTMLElement ??= HTMLElement;
window.customCards ??= [];
window.loadCardHelpers ??= () => new Promise(() => {});

/** Controls with one label. Their inside is not a part of the editor. */
const CONTROLS = ["ha-selector", "ha-form", "materia-choice-field", "materia-tone-field", "materia-color-picker", "materia-conditions-field", "materia-action-field", "materia-draft-text"];

/**
 * The fields of one editor config, as pages. There is a page for the editor
 * itself and for the open item of each list. `parts`: a Map that keeps the parts of the editor
 * from one reading to the next, as the browser does.
 */
export function pagesOf(editor, parts = new Map()) {
  const pages = [];
  const read = (name, template, host, path = name) => {
    const page = { name, path, count: {}, fields: [] };
    pages.push(page);
    collect(page, drawnBy(host, tree(template)), { above: [], section: "", heading: "" });
  };

  function collect(page, node, place) {
    for (const child of node.children) {
      if (typeof child === "string") continue;
      const { tag, attrs, props } = child;
      const above = [...place.above, child];
      const add = (field) => page.fields.push({ section: place.section, heading: place.heading, above, ...field });
      if (tag === "h3") place.heading = child.children.join("");
      else if (tag === "ha-form") {
        for (const field of props.schema) add(fieldOf(field.selector, props.computeLabel(field), { name: field.name, value: props.data?.[field.name], write: (value) => ({ ...props.data, [field.name]: value }) }));
      } else if (CONTROLS.includes(tag)) add(fieldOf(props.selector, props.label ?? attrs.label, { tag, options: props.options, value: props.value, placeholder: props.placeholder, named: !!props.name }));
      else if (tag === "ha-expansion-panel") collect(page, child, { above, section: props.header, heading: "" });
      else if (tag.startsWith("materia-") && customElements.get(tag)) component(page, child, { ...place, above });
      else collect(page, child, tag === "div" && attrs.class === "section-body" ? place : { ...place, above });
    }
  }

  /** A part of Materia inside the editor. */
  function component(page, node, place) {
    const title = `${node.tag} ${node.props.addLabel ?? node.attrs.addLabel ?? node.props.label ?? node.attrs.label ?? ""}`;
    page.count[title] = (page.count[title] ?? 0) + 1;
    const path = `${page.path} > ${title} ${page.count[title]}`;
    const kept = parts.get(path);
    const element = kept ?? new (customElements.get(node.tag))();
    parts.set(path, element);
    const changed = Object.keys(node.props).filter((name) => !kept || element[name] !== node.props[name]);
    for (const [name, value] of Object.entries(node.attrs)) element[name] = value === "" ? true : value;
    Object.assign(element, node.props);
    element.dispatchEvent = (event) => {
      if (event.detail) send(place.above, event.type, event.detail);
      return true;
    };
    element.willUpdate?.(new Map(changed.map((name) => [name])));
    if (node.tag === "materia-item-list-editor") {
      const adds = [element.newItem ?? (() => ({})), ...(element.moreAdds ?? []).map((more) => more.item)];
      page.fields.push({
        ...place, tag: "list", kind: "list", label: element.addLabel && say(element.addLabel), items: element._items,
        // The card picker and the lists with a maximum add their items in another way.
        adds: element.noAdd || element.fixed || element._atMax ? [] : adds.map((item) => () => element._write([...element._items, item()])),
      });
      if (!element.flat) {
        element._items.forEach((item, i) => {
          element._open = i;
          read(`${page.name} > ${element.openName}`, [element.renderOpen()].flat(), element, `${path}[${i}]`);
        });
        element._open = null;
      }
      return;
    }
    collect(page, drawnBy(element, tree(element.render())), place);
  }

  const say = (text) => localized(text, editor.hass);
  read("editor", editor.render(), editor);
  return pages;
}
let localized = (text) => text;

function fieldOf(selector, label, more) {
  const kind = selector ? Object.keys(selector)[0] : more.tag;
  const options = (more.options ?? selector?.select?.options)?.map((option) => (typeof option === "string" ? { value: option, label: option } : option));
  return { ...more, kind, label, selector, options };
}

/** Lit calls a listener with the element that drew it as `this`. */
function drawnBy(host, node) {
  node.host = host;
  for (const child of node.children) if (typeof child !== "string") drawnBy(host, child);
  return node;
}

/** Sends an event from the last node of `above` up, as the browser does. */
export function send(above, type, detail) {
  let stopped = false;
  const event = { type, detail, stopPropagation: () => (stopped = true), preventDefault() {}, composedPath: () => [], target: null, currentTarget: null };
  for (const node of [...above].reverse()) {
    node.on[type]?.call(node.host, event);
    if (stopped) return;
  }
}

const pickEntity = (selector, hass) => {
  const filters = [selector.entity?.filter ?? selector.entity ?? {}].flat();
  const domains = filters.flatMap((filter) => filter.domain ?? []);
  const ids = Object.keys(hass.states);
  const id = ids.find((one) => domains.includes(one.split(".")[0])) ?? (domains.length ? `${domains[0]}.a` : ids[0]);
  return selector.entity?.multiple ? [id] : id;
};

/** Finds a field again after a change of the config. */
const same = (pages, { path, at, key }) => pages.find((page) => page.path === path)?.fields.filter((field) => keyOf(field) === key)[at];
const keyOf = ({ kind, label, section, heading }) => [kind, label, section, heading].join("|");

/** What a user types in a field: a value that the limits of the field allow. */
function sampleFor({ kind, selector, value }) {
  if (kind !== "number") return "Ab";
  const { min = 0, max = min + 50 } = selector.number;
  // Another value than the field has: a control does not report the same value again.
  return String(Number(value) === max ? max - 1 : max);
}

/** The text of a value in its control. */
const shown = (value) => (value == null ? "" : String(value));

/**
 * Types in each text and number field of an editor. After each key the field
 * must show what the user typed, and no other option may change. Gives the faults.
 * `skip(key)` is true for a field that the test typed in before.
 */
export async function typingFaults(tag, config, hass, skip = () => false) {
  const faults = [];
  const first = pagesOf(await openEditor(tag, config, hass));
  for (const page of first) {
    const seen = {};
    for (const field of page.fields) {
      const key = keyOf(field);
      const at = (seen[key] = (seen[key] ?? -1) + 1);
      if (!["number", "text", "template"].includes(field.kind) || field.selector?.text?.multiple || field.tag === "materia-draft-text") continue;
      if (skip(`${tag}|${key}|${page.fields.map((one) => one.label)}`)) continue;
      const open = async () => {
        const editor = await openEditor(tag, config, hass);
        const parts = new Map();
        return [editor, () => same(pagesOf(editor, parts), { path: page.path, at, key })];
      };
      // The value in the config can be of another kind than the sample, such as a template.
      const fault = (shown(field.value) && type(...(await open()), "")) || typeIn(...(await open()), sampleFor(field));
      if (fault) faults.push(`${page.path === "editor" ? "" : "on the page of an item: "}"${field.label}" ${fault}`);
    }
  }
  return faults;
}

/** The user replaces the value, empties the field key by key, and types the value again. */
function typeIn(editor, find, sample) {
  const keys = [...sample].map((_, i) => sample.slice(0, i + 1));
  const start = type(editor, find, sample);
  if (start) return start;
  const before = structuredClone(editor._config);
  for (const text of [...keys.slice(0, -1).reverse(), "", ...keys]) {
    const fault = type(editor, find, text);
    if (fault) return fault;
  }
  if (!isDeepStrictEqual(editor._config, before)) return `changes something else: ${JSON.stringify(before)} became ${JSON.stringify(editor._config)}`;
}

/** The user changes the text of the field to this. */
function type(editor, find, text) {
  const field = find();
  const value = text === "" ? undefined : field.kind === "number" ? Number(text) : text;
  const did = text ? `typed "${text}"` : "emptied it";
  // A control does not report a value that it has already.
  if (shown(field.value) !== text) send(field.above, "value-changed", { value: field.write ? field.write(value) : value });
  if (editor.saved.length) editor.setConfig(editor.saved.at(-1));
  const after = find();
  if (!after) return `is gone after the user ${did}`;
  if (shown(after.value) !== text) return `shows "${shown(after.value)}" after the user ${did}`;
}

/** What a user can do with a field: functions that each give it another value. */
function changesOf(field, hass) {
  if (field.adds) return field.adds;
  const { selector, options, value, tag } = field;
  const several = selector?.select?.multiple || Array.isArray(value);
  const values = () => {
    if (options) return options.map((option) => (several ? [option.value] : option.value));
    if (field.kind === "boolean") return [!value];
    if (value !== undefined && value !== "" && !isEmpty(value)) return [undefined];
    if (tag === "materia-color-picker") return ["red"];
    if (tag === "materia-conditions-field") return [[{ condition: "state", entity: "switch.pump", state: "on" }]];
    if (tag === "materia-action-field" || field.kind === "ui_action") return [{ action: "toggle" }];
    return [{ entity: () => pickEntity(selector, hass), number: () => 5, icon: () => "mdi:fan", template: () => "{{ 1 }}", object: () => undefined }[field.kind]?.() ?? "Text"];
  };
  return values().filter((next) => next !== value).map((next) => () => send(field.above, "value-changed", { value: field.write ? field.write(next) : next }));
}
const isEmpty = (value) => Array.isArray(value) && !value.length;

/**
 * Each different set of fields that the editor can show: first with `config`,
 * then after each change of one field, and after each pair of changes that
 * brings new fields.
 */
export async function* layouts(tag, config, hass, depth = 2) {
  const seen = new Set();
  let edge = [config];
  for (let step = 0; step <= depth; step++) {
    const next = [];
    for (const from of edge) {
      const count = step === 0 ? 1 : changes(pagesOf(await openEditor(tag, from, hass)), hass).length;
      for (let i = 0; i < count; i++) {
        const editor = await openEditor(tag, from, hass);
        if (step) {
          changes(pagesOf(editor), hass)[i]();
          editor.setConfig(editor.saved.at(-1) ?? from);
        }
        const pages = pagesOf(editor);
        const look = JSON.stringify(pages.map((page) => page.fields.map((field) => [field.label, field.section, field.heading])));
        if (seen.has(look)) continue;
        seen.add(look);
        if (editor.saved.length || !step) next.push(editor._config);
        yield { pages, editor };
      }
    }
    edge = next;
  }
}
const changes = (pages, hass) => pages.flatMap((page) => page.fields.flatMap((field) => changesOf(field, hass)));

/** An editor with this config. `saved`: the configs that it saved. */
export async function openEditor(tag, config, hass) {
  localized = (await import("../../src/utils/i18n.js")).tr;
  const editor = new (customElements.get(tag))();
  editor.saved = [];
  editor.dispatchEvent = (event) => {
    if (event.type === "config-changed") editor.saved.push(event.detail.config);
    return true;
  };
  editor.hass = hass;
  editor.lovelace = { config: { views: [] } };
  editor.setConfig(structuredClone(config));
  return editor;
}
