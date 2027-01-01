/**
 * Shared runtime translation table — English and Belgian Dutch — for every
 * card and primitive's hardcoded UI text.
 *
 * THE MECHANISM: a flat `{ en, nl }` table keyed by short identifiers, looked
 * up through `t(key, hassOrLang, vars)`. This generalises the pattern
 * `explanations.js` already used for vacuum consumable/error text (see that
 * file — it now calls `pickLocalized` from here instead of keeping its own
 * copy), so the whole codebase has ONE i18n mechanism, not two.
 *
 * LANGUAGE SOURCE: Home Assistant's own setting always wins. A card passes
 * `this.hass` (preferred — reads `hass.locale.language`) or, for a primitive
 * that has no `hass` of its own (materia-calendar takes a plain `locale`
 * string instead), the raw language string it was handed. `navigator.language`
 * is NEVER read here — an unrecognised or missing language falls back to
 * English rather than guessing at the browser's setting, because the whole
 * point is that HA's language is the one that must win.
 *
 * HA reports the bare tag "nl" for a Dutch-language install (not "nl-BE"),
 * so Belgian Dutch is written under the "nl" key; anything else — including
 * an absent locale — falls back to "en".
 *
 * EVERY ENTRY HERE IS A DEFAULT. Every card that reads one of these keys does
 * so as `this.config.some_option ?? t("key", this.hass)` — an explicitly
 * configured string always wins, exactly as it did before these strings had
 * a translation.
 */

