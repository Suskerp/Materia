import test from "node:test";
import assert from "node:assert/strict";
import { DEFAULT_PRIORITY } from "../src/cards/weather-glance/defaults.js";
import { freeTypes, listValues, typeOf, valueForm, valueFromForm, withValues } from "../src/cards/weather-glance/values.js";

/** The order of the card when all values have the same level. */
function cardOrder(config) {
  const order = config.priority ?? DEFAULT_PRIORITY;
  const weight = (type) => (order.includes(type) ? (order.length - order.indexOf(type)) / (order.length + 1) : 0);
  const entries = config.metrics.filter((entry) => typeOf(entry) !== "condition");
  return config.sort_by_severity ? entries.sort((a, b) => weight(typeOf(b)) - weight(typeOf(a))) : entries;
}

const metrics = ["minmax", "aqi", "wind", "pollen", "precipitation"];

test("the list has the order of the card", () => {
  for (const config of [
    { metrics },
    { metrics, sort_by_severity: true },
    { metrics, sort_by_severity: true, priority: ["wind", "aqi"] },
    { metrics, sort_by_severity: true, priority: [] },
    { metrics, priority: ["wind"] },
  ]) assert.deepEqual(listValues(config), cardOrder({ ...config, metrics: [...metrics] }));
  assert.deepEqual(listValues({}), ["minmax"]);
  assert.deepEqual(listValues({ metrics: [] }), []);
});

test("a change saves the order for both choices", () => {
  const list = ["pollen", "minmax", "aqi"];
  const worst = withValues({ metrics, sort_by_severity: true, priority: ["aqi"] }, list);
  assert.deepEqual(worst, { metrics: list, sort_by_severity: true, priority: list });
  assert.deepEqual(cardOrder({ ...worst, metrics: [...list] }), list);
  assert.deepEqual(withValues(worst, listValues(worst), false), { metrics: list });
  assert.deepEqual(withValues({ metrics }, []), { metrics: [] });
});

test("the condition, objects and sensors stay in the config", () => {
  const a = { type: "sensor", entity: "sensor.a" };
  const b = { type: "sensor", entity: "sensor.b", severity: 2 };
  const config = { metrics: ["condition", "wind", a], sort_by_severity: true };
  const next = withValues(config, [a, "wind", b, "wind"]);
  assert.deepEqual(next.metrics, ["condition", a, "wind", b]);
  assert.deepEqual(listValues(next), [a, "wind", b]);
});

test("each value is offered once, and a sensor always", () => {
  assert.ok(!freeTypes(["wind"]).includes("wind"));
  assert.ok(freeTypes(["wind"], "wind").includes("wind"));
  assert.ok(freeTypes([{ type: "sensor" }]).includes("sensor"));
});

test("the sensors of pollen and air quality stay options of the card", () => {
  const config = { pollen_entities: ["sensor.grass"], aqi_entity: "sensor.aqi" };
  assert.deepEqual(valueForm("pollen", config), { type: "pollen", entities: ["sensor.grass"] });
  assert.deepEqual(valueFromForm("pollen", valueForm("pollen", config), config), { entry: "pollen", set: {} });
  assert.deepEqual(valueFromForm("pollen", { type: "pollen", entities: ["sensor.birch"] }, config), { entry: "pollen", set: { pollen_entities: ["sensor.birch"] } });
  assert.deepEqual(valueFromForm("aqi", { type: "aqi", entity: undefined }, config), { entry: "aqi", set: { aqi_entity: undefined } });
  const own = { type: "aqi", entity: "sensor.other" };
  assert.deepEqual(valueFromForm(own, { ...own, icon: "mdi:leaf" }, config), { entry: { ...own, icon: "mdi:leaf" }, set: {} });
});

test("a value without own settings is saved as a name", () => {
  assert.deepEqual(valueFromForm({ type: "wind", icon: "mdi:fan" }, { type: "wind", icon: "" }, {}).entry, "wind");
  assert.deepEqual(valueFromForm({ type: "sensor", entity: "sensor.a" }, { type: "uv", entity: "sensor.a" }, {}).entry, "uv");
});
