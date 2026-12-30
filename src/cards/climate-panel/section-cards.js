/* What the climate panel's sections may hold (no Lit, no DOM: node-testable).
 *
 * A section is for SETTINGS, folded out in place or in a pop-up. Cards that
 * show a device, or lead somewhere else again, are refused: a stack of
 * materia-cards posing as options is a button group or a menu. */

/** Cards the editor offers for a section. */
export const SECTION_CARDS = [
  "custom:materia-switch",
  "custom:materia-level",
  "custom:materia-time-input",
  "custom:materia-button-group",
  "custom:materia-bar-select",
  "custom:materia-chips",
  "custom:materia-menu",
  "custom:materia-checkbox",
  "custom:materia-button",
  "custom:materia-split-button",
  "custom:materia-toggle-chip",
  "custom:materia-heading",
  "custom:materia-spacer",
  "custom:materia-schedule",
  "custom:materia-weekly-scheduler",
];

/** Also accepted: Home Assistant's heading, and wrappers whose own cards are checked. */
const ACCEPTED = new Set([...SECTION_CARDS, "heading", "conditional", "custom:materia-stack"]);

const nested = (c) => [...(Array.isArray(c?.cards) ? c.cards : []), ...(c?.card ? [c.card] : [])];

/** The type of the first card that does not belong in a section, or null. */
export function refusedCard(section) {
  const queue = nested(section);
  while (queue.length) {
    const card = queue.shift();
    if (!card?.type) continue;
    if (!ACCEPTED.has(card.type)) return card.type;
    if (!SECTION_CARDS.includes(card.type)) queue.push(...nested(card));
  }
  return null;
}

/** The pop-up a section opens in link mode: its cards, its actions in the head row. */
export function sectionPanel(section, title) {
  return {
    action: "materia-panel",
    heading: section.heading ?? title,
    actions: (section.actions || []).map((a) => ({ type: "custom:materia-button", size: "s", variant: "outlined", ...a })),
    card: { type: "custom:materia-stack", direction: "column", gap: 8, grow: -1, cards: section.cards || [] },
  };
}
