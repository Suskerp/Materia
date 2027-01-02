import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_STEPS,
  volumeSteps,
  volumeLimit,
  mediaControls,
  mediaPosition,
  visibleEdges,
  formatOffset,
  nextRepeat,
  nextSource,
  mediaByline,
  currentStationIndex,
  isMediaOff,
  isLive,
  playsStationOf,
  nowPlayingText,
  fitArtSize,
  ART_MIN,
  toolbarLayout,
  availableHeight,
} from "../src/utils/media.js";
import { kioskTracks } from "../src/cards/panel-host/layout.js";
import { panelSpec, panelCardConfig, hostCanShow } from "../src/primitives/panel-protocol.js";
import { heldValue, holdSkipButtons, DEFAULT_ATTRIBUTES } from "../src/utils/media.js";
import { themeSettings, schemeKey } from "../src/utils/art-settings.js";

const player = (attributes, state = "playing") => ({ state, attributes });

test("volume steps prefer volume_steps and fall back to volume_level x 99", () => {
  assert.equal(volumeSteps(player({ volume_steps: 35, volume_level: 0.9 })), 35);
  assert.equal(volumeSteps(player({ volume_steps: "42" })), 42, "template attributes may arrive as strings");
  assert.equal(volumeSteps(player({ volume_level: 0.5 })), 50);
  assert.equal(volumeSteps(player({ volume_level: 1 })), MAX_STEPS);
  assert.equal(volumeSteps(player({ volume_steps: null, volume_level: 0.2 })), 20);
  assert.equal(volumeSteps(player({ volume_steps: "", volume_level: 0.3 })), 30);
  assert.equal(volumeSteps(player({})), 0);
  assert.equal(volumeSteps(undefined), 0);
});

test("volume limit comes from the limit attribute, else the full scale", () => {
  assert.equal(volumeLimit(player({ limit: 70 })), 70);
  assert.equal(volumeLimit(player({ limit: "60" })), 60);
  assert.equal(volumeLimit(player({ limit: 150 })), MAX_STEPS, "capped at the scale");
  assert.equal(volumeLimit(player({ limit: 0 })), MAX_STEPS, "zero is no limit, not mute");
  assert.equal(volumeLimit(player({ limit: "none" })), MAX_STEPS);
  assert.equal(volumeLimit(player({})), MAX_STEPS);
});

test("controls: an explicit controls list wins over supported_features", () => {
  assert.deepEqual(
    mediaControls(player({ controls: ["play_pause"], supported_features: 0xffffff })),
    ["play_pause"]
  );
  assert.deepEqual(mediaControls(player({ controls: [] , supported_features: 0xffffff })), []);
});

test("controls fall back to the MediaPlayerEntityFeature bits", () => {
  // PAUSE | SEEK | PREVIOUS | NEXT | PLAY | SHUFFLE | REPEAT
  const all = 1 | 2 | 16 | 32 | 16384 | 32768 | 262144;
  assert.deepEqual(mediaControls(player({ supported_features: all, media_duration: 200 })), [
    "play_pause",
    "previous",
    "next",
    "seek",
    "shuffle",
    "repeat",
  ]);
  assert.deepEqual(
    mediaControls(player({ supported_features: all })),
    ["play_pause", "previous", "next", "shuffle", "repeat"],
    "seek needs a duration to seek in"
  );
  assert.deepEqual(mediaControls(player({ supported_features: 16384 })), ["play_pause"], "PLAY alone still plays");
  assert.deepEqual(mediaControls(player({ supported_features: 4 | 8 })), [], "volume-only players have no transport");
  assert.deepEqual(mediaControls(undefined), []);
});

