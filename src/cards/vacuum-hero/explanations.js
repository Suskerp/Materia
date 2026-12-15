/**
 * Actionable text for vacuum consumables and error codes.
 *
 * The integrations report opaque values — `sensor_time_left`, `filter_lifespan`,
 * `dustbin_full` — and a generic "<friendly name> needs attention" tells nobody
 * what to actually DO. These map to the chore.
 *
 * Scope is deliberate: consumables (a small closed set) and the error codes that
 * can be verified. Anything unmatched falls through to the raw value rather than
 * being hidden, so an unknown code is still visible and reportable.
 *
 * Where Home Assistant already localises something (entity states via
 * formatEntityState), we defer to it. These strings only cover what HA does not.
 *
 * The EN/NL lookup itself (`pickLocalized`) lives in ../../utils/i18n.js, which
 * every other card's UI text also goes through — this file only owns the
 * vacuum-specific CONSUMABLES/ERRORS vocabulary, not a second copy of the
 * language-resolution mechanism.
 */
import { pickLocalized } from "../../utils/i18n.js";

/** Consumable chores, keyed by a fragment of the entity id. FIRST MATCH WINS,
 *  so the specific Ecovacs parts come before the bare "filter"/"mop" fragments
 *  they contain (dust_container_filter, mop_washing_tray). */
const CONSUMABLES = [
  // Ecovacs (deebot-client lifespans, percentage based)
  { match: ["unit_care"], en: "Time for a clean-up: sensors, wheels and charging contacts", nl: "Tijd voor onderhoud: sensoren, wielen en laadcontacten" },
  { match: ["dust_container_filter"], en: "Replace the dustbin filter", nl: "Vervang de stofbakfilter" },
  { match: ["dust_bag"], en: "Replace the dust bag in the station", nl: "Vervang de stofzak in het station" },
  { match: ["dust_bucket"], en: "Clean the dustbin", nl: "Reinig de stofbak" },
  { match: ["mop_washing_tray"], en: "Clean the mop washing tray", nl: "Reinig de dweilwasbak" },
  { match: ["round_mop"], en: "Replace the round mops", nl: "Vervang de ronde dweilen" },
  { match: ["heavy_duty_cleaning_solution"], en: "Refill the heavy-duty detergent", nl: "Vul het sterke reinigingsmiddel bij" },
  { match: ["cleaning_solution"], en: "Refill the detergent", nl: "Vul het reinigingsmiddel bij" },
  { match: ["sensor_time_left", "sensor_lifespan"], en: "Clean the robot's sensors (cliff and wall sensors)", nl: "Maak de sensoren van de robot schoon (val- en muursensoren)" },
  { match: ["main_brush"], en: "Replace the main brush", nl: "Vervang de hoofdborstel" },
  { match: ["side_brush"], en: "Replace the side brush", nl: "Vervang de zijborstel" },
  { match: ["filter"], en: "Replace the filter", nl: "Vervang het filter" },
  { match: ["strainer"], en: "Clean the dock strainer", nl: "Reinig de dockzeef" },
  { match: ["maintenance_brush"], en: "Clean the dock brush", nl: "Maak de dockborstel schoon" },
  { match: ["mop_life", "mop_time"], en: "Replace the mop pad", nl: "Vervang de dweil" },
];

/**
 * Error codes. Roborock reports snake_case slugs; Ecovacs reports its own set.
 * Only entries that could be verified are here — the rest fall through.
 */
