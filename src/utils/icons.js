/**
 * Materia's own icons, for the few shapes no icon font has. Home Assistant
 * loads them like any icon set: `icon: materia:slats-half`, in every icon
 * picker and on every card.
 *
 *   slats-closed          venetian slats shut (thick bars)
 *   slats-half            slats tilted half open
 *   slats-half-reversed   the same tilt, the other way
 *   slats-open            slats level (thin bars)
 */
const ICONS = {
  "slats-closed": "M4 4.9h16v3.2H4zM4 10.4h16v3.2H4zM4 15.9h16v3.2H4z",
  "slats-half": "M5 8 19 5v2L5 10zM5 13 19 10v2L5 15zM5 18 19 15v2L5 20z",
  "slats-half-reversed": "M5 5 19 8v2L5 7zM5 10 19 13v2L5 12zM5 15 19 18v2L5 17z",
  "slats-open": "M4 6.25h16v1.5H4zM4 11.25h16v1.5H4zM4 16.25h16v1.5H4z",
};

export const MATERIA_ICONS = Object.keys(ICONS);

export function registerMateriaIcons(target = globalThis) {
  target.customIcons = target.customIcons || {};
  target.customIcons.materia = {
    getIcon: async (name) => (ICONS[name] ? { path: ICONS[name], viewBox: "0 0 24 24" } : { path: "" }),
    getIconList: async () => MATERIA_ICONS.map((name) => ({ name, keywords: ["blind", "slats", "tilt"] })),
  };
}