test("first/last are computed from VISIBLE buttons only", () => {
  assert.deepEqual(visibleEdges([true, true, true]), { first: 0, last: 2 });
  // shuffle and repeat hidden (radio): the volume button is both ends.
  assert.deepEqual(visibleEdges([false, false, true]), { first: 2, last: 2 });
  // a hidden FIRST sibling must not leave the visible first button square.
  assert.deepEqual(visibleEdges([false, true, true]), { first: 1, last: 2 });
  assert.deepEqual(visibleEdges([true, true, false]), { first: 0, last: 1 });
  assert.deepEqual(visibleEdges([false, false]), { first: -1, last: -1 });
  assert.deepEqual(visibleEdges([]), { first: -1, last: -1 });
});

test("zone offsets carry an explicit sign", () => {
  assert.equal(formatOffset(3), "+3");
  assert.equal(formatOffset(-15), "−15");
  assert.equal(formatOffset(0), "±0");
  assert.equal(formatOffset("-2"), "−2");
  assert.equal(formatOffset(undefined), "");
  assert.equal(formatOffset("x"), "");
});

test("repeat cycles off -> all -> one -> off", () => {
  assert.equal(nextRepeat("off"), "all");
  assert.equal(nextRepeat("all"), "one");
  assert.equal(nextRepeat("one"), "off");
  assert.equal(nextRepeat(undefined), "all");
});

test("source button cycles source_list", () => {
  const s = player({ source: "NET", source_list: ["CD", "NET", "UHD"] });
  assert.equal(nextSource(s), "UHD");
  assert.equal(nextSource(player({ source: "UHD", source_list: ["CD", "NET", "UHD"] })), "CD");
  assert.equal(nextSource(player({ source: "?", source_list: ["CD"] })), "CD");
  assert.equal(nextSource(player({})), null);
});

test("media position advances while playing and stops at the duration", () => {
  const t0 = Date.parse("2026-11-07T12:00:00Z");
  const a = { media_position: 10, media_duration: 100, media_position_updated_at: "2026-11-07T12:00:00Z" };
  assert.equal(mediaPosition(player(a), t0 + 5000), 15);
  assert.equal(mediaPosition(player(a, "paused"), t0 + 5000), 10);
  assert.equal(mediaPosition(player(a), t0 + 500000), 100);
  assert.equal(mediaPosition(player({})), null);
});

test("byline drops an album that repeats the title", () => {
  assert.equal(mediaByline({ media_artist: "A", media_album_name: "B", media_title: "T" }), "A · B");
  assert.equal(mediaByline({ media_artist: "A", media_album_name: "T", media_title: "T" }), "A");
  assert.equal(mediaByline({}), "");
});

test("the current station matches by match key or by name", () => {
  const stations = [{ name: "Radio 1" }, { name: "Klara", match: ["Klara", "Klara Continuo"] }];
  assert.equal(currentStationIndex(stations, player({ media_title: "Radio 1" })), 0);
  assert.equal(currentStationIndex(stations, player({ media_album_name: "Klara Continuo" })), 1);
  assert.equal(currentStationIndex(stations, player({ media_title: "Other" })), -1);
});

test("off and live", () => {
  assert.equal(isMediaOff(player({}, "off")), true);
  assert.equal(isMediaOff(player({}, "unavailable")), true);
  assert.equal(isMediaOff(undefined), true);
  assert.equal(isMediaOff(player({}, "idle")), false);
  assert.equal(isLive(player({ live: true })), true);
  assert.equal(isLive(player({ live: "true" })), true);
  assert.equal(isLive(player({})), false);
});

test("panel registry entries: a card, { card }, or { cards }, with an optional heading", () => {
  const grid = { type: "custom:materia-tile-grid" };
  const spec = (heading, cards) => ({ heading, cards, actions: [], head: true });
  assert.deepEqual(panelSpec(grid), spec("", [grid]));
  assert.deepEqual(panelSpec({ heading: "Zenders", card: grid }), spec("Zenders", [grid]));
  assert.deepEqual(panelSpec({ heading: "Volume", cards: [grid, grid] }), spec("Volume", [grid, grid]));
  assert.deepEqual(panelSpec(undefined, { card: grid, heading: "Own" }), spec("Own", [grid]),
    "no entry: the request's own card");
  assert.deepEqual(panelSpec({ card: grid }, { heading: "Request" }), spec("Request", [grid]),
    "the entry's heading wins, else the request's");
  assert.deepEqual(panelSpec(null, {}), spec("", []));
  assert.deepEqual(panelSpec({ style: "tap" }, { card: grid }), spec("", [grid]),
    "an entry without content is ignored");
});

