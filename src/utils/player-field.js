import { isPlayer } from "./media-editor-model.js";

/** True when the editor is open inside the editor of a panel host that has a player. */
function inPlayer(editor) {
  for (let node = editor; node; node = node.assignedSlot ?? node.parentNode ?? node.host) {
    if (node.localName === "materia-panel-host-editor" && isPlayer(node._config?.entity)) return true;
  }
  return false;
}

/** The media player of a card. Inside a panel host with a player it can stay empty. */
export const playerField = (editor) => ({
  name: "entity",
  label: "ed_power_player",
  ...(inPlayer(editor) ? { helper: "e_player_help" } : { required: true }),
  selector: { entity: { domain: "media_player" } },
});
