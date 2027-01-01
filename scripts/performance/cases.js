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
  "glance-tile upright": glance("upright", "sensor.battery"),
  "glance-tile own colors": glance("upright", "sensor.temperature", { colors: "own", ramp: [{ below: 50, color: "blue" }, { color: "red" }] }),
  "glance-tile ladder": glance("ladder", "sensor.power"),
  "glance-tile corner icon": glance("plain", "sensor.energy", { corner_icon: "mdi:lightning-bolt" }),
  "glance-tile binary": glance("binary", "binary_sensor.motion"),
  "glance-tile plain": glance("plain", "sensor.power"),
  "glance-tile ring": glance("ring", "sensor.battery"),
  "glance-tile parts": glance("ring", "sensor.energy", { name: "Energy", entities: [{ entity: "sensor.energy", name: "Sun", minus: "sensor.heat_meter" }, { entity: "sensor.heat_meter", name: "Grid" }], share_of: ["sensor.energy"], center_label: "Own" }),
  "glance-tile lines": glance("lines", undefined, { name: "Power", entities: [{ entity: "sensor.power", name: "Roof" }, "sensor.heat_pump", "sensor.gone"] }),
  "glance-tile columns": glance("columns", undefined, { entities: ["sensor.power", "sensor.heat_pump"], stacked: true, from: "36 hours" }),
  "glance-tile timeline": glance("timeline", "binary_sensor.motion", { entities: ["binary_sensor.motion", { entity: "climate.living", attribute: "hvac_action", states: [{ state: "heating" }] }] }),
  "glance-tile small lines": glance("spark", undefined, { entities: ["sensor.power", "sensor.heat_pump"] }),
  "glance-tile spark": spark,
  "glance-tile weekbars": glance("weekbars", "sensor.energy", { from: "6 days", whole: true }),
  "glance-tile detail": glance("detail", "sensor.energy", { days: 7, metrics: [{ entity: "sensor.power" }, { entity: "sensor.battery" }] }),
  "glance-tile weather forecast": glance("forecast", "weather.home", { forecast_key: "dew_point", compare_entity: "sensor.temperature" }),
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
  "volume arc": c("volume", { entity: "media_player.den", style: "arc" }),
  "volume tap": c("volume", { entity: "media_player.den", style: "tap" }),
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
  "stack joined": c("stack", { joined: true, columns: 2, cards: [glance("binary", "binary_sensor.motion"), glance("percent", "sensor.humidity"), c("card", { entity: "light.living" })] }),
  "stack grid": c("stack", { columns: 2, cards: [glance("binary", "binary_sensor.motion"), c("card", { entity: "light.living" }), c("switch", { entity: "switch.pump" })] }),
  tabs: c("tabs", {
    items: [
      { label: "A", value: "a", cards: [spark, daily] },
      { label: "B", value: "b", cards: [climatePanel, c("switch", { entity: "switch.pump" })] },
    ],
  }),
};

/** More configs for the check `options-work`: here an option shows that has no effect in the cases above. */
export const OPTION_CASES = {
  "bars in kW": c("bars", { rows: [{ entity: "sensor.heat_pump" }] }),
  "glance-tile with a total": glance("weekbars", "sensor.energy", { caption: "{summary_delta} kWh" }),
  "glance-tile in Wh": glance("plain", "sensor.heat_meter", { auto_unit: true }),
  "glance-tile track parts": glance("bar", "sensor.power", { entities: ["sensor.power", "sensor.heat_pump"] }),
  "glance-tile with an older look": glance("battery", "sensor.battery"),
  "chips with more choices": c("chips", { entity: "input_text.days", multi_select: true, chips: choices("Mon", "Tue", "Wed") }),
  "button on": c("button", { icon: "mdi:fan", label: "Fan", entity: "switch.pump" }),
  "split-button on": c("split-button", { icon: "mdi:fan", label: "Fan", entity: "switch.pump", menu: choices("Quiet", "Max") }),
  "vacuum-hero docked": c("vacuum-hero", { entity: "vacuum.docked" }),
  "climate off step": c("climate", { entity: "climate.living", step: 0.5 }),
  "weather-metric dew": c("weather-metric", { entity: "weather.home", metric: "humidity", dew_entity: "sensor.temperature" }),
  "alarm with a silent zone": c("alarm", { entity: "alarm_control_panel.home", zones: [{ entity: "binary_sensor.zone_1" }, { entity: "binary_sensor.gone" }] }),
  "time-input date": c("time-input", { entity: "input_datetime.later" }),
  "media radio": c("media", { entity: "media_player.radio", variant: "player" }),
  "alerts of each level": c("alerts", { entity: "sensor.more_warnings", max: 5 }),
  "lock with a button to open": c("lock", { entity: "lock.front", gesture: "slide", open_action: { action: "perform-action", perform_action: "lock.open" } }),
  "level slider": c("level", { entity: "number.level" }),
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

const button = c("button", { icon: "mdi:play" });
const room = c("room", { entity: "light.living", cards: [button] });
const expander = c("expander", { name: "A", cards: [button] });

/** Cards that the user opens in the preview. `tap`: what the user taps, and which one. `more`: the
 *  config with another card inside, which must also open the card. */
export const OPENED = {
  room: { config: room, tap: [".unfold"], more: { ...room, cards: [button, button] } },
  "room in an expander": { config: { ...expander, cards: [button, room] }, tap: [".unfold"], more: { ...expander, cards: [button, { ...room, cards: [button, button] }] } },
  "second room in a stack": { config: c("stack", { cards: [room, room] }), tap: [".unfold", 1] },
  "expander that closes": { config: expander, tap: [".disclosure"] },
  "expander in a stack": { config: c("stack", { cards: [expander] }), tap: [".disclosure"], more: c("stack", { cards: [{ ...expander, cards: [button, button] }] }) },
  "climate-panel": { config: c("climate-panel", { entity: "climate.living", sections: [{ title: "A", cards: [button] }, { title: "B", cards: [button] }] }), tap: [".acc-bar", 1] },
  tabs: { config: c("tabs", { items: [{ label: "A", cards: [button] }, { label: "B", cards: [button] }] }), tap: [".tab", 1] },
  "tabs with a template": { config: c("tabs", { selected: "{{ 'A' }}", items: [{ label: "A", cards: [button] }, { label: "B", cards: [button] }] }), tap: [".tab", 1] },
  switcher: { config: c("switcher", { items: [{ name: "A", card: button }, { name: "B", card: room }] }), tap: [".ztabs button", 1] },
  "panel-host": { config: c("panel-host", { panels: { a: { heading: "A", cards: [room] } }, cards: [{ ...button, tap_action: { action: "materia-panel", panel: "a" } }] }), tap: ["button"] },
  alarm: { config: c("alarm", { entity: "alarm_control_panel.home", zones: [{ entity: "binary_sensor.zone_1" }] }), tap: [".summary"] },
  attention: { config: c("attention", { card: button, items: [{ name: "Door", conditions: [{ condition: "state", entity: "switch.pump", state: "on" }] }] }), tap: [".strip"] },
  alerts: { config: c("alerts", { entity: "sensor.warnings" }), tap: [".alert"] },
  "forecast-daily": { config: c("forecast-daily", { entity: "weather.home" }), tap: [".pill", 2] },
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