const ERRORS = [
  { match: ["dustbin_full", "bin_full", "dust_bin_full"], en: "Empty the dustbin", nl: "Leeg de stofbak" },
  { match: ["water_box_empty", "low_water", "no_water"], en: "Refill the water tank", nl: "Vul het waterreservoir bij" },
  { match: ["waste_water_tank_full", "dirty_water_full"], en: "Empty the dirty water tank", nl: "Leeg het vuilwaterreservoir" },
  { match: ["main_brush_stuck", "main_brush_jammed"], en: "Free the main brush", nl: "Maak de hoofdborstel vrij" },
  { match: ["side_brush_stuck", "side_brush_jammed"], en: "Free the side brush", nl: "Maak de zijborstel vrij" },
  { match: ["wheel_stuck", "wheels_stuck", "stuck"], en: "The wheels are stuck: move it clear", nl: "De wielen zitten vast: haal het obstakel weg" },
  { match: ["cliff_sensor", "cliff"], en: "Clean the cliff sensors", nl: "Maak de valsensoren schoon" },
  { match: ["filter_blocked", "filter_dirty"], en: "Clean or replace the filter", nl: "Reinig of vervang het filter" },
  { match: ["bumper_stuck", "bumper"], en: "Free the bumper", nl: "Maak de bumper vrij" },
  { match: ["dock", "charger"], en: "Check the dock connection", nl: "Controleer de verbinding met het dock" },
  { match: ["low_battery", "battery_low"], en: "Battery too low: let it charge", nl: "Accu te laag: laat hem opladen" },
  { match: ["trapped", "cannot_move", "stuck_in_place"], en: "It is trapped: move it clear", nl: "De robot zit vast: haal hem los" },
  { match: ["mop_missing", "no_mop"], en: "Attach the mop pad", nl: "Bevestig de dweil" },
  { match: ["full", "container_full"], en: "Empty the container", nl: "Leeg het reservoir" },
];

/**
 * Ecovacs reports a NUMBER (sensor.<robot>_error), from deebot-client's
 * ERROR_CODES. Each row: the codes that mean the same chore, then EN and NL.
 * A code that is not here falls back to the text Home Assistant carries in
 * the sensor's `description` attribute, so a new code is never just a number.
 */
const ECOVACS_CODES = [
  [[101], "Battery low: let it charge", "Accu bijna leeg: laat hem opladen"],
  [[102, 402], "The robot is off the floor: put it back down", "De robot staat niet op de vloer: zet hem terug"],
  [[103, 203, 204, 405, 424], "A wheel is blocked: check and free the wheels", "Een wiel zit vast: controleer de wielen en maak ze vrij"],
  [[104], "Clean the cliff sensors", "Maak de valsensoren schoon"],
  [[105, 408], "The robot is stuck: move it clear", "De robot zit vast: haal hem los"],
  [[106], "Replace the side brushes", "Vervang de zijborstels"],
  [[107], "Replace the dustbin filter", "Vervang de stofbakfilter"],
  [[108, 601], "A side brush is tangled: free it", "Een zijborstel zit verstrikt: maak hem vrij"],
  [[109, 602], "The main brush is tangled: free it", "De hoofdborstel zit verstrikt: maak hem vrij"],
  [[110], "Put the dustbin back", "Plaats de stofbak terug"],
  [[111, 407], "The bumper is stuck: tap it loose and check for debris", "De bumper zit vast: tik hem los en kijk of er vuil achter zit"],
  [[112, 208, 209], "Laser sensor problem: clean it and check nothing blocks it", "Probleem met de lasersensor: maak hem schoon en kijk of niets hem blokkeert"],
  [[113], "Replace the main brush", "Vervang de hoofdborstel"],
  [[114], "Empty the dustbin", "Leeg de stofbak"],
  [[115], "Battery fault: restart the robot", "Accufout: herstart de robot"],
  [[116, 202, 403, 430, 431, 432, 433, 434, 435], "Sensor fault: clean the sensors and restart the robot", "Sensorfout: maak de sensoren schoon en herstart de robot"],
  [[117], "Gyroscope fault: restart the robot on a flat floor", "Gyroscoopfout: herstart de robot op een vlakke vloer"],
  [[118], "Clean the strainer", "Reinig de zeef"],
  [[119], "Fan fault: clean the dustbin and the filter", "Ventilatorfout: reinig de stofbak en het filter"],
  [[120, 125], "Water tank fault: take it out and put it back", "Fout met het waterreservoir: haal het eruit en plaats het terug"],
  [[126], "Put the water tank back", "Plaats het waterreservoir terug"],
  [[121, 129, 1007], "A mop plate is jammed: free the mops", "Een dweilplaat zit vast: maak de dweilen vrij"],
  [[128], "Attach both mop plates", "Bevestig beide dweilplaten"],
  [[201], "Put the air filter back", "Plaats het luchtfilter terug"],
  [[301, 322], "Refill the clean water tank", "Vul het schoonwaterreservoir bij"],
  [[302, 305, 318], "Empty the dirty water tank", "Leeg het vuilwaterreservoir"],
  [[303], "Put the clean water tank back", "Plaats het schoonwaterreservoir terug"],
  [[304, 323], "Put the dirty water tank back", "Plaats het vuilwaterreservoir terug"],
  [[306], "Put the cleaning sink filter back", "Plaats het filter van de wasbak terug"],
  [[307], "Station fault: unplug it for a minute and try again", "Fout in het station: haal de stekker er een minuut uit en probeer opnieuw"],
  [[-1, 308, 500, 4200], "No connection with the robot: check the Wi-Fi", "Geen verbinding met de robot: controleer de wifi"],
  [[309], "The water tank is overheating: let it cool down", "Het waterreservoir is oververhit: laat het afkoelen"],
  [[310], "Close the lid", "Sluit het deksel"],
  [[311, 312], "Replace the dust bag", "Vervang de stofzak"],
  [[314, 315], "Install the water supply module", "Plaats de watertoevoermodule"],
  [[317], "Refilling clean water failed: check the water supply", "Bijvullen van schoon water mislukt: controleer de watertoevoer"],
  [[319], "Refill the detergent", "Vul het reinigingsmiddel bij"],
  [[401], "The robot is tilted: put it on a flat floor", "De robot staat scheef: zet hem op een vlakke vloer"],
  [[409, 414, 415], "Clean the camera", "Maak de camera schoon"],
  [[410, 1062, 1068, 1088], "The robot lost its position: put it on the dock", "De robot is zijn positie kwijt: zet hem op het dock"],
  [[416], "Battery too hot: let it cool down", "Accu te warm: laat hem afkoelen"],
  [[417], "Battery too cold: move it somewhere warmer", "Accu te koud: zet hem op een warmere plek"],
  [[418], "The robot is in a no-go zone: move it out", "De robot staat in een verboden zone: zet hem erbuiten"],
  [[420], "The robot is off the map: put it on the dock", "De robot is buiten de kaart: zet hem op het dock"],
  [[1027], "Cannot find the dock: clear the area in front of it", "Kan het dock niet vinden: maak de ruimte ervoor vrij"],
  [[1052], "Replace the mop", "Vervang de dweil"],
  [[2036], "Something is in the way: remove it", "Er staat iets in de weg: haal het weg"],
];