export const STRINGS = {
  /* ---- shared across many cards ------------------------------------ */
  unavailable: { en: "Unavailable", nl: "Niet beschikbaar" },
  yesterday: { en: "Yesterday", nl: "Gisteren" },
  gt_minutes: { en: "{m} min", nl: "{m} min" },
  gt_hours: { en: "{h} h", nl: "{h} u" },
  gt_hours_minutes: { en: "{h} h {m}", nl: "{h} u {m}" },
  energy: { en: "Energy", nl: "Energie" },
  energy_solar: { en: "solar", nl: "zon" },
  energy_battery: { en: "battery", nl: "batterij" },
  energy_grid: { en: "grid", nl: "net" },
  energy_on: { en: "On {sources}", nl: "Op {sources}" },
  energy_car: { en: "Charging car", nl: "Auto laadt" },
  energy_car_on: { en: "Charging car · on {sources}", nl: "Auto laadt · op {sources}" },
  energy_idle: { en: "Idle", nl: "Stand-by" },
  energy_from_grid: { en: "From grid {power}", nl: "Van net {power}" },
  energy_to_grid: { en: "To grid {power}", nl: "Naar net {power}" },
  energy_grid_zero: { en: "Grid {power}", nl: "Net {power}" },
  editors_reload: { en: "Materia was updated. Reload the page (on a phone: pull down to refresh) to edit this card.", nl: "Materia werd bijgewerkt. Herlaad de pagina (op een telefoon: omlaag trekken) om deze kaart te bewerken." },
  cancel: { en: "Cancel", nl: "Annuleren" },
  confirm: { en: "Confirm", nl: "Bevestigen" },
  reset: { en: "Reset", nl: "Resetten" },
  entity_not_found: { en: "Entity not found", nl: "Entiteit niet gevonden" },
  entity_not_found_with_id: { en: "Entity not found: {entity}", nl: "Entiteit niet gevonden: {entity}" },

  /* ---- e_ keys a card renders too (aria labels, state words) ----------
     Every other editor-only e_ / ed_ / f_ key lives in i18n-editor.js, in
     the lazy editors chunk; a card must never read one from there. */
  e_options: { en: "Options", nl: "Opties" },
  more_options: { en: "More options", nl: "Meer opties" },
  menu_more: { en: "Menu", nl: "Menu" },
  e_disabled: { en: "Disabled", nl: "Uitgeschakeld" },
  e_sections: { en: "Sections", nl: "Secties" },
  sched_stub_name: { en: "Start cleaning", nl: "Start met poetsen" },
  e_x_options: { en: "{x} options", nl: "{x}: opties" },
  e_prev_month: { en: "Previous month", nl: "Vorige maand" },
  e_next_month: { en: "Next month", nl: "Volgende maand" },

  /* ---- generic domain states (materia-card / materia-room) --------- */
  state_on: { en: "On", nl: "Aan" },
  state_off: { en: "Off", nl: "Uit" },
  state_open: { en: "Open", nl: "Open" },
  state_closed: { en: "Closed", nl: "Dicht" },
  state_locked: { en: "Locked", nl: "Op slot" },
  state_unlocked: { en: "Unlocked", nl: "Open" },
  state_locking: { en: "Locking", nl: "Gaat op slot" },
  state_unlocking: { en: "Unlocking", nl: "Gaat open" },
  state_jammed: { en: "Jammed", nl: "Vastgelopen" },

  /* ---- materia-humidifier ------------------------------------------ */
  humidifier_name: { en: "Humidifier", nl: "Luchtbevochtiger" },
  humidifier_current_value: { en: "Current {value}%", nl: "Nu {value}%" },
  humidifier_turn_on: { en: "Turn humidifier on", nl: "Luchtbevochtiger aanzetten" },
  humidifier_turn_off: { en: "Turn humidifier off", nl: "Luchtbevochtiger uitzetten" },
  humidifier_increase: { en: "Increase target humidity", nl: "Doelvochtigheid verhogen" },
  humidifier_decrease: { en: "Decrease target humidity", nl: "Doelvochtigheid verlagen" },
  humidifier_modes: { en: "Humidifier modes", nl: "Luchtbevochtigingsmodi" },
  humidifier_action_humidifying: { en: "Humidifying", nl: "Bevochtigt" },
  humidifier_action_drying: { en: "Dehumidifying", nl: "Ontvochtigt" },
  humidifier_action_idle: { en: "Idle", nl: "Stand-by" },
  humidifier_action_off: { en: "Off", nl: "Uit" },
  humidifier_mode_auto: { en: "Auto", nl: "Auto" },
  humidifier_mode_away: { en: "Away", nl: "Afwezig" },
  humidifier_mode_baby: { en: "Baby", nl: "Baby" },
  humidifier_mode_boost: { en: "Boost", nl: "Boost" },
  humidifier_mode_comfort: { en: "Comfort", nl: "Comfort" },
  humidifier_mode_eco: { en: "Eco", nl: "Eco" },
  humidifier_mode_home: { en: "Home", nl: "Thuis" },
  humidifier_mode_laundry: { en: "Laundry", nl: "Was" },
  humidifier_mode_normal: { en: "Normal", nl: "Normaal" },
  humidifier_mode_night: { en: "Night", nl: "Nacht" },
  humidifier_mode_continuous: { en: "Nonstop", nl: "Continu" },
  humidifier_mode_sleep: { en: "Sleep", nl: "Slapen" },

  /* ---- materia-badge ------------------------------------------------- */
  badge_hold_hint: { en: "hold, don't tap", nl: "even vasthouden" },

  /* ---- materia-vacuum-hero ------------------------------------------- */
  vh_min_left: { en: "about {mins} min left", nl: "nog zo'n {mins} min" },
  vh_drying: { en: "Drying the mop", nl: "De mop droogt" },
  just_now: { en: "just now", nl: "zojuist" },
  vh_last_cleaned: { en: "Last cleaned {rel} ago", nl: "Laatst gepoetst {rel} geleden" },
  vh_docked: { en: "Docked", nl: "In het dokstation" },
  unit_min: { en: "{n} min", nl: "{n} min" },
  unit_hours: { en: "{n} h", nl: "{n} u" },
  unit_days: { en: "{n} d", nl: "{n} d" },

  /* ---- materia-lock -------------------------------------------------- */
  lock_slide_to_unlock: { en: "Slide to unlock", nl: "Schuif om te openen" },
  lock_slide_to_lock: { en: "Slide to lock", nl: "Schuif om op slot te doen" },
  lock_hold_to_unlock: { en: "Hold to unlock", nl: "Houd ingedrukt om te openen" },
  lock_hold_to_lock: { en: "Hold to lock", nl: "Houd ingedrukt om op slot te doen" },
  lock_jammed_hint: { en: "Jammed: check the door", nl: "Vastgelopen: controleer de deur" },
  lock_locking: { en: "Locking…", nl: "Gaat op slot…" },
  lock_unlocking: { en: "Unlocking…", nl: "Gaat open…" },
  lock_demo_note: { en: "Demo · no entity", nl: "Demo · geen entiteit" },
  lock_hold_to_open: { en: "Hold to open", nl: "Houd vast om te openen" },

  /* ---- materia-climate-panel ----------------------------------------- */
  cp_currently: { en: "Now", nl: "Nu" },
  cp_window_open: { en: "Window open", nl: "Raam open" },
  cp_target_temperature: { en: "Target temperature", nl: "Doeltemperatuur" },
  cp_target_humidity: { en: "Target humidity", nl: "Doelvochtigheid" },
  cp_target_low: { en: "Lowest temperature", nl: "Laagste temperatuur" },
  cp_target_high: { en: "Highest temperature", nl: "Hoogste temperatuur" },
  cp_action_heating: { en: "Heating", nl: "Verwarmt" },
  cp_action_preheating: { en: "Preheating", nl: "Warmt voor" },
  cp_action_cooling: { en: "Cooling", nl: "Koelt" },
  cp_action_drying: { en: "Drying", nl: "Droogt" },
  cp_action_humidifying: { en: "Humidifying", nl: "Bevochtigt" },
  cp_action_defrosting: { en: "Defrosting", nl: "Ontdooit" },
  cp_action_fan: { en: "Fan only", nl: "Ventileert" },
  cp_action_idle: { en: "Idle", nl: "In rust" },
  cp_action_off: { en: "Off", nl: "Uit" },
  cp_increase: { en: "Increase target temperature", nl: "Doeltemperatuur verhogen" },
  cp_decrease: { en: "Decrease target temperature", nl: "Doeltemperatuur verlagen" },
  cp_all_on: { en: "All on", nl: "Alles aan" },
  cp_all_off: { en: "All off", nl: "Alles uit" },
  cp_on: { en: "{names} on", nl: "{names} aan" },
  cp_tank: { en: "Water tank", nl: "Watertank" },
  cp_tank_not_full: { en: "Not full", nl: "Niet vol" },
  cp_tank_empty: { en: "Empty the tank", nl: "Leeg de tank" },
  cp_tank_stopped: { en: "The dehumidifier has stopped", nl: "De ontvochtiger is gestopt" },
  cp_tank_stopped_device: { en: "The device has stopped", nl: "Het apparaat is gestopt" },
  cp_mode: { en: "Mode", nl: "Modus" },
  cp_modes: { en: "Modes", nl: "Modi" },
  cp_tank_emptied: { en: "Emptied", nl: "Geleegd" },
  cp_tank_full: { en: "Tank full", nl: "Tank vol" },
  cp_tank_emptied_ask: { en: "Mark the water tank as emptied?", nl: "De watertank als geleegd markeren?" },
  cp_hold_title: { en: "Holding {temp}", nl: "{temp} vastgehouden" },
  cp_hold_until_change: { en: "Until the schedule changes at {time}", nl: "Tot de planning wisselt om {time}" },
  cp_hold_until: { en: "Until {time}, then back to the schedule", nl: "Tot {time}, daarna terug naar de planning" },
  cp_hold_forever: { en: "Until you go back to the schedule", nl: "Tot je teruggaat naar de planning" },
  cp_hold_next_chip: { en: "Until {time}", nl: "Tot {time}" },
  cp_hold_next_chip_plain: { en: "Next change", nl: "Volgende wissel" },
  cp_hold_hours: { en: "{n} h", nl: "{n} u" },
  cp_hold_for: { en: "Hold for", nl: "Vasthouden voor" },
  cp_hold_resume: { en: "Back to schedule", nl: "Terug naar planning" },
  cp_hold_failed: { en: "RoomMind didn't take the change", nl: "RoomMind nam de wijziging niet over" },
  cp_section_default: { en: "Section {n}", nl: "Sectie {n}" },

  /* ---- materia-schedule ----------------------------------------------- */
  sched_window_start: { en: "Start", nl: "Begin" },
  sched_window_stop: { en: "Stop", nl: "Einde" },
  sched_window_overnight: { en: "Overnight", nl: "Nacht" },
  sched_window_daily: { en: "Daily", nl: "Dagelijks" },
  sched_window_pick_days: { en: "Pick at least one day", nl: "Kies minstens één dag" },
  sched_window_days: { en: "Repeat on", nl: "Herhaal op" },
  sched_multi_slots_head: { en: "Multiple blocks", nl: "Meerdere blokken" },
  sched_multi_slots_sub: { en: "Edit in Scheduler", nl: "Bewerk in Scheduler" },
  sched_at_a_time: { en: "At a time", nl: "Op een tijdstip" },
  sched_when_ellipsis: { en: "When…", nl: "Wanneer…" },
  sched_not_scheduled: { en: "Not scheduled", nl: "Niet ingepland" },
  sched_tap_to_pick: { en: "Tap to pick a time or a trigger", nl: "Tik om een uur of trigger te kiezen" },
  sched_name_default: { en: "Schedule", nl: "Planning" },
  sched_repeat_weekly: { en: "Repeat weekly", nl: "Wekelijks herhalen" },
  /* ---- materia-weekly-scheduler ------------------------------------ */
  ws_title: { en: "Schedules", nl: "Planningen" },
  ws_plan_today: { en: "Whole-home plan for today", nl: "Plan voor het hele huis vandaag" },
  ws_home_plans: { en: "Whole-home plan", nl: "Plan voor het hele huis" },
  ws_plan_custom: { en: "Own mix", nl: "Eigen mix" },
  ws_plan_sub: { en: "One pattern for every room at once", nl: "Eén patroon voor alle kamers tegelijk" },
  ws_today: { en: "Today · {day}", nl: "Vandaag · {day}" },
  ws_earlier: { en: "{what} 15 minutes earlier", nl: "{what} 15 minuten vroeger" },
  ws_later: { en: "{what} 15 minutes later", nl: "{what} 15 minuten later" },
  ws_what: { en: "{days}: {what} from {from} to {to}.", nl: "{days}: {what} van {from} tot {to}." },
  ws_what_then: { en: "{days}: {what} from {from} to {to}, then {then}.", nl: "{days}: {what} van {from} tot {to}, daarna {then}." },
  ws_moved: { en: "Period moved", nl: "Periode verplaatst" },
  ws_saved: { en: "Saved", nl: "Opgeslagen" },
  ws_deleted: { en: "Period deleted", nl: "Periode verwijderd" },
  ws_copied: { en: "Day copied", nl: "Dag gekopieerd" },
  ws_applied: { en: "Applied", nl: "Toegepast" },
  ws_undone: { en: "Undone", nl: "Ongedaan gemaakt" },
  ws_undo: { en: "Undo", nl: "Ongedaan maken" },
  ws_close: { en: "Close", nl: "Sluiten" },
  ws_also_changes: { en: "Also changes {days}", nl: "Wijzigt ook {days}" },
  ws_also_adds: { en: "Also adds it to {days}", nl: "Voegt het ook toe aan {days}" },
  ws_previous_day: { en: "Previous day", nl: "Vorige dag" },
  ws_next_day: { en: "Next day", nl: "Volgende dag" },
  ws_status_outside_day: { en: "{outside} all day", nl: "{outside} de hele dag" },
  ws_group: { en: "Schedule", nl: "Planning" },
  ws_now: { en: "Now", nl: "Nu" },
  ws_unavailable: { en: "Schedule unavailable", nl: "Planning niet beschikbaar" },
  ws_back: { en: "All schedules", nl: "Alle planningen" },
  ws_copy: { en: "Copy day", nl: "Dag kopiëren" },
  ws_copy_short: { en: "Copy", nl: "Kopiëren" },
  ws_presets: { en: "Apply a preset", nl: "Voorinstelling toepassen" },
  ws_preset: { en: "Preset", nl: "Voorinstelling" },
  ws_day: { en: "Day", nl: "Dag" },
  ws_tap_to_add: { en: "Tap empty time to add · hold a period to drag it", nl: "Tik op lege tijd om toe te voegen · houd een periode vast om te slepen" },
  ws_now_left: { en: "Now · {h} h {m} min left", nl: "Nu · nog {h} u {m} min" },
  ws_period: { en: "Period", nl: "Periode" },
  ws_rest_of_day: { en: "Rest of the day", nl: "Rest van de dag" },
  ws_all_day: { en: "All day", nl: "Hele dag" },
  ws_setback: { en: "Setback", nl: "Verlaagde temperatuur" },
  ws_empty: { en: "Nothing scheduled", nl: "Niets gepland" },
  ws_add: { en: "Add period", nl: "Periode toevoegen" },
  ws_add_short: { en: "Add", nl: "Toevoegen" },
  ws_device_count: { en: "{count} devices", nl: "{count} toestellen" },
  ws_status_until: { en: "{what} until {to}", nl: "{what} tot {to}" },
  ws_status_until_then: { en: "{what} until {to}, then {then}", nl: "{what} tot {to}, daarna {then}" },
  ws_status_from: { en: "{what} from {from}", nl: "{what} vanaf {from}" },
  ws_status_from_outside: { en: "{outside} · {what} from {from}", nl: "{outside} · {what} vanaf {from}" },
  ws_status_outside: { en: "{outside} for the rest of today", nl: "{outside} voor de rest van vandaag" },
  ws_status_done: { en: "Nothing more today", nl: "Vandaag niets meer" },
  ws_status_none: { en: "Nothing scheduled today", nl: "Vandaag niets gepland" },
  ws_new_period: { en: "New period", nl: "Nieuwe periode" },
  ws_edit_period: { en: "Edit period", nl: "Periode bewerken" },
  ws_save: { en: "Save", nl: "Opslaan" },
  ws_apply: { en: "Apply", nl: "Toepassen" },
  ws_delete: { en: "Delete period", nl: "Periode verwijderen" },
  ws_from: { en: "From", nl: "Van" },
  ws_until: { en: "Until", nl: "Tot" },
  ws_devices: { en: "Devices", nl: "Toestellen" },
  ws_repeat_on: { en: "Repeat on", nl: "Herhalen op" },
  ws_before_after: { en: "Before and after this period", nl: "Voor en na deze periode" },
  ws_then_at: { en: "{what} at {to}", nl: "{what} om {to}" },
  ws_at_time: { en: "At {time}", nl: "Om {time}" },
  ws_leave: { en: "Leave as is", nl: "Laten zoals het is" },
  ws_set_end: { en: "Change", nl: "Wijzigen" },
  ws_copy_from: { en: "Copy {day}'s periods to:", nl: "Periodes van {day} kopiëren naar:" },
  ws_copy_to: { en: "Copy to", nl: "Kopiëren naar" },
  ws_copy_note: { en: "The chosen days are replaced by this day.", nl: "De gekozen dagen worden vervangen door deze dag." },
  ws_weekdays: { en: "Weekdays", nl: "Weekdagen" },
  ws_weekend: { en: "Weekend", nl: "Weekend" },
  ws_every_day: { en: "Every day", nl: "Elke dag" },
  ws_loading: { en: "Loading…", nl: "Laden…" },
  ws_apply_to: { en: "Apply to", nl: "Toepassen op" },
  ws_whole_week: { en: "Whole week", nl: "Hele week" },
  ws_preset_week_note: { en: "Every day of the week is replaced by the preset's week.", nl: "Elke dag van de week wordt vervangen door de week van de voorinstelling." },
  ws_preset_day_note: { en: "Only {day}'s periods are replaced.", nl: "Enkel de periodes van {day} worden vervangen." },
  ws_plan_failed: { en: "Plan not applied; the schedules are as they were.", nl: "Plan niet toegepast; de planningen zijn zoals ze waren." },
  ws_plan_partial: { en: "Some schedules could not be restored. Check each one before trying again.", nl: "Sommige planningen konden niet hersteld worden. Controleer ze voor je opnieuw probeert." },
  ws_lower: { en: "Lower", nl: "Lager" },
  ws_raise: { en: "Higher", nl: "Hoger" },
  ws_time: { en: "The end must be after the start", nl: "Het einde moet na het begin liggen" },
  ws_overlap: { en: "This overlaps another period", nl: "Dit overlapt met een andere periode" },
  ws_temperature: { en: "Choose 5–35 °C", nl: "Kies 5–35 °C" },
  ws_target_temperature: { en: "Temperature", nl: "Temperatuur" },
  ws_state: { en: "State", nl: "Status" },
  ws_on: { en: "On", nl: "Aan" },
  ws_off: { en: "Off", nl: "Uit" },
  ws_hvac_mode: { en: "Mode", nl: "Modus" },
  ws_mode_heat: { en: "Heat", nl: "Verwarmen" },
  ws_mode_cool: { en: "Cool", nl: "Koelen" },
  ws_mode_heat_cool: { en: "Heat/cool", nl: "Verwarmen/koelen" },
  ws_mode_auto: { en: "Auto", nl: "Automatisch" },
  ws_mode_dry: { en: "Dry", nl: "Ontvochtigen" },
  ws_mode_fan_only: { en: "Fan only", nl: "Ventileren" },
  ws_low: { en: "Lower target", nl: "Ondergrens" },
  ws_high: { en: "Upper target", nl: "Bovengrens" },
  ws_humidity: { en: "Humidity", nl: "Vochtigheid" },
  ws_mode: { en: "Mode", nl: "Modus" },
  ws_brightness: { en: "Brightness", nl: "Helderheid" },
  ws_color_temperature: { en: "Colour temperature", nl: "Kleurtemperatuur" },
  ws_speed: { en: "Speed", nl: "Snelheid" },
  ws_value: { en: "Value", nl: "Waarde" },
  ws_option: { en: "Option", nl: "Optie" },
  ws_action: { en: "Action", nl: "Actie" },
  ws_no_change: { en: "No change", nl: "Geen wijziging" },
  ws_invalid_setting: { en: "Check the settings: a value is outside what the device supports", nl: "Controleer de instellingen: een waarde valt buiten wat het toestel ondersteunt" },
  ws_invalid_range: { en: "The upper target must be above the lower one", nl: "De bovengrens moet boven de ondergrens liggen" },
  ws_invalid_action: { en: "Choose an action to run", nl: "Kies een actie om uit te voeren" },
  sched_repeat_sub_on: { en: "Runs on the days below", nl: "Loopt op de dagen hieronder" },
  sched_repeat_sub_off: { en: "One run only", nl: "Eén keer, niet herhalen" },
  sched_save_schedule: { en: "Save schedule", nl: "Planning opslaan" },
  sched_save_moment: { en: "Save", nl: "Opslaan" },
  sched_set_timer: { en: "Set timer", nl: "Timer instellen" },
  sched_pick_date_time: { en: "Pick a date & time", nl: "Kies een datum en tijdstip" },
  sched_mocked_note: { en: "Mocked · nothing is scheduled", nl: "Demo · er is niets ingepland" },
  sched_pick_trigger: { en: "Pick a trigger", nl: "Kies een trigger" },
  sched_runs_whenever: { en: "Runs whenever it happens", nl: "Start zodra het gebeurt" },
  sched_when_question: { en: "When?", nl: "Wanneer?" },
  sched_pick_moment: { en: "Pick a moment", nl: "Kies een moment" },
  sched_starts_at: { en: "Starts at {time}", nl: "Begint om {time}" },

  sched_preset_1h: { en: "In 1 hour", nl: "Over 1 uur" },
  sched_preset_4h: { en: "In 4 hours", nl: "Over 4 uur" },
  sched_preset_tonight: { en: "Tonight", nl: "Vanavond" },
  sched_preset_tomorrow: { en: "Tomorrow", nl: "Morgen" },
  sched_preset_noon: { en: "Noon", nl: "12 uur" },
  sched_preset_saturday: { en: "Saturday", nl: "Zaterdag" },

  sched_trigger_leave: { en: "When I leave", nl: "Als ik vertrek" },
  sched_trigger_leave_sub: { en: "My phone leaves home", nl: "Mijn telefoon verlaat het huis" },
  sched_trigger_empty: { en: "When everyone's out", nl: "Als iedereen weg is" },
  sched_trigger_empty_sub: { en: "All trackers away for 10 min", nl: "Alle trackers al 10 min weg van huis" },
  sched_trigger_night: { en: "When the house sleeps", nl: "Als het huis slaapt" },
  sched_trigger_night_sub: { en: "All lights off after 22:00", nl: "Alle lichten uit na 22:00" },
  sched_trigger_sunset: { en: "At sunset", nl: "Bij zonsondergang" },
  sched_trigger_sunset_sub: { en: "Around 21:48 today", nl: "Rond 21:48 vandaag" },

  /* ---- materia-schedule: sheet chrome and the 7b summary ------------- */
  sched_close: { en: "Close", nl: "Sluiten" },
  sched_clear: { en: "Clear", nl: "Wissen" },
  sched_scheduled: { en: "Scheduled", nl: "Ingepland" },
  sched_pending_sub: { en: "Pick again to move it, or clear it.", nl: "Kies opnieuw om het te verplaatsen, of wis het." },
  sched_add_short: { en: "Add", nl: "Toevoegen" },
  sched_manager_sub: { en: "Choose a schedule to change it", nl: "Kies een planning om ze aan te passen" },
  sched_choose_device: { en: "Choose a device", nl: "Kies een toestel" },
  sched_device: { en: "Device", nl: "Toestel" },
  sched_devices: { en: "Devices", nl: "Toestellen" },
  sched_add_device: { en: "Add device", nl: "Toestel toevoegen" },
  sched_remove_device: { en: "Remove", nl: "Verwijder" },
  sched_action: { en: "Action", nl: "Actie" },
  sched_start_action: { en: "At start", nl: "Bij start" },
  sched_end_action: { en: "At end", nl: "Bij einde" },
  sched_kind_window: { en: "Recurring", nl: "Herhalend" },
  sched_kind_once: { en: "One time", nl: "Eenmalig" },
  sched_kind_plan: { en: "Plan", nl: "Plan" },
  sched_plan: { en: "Plan", nl: "Plan" },
  sched_choose_plan: { en: "Choose a plan", nl: "Kies een plan" },
  sched_arrival: { en: "Arrival", nl: "Aankomst" },
  sched_run_at: { en: "Run at", nl: "Uitvoeren om" },
  sched_moment: { en: "Moment", nl: "Moment" },
  sched_not_set: { en: "Not set", nl: "Niet ingesteld" },
  sched_choose_helper: { en: "Choose a date & time helper in the card editor", nl: "Kies een datum- en tijdhelper in de kaarteditor" },
  sched_at_moment: { en: "At the moment", nl: "Op het moment" },
  sched_before: { en: "{d} before", nl: "{d} ervoor" },
  sched_after: { en: "{d} after", nl: "{d} erna" },
  sched_unit_h: { en: "{n} h", nl: "{n} u" },
  sched_unit_min: { en: "{n} min", nl: "{n} min" },
  sched_moment_no_steps: { en: "Add what should happen in the card editor", nl: "Voeg in de kaarteditor toe wat er moet gebeuren" },
  sched_phase: { en: "Step", nl: "Stap" },
  sched_phases: { en: "steps", nl: "stappen" },
  sched_saving: { en: "Saving…", nl: "Opslaan…" },
  sched_save_failed: { en: "Could not save the schedule", nl: "De planning kon niet worden opgeslagen" },
  sched_delete_failed: { en: "Could not delete the schedule", nl: "De planning kon niet worden verwijderd" },
  sched_phase_in_past: { en: "Choose a later arrival so every step is still in the future", nl: "Kies een latere aankomst zodat elke stap nog in de toekomst ligt" },
  sched_run: { en: "Run", nl: "Uitvoeren" },
  sched_activate: { en: "Activate", nl: "Activeren" },
  sched_configure_actions: { en: "Configure the allowed actions for this device", nl: "Configureer de toegelaten acties voor dit toestel" },
  sched_new: { en: "New schedule", nl: "Nieuwe planning" },
  sched_edit: { en: "Change schedule", nl: "Planning aanpassen" },
  sched_enabled: { en: "Enabled", nl: "Actief" },
  sched_disabled: { en: "Disabled", nl: "Gepauzeerd" },
  sched_enable: { en: "Enable schedule", nl: "Planning activeren" },
  sched_disable: { en: "Pause schedule", nl: "Planning pauzeren" },
  sched_empty_head: { en: "No schedules yet", nl: "Nog geen planningen" },
  sched_empty_sub: { en: "Tap here to add the first one", nl: "Tik hier om de eerste toe te voegen" },
  sched_delete: { en: "Delete", nl: "Verwijderen" },
  sched_delete_confirm: { en: "Tap again", nl: "Tik nogmaals" },

  /* ---- actions ------------------------------------------------------ */
  confirm_action: { en: "Are you sure?", nl: "Ben je zeker?" },

  /* ---- materia-doorbell ------------------------------------------- */
  db_eyebrow: { en: "Doorbell", nl: "Deurbel" },
  db_eyebrow_street: { en: "Street door", nl: "Benedendeur" },
  db_eyebrow_front: { en: "Front door", nl: "Voordeur" },
  db_title_ringing: { en: "Someone's at the door", nl: "Er staat iemand aan de deur" },
  db_title_buzzing: { en: "Buzzing them in", nl: "Ze worden binnengelaten" },
  db_title_buzzed: { en: "Buzzed in", nl: "Binnengelaten" },
  db_title_opened: { en: "Door open", nl: "Deur open" },
  db_title_lapsed: { en: "No answer", nl: "Geen antwoord" },
  db_sub_ringing: { en: "{place} · just now", nl: "{place} · daarnet" },
  db_sub_buzzing: { en: "Street door released", nl: "Benedendeur geopend" },
  db_sub_buzzed: { en: "Front door still locked", nl: "Voordeur nog op slot" },
  db_sub_opened: { en: "Front door unlocked", nl: "Voordeur van het slot" },
  db_sub_lapsed: { en: "Ring lapsed · nothing was opened", nl: "Bel verlopen · er ging niets open" },
  db_count_before_lapse: { en: "before it lapses", nl: "voor de bel verloopt" },
  db_buzz_title: { en: "Buzz in", nl: "Binnenlaten" },
  db_buzz_sub: { en: "Street door only", nl: "Enkel de benedendeur" },
  db_buzz_cta: { en: "Tap to buzz", nl: "Tik om te zoemen" },
  db_buzz_busy: { en: "Buzzing", nl: "Zoemt…" },
  db_buzz_done: { en: "Buzzed", nl: "Gezoemd" },
  db_open_title: { en: "Open the front door", nl: "Doe de voordeur open" },
  db_open_sub: { en: "Unlocks the front door for your visitor.", nl: "Haalt de voordeur van het slot voor je bezoek." },
  db_slide_hint: { en: "Slide to open", nl: "Schuif om te openen" },
  db_hold_hint: { en: "Hold to open", nl: "Houd ingedrukt om te openen" },
  db_slide_done: { en: "Door open", nl: "Deur open" },
  db_ignore: { en: "Ignore", nl: "Negeer" },
  db_replay: { en: "Replay ring", nl: "Bel opnieuw" },
  db_mute: { en: "Silence", nl: "Stil" },
  db_muted: { en: "Muted", nl: "Gedempt" },

  /* ---- weather condition labels (materia-weather / -glance / -hero) - */
  cond_clear_night: { en: "Clear night", nl: "Heldere nacht" },
  cond_partly_cloudy: { en: "Partly cloudy", nl: "Half bewolkt" },
  cond_thunderstorm: { en: "Thunderstorm", nl: "Onweer" },
  cond_sleet: { en: "Sleet", nl: "Natte sneeuw" },
  cond_exceptional: { en: "Exceptional", nl: "Uitzonderlijk" },

  /* ---- severity / level vocabulary, shared by UV, AQI enum and pollen  */
  level_none: { en: "None", nl: "Geen" },
  level_low: { en: "Low", nl: "Laag" },
  level_moderate: { en: "Moderate", nl: "Matig" },
  level_high: { en: "High", nl: "Hoog" },
  level_very_high: { en: "Very high", nl: "Zeer hoog" },
  level_extreme: { en: "Extreme", nl: "Extreem" },
  level_active: { en: "Active", nl: "Actief" },

  aqi_good: { en: "Good air quality", nl: "Goede luchtkwaliteit" },
  aqi_moderate: { en: "Moderate air quality", nl: "Matige luchtkwaliteit" },
  aqi_unhealthy_sensitive: { en: "Unhealthy for sensitive groups", nl: "Ongezond voor gevoelige groepen" },
  aqi_unhealthy: { en: "Unhealthy air quality", nl: "Ongezonde luchtkwaliteit" },
  aqi_very_unhealthy: { en: "Very unhealthy air quality", nl: "Zeer ongezonde luchtkwaliteit" },
  aqi_hazardous: { en: "Hazardous air quality", nl: "Gevaarlijke luchtkwaliteit" },

  /* ---- materia-weather-metric ---------------------------------------- */
  wm_wind_from: { en: "From", nl: "Uit" },
  wm_wind: { en: "Wind", nl: "Wind" },
  wm_uv_index: { en: "UV index", nl: "UV-index" },
  wm_visibility: { en: "Visibility", nl: "Zicht" },
  wm_visibility_hint: { en: "Weather entity has no visibility: add a sensor", nl: "Weerentiteit heeft geen zicht: voeg een sensor toe" },
  wm_pressure: { en: "Pressure", nl: "Luchtdruk" },
  wm_air_quality: { en: "Air quality", nl: "Luchtkwaliteit" },
  wm_aqi_hint: { en: "Point this tile at an AQI sensor", nl: "Wijs deze tegel naar een luchtkwaliteitssensor" },
  wm_precipitation: { en: "Precipitation", nl: "Neerslag" },
  wm_no_precip: { en: "No precipitation expected", nl: "Geen neerslag verwacht" },
  wm_total_rain: { en: "Total rain for the day", nl: "Totale regen vandaag" },
  wm_humidity: { en: "Humidity", nl: "Vochtigheid" },
  wm_humidity_hint: { en: "Weather entity has no humidity: add a sensor", nl: "Weerentiteit heeft geen vochtigheid: voeg een sensor toe" },
  wm_dew_point: { en: "Dew point", nl: "Dauwpunt" },
  wm_sunrise_sunset: { en: "Sunrise & sunset", nl: "Zonsopgang & zonsondergang" },
  wm_grass: { en: "Grass", nl: "Gras" },
  wm_tree: { en: "Tree", nl: "Boom" },
  wm_weed: { en: "Weed", nl: "Onkruid" },
  wm_birch: { en: "Birch", nl: "Berk" },
  wm_alder: { en: "Alder", nl: "Els" },
  wm_hazel: { en: "Hazel", nl: "Hazelaar" },
  wm_oak: { en: "Oak", nl: "Eik" },
  wm_ash: { en: "Ash", nl: "Es" },
  wm_mugwort: { en: "Mugwort", nl: "Bijvoet" },
  wm_pollen: { en: "Pollen", nl: "Pollen" },
  wm_pollen_hint: { en: "Add pollen sensors", nl: "Voeg pollensensoren toe" },

  /* ---- materia-weather-glance ----------------------------------------- */
  wg_rain: { en: "Rain", nl: "Regen" },
  wg_pollen_none: { en: "none", nl: "geen" },
  alerts_level_yellow: { en: "Yellow warning", nl: "Code geel" },
  alerts_level_orange: { en: "Orange warning", nl: "Code oranje" },
  alerts_level_red: { en: "Red warning", nl: "Code rood" },
  alerts_short_yellow: { en: "Yellow", nl: "Geel" },
  alerts_short_orange: { en: "Orange", nl: "Oranje" },
  alerts_short_red: { en: "Red", nl: "Rood" },
  alerts_upcoming: { en: "upcoming", nl: "verwacht" },
  alerts_until: { en: "Until {time}", nl: "Tot {time}" },
  glance_warn_from: { en: "{title} from {time}", nl: "{title} vanaf {time}" },
  alerts_from: { en: "From {time}", nl: "Vanaf {time}" },
  alerts_now: { en: "Now", nl: "Nu" },
  alerts_none: { en: "No weather warnings", nl: "Geen weerwaarschuwingen" },
  attention_none: { en: "Nothing needs attention", nl: "Niets vraagt aandacht" },
  attention_later: { en: "Later", nl: "Later" },
  attention_show_now: { en: "Show now", nl: "Nu tonen" },
  attention_later_until: { en: "Put off until {time}", nl: "Uitgesteld tot {time}" },
  attention_tomorrow: { en: "tomorrow {time}", nl: "morgen {time}" },
  attention_vacuum_sample_errors: { en: "Its errors show here when there are any", nl: "Zijn fouten verschijnen hier zodra er zijn" },
  attention_battery: { en: "Battery {value}", nl: "Batterij {value}" },
  attention_battery_critical: { en: "Battery almost empty · {value}", nl: "Batterij bijna leeg · {value}" },
  attention_battery_low: { en: "Battery low", nl: "Batterij zwak" },
  attention_battery_sample: { en: "Low batteries show here, one item each", nl: "Lege batterijen verschijnen hier, elk apart" },
  attention_vacuum_sample: { en: "Its errors, worn parts and water tanks show here when there are any", nl: "Zijn fouten, versleten onderdelen en watertanks verschijnen hier zodra er zijn" },
  attention_title: { en: "Needs attention", nl: "Vraagt aandacht" },
  stub_water_plants: { en: "Water the plants", nl: "Geef de planten water" },
  stub_moisture: { en: "Soil moisture", nl: "Bodemvocht" },
  stub_rooms: { en: "Rooms", nl: "Kamers" },
  stub_map: { en: "Map", nl: "Kaart" },
  stub_details: { en: "Details", nl: "Details" },
  stub_heading: { en: "Heading", nl: "Titel" },
  stub_panel_content: { en: "Content of the panel", nl: "Inhoud van het paneel" },
  stub_open_panel: { en: "Open the panel", nl: "Open het paneel" },
  stub_news: { en: "News", nl: "Nieuws" },
  stub_badge: { en: "Badge", nl: "Badge" },
  stub_option: { en: "Option {n}", nl: "Optie {n}" },
  attention_show_all: { en: "Show all {n}", nl: "Toon alle {n}" },
  attention_back: { en: "Back", nl: "Terug" },
  attention_do: { en: "Do it", nl: "Doen" },

  /* ---- materia-weather-hero --------------------------------------------- */
  wh_night: { en: "Night", nl: "Nacht" },
  wh_day: { en: "Day", nl: "Dag" },
  wh_feels_like: { en: "Feels like", nl: "Voelt als" },

  /* ---- forecasts -------------------------------------------------------- */
  fc_hourly_forecast: { en: "Hourly forecast", nl: "Uurverwachting" },
  fc_today: { en: "Today", nl: "Vandaag" },
  data_loading: { en: "Loading…", nl: "Laden…" },
  data_unavailable: { en: "Entity unavailable", nl: "Entiteit niet beschikbaar" },
  data_not_available: { en: "No data available", nl: "Geen gegevens beschikbaar" },
  forecast_not_supported: { en: "Forecast unavailable for this weather service", nl: "Geen verwachting beschikbaar voor deze weerdienst" },

  /* ---- materia-glance-tile (soil moisture) ------------------------------ */
  gt_state_cleaning: { en: "Cleaning", nl: "Aan het poetsen" },
  gt_state_docked: { en: "Docked", nl: "In het dokstation" },
  gt_state_paused: { en: "Paused", nl: "Gepauzeerd" },
  gt_state_idle: { en: "Idle", nl: "Inactief" },
  gt_state_returning: { en: "Returning to dock", nl: "Keert terug naar dokstation" },
  gt_state_error: { en: "Error", nl: "Fout" },
  gt_needs_water_now: { en: "Needs water now", nl: "Nu water nodig" },
  gt_water_soon: { en: "Water soon", nl: "Binnenkort water geven" },
  gt_optimal: { en: "Optimal", nl: "Optimaal" },
  gt_overwatered: { en: "Overwatered", nl: "Te veel water" },

  /* ---- materia-vacuum-hero ------------------------------------------- */
  vh_vacuum_error: { en: "Vacuum error", nl: "Fout met de stofzuiger" },
  vh_dock_error: { en: "Dock error", nl: "Fout met het dock" },
  vh_water_shortage: { en: "Water shortage - cannot mop", nl: "Te weinig water - kan niet dweilen" },
  vh_clean_water_refill: { en: "Clean water tank needs refilling", nl: "Schoonwatertank moet bijgevuld worden" },
  vh_dirty_water_empty: { en: "Dirty water tank needs emptying", nl: "Vuilwatertank moet geleegd worden" },
  vh_drying_mop: { en: "Drying the mop", nl: "Dweil wordt gedroogd" },
  vh_done_caption: { en: "done", nl: "klaar" },
  vh_battery_caption: { en: "battery", nl: "batterij" },
  vh_about_min_left: { en: "about {mins} min left", nl: "nog {mins} min" },
  vh_last_cleaned_ago: { en: "Last cleaned {rel} ago", nl: "Laatst gestofzuigd {rel} geleden" },
  vh_due_now: { en: "due now", nl: "nu nodig" },
  vh_hours_left: { en: "{n} h left", nl: "nog {n} u" },
  vh_pct_left: { en: "{n} % left", nl: "nog {n} %" },
  vh_needs_attention: { en: "{name} needs attention", nl: "{name} heeft aandacht nodig" },

  /* ---- materia-alarm ------------------------------------------------------
     Mode labels and armed titles are looked up with COMPUTED keys
     (t(`al_mode_${mode.key}`) / t(`al_state_armed_${mode.key}`)), so every
     MODES entry in cards/alarm/index.js needs a pair here. A missing key
     renders as its own name, and a grep for t("...") will not find these. */
  cf_hold_to_confirm: { en: "Hold to confirm", nl: "Houd vast om te bevestigen" },
  cf_active: { en: "Active", nl: "Actief" },
  cf_working: { en: "Working…", nl: "Bezig…" },
  cf_tap_to_stop: { en: "Tap to stop", nl: "Tik om te stoppen" },
  cf_tap_to_stop_aria: { en: "Stop {what}", nl: "{what} stoppen" },
  bg_no_buttons: { en: "Add a button in the card settings", nl: "Voeg een knop toe bij de kaartinstellingen" },
  bg_no_options: { en: "Add an option in the card settings", nl: "Voeg een optie toe bij de kaartinstellingen" },
  button_empty: { en: "Choose an icon, a text or an entity", nl: "Kies een pictogram, een tekst of een entiteit" },
  badge_empty: { en: "Choose an entity, or an icon and a name", nl: "Kies een entiteit, of een pictogram en een naam" },
  bars_no_rows: { en: "Add a bar in the card settings", nl: "Voeg een balk toe bij de kaartinstellingen" },
  bars_aria_unknown: { en: "{label}: no reading", nl: "{label}: geen meting" },
  bars_unknown_title: { en: "No reading available", nl: "Geen meting beschikbaar" },
  al_mode_home: { en: "Home", nl: "Aanwezig" },
  al_mode_away: { en: "Away", nl: "Afwezig" },
  al_mode_night: { en: "Night", nl: "Nacht" },
  al_mode_vacation: { en: "Vacation", nl: "Vakantie" },
  al_mode_custom: { en: "Custom", nl: "Aangepast" },

  al_state_armed_home: { en: "Home", nl: "Aanwezig" },
  al_state_armed_away: { en: "Away", nl: "Afwezig" },
  al_state_armed_night: { en: "Night", nl: "Nacht" },
  al_state_armed_vacation: { en: "Vacation", nl: "Vakantie" },
  al_state_armed_custom: { en: "Custom", nl: "Aangepast" },

  al_state_disarmed: { en: "Disarmed", nl: "Uitgeschakeld" },
  al_state_arming: { en: "Arming", nl: "Wordt ingeschakeld" },
  al_state_pending: { en: "Entry delay", nl: "Ingangsvertraging" },
  al_state_triggered: { en: "Alarm!", nl: "Alarm!" },
  al_state_unknown: { en: "Unknown", nl: "Onbekend" },

  al_sub_ready: { en: "Ready to arm", nl: "Klaar om in te schakelen" },
  al_sub_not_ready: { en: "{n} zones not ready", nl: "{n} zones niet gereed" },
  al_sub_not_ready_one: { en: "{n} zone not ready", nl: "{n} zone niet gereed" },
  al_sub_armed_since: { en: "Armed since {time}", nl: "Ingeschakeld sinds {time}" },
  al_sub_triggered: { en: "Triggered at {time}", nl: "Alarm afgegaan om {time}" },
  al_sub_pending: { en: "Entry delay running", nl: "Ingangsvertraging loopt" },
  al_sub_arming: { en: "Arming...", nl: "Wordt ingeschakeld..." },
  al_sub_disarming: { en: "Disarming...", nl: "Wordt uitgeschakeld..." },
  al_sub_unavailable: { en: "Panel unavailable", nl: "Paneel niet beschikbaar" },

  al_hint_hold_to_arm: { en: "Hold to arm", nl: "Houd vast" },
  al_hint_hold_to_disarm: { en: "Hold to disarm", nl: "Houd vast om uit te schakelen" },
  al_hint_holding: { en: "Keep holding...", nl: "Blijf vasthouden..." },
  al_hint_disarm_first: { en: "Disarm first", nl: "Schakel eerst uit" },
  al_hint_code_required: { en: "Enter the code in alarm details", nl: "Voer de code in bij de alarmdetails" },
  al_code_security_title: { en: "Alarm codes stay in Home Assistant", nl: "Alarmcodes blijven in Home Assistant" },
  al_code_native_notice: { en: "This panel requires a code. Use the alarm details to arm it; Materia never stores the code in dashboard YAML.", nl: "Dit paneel vereist een code. Schakel het in via de alarmdetails; Materia bewaart de code nooit in dashboard-YAML." },
  al_code_legacy_notice: { en: "An older card stored a code in dashboard YAML. Materia no longer reads it, and your next editor change removes it. Change the alarm code if this dashboard was shared.", nl: "Een oudere kaart bewaarde een code in dashboard-YAML. Materia leest die niet meer en verwijdert die bij je volgende wijziging. Wijzig de alarmcode als dit dashboard gedeeld werd." },
  al_hint_arming: { en: "Arming...", nl: "Inschakelen..." },
  al_hint_disarming: { en: "Disarming...", nl: "Uitschakelen..." },

  al_foot_disarmed: { en: "Hold a mode to arm.", nl: "Houd een modus vast om in te schakelen." },
  al_foot_armed: { en: "Armed in {mode}.", nl: "Ingeschakeld in {mode}." },
  al_foot_locked_modes: { en: "Disarm before choosing another mode.", nl: "Schakel eerst uit voor je een andere modus kiest." },
  al_foot_pending: { en: "Entry delay - disarm now.", nl: "Ingangsvertraging - schakel nu uit." },
  al_foot_triggered: { en: "Alarm triggered while armed in {mode}.", nl: "Alarm afgegaan terwijl ingeschakeld in {mode}." },

  al_zones_not_ready: { en: "Not ready", nl: "Niet gereed" },
  al_zone_bypass: { en: "Bypass", nl: "Blokkeer" },
  al_zones_bypassed_count: { en: "{n} zones bypassed", nl: "{n} zones geblokkeerd" },
  al_zones_bypassed_one: { en: "{n} zone bypassed", nl: "{n} zone geblokkeerd" },
  al_zone_unbypass: { en: "Restore", nl: "Deblokkeer" },
  al_zones_safety_ok: { en: "{n} detectors OK", nl: "{n} detectoren in orde" },
  al_zones_safety_ok_one: { en: "{n} detector OK", nl: "{n} detector in orde" },
  al_zones_safety_fault: { en: "{n} detectors need attention", nl: "{n} detectoren vragen aandacht" },
  al_zones_safety_fault_one: { en: "{n} detector needs attention", nl: "{n} detector vraagt aandacht" },
  al_aria_safety_toggle: { en: "Show detectors", nl: "Toon detectoren" },
  al_zones_ready_count: { en: "{n} zones ready", nl: "{n} zones gereed" },
  al_zones_ready_one: { en: "{n} zone ready", nl: "{n} zone gereed" },
  al_zone_sensing: { en: "Movement", nl: "Beweging" },
  al_zone_ready: { en: "Ready", nl: "Gereed" },
  al_zone_not_ready: { en: "Not ready", nl: "Niet gereed" },
  al_zone_bypassing: { en: "Bypassing…", nl: "Wordt geblokkeerd…" },
  al_zone_restoring: { en: "Restoring…", nl: "Wordt gedeblokkeerd…" },
  al_zones_ready_sensing: {
    en: "{n} ready · {m} sensing movement",
    nl: "{n} gereed · {m} met beweging",
  },

  al_aria_modes: { en: "Alarm modes", nl: "Alarmmodi" },
  al_aria_hold_arm: { en: "Hold to arm in {mode}", nl: "Houd vast om in te schakelen in {mode}" },
  al_aria_hold_disarm: { en: "Hold to disarm", nl: "Houd vast om uit te schakelen" },
  al_aria_inert: { en: "{mode} unavailable - disarm first", nl: "{mode} niet beschikbaar - schakel eerst uit" },
  al_aria_bypass: { en: "Bypass {name}", nl: "{name} blokkeren" },
  al_aria_unbypass: { en: "Stop bypassing {name}", nl: "{name} niet meer blokkeren" },
  al_aria_zones_toggle: { en: "Show ready zones", nl: "Toon zones die gereed zijn" },
  al_zones_unavailable: { en: "{n} zones unavailable", nl: "{n} zones niet beschikbaar" },
  al_zones_unavailable_one: { en: "{n} zone unavailable", nl: "{n} zone niet beschikbaar" },
  al_aria_unavail_toggle: { en: "Show unavailable zones", nl: "Toon zones die niet beschikbaar zijn" },

  al_needs_entity: { en: "Set an alarm_control_panel entity", nl: "Stel een alarm_control_panel-entiteit in" },
  al_no_modes: { en: "This panel offers no arm modes", nl: "Dit paneel biedt geen alarmmodi" },

  /* ---- materia-expander -------------------------------------------------- */
  expander_expand: { en: "Expand", nl: "Uitvouwen" },
  expander_collapse: { en: "Collapse", nl: "Invouwen" },

  /* ---- materia-calendar (locale is a plain string prop, not hass) ----- */
  cal_prev_month: { en: "Previous month", nl: "Vorige maand" },
  cal_next_month: { en: "Next month", nl: "Volgende maand" },

  /* ---- materia-split-button --------------------------------------------- */
  sb_more_actions: { en: "more actions", nl: "meer acties" },

  /* ---- expressive media family ------------------------------------------ */
  media_live: { en: "LIVE", nl: "LIVE" },
  media_radio: { en: "Radio", nl: "Radio" },
  media_volume: { en: "Volume", nl: "Volume" },
  media_stations: { en: "Stations", nl: "Zenders" },
  media_link_zones: { en: "Link zones", nl: "Zones koppelen" },
  media_zone_2: { en: "Zone 2", nl: "Zone 2" },
  media_limit: { en: "limit {value}", nl: "limiet {value}" },
  media_previous: { en: "Previous", nl: "Vorige" },
  media_next: { en: "Next", nl: "Volgende" },
  media_play_pause: { en: "Play/pause", nl: "Afspelen/pauzeren" },
  media_shuffle: { en: "Shuffle", nl: "Shuffle" },
  media_repeat: { en: "Repeat", nl: "Herhalen" },
  media_mute: { en: "Mute", nl: "Dempen" },
  media_volume_down: { en: "Volume down", nl: "Zachter" },
  media_volume_up: { en: "Volume up", nl: "Luider" },
  media_source: { en: "Source", nl: "Ingang" },
  media_turn_on: { en: "Turn on", nl: "Aanzetten" },
  media_turn_off: { en: "Turn off", nl: "Uitzetten" },
  media_power: { en: "Power", nl: "Aan/uit" },
  media_all_off: { en: "All off", nl: "Alles uit" },
  media_all_on: { en: "All on", nl: "Alles aan" },
  media_turning_on: { en: "Starting…", nl: "Opstarten…" },
  media_turning_off: { en: "Switching off…", nl: "Uitschakelen…" },
  media_back: { en: "Back", nl: "Terug" },
  media_close: { en: "Close", nl: "Sluiten" },
  media_linked: { en: "linked {offset}", nl: "gekoppeld {offset}" },
  media_unlinked: { en: "unlinked", nl: "ontkoppeld" },

};