test("panel head: actions sit beside the heading; head: false leaves the head row out", () => {
  const grid = { type: "custom:materia-tile-grid" };
  const chip = { type: "custom:materia-chips" };
  assert.deepEqual(panelSpec({ heading: "Volume", actions: [chip], cards: [grid] }).actions, [chip]);
  assert.deepEqual(panelSpec(undefined, { card: grid, actions: [chip] }).actions, [chip], "a request may bring them");
  assert.deepEqual(panelSpec({ card: grid, actions: [] }, { actions: [chip] }).actions, [], "the entry's actions win");
  assert.deepEqual(panelSpec({ type: "a", actions: [chip] }).actions, [], "a bare card's own keys are its config");
  assert.deepEqual(panelSpec({ card: grid, actions: chip }).actions, [], "actions must be a list");
  assert.equal(panelSpec({ card: grid }).head, true);
  assert.equal(panelSpec({ card: grid, head: false }).head, false);
  assert.equal(panelSpec(undefined, { card: grid, head: false }).head, false);
  assert.equal(panelSpec({ type: "a", head: false }).head, true, "a bare card's own keys are its config");
});

test("one panel card is shown as is, several in a stretching materia-stack column", () => {
  const a = { type: "a" };
  const b = { type: "b" };
  assert.deepEqual(panelCardConfig({ cards: [a] }), a);
  assert.deepEqual(panelCardConfig({ cards: [a, b] }), { type: "custom:materia-stack", direction: "column", cards: [a, b] });
});

test("a host takes a request it has a panel for, or one that brings its own card", () => {
  assert.equal(hostCanShow({ volume: { type: "a" } }, { panel: "volume" }), true);
  assert.equal(hostCanShow({ volume: { type: "a" } }, { panel: "stations" }), false, "an outer host may have it");
  assert.equal(hostCanShow({}, { panel: "x", card: { type: "a" } }), true);
  assert.equal(hostCanShow(undefined, { panel: "x" }), false);
  assert.equal(hostCanShow({ volume: { style: "tap" } }, { panel: "volume" }), false, "no content: not this host's");
});

test("Material You settings: per-user helper, then global, then defaults", () => {
  const hass = {
    user: { id: "u1" },
    states: {
      "input_select.material_you_scheme_u1": { state: "Vibrant" },
      "input_select.material_you_scheme": { state: "content" },
      "input_number.material_you_contrast": { state: "0.5" },
      "input_select.material_you_spec": { state: "unknown" },
    },
  };
  assert.deepEqual(themeSettings(hass), { scheme: "Vibrant", contrast: 0.5, spec: "2025", platform: "phone", customColors: "" });
  assert.equal(themeSettings({ user: { id: "u2" }, states: hass.states }).scheme, "content");
  assert.deepEqual(themeSettings(undefined), { scheme: "tonalspot", contrast: 0, spec: "2025", platform: "phone", customColors: "" });
  assert.equal(schemeKey("Tonal Spot"), "tonalspot");
  assert.equal(schemeKey("fruit_salad"), "fruitsalad");
});

test("now-playing text shows each distinct value once (Google TV, TV app without a title)", () => {
  const np = nowPlayingText({ source: "Google TV", app: "TV VLAANDEREN", title: "TV VLAANDEREN" });
  assert.deepEqual(np, { chip: "Google TV", title: "TV VLAANDEREN", subtitle: "", appChip: null });
  // Case and whitespace do not make a value new.
  assert.equal(nowPlayingText({ source: "Google TV", app: " tv  vlaanderen", title: "TV VLAANDEREN" }).chip, "Google TV");
  assert.equal(nowPlayingText({ source: "Spotify", app: "spotify", title: "Song" }).chip, "Spotify");
});