/** Ecovacs codes that report progress, not a problem (cleaning complete,
 *  returning to charge, position updated, drying the mop). */
const ECOVACS_QUIET = [0, 100, 1021, 1024, 1053, 1061, 1071, 1094];

/** True when an error value means "nothing is wrong". */
export function isNoError(rawValue) {
  const v = String(rawValue ?? "").toLowerCase();
  if (["", "none", "ok", "off", "no_error"].includes(v)) return true;
  return /^-?\d+$/.test(v) && ECOVACS_QUIET.includes(Number(v));
}

function lookup(table, haystack, lang) {
  const h = String(haystack || "").toLowerCase();
  if (!h) return null;
  const hit = table.find((e) => e.match.some((m) => h.includes(m)));
  return hit ? pickLocalized(hit, lang) : null;
}

/** "Clean the sensors" for sensor.x_sensor_time_left, else null. */
export function explainConsumable(entityId, lang) {
  return lookup(CONSUMABLES, entityId, lang);
}

/**
 * "Empty the dustbin" for a `dustbin_full` error value or an Ecovacs code,
 * else the integration's own description of the code, else null.
 * `description` is the sensor's attribute, e.g. "BumpAbnormal: Bump sensor stuck".
 */
export function explainError(rawValue, lang, description) {
  const v = String(rawValue ?? "");
  if (/^-?\d+$/.test(v)) {
    const row = ECOVACS_CODES.find((r) => r[0].includes(Number(v)));
    if (row) return pickLocalized({ en: row[1], nl: row[2] }, lang);
    const full = String(description ?? "").trim();
    const text = full.split(":").pop().trim();
    return text && !/^todo/i.test(full) ? text : null;
  }
  return lookup(ERRORS, rawValue, lang);
}