function primaryTag(lang) {
  return String(lang || "en").trim().toLowerCase().split("-")[0] || "en";
}

/**
 * Resolve a language tag from `this.hass` (reads `hass.locale.language`) or
 * from a raw language string (for primitives with no `hass`, like
 * materia-calendar's `locale` prop). Falls back to English. Deliberately
 * never touches `navigator.language`.
 */
export function resolveLanguage(hassOrLang) {
  if (typeof hassOrLang === "string") return primaryTag(hassOrLang);
  return primaryTag(hassOrLang?.locale?.language ?? hassOrLang?.language);
}

/** Pick the right language out of a raw `{ en, nl, ... }` entry — the shape
 *  explanations.js's CONSUMABLES/ERRORS tables also use. */
export function pickLocalized(entry, hassOrLang) {
  if (!entry) return "";
  const lang = resolveLanguage(hassOrLang);
  return entry[lang] || entry.en || "";
}

function fill(str, vars) {
  if (!vars) return str;
  return Object.entries(vars).reduce(
    (s, [k, v]) => s.replaceAll(`{${k}}`, String(v)),
    str
  );
}

/**
 * Translate a key from the shared table.
 *
 *   t("unavailable", this.hass)
 *   t("sched_starts_at", this.hass, { time: "21:12" })
 *
 * `hassOrLang` is `this.hass` (preferred) or a raw language string. An
 * unrecognised key returns itself rather than throwing, so a typo shows up
 * as visible mistranslated text instead of a crash.
 */
