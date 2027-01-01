// A made-up home, and the parts of Home Assistant that the cards need.
const START = Date.now();
const DAY = 86_400_000;

export const states = {};
function add(entity_id, state, attributes = {}) {
  const at = new Date(START - 600_000).toISOString();
  states[entity_id] = {
    entity_id,
    state: String(state),
    attributes: { friendly_name: entity_id.split(".")[1].replaceAll("_", " "), ...attributes },
    last_changed: at,
    last_updated: at,
    context: { id: "1", parent_id: null, user_id: null },
  };
}

add("light.living", "on", { brightness: 160, supported_color_modes: ["brightness"], color_mode: "brightness" });
add("light.kitchen", "off", { supported_color_modes: ["brightness"] });
add("switch.pump", "on");
add("switch.fan", "off");
add("input_boolean.guest", "on");
add("automation.morning", "on");
add("script.clean", "off");
add("scene.evening", "2026-01-01T00:00:00+00:00");
add("cover.blind", "open", { current_position: 60, supported_features: 15 });
add("climate.living", "heat", {
  temperature: 21, current_temperature: 19.5, hvac_modes: ["off", "heat", "auto"], hvac_action: "heating",
  min_temp: 7, max_temp: 30, target_temp_step: 0.5, preset_modes: ["home", "away"], preset_mode: "home", supported_features: 17,
});
add("humidifier.dryer", "on", {
  humidity: 50, current_humidity: 58, min_humidity: 30, max_humidity: 80, available_modes: ["auto", "night"], mode: "auto", device_class: "dehumidifier",
});
add("weather.home", "partlycloudy", {
  temperature: 18, humidity: 64, pressure: 1012, wind_speed: 14, wind_bearing: 220, uv_index: 4,
  temperature_unit: "°C", wind_speed_unit: "km/h", supported_features: 3,
});
add("sensor.humidity", 58, { unit_of_measurement: "%", device_class: "humidity", state_class: "measurement" });
add("sensor.battery", 76, { unit_of_measurement: "%", device_class: "battery" });
add("sensor.temperature", 20.4, { unit_of_measurement: "°C", device_class: "temperature" });
add("sensor.power", 820, { unit_of_measurement: "W", device_class: "power", state_class: "measurement" });
add("sensor.energy", 1432.5, { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing" });
add("sensor.solar_forecast", 14.2, {
  unit_of_measurement: "kWh",
  forecast: Array.from({ length: 48 }, (_, i) => {
    const day = new Date(START).setHours(0, 0, 0, 0);
    return { datetime: new Date(day + i * 3_600_000).toISOString(), value: Math.max(0, 3 * Math.sin((((i % 24) - 6) / 12) * Math.PI)) };
  }),
});
add("binary_sensor.motion", "on", { device_class: "motion" });
for (let i = 1; i <= 4; i++) add(`binary_sensor.zone_${i}`, "off", { device_class: "door" });
add("vacuum.robot", "cleaning", { battery_level: 70, fan_speed: "balanced", fan_speed_list: ["quiet", "balanced", "max"], supported_features: 16383 });
add("media_player.den", "playing", {
  media_title: "A track title that is too long for its line", media_artist: "Artist", media_duration: 260, media_position: 30,
  media_position_updated_at: new Date(START).toISOString(), volume_level: 0.4, source: "Radio", source_list: ["Radio", "TV"],
  supported_features: 4127295, shuffle: false, repeat: "off",
});
add("select.mode", "Balanced", { options: ["Quiet", "Balanced", "Max"] });
add("input_select.scene", "Day", { options: ["Day", "Evening", "Night"] });
add("lock.front", "locked");
add("alarm_control_panel.home", "disarmed", { supported_features: 3, code_arm_required: false });
add("input_datetime.wake", "2026-01-01 07:30:00", { has_time: true, has_date: true });
add("input_datetime.start", "07:30:00", { has_time: true, has_date: false });
add("schedule.heating", "on");
add("number.level", 40, { min: 0, max: 100, step: 1 });
add("sensor.warnings", 1, { warnings: [{ friendly_name: "Wind", level: 1, starts_at: new Date(START).toISOString(), ends_at: new Date(START + DAY).toISOString() }] });
add("camera.door", "idle", { entity_picture: "" });
add("event.bell", new Date(START - DAY).toISOString(), { event_types: ["ring"], device_class: "doorbell" });

// Values that make an option visible.
add("sensor.heat_pump", 2400, { unit_of_measurement: "W", device_class: "power", state_class: "measurement" });
add("sensor.heat_meter", 0.4, { unit_of_measurement: "kWh", device_class: "energy", state_class: "total_increasing" });
add("input_text.days", "Mon,Wed");
add("input_datetime.later", "2099-01-01 07:30:00", { has_time: true, has_date: true });
add("media_player.radio", "playing", { media_title: "Station", media_artist: "Song", live: true, app_name: "Radio app", entity_picture: "data:image/gif;base64,R0lGODlhAQABAAAAACw=", volume_level: 0.4, supported_features: 4127295 });
add("sensor.more_warnings", 3, {
  warnings: [1, 2, 3].map((level, day) => ({ friendly_name: `Wind ${level}`, level, starts_at: new Date(START + day * DAY).toISOString(), ends_at: new Date(START + (day + 1) * DAY).toISOString() })),
});
add("vacuum.docked", "docked", { battery_level: 100, fan_speed: "balanced", fan_speed_list: ["quiet", "balanced", "max"], supported_features: 16383 });

add("sensor.full", 100, { unit_of_measurement: "%" });

/** No card uses this entity. It is the last one, so the picker examples do not find it. */
export const UNUSED = "sensor.not_used";
add(UNUSED, 0);

/** Change one entity. `mark` makes the new state object different. */
export function change(id, mark, state = states[id].state) {
  const at = new Date(START + mark * 1000).toISOString();
  states[id] = { ...states[id], state: String(state), attributes: { ...states[id].attributes, mark }, last_updated: at, last_changed: at };
}

/** What the connection did, and `fail` to make it refuse each request. */
export const connection = {
  fail: false,
  /** Set by `slow()`: each answer waits for this promise. */
  held: null,
  requests: [],
  subscriptions: new Map(),
  next: 1,
  async subscribeMessage(callback, message) {
    this.requests.push(message);
    if (this.fail) throw { code: "not_found", message: "Refused by the check" };
    const id = this.next++;
    this.subscriptions.set(id, message);
    Promise.resolve(this.held).then(() => {
      if (!this.subscriptions.has(id)) return;
      if (message.type === "render_template") callback({ result: message.template.includes("color") ? "rgb(10, 90, 160)" : message.template.includes("number") ? 2000 : "Text" });
      if (message.type === "weather/subscribe_forecast") callback({ type: message.forecast_type, forecast: forecast(message.forecast_type) });
    });
    return async () => void this.subscriptions.delete(id);
  },
  async subscribeEvents(callback, type) {
    return this.subscribeMessage(callback, { type: "subscribe_events", event_type: type });
  },
  async sendMessagePromise(message) {
    this.requests.push(message);
    if (this.fail) throw { code: "timeout", message: "Refused by the check" };
    await this.held;
    if (message.type === "history/history_during_period") return history(message);
    if (message.type === "lovelace/config") return { views: [{ cards: [{ type: "custom:materia-vacuum-hero", entity: "vacuum.robot" }] }] };
    if (message.type === "schedule/list") return [];
    if (message.type === "roommind/rooms/list") return { rooms: {} };
    return {};
  },
  /** Makes each answer wait. The result is a function that gives the answers. */
  slow() {
    let release;
    this.held = new Promise((done) => (release = done));
    return () => {
      this.held = null;
      release();
    };
  },
  addEventListener() {},
  removeEventListener() {},
};

function forecast(type) {
  const step = type === "hourly" ? 3_600_000 : DAY;
  return Array.from({ length: type === "hourly" ? 48 : 7 }, (_, i) => ({
    datetime: new Date(START + i * step).toISOString(),
    condition: ["sunny", "rainy", "cloudy", "partlycloudy"][i % 4],
    temperature: 18 + (i % 6), templow: 9, precipitation: i % 3, precipitation_probability: 30, wind_speed: 12, humidity: 60, uv_index: 4,
  }));
}

function history({ start_time, end_time, entity_ids }) {
  const from = Date.parse(start_time);
  const to = end_time ? Date.parse(end_time) : START;
  const rows = Math.floor((to - from) / 600_000);
  return Object.fromEntries(entity_ids.map((id) => [
    id,
    Array.from({ length: rows }, (_, i) => ({ s: String(((i * 7) % 100) + i * 0.01), lu: (from + i * 600_000) / 1000 })),
  ]));
}

const base = {
  connection,
  user: { id: "1", name: "User", is_admin: true },
  language: "en",
  selectedLanguage: "en",
  locale: { language: "en", number_format: "language", time_format: "24", first_weekday: "monday" },
  config: { unit_system: { temperature: "°C", length: "km" }, time_zone: "UTC", version: "2026.12.0", latitude: 50, longitude: 4 },
  themes: { darkMode: false, themes: {} },
  entities: {},
  devices: {},
  areas: {},
  services: {},
  callWS: (message) => connection.sendMessagePromise(message),
  callService: async () => ({}),
  callApi: async () => ({}),
  localize: (key) => key.split(".").pop(),
  hassUrl: (url) => url,
  formatEntityState: ({ state, attributes }) => [state, attributes.unit_of_measurement].filter(Boolean).join(" "),
  formatEntityAttributeValue: ({ attributes }, name) => String(attributes[name]),
  formatEntityAttributeName: (_, name) => name,
  formatEntityName: ({ attributes }) => attributes.friendly_name,
};

/** A new hass object, as Home Assistant makes one for each state change. */
export const newHass = () => ({ ...base, states: { ...states } });
