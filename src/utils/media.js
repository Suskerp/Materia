/**
 * Pure media-player helpers shared by the expressive media family
 * (materia-media variant player, materia-media-progress variant player,
 * materia-button-group transport/toolbar, materia-volume, the volume
 * ring, the media header and the station grid). No DOM, no Lit: unit-tested.
 */

/** Volume scale of the Arcam template player: 0..99 steps. */
export const MAX_STEPS = 99;

/** HA MediaPlayerEntityFeature bits read by mediaControls(). */
export const MEDIA_FEATURE = {
  PAUSE: 1,
  SEEK: 2,
  PREVIOUS_TRACK: 16,
  NEXT_TRACK: 32,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  REPEAT_SET: 262144,
};

const finite = (v) => (v === null || v === undefined || v === "" ? NaN : Number(v));

/**
 * Where each non-standard media reading comes from: the Arcam template
 * player's attribute names, plus `steps`, the volume scale used when the
 * player publishes no step attribute (100 for a percent-based player). A
 * card's `attributes:` (else its panel host's) overrides any key; a name set
 * to false (or null) is ignored.
 */
export const DEFAULT_ATTRIBUTES = Object.freeze({
  volume_steps: "volume_steps",
  limit: "limit",
  controls: "controls",
  live: "live",
  transition: "transition",
  input: "input",
  steps: MAX_STEPS,
});

const plainObject = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : null);

/** The map in force, per key: the card's own `attributes:`, else the scope's, else the defaults. */
export function resolveAttributes(own, scoped) {
  const s = plainObject(scoped);
  const o = plainObject(own);
  return s || o ? { ...DEFAULT_ATTRIBUTES, ...s, ...o } : DEFAULT_ATTRIBUTES;
}

/** Value of the attribute mapped to `key` (undefined when the map turns it off). */
export function mediaAttr(stateObj, key, map = DEFAULT_ATTRIBUTES) {
  const name = map && key in map ? map[key] : DEFAULT_ATTRIBUTES[key];
  return name ? stateObj?.attributes?.[name] : undefined;
}

/** The volume scale: the map's `steps` (a positive number), else MAX_STEPS. */
export function maxSteps(map = DEFAULT_ATTRIBUTES) {
  const n = finite(map?.steps);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : MAX_STEPS;
}

/** Volume in steps: the `volume_steps` attribute when the player publishes it, else volume_level x steps. */
export function volumeSteps(stateObj, map = DEFAULT_ATTRIBUTES) {
  const max = maxSteps(map);
  const steps = finite(mediaAttr(stateObj, "volume_steps", map));
  if (Number.isFinite(steps)) return Math.max(0, Math.min(max, Math.round(steps)));
  const level = finite(stateObj?.attributes?.volume_level);
  return Number.isFinite(level) ? Math.round(Math.max(0, Math.min(1, level)) * max) : 0;
}

/** Upper volume limit in steps from the `limit` attribute; no (valid) limit = the full scale. */
export function volumeLimit(stateObj, map = DEFAULT_ATTRIBUTES) {
  const max = maxSteps(map);
  const l = finite(mediaAttr(stateObj, "limit", map));
  return Number.isFinite(l) && l > 0 ? Math.min(Math.round(l), max) : max;
}

export function isMediaOff(stateObj) {
  return !stateObj || ["off", "unavailable", "unknown"].includes(stateObj.state);
}

export function isLive(stateObj, map = DEFAULT_ATTRIBUTES) {
  // A panel host with a `live_entity` says it for every card inside it.
  if (typeof map?.live_state === "boolean") return map.live_state;
  const v = mediaAttr(stateObj, "live", map);
  return v == null ? playsStation(stateObj) : v === true || v === "true" || v === "on";
}

const isActive = (stateObj) => ["playing", "paused", "buffering"].includes(stateObj?.state);

/** The last thing in the player is a radio station, such as `library://radio/3` of Music Assistant. */
const hasStation = (stateObj) => /^[\w.-]+:\/\/radio\//.test(String(stateObj?.attributes?.media_content_id ?? ""));

const playsStation = (stateObj) => isActive(stateObj) && hasStation(stateObj);

/**
 * `player` plays a station that `sender` sends to it. Without `sources`, the sender must play.
 * With `sources`, the source of the player decides, because a sender can report `idle` while
 * the player still plays its stream.
 */
