/** Opens a visual editor without a browser, and reads the fields that a user sees. */
import { HTMLElement } from "@lit-labs/ssr-dom-shim";
import { tree } from "./card.js";

globalThis.HTMLElement ??= HTMLElement;
window.customCards ??= [];
window.loadCardHelpers ??= () => new Promise(() => {});

/** Controls with one label. Their inside is not a part of the editor. */
const CONTROLS = ["ha-selector", "ha-form", "materia-choice-field", "materia-tone-field", "materia-color-picker", "materia-conditions-field", "materia-action-field", "materia-draft-text"];

/** The fields of one editor config, as pages: the editor itself, and a page for the open item of each list. */
export function pagesOf(editor) {
  const pages = [];
  const read = (name, template) => {
    const page = { name, fields: [] };
    pages.push(page);
    collect(page, tree(template), { above: [], section: "", heading: "" });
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
      } else if (CONTROLS.includes(tag)) add(fieldOf(props.selector, props.label ?? attrs.label, { tag, options: props.options, value: props.value, named: !!props.name }));
      else if (tag === "ha-expansion-panel") collect(page, child, { above, section: props.header, heading: "" });
      else if (tag.startsWith("materia-") && customElements.get(tag)) component(page, child, { ...place, above });
      else collect(page, child, tag === "div" && attrs.class === "section-body" ? place : { ...place, above });
    }
  }

  /** A part of Materia inside the editor. */
  function component(page, node, place) {
    const element = new (customElements.get(node.tag))();
    for (const [name, value] of Object.entries(node.attrs)) element[name] = value === "" ? true : value;
    Object.assign(element, node.props);
    element.dispatchEvent = (event) => {
      if (event.detail) send(place.above, event.type, event.detail);
      return true;
    };
    element.willUpdate?.(new Map(Object.keys(node.props).map((name) => [name])));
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
          read(`${page.name} > ${element.openName}`, [element.renderOpen()].flat());
        });
        element._open = null;
      }
      return;
    }
    collect(page, tree(element.render()), place);
  }

  const say = (text) => localized(text, editor.hass);
  read("editor", editor.render());
  return pages;
}
let localized = (text) => text;

function fieldOf(selector, label, more) {
  const kind = selector ? Object.keys(selector)[0] : more.tag;
  const options = (more.options ?? selector?.select?.options)?.map((option) => (typeof option === "string" ? { value: option, label: option } : option));
  return { ...more, kind, label, selector, options };
}

/** Sends an event from the last node of `above` up, as the browser does. */
export function send(above, type, detail) {
  let stopped = false;
  const event = { type, detail, stopPropagation: () => (stopped = true), preventDefault() {}, composedPath: () => [], target: null, currentTarget: null };
  for (const node of [...above].reverse()) {
    node.on[type]?.(event);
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
