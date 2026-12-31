// The cards that the checks use. The checks also include each card of the card
// picker that has no case here. They use its picker example (`getStubConfig`),
// so a new card is always included.
// Add a case when the picker example does not show a part that takes time:
// - history
// - a forecast
// - a template
// - an animation
// - cards inside the card
const c = (type, config) => ({ type: `custom:materia-${type}`, ...config });
const choices = (...values) => values.map((value) => ({ label: value, value, icon: "mdi:fan" }));
const glance = (variant, entity, config) => c("glance-tile", { variant, entity, ...config });

const spark = glance("spark", "sensor.power", { max: 3000, show_delta: true });
const daily = c("forecast-daily", { entity: "weather.home" });
const climatePanel = c("climate-panel", { entity: "climate.living", show_modes: true });
const zones = [1, 2, 3, 4].map((n) => `binary_sensor.zone_${n}`);

export const cases = {
  "glance-tile percent": glance("percent", "sensor.humidity"),
  "glance-tile battery": glance("battery", "sensor.battery"),
  "glance-tile temperature": glance("temperature", "sensor.temperature"),
  "glance-tile power": glance("power", "sensor.power"),
  "glance-tile energy": glance("energy", "sensor.energy"),
  "glance-tile binary": glance("binary", "binary_sensor.motion"),
  "glance-tile plain": glance("plain", "sensor.power"),
  "glance-tile ring": glance("ring", "sensor.battery"),
  "glance-tile spark": spark,
  "glance-tile weekbars": glance("weekbars", "sensor.energy", { days: 7 }),
  "glance-tile detail": glance("detail", "sensor.energy", { days: 7, metrics: [{ entity: "sensor.power" }, { entity: "sensor.battery" }] }),
  "glance-tile forecast": glance("forecast", "sensor.solar_forecast", { actual_entity: "sensor.energy", show_y_axis: true }),
  "card light": c("card", { entity: "light.living" }),
  "card last changed": c("card", { entity: "sensor.power", show_last_changed: true }),
  "card templates": c("card", { name: "{{ 1 }}", subtitle: "{{ 2 }}", icon: "mdi:sofa", color: "{{ 'color' }}", entity: "switch.pump" }),
  "card energy": c("card", { variant: "energy", solar_entity: "sensor.power", grid_entity: "sensor.energy" }),
  "weather-glance": c("weather-glance", { entity: "weather.home", metrics: ["minmax", "wind", "humidity", "uv"] }),
  "weather-hero": c("weather-hero", { entity: "weather.home" }),
  "weather-tile": c("weather-tile", { entity: "weather.home" }),
  "weather-metric": c("weather-metric", { entity: "weather.home", metric: "humidity" }),
  "forecast-hourly": c("forecast-hourly", { entity: "weather.home" }),
  "forecast-daily": daily,
  "climate-panel": climatePanel,
  "media player": c("media", { entity: "media_player.den", variant: "player" }),
  "media-progress": c("media-progress", { entity: "media_player.den" }),
  "media-progress player": c("media-progress", { entity: "media_player.den", variant: "player" }),
  "volume knob": c("volume", { entity: "media_player.den", style: "knob" }),
  alarm: c("alarm", { entity: "alarm_control_panel.home", zones: zones.map((entity) => ({ entity })) }),
  attention: c("attention", {
    heading: "Needs attention",
    items: zones.map((entity) => ({ name: "Door", icon: "mdi:door", level: "warning", entity, conditions: [{ condition: "state", entity: "switch.pump", state: "on" }] })),
  }),
  bars: c("bars", { rows: [{ entity: "sensor.power" }, { entity: "sensor.energy" }] }),
  "bars templates": c("bars", {
    eyebrow: "{{ 1 }}", max: "{{ 'number' }}", ramp: [{ below: 50, color: "red" }, { color: "green" }],
    rows: [{ entity: "sensor.power", label: "{{ 2 }}" }, { entity: "sensor.battery" }],
  }),
  hero: c("hero", { entity: "switch.pump", title: "{{ 1 }}", value: "{{ 'number' }}", active_color: "{{ 'color' }}", active_color_on: "{{ 'color' }}" }),
  "bar-select": c("bar-select", { entity: "select.mode", options: ["Quiet", "Balanced", "Max"] }),
  "button-group": c("button-group", { entity: "select.mode", options: choices("Quiet", "Balanced", "Max") }),
  chips: c("chips", { entity: "input_select.scene", chips: choices("Day", "Evening", "Night") }),
  "select-hero": c("select-hero", { entity: "select.mode", options: choices("Quiet", "Balanced", "Max") }),
  list: c("list", { entities: ["sensor.temperature", "sensor.humidity", "sensor.battery"] }),
  lock: c("lock", { entity: "lock.front", gesture: "slide" }),
  humidifier: c("humidifier", { entity: "humidifier.dryer", humidity_entity: "sensor.humidity" }),
  "card vacuum": c("card", { entity: "vacuum.robot" }),
  "glance-tile vacuum": glance("vacuum", "vacuum.robot"),
  "vacuum-hero": c("vacuum-hero", { entity: "vacuum.robot" }),
  "weekly-scheduler": c("weekly-scheduler", { groups: [{ name: "Heating", members: [{ entity: "climate.living" }], schedule: "schedule.heating" }] }),
  room: c("room", { entity: "light.living", cards: [c("card", { entity: "light.kitchen" }), c("switch", { entity: "switch.fan" })] }),
  expander: c("expander", { entity: "automation.morning", cards: [c("switch", { entity: "switch.fan" }), spark] }),
  stack: c("stack", { cards: [c("switch", { entity: "switch.pump" }), daily] }),
  tabs: c("tabs", {
    items: [
      { label: "A", value: "a", cards: [spark, daily] },
      { label: "B", value: "b", cards: [climatePanel, c("switch", { entity: "switch.pump" })] },
    ],
  }),
};