export function t(key, hassOrLang, vars) {
  const entry = STRINGS[key];
  if (!entry) return key;
  return fill(pickLocalized(entry, hassOrLang), vars);
}

/** Translate `s` only when it is a key in the table; any other string (a
 *  user's own text, an entity name) passes through untouched. Editor schemas
 *  carry keys in their label/helper/title slots, so this is where they
 *  become words. */
export const tr = (s, hassOrLang, vars) =>
  typeof s === "string" && STRINGS[s] ? t(s, hassOrLang, vars) : s;

const LOC_PROPS = new Set(["label", "helper", "title", "secondary", "placeholder", "heading"]);
const locMemo = new WeakMap();

/**
 * Copy an editor schema (SmartEditor sections, an ha-form schema, select
 * options) with every key in a label/helper/title slot translated. Memoised
 * per object and language, so selector objects keep a stable identity across
 * renders (ha-selector rebuilds its control, closing dropdowns, otherwise).
 */
export function localize(node, hassOrLang) {
  const lang = resolveLanguage(hassOrLang);
  const walk = (n) => {
    if (!n || typeof n !== "object") return n;
    const proto = Object.getPrototypeOf(n);
    if (!Array.isArray(n) && proto !== Object.prototype && proto !== null) return n;
    const hit = locMemo.get(n);
    if (hit?.lang === lang) return hit.out;
    let out;
    if (Array.isArray(n)) out = n.map(walk);
    else {
      out = {};
      for (const [k, v] of Object.entries(n)) out[k] = LOC_PROPS.has(k) ? tr(v, lang) : walk(v);
    }
    locMemo.set(n, { lang, out });
    return out;
  };
  return walk(node);
}
