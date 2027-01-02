import test from "node:test";
import assert from "node:assert/strict";

globalThis.window ??= globalThis;
await import("../src/cards/bars/editor.js");

test("a heading without text stays a heading", () => {
  const editor = new (customElements.get("materia-bars-editor"))();
  editor.dispatchEvent = (event) => editor.setConfig(event.detail.config);
  editor.hass = { language: "en", states: {} };
  editor.setConfig({ rows: [{ entity: "sensor.a" }, { heading: "Heading" }] });
  const list = () => {
    const { strings, values } = editor._renderExtra();
    return Object.fromEntries(strings.slice(0, -1).map((part, i) => [/\.?(\w[\w-]*)=$/.exec(part)?.[1], values[i]]));
  };
  const type = (heading) => {
    const { items, fromForm } = list();
    editor._setField("rows", [items[0], fromForm(items[1], { heading })]);
    return list().schema(list().items[1]).map((field) => field.name);
  };
  for (const text of ["", undefined, "Upstairs"]) assert.deepEqual(type(text), ["heading"], `after ${text}`);
  assert.deepEqual(editor._config.rows, [{ entity: "sensor.a" }, { heading: "Upstairs" }]);
  assert.equal(list().itemLabel({ heading: "" }, 1), "Heading");
});