const tall = c("hero", { entity: "light.living" });
const target = c("hero", { entity: "light.living", name: "Target" });
const long = [...Array(8).fill(tall), target];
const below = (card) => c("stack", { cards: [...Array(8).fill(tall), card] });

/** Cards with a card inside that is not in view. `open`: the rows that the user opens in the editor. */
export const PREVIEWS = {
  stack: { config: c("stack", { cards: long }), open: [8] },
  tabs: { config: c("tabs", { vertical: false, items: [{ label: "A", cards: long }, { label: "B", cards: long }] }), open: [1, 8] },
  "tabs in a stack": { config: below(c("tabs", { items: [{ label: "A", cards: [tall] }, { label: "B", card: target }] })), open: [8, 1, 0] },
  switcher: { config: c("switcher", { items: [{ name: "A", card: tall }, { name: "B", card: c("stack", { cards: long }) }] }), open: [1, "card", 8] },
  expander: { config: below(c("expander", { name: "A", cards: [tall, target] })), open: [8, 1] },
  room: { config: below(c("room", { entity: "light.living", cards: [tall, target] })), open: [8, 1] },
  hero: { config: below({ ...tall, cards: [target] }), open: [8, 0] },
  "art-scope": { config: c("art-scope", { entity: "media_player.den", cards: long }), open: [8] },
  "panel-host": { config: c("panel-host", { cards: [tall], panels: { a: { cards: long } } }), open: ["a", 8] },
  "panel-host sheet": { config: c("panel-host", { mode: "sheet", cards: [tall], panels: { a: { card: c("stack", { cards: long }) } } }), open: ["a", 0, 8] },
};

/** Cases that may fail a check, with the reason. */
export const ALLOWED = {
  "no-layout-read": {
    "media-progress player": "reads the width of its bar once, because the observer can miss the last size",
    "art-scope (picker example)": "holds a media-progress player",
  },
};

/** Elements that must get every hass, with the reason. The cards inside them must still skip. */
export const HOSTS = {
  "materia-tabs": "gives hass to its cards",
  "materia-room": "gives hass to its cards",
  "materia-expander": "gives hass to its cards",
  "materia-stack": "gives hass to its cards",
  "materia-switcher": "gives hass to its cards",
  "materia-art-scope": "gives hass to its cards",
  "materia-panel-host": "gives hass to its cards",
  "materia-carousel": "gives hass to its cards",
  "materia-climate-panel": "gives hass to the cards of its sections",
  "materia-hero": "gives hass to the cards inside",
  "materia-attention": "its conditions can use every entity",
};