export function playsStationOf(sender, player, sources) {
  const names = [sources ?? []].flat();
  if (!names.length) return playsStation(sender);
  return isActive(player) && hasStation(sender) && names.includes(player.attributes?.source);
}

/**
 * Which transport controls work right now. A player that publishes a
 * `controls` list (the Arcam template player) is taken at its word; anything
 * else is read from supported_features.
 */
export function mediaControls(stateObj, map = DEFAULT_ATTRIBUTES) {
  const a = stateObj?.attributes ?? {};
  const controls = mediaAttr(stateObj, "controls", map);
  if (Array.isArray(controls)) return controls.map(String);
  const f = Number(a.supported_features) || 0;
  const out = [];
  if (f & (MEDIA_FEATURE.PAUSE | MEDIA_FEATURE.PLAY)) out.push("play_pause");
  if (f & MEDIA_FEATURE.PREVIOUS_TRACK) out.push("previous");
  if (f & MEDIA_FEATURE.NEXT_TRACK) out.push("next");
  if (f & MEDIA_FEATURE.SEEK && Number(a.media_duration) > 0) out.push("seek");
  if (f & MEDIA_FEATURE.SHUFFLE_SET) out.push("shuffle");
  if (f & MEDIA_FEATURE.REPEAT_SET) out.push("repeat");
  return out;
}

/** Live media position in seconds (null when the player reports none). */
export function mediaPosition(stateObj, now = Date.now()) {
  const a = stateObj?.attributes ?? {};
  const pos = finite(a.media_position);
  if (!Number.isFinite(pos)) return null;
  let p = pos;
  if (stateObj.state === "playing" && a.media_position_updated_at) {
    const t = new Date(a.media_position_updated_at).getTime();
    if (Number.isFinite(t)) p += Math.max(0, now - t) / 1000;
  }
  const dur = finite(a.media_duration);
  return Number.isFinite(dur) && dur > 0 ? Math.min(p, dur) : p;
}

/** Repeat cycle of the toolbar button: off -> all -> one -> off. */
export function nextRepeat(current) {
  return { off: "all", all: "one", one: "off" }[current ?? "off"] ?? "all";
}

/**
 * First and last VISIBLE index of a connected row. Outer radii must follow
 * what is shown: a hidden sibling must never make a visible button lose (or
 * keep) its rounded outer end, which is what :first-child/:last-child did.
 */
export function visibleEdges(visible) {
  let first = -1;
  let last = -1;
  visible.forEach((v, i) => {
    if (!v) return;
    if (first < 0) first = i;
    last = i;
  });
  return { first, last };
}

/** "+3", "−2" or "±0" for a zone offset; "" when there is none. */
export function formatOffset(offset) {
  const n = finite(offset);
  if (!Number.isFinite(n)) return "";
  return `${n > 0 ? "+" : n < 0 ? "−" : "±"}${Math.abs(n)}`;
}

/** "artist · album" (the album is dropped when it merely repeats the title). */
export function mediaByline(attributes) {
  const a = attributes ?? {};
  const album = a.media_album_name && a.media_album_name !== a.media_title ? a.media_album_name : null;
  return [a.media_artist, album].filter(Boolean).join(" · ");
}

const norm = (s) => String(s ?? "").trim().replace(/\s+/g, " ").toLowerCase();
/** Same text, ignoring case and whitespace (empty is never the same). */
export const sameText = (a, b) => !!norm(a) && norm(a) === norm(b);
const same = sameText;

/**
 * Now-playing text with every distinct value shown once. Players that report
 * no title fall back to the app or source name (Google TV: title = app =
 * "TV VLAANDEREN", source = "Google TV"), so values are compared case- and
 * whitespace-insensitively:
 *   chip     — source, plus " · app" when the app is neither title nor source
 *   title    — the title (else the source)
 *   subtitle — artist · album, empty parts and repeats of the title dropped
 *   appChip  — the app, unless it equals the title or the source
 */
