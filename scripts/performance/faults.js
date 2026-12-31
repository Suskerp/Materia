// Faults that tests found in the past. Each one has a short script that fails
// when the fault occurs again. Add one for each fault that you repair.
//
// `lab` gives:
// - set(entity, state, attributes)  changes the made-up home
// - card(config)                    puts a card on the page
// - editor(config)                  opens an editor, and gives:
//   - config                        what it saves
//   - open(accepts)                 opens the first row of the list that `accepts` is true for
//   - last(tag)                     the innermost element with this tag
// - find(card, selector)            a part of a card
// - text(card, selector)            the text of a card or of a part
// - refuse(card)                    makes Home Assistant refuse its actions
// - calls                           the actions that the cards ran
// - wait(ms)
// A script returns the texts of what is wrong. It returns nothing when all is good.
const ALARM = { type: "custom:materia-alarm", entity: "alarm_control_panel.home" };
const zone = (n) => `binary_sensor.zone_${n}`;
const bypass = { bypass_action: { action: "perform-action", perform_action: "script.bypass", data: { zone: "{zone}" } } };
const none = { action: "none" };

export const FAULTS = {
  "alarm: a carbon monoxide detector is always active": async ({ set, card, text }) => {
    set(zone(1), "on", { device_class: "carbon_monoxide" });
    const alarm = await card({ ...ALARM, zones: [{ entity: zone(1) }] });
    return !/needs? attention/.test(text(alarm)) && "no warning";
  },
  "alarm: an armed panel can always be disarmed": async ({ set, card }) => {
    const faults = [];
    for (const state of ["armed_night", "disarming", "arming", "pending", "triggered"]) {
      set(ALARM.entity, state);
      const alarm = await card({ ...ALARM, modes: ["home", "away"] });
      if (!alarm._activeMode) faults.push(`not in ${state}`);
    }
    return faults.join(", ");
  },
  "alarm: a detector that is bypassed or does not answer is not OK": async ({ set, card, text }) => {
    set(zone(1), "off", { device_class: "smoke" });
    set(zone(2), "bypassed", { device_class: "smoke" });
    set(zone(3), "unavailable");
    const bypassed = await card({ ...ALARM, zones: [{ entity: zone(1) }, { entity: zone(2) }] });
    const silent = await card({ ...ALARM, show_unavailable: false, zones: [{ entity: zone(1) }, { entity: zone(3), safety: true }] });
    return [/OK/.test(text(bypassed)) && "bypassed", /OK/.test(text(silent)) && "does not answer"].filter(Boolean).join(", ");
  },
  "alarm: no Bypass without an action": async ({ set, card }) => {
    set("binary_sensor.zone1state", "on", { device_class: "door" });
    const alarm = await card({ ...ALARM, zones: [{ entity: "binary_sensor.zone1state" }], bypass_action: none });
    const other = await card({ ...ALARM, zones: [{ entity: "binary_sensor.zone1state" }], ...bypass });
    return [alarm._zones.some((z) => z.skippable) && "it offers Bypass", !other._zones.some((z) => z.skippable) && "no Bypass with an action"].filter(Boolean).join(", ");
  },
  "alarm: a refused action shows the real state": async ({ set, card, refuse, wait }) => {
    set(ALARM.entity, "armed_away");
    const alarm = await card(ALARM);
    refuse(alarm);
    alarm._holdMode = alarm._activeMode;
    alarm._commit();
    await wait(50);
    return alarm._pending && `still shows ${alarm._pending}`;
  },
  "alarm: zones that are jammed or closing are not ready": async ({ set, card }) => {
    set("lock.front", "jammed");
    set("cover.blind", "closing");
    const alarm = await card({ ...ALARM, zones: [{ entity: "lock.front" }, { entity: "cover.blind" }] });
    return alarm._zones.filter((z) => !z.open).map((z) => z.entity).join(", ");
  },
  "doorbell: Buzz without an action, and a lock that does not answer": async ({ set, card, find }) => {
    set("binary_sensor.motion", "on");
    set("lock.front", "unavailable");
    const bell = await card({ type: "custom:materia-doorbell", entity: "binary_sensor.motion", lock: "lock.front", buzz_action: none });
    return [find(bell, ".panel.buzz") && "shows Buzz", !find(bell, "materia-drag-confirm")?.disabled && "the slide works"].filter(Boolean).join(", ");
  },
  "climate: each step shows": async ({ card, find, text, calls }) => {
    const climate = await card({ type: "custom:materia-climate", entity: "climate.living" });
    const seen = [text(climate, ".temp")];
    for (let i = 0; i < 2; i++) {
      find(climate, ".btn:has(ha-icon[icon='mdi:plus'])").click();
      await climate.updateComplete;
      seen.push(text(climate, ".temp"));
    }
    return (new Set(seen).size < 3 || calls.length !== 2) && seen.join(", ");
  },
  "climate: two targets, no outdoor reading, a step of zero": async ({ set, card, find, text, calls }) => {
    set("climate.living", "heat_cool", { temperature: null, target_temp_low: 19, target_temp_high: 24 });
    set("sensor.temperature", "unavailable");
    const climate = await card({ type: "custom:materia-climate", entity: "climate.living", outdoor_temp_entity: "sensor.temperature", step: 0 });
    find(climate, ".btn:has(ha-icon[icon='mdi:plus'])")?.click();
    const { target_temp_low: low, target_temp_high: high } = calls[0]?.data ?? {};
    return [!/19.*24/.test(text(climate, ".temp")) && text(climate, ".temp"), /unavailable/.test(text(climate)) && "shows unavailable", (low !== 19.5 || high !== 24.5) && `sends ${low} and ${high}`].filter(Boolean).join(", ");
  },
  "weekly scheduler editor: the periods of a preset come back": async ({ editor, wait }) => {
    const periods = [{ from: "07:00", to: "09:00", temperature: 21 }];
    const page = await editor({ type: "custom:materia-weekly-scheduler", groups: [{ name: "Heating", members: [{ entity: "climate.living" }], schedule: "schedule.heating", presets: [{ name: "Day", periods }] }] });
    await page.open((list) => list.items[0].schedule);
    await page.open((list) => list.items[0].periods);
    for (const kind of ["helper", "card"]) {
      page.last("materia-item-fields")._setField("kind", kind);
      await wait(40);
    }
    return JSON.stringify(page.config.groups[0].presets[0].periods) !== JSON.stringify(periods) && JSON.stringify(page.config.groups[0].presets[0]);
  },
};
