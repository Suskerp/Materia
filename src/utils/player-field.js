/** True when the editor is open inside the editor of an art scope. */
function inArtScope(editor) {
  for (let node = editor; node; node = node.assignedSlot ?? node.parentNode ?? node.host) if (node.localName === "materia-art-scope-editor") return true;
  return false;
}

/** The media player of a card. Inside an art scope it can stay empty. */
export const playerField = (editor) => ({
  name: "entity",
  label: "ed_power_player",
  ...(inArtScope(editor) ? { helper: "e_player_help" } : { required: true }),
  selector: { entity: { domain: "media_player" } },
});