test("now-playing text keeps a distinct app and drops empty or repeated byline parts", () => {
  assert.deepEqual(
    nowPlayingText({ source: "Streaming", app: "Spotify", title: "Late Night Tones", artist: "Nova Quartet", album: "After Hours" }),
    { chip: "Streaming · Spotify", title: "Late Night Tones", subtitle: "Nova Quartet · After Hours", appChip: "Spotify" }
  );
  assert.equal(nowPlayingText({ title: "T", artist: "", album: "B" }).subtitle, "B");
  assert.equal(nowPlayingText({ title: "Same", artist: "A", album: "same" }).subtitle, "A");
  assert.equal(nowPlayingText({ title: "T", artist: "A", album: "a" }).subtitle, "A");
  assert.equal(nowPlayingText({ source: "Radio", title: "" }).title, "Radio", "no title: the source");
  assert.deepEqual(nowPlayingText(), { chip: "", title: "", subtitle: "", appChip: null });
});

test("toolbar layout is decided on the VISIBLE buttons", () => {
  const prod = [{ type: "shuffle" }, { type: "repeat" }, { type: "volume", style: "ring" }];
  // Google TV: no shuffle / repeat, so volume is the only visible button.
  assert.equal(toolbarLayout(prod, ["play_pause"]).mode, "pill", "alone: the wide Volume button");
  const tv = toolbarLayout(prod, [], true);
  assert.deepEqual([tv.visible, tv.first, tv.last, tv.solo], [[false, false, true], 2, 2, true]);
  // Spotify: all three visible, a connected group in both layouts.
  assert.equal(toolbarLayout(prod, ["shuffle", "repeat"], true).mode, "group");
  // One custom button alone stays a (solo) group, never the volume pill.
  assert.equal(toolbarLayout([{ type: "shuffle" }, { icon: "mdi:power" }], [], true).mode, "group");
  assert.equal(toolbarLayout([{ type: "shuffle" }], [], true).mode, "none");
});

test("kiosk fill height runs from the scope's top to the viewport bottom", () => {
  assert.equal(availableHeight(676, 56), 620, "HA header shown");
  assert.equal(availableHeight(676, 0), 676, "header hidden by kiosk mode");
  assert.equal(availableHeight(676, -20), 676, "scrolled: never taller than the viewport");
  assert.equal(availableHeight(400, 500), 0);
});

test("art_size auto: the cover absorbs exactly the spare room, within 136 px and the width/art_max", () => {
  // Unbounded height (further down a column): fill the width up to the max.
  assert.equal(fitArtSize({ current: 300, max: 358, spare: null }), 358);
  // A swipe slide 120 px too short: shrink by 120.
  assert.equal(fitArtSize({ current: 358, max: 358, spare: -120 }), 238);
  // Room left: grow, but never past the width / art_max.
  assert.equal(fitArtSize({ current: 238, max: 358, spare: 50 }), 288);
  assert.equal(fitArtSize({ current: 300, max: 358, spare: 500 }), 358);
  // Never below the prototype's 136 px, even when it still overflows.
  assert.equal(fitArtSize({ current: 200, max: 358, spare: -400 }), ART_MIN);
  // Stable: once it fits, the same measurement gives the same size.
  assert.equal(fitArtSize({ current: 238, max: 358, spare: 0 }), 238);
});