export function nowPlayingText({ source, app, title, artist, album } = {}) {
  const t = String(title ?? "").trim() || String(source ?? "").trim();
  const distinctApp = app && !same(app, t) && !same(app, source) ? String(app).trim() : "";
  const chip = [String(source ?? "").trim(), distinctApp].filter(Boolean).join(" · ");
  const parts = [];
  for (const p of [artist, album]) {
    const v = String(p ?? "").trim();
    if (v && !same(v, t) && !parts.some((q) => same(q, v))) parts.push(v);
  }
  return { chip, title: t, subtitle: parts.join(" · "), appChip: distinctApp || null };
}

/* ---- toolbar -------------------------------------------------------------- */

/**
 * What the media toolbar shows, decided on the VISIBLE buttons (shuffle and
 * repeat hide when the player can't do them), never on the configured list.
 * `items` are normalised entries ({ type, … }).
 *   mode "none"  — nothing visible
 *   mode "pill"  — volume is the only visible button: the wide "Volume" button
 *   mode "group" — the connected toolbar (also a single non-volume button)
 */
export function toolbarLayout(items, controls) {
  const visible = items.map((b) => {
    if (b.type === "shuffle") return controls.includes("shuffle");
    if (b.type === "repeat") return controls.includes("repeat");
    return true;
  });
  const { first, last } = visibleEdges(visible);
  const solo = first >= 0 && first === last;
  let mode = "group";
  if (first < 0) mode = "none";
  else if (solo && items[first].type === "volume") mode = "pill";
  return { visible, first, last, solo, mode };
}

/**
 * A value set by a tap, shown until the player reports it or `until` passes:
 * `pending` = { value, until } (ms) or undefined.
 */
export function heldValue(pending, reported, now = Date.now()) {
  if (!pending || now > pending.until || reported === pending.value) return reported;
  return pending.value;
}

/**
 * Previous/next during a track change: the player briefly reports neither, so
 * keep the last pair for `holdMs` instead of collapsing the transport to one
 * button. Returns the pair to show and the new hold.
 */
export function holdSkipButtons(hold, { prev, next }, now = Date.now(), holdMs = 4000) {
  if (prev || next) return { prev, next, hold: { prev, next, until: now + holdMs } };
  if (hold && now <= hold.until) return { prev: hold.prev, next: hold.next, hold };
  return { prev, next, hold: null };
}

/**
 * "turning_on" / "turning_off" while a player is on its way (an Arcam waking
 * from standby takes seconds), else null. Read from the `transition` attribute.
 */
export function powerTransition(stateObj, map = DEFAULT_ATTRIBUTES) {
  const v = mediaAttr(stateObj, "transition", map);
  return v === "turning_on" || v === "turning_off" ? v : null;
}

/** Kiosk height: from the scope's top to the bottom of the visible viewport. */
export function availableHeight(viewportHeight, top) {
  return Math.max(0, Math.round(viewportHeight - Math.max(0, top)));
}

/* ---- art_size: auto ------------------------------------------------------ */

/** Smallest cover in auto mode (tuned prototype), and the default largest. */
export const ART_MIN = 136;
export const ART_MAX = 420;
/** Kept free below the player inside a clipping container: room for a swipe card's pagination dots. */
export const ART_FIT_MARGIN = 80;

/**
 * Cover size for art_size: auto. `max` is the width available (capped by
 * art_max); `spare` is the vertical room left below the player in the space
 * it really has — negative when it overflows — or null when nothing bounds
 * its height. The cover grows or shrinks by exactly that room, which fits in
 * one step (the player moves by the same amount).
 */
export function fitArtSize({ current, max, spare }) {
  const cap = Math.max(ART_MIN, Math.floor(max));
  if (spare == null || !Number.isFinite(spare)) return cap;
  return Math.round(Math.max(ART_MIN, Math.min(cap, current + spare)));
}

/** Next entry of source_list after the current source (null when there is no list). */
export function nextSource(stateObj) {
  const a = stateObj?.attributes ?? {};
  const list = Array.isArray(a.source_list) ? a.source_list : [];
  if (!list.length) return null;
  const i = list.indexOf(a.source);
  return list[(i + 1) % list.length];
}

export { currentStationIndex } from "./tile-match.js";

/**
 * The card a volume button opens when no panel host offers a `volume` panel:
 * the player's own volume control. A host's `panels.volume` (zones, a link
 * chip, columns) wins over it.
 */
export function volumePanelCard(entity) {
  return { type: "custom:materia-volume", entity };
}

export function formatMediaTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "–:––";
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const pad = (n) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
}
