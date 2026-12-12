/**
 * Sub-buttons: the small controls at the end of a card. An entry with no
 * `type`, `label` or `variant` is the plain icon button it has always been.
 * Anything else is drawn with Materia's own button, so it looks and behaves
 * like every other M3 button:
 *
 *   { icon, label, variant, tap_action }                    a button with a label or surface
 *   { type: toggle, entity, icon, label }                   filled while the entity is on
 *   { type: cycle, options: [{ label, icon, value, tap_action }], attribute, delay }
 *                                                           steps through options (utils/cycle.js)
 *   { type: group, buttons: [{ icon, label, tap_action }] }  buttons joined into one pill
 *
 * `entity` defaults to the card's own.
 */

const SIZE = "s";

/** True for an entry the card still draws itself, as a bare icon button. */
export function isPlainSubButton(btn) {
  return !btn?.type && !btn?.label && !btn?.variant;
}

/**
 * The materia-button configs one sub-button entry turns into: one for a
 * button, toggle or cycle; one per button for a group.
 */
export function subButtonConfigs(btn, cardEntity) {
  const entity = btn.entity || cardEntity;
  const base = { size: SIZE, aria_label: btn.name || btn.label || undefined };
  if (btn.type === "group") {
    const list = (Array.isArray(btn.buttons) ? btn.buttons : []).filter((b) => b && (b.icon || b.label));
    return list.map((b, i) => ({
      size: SIZE,
      icon: b.icon,
      label: b.label,
      aria_label: b.name || b.label || undefined,
      variant: btn.variant || "tonal",
      tap_action: b.tap_action || { action: "none" },
      // Fill the 48 px touch target, so neighbours meet in one pill instead
      // of standing 8 px apart as separate 40 px buttons.
      wide: true,
      ...(list.length > 1
        ? i === 0
          ? { connected: "leading" }
          : i === list.length - 1
            ? { connected: "trailing" }
            : { shape: "square" }
        : {}),
    }));
  }
  if (btn.type === "cycle") {
    return [{
      ...base,
      entity,
      icon: btn.icon,
      label: btn.label,
      variant: btn.variant || "filled",
      cycle: btn.options,
      cycle_attribute: btn.attribute,
      cycle_delay: btn.delay,
    }];
  }
  if (btn.type === "toggle") {
    return [{
      ...base,
      entity,
      icon: btn.icon,
      label: btn.label,
      variant: btn.variant || "tonal",
      active_variant: "filled",
      morph_on_active: true,
      ...(btn.tap_action ? { tap_action: btn.tap_action } : {}),
    }];
  }
  return [{
    ...base,
    icon: btn.icon,
    label: btn.label,
    variant: btn.variant || "text",
    tap_action: btn.tap_action || { action: "none" },
  }];
}

/** Whether a config can be drawn: a materia-button needs an icon, a label or a cycle. */
export function drawable(cfg) {
  return Boolean(cfg.icon || cfg.label || (Array.isArray(cfg.cycle) && cfg.cycle.length >= 2));
}

/** CoverEntityFeature.SET_TILT_POSITION */
const SET_TILT_POSITION = 128;

/**
 * What a cover card shows when it lists no sub-buttons of its own: a joined
 * up / stop / down group, and before it a slat button (closed, half, open)
 * when the cover can set its tilt.
 */
export function defaultCoverSubButtons(entityId, stateObj, showStop = true) {
  const cover = (service, data) => ({
    action: "perform-action",
    perform_action: `cover.${service}`,
    target: { entity_id: entityId },
    ...(data ? { data } : {}),
  });
  const group = {
    type: "group",
    buttons: [
      { icon: "mdi:arrow-up", name: "Open", tap_action: cover("open_cover") },
      ...(showStop ? [{ icon: "mdi:stop", name: "Stop", tap_action: cover("stop_cover") }] : []),
      { icon: "mdi:arrow-down", name: "Close", tap_action: cover("close_cover") },
    ],
  };
  const tilts = (Number(stateObj?.attributes?.supported_features) & SET_TILT_POSITION) !== 0;
  if (!tilts) return [group];
  const slats = {
    type: "cycle",
    name: "Slats",
    attribute: "current_tilt_position",
    options: [
      { icon: "materia:slats-closed", value: "0", tap_action: cover("set_cover_tilt_position", { tilt_position: 0 }) },
      { icon: "materia:slats-half", value: "50", tap_action: cover("set_cover_tilt_position", { tilt_position: 50 }) },
      { icon: "materia:slats-open", value: "100", tap_action: cover("set_cover_tilt_position", { tilt_position: 100 }) },
    ],
  };
  return [slats, group];
}