test("kiosk tracks: one width drives closed, open and the sheet fallback", () => {
  // Stacked below 600 px: no panel at all.
  assert.deepEqual(kioskTracks(500, true), { stacked: true, canOpen: false, columns: null, panel: 0 });
  // Closed: exactly 50/50 with a 48 px gap, five px tracks.
  assert.equal(kioskTracks(1000, false).columns, "476px 48px 476px 0px 0px");
  // The user's tablet (~1000 px viewport, 32 px padding): the cover shrinks
  // so the player keeps 360 px and the panel still fits.
  const tablet = kioskTracks(936, true);
  assert.equal(tablet.canOpen, true);
  const [cover, gap1, player, gap2, panel] = tablet.columns.split(" ").map((v) => parseFloat(v));
  assert.equal(cover + gap1 + player + gap2 + panel, 936);
  assert.ok(player >= 360 && cover >= 200 && panel >= 320, tablet.columns);
  // The 1280 px design: every column at a comfortable size.
  const wide = kioskTracks(1216, true).columns.split(" ").map((v) => parseFloat(v));
  assert.ok(wide[2] >= 360 && wide[4] <= 400 && wide[0] <= 400);
  // Too narrow to open: buttons get a sheet, the layout stays closed.
  const narrow = kioskTracks(800, true);
  assert.equal(narrow.canOpen, false);
  assert.equal(narrow.columns, kioskTracks(800, false).columns);
});

test("a tapped shuffle/repeat value shows until the player reports it or the hold ends", () => {
  const pending = { value: true, until: 1000 };
  assert.equal(heldValue(pending, false, 500), true, "player not caught up yet");
  assert.equal(heldValue(pending, true, 600), true);
  assert.equal(heldValue(pending, false, 1500), false, "hold over: the player wins");
  assert.equal(heldValue(undefined, "all", 0), "all");
});

test("previous/next survive the brief gap while a track changes", () => {
  const a = holdSkipButtons(null, { prev: true, next: true }, 0);
  assert.deepEqual([a.prev, a.next], [true, true]);
  const gap = holdSkipButtons(a.hold, { prev: false, next: false }, 1500);
  assert.deepEqual([gap.prev, gap.next], [true, true], "held during the gap");
  const later = holdSkipButtons(gap.hold, { prev: false, next: false }, 6000);
  assert.deepEqual([later.prev, later.next], [false, false], "a source without skip loses them after the hold");
});

test("a radio station from a library is a live stream", () => {
  const station = { media_content_id: "library://radio/3" };
  assert.equal(isLive({ state: "playing", attributes: station }), true);
  assert.equal(isLive({ state: "idle", attributes: station }), false, "an idle player keeps the ID of the last station");
  assert.equal(isLive({ state: "playing", attributes: { ...station, live: false } }), false, "the player says it itself");
  assert.equal(isLive({ state: "playing", attributes: { media_content_id: "library://track/3" } }), false);
});

test("an amplifier plays the station of another player", () => {
  const sender = (state, id) => ({ state, attributes: { media_content_id: id } });
  const amplifier = (source) => ({ state: "playing", attributes: { source } });
  const radio = "library://radio/3";
  assert.equal(playsStationOf(sender("playing", radio), amplifier("AirPlay")), true);
  assert.equal(playsStationOf(sender("idle", radio), amplifier("Spotify")), false);
  assert.equal(playsStationOf(sender("idle", radio), amplifier("AirPlay"), ["AirPlay"]), true, "the sender says idle while the music plays");
  assert.equal(playsStationOf(sender("idle", radio), amplifier("Spotify"), ["AirPlay"]), false);
  assert.equal(playsStationOf(sender("playing", "library://track/3"), amplifier("AirPlay"), "AirPlay"), false);
});

test("a scope's live statement outranks what the player reports", () => {
  const radio = player({ live: true });
  const track = player({});
  assert.equal(isLive(track, { ...DEFAULT_ATTRIBUTES, live_state: true }), true, "AirPlay radio reported as a track");
  assert.equal(isLive(radio, { ...DEFAULT_ATTRIBUTES, live_state: false }), false, "the scope says it is not live");
  assert.equal(isLive(radio, DEFAULT_ATTRIBUTES), true, "without a statement the player is taken at its word");
});
