const SURFACE = { "--ha-card-background": "transparent", "--ha-card-box-shadow": "none", "--ha-card-border-width": "0" };

/**
 * A card that is the complete content of a Browser Mod window gets the surface of that
 * window, as one card in a `materia-sheet` does. With its own surface, the window shows as a
 * strip in another color around it. Only an automation needs such a window: a tap opens a
 * `materia-panel`.
 */
export function meltIntoWindow(card) {
  if (card.getRootNode().host?.localName !== "browser-mod-popup") return;
  for (const [name, value] of Object.entries(SURFACE)) card.style.setProperty(name, value);
}
