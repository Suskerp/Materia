import { html } from "lit";
import { itemListField } from "../../utils/item-list.js";
import { stateSelector } from "../../utils/editor-helpers.js";
import { t } from "../../utils/i18n.js";
import { withColor } from "../../utils/palette.js";
import { colorControl, colorName } from "../../utils/rules-editor.js";
import { stateColorList } from "./state-colors.js";

const listOf = (state) => (Array.isArray(state) ? state : String(state ?? "").split(",").map((part) => part.trim()).filter(Boolean));

/** Without an entity, the user writes the states. */
const stateSchema = (entity) => [{ name: "state", label: "e_state_csv", selector: entity ? stateSelector(entity, { multiple: true }) : { select: { multiple: true, custom_value: true, options: [] } } }];

/** The colors of a menu by state (`state_colors`). */
export const stateColorsField = (editor) =>
  itemListField(editor, "state_colors", stateColorList(editor._config.state_colors), {
    addLabel: "e_state_colors",
    addText: "e_state_add",
    schema: stateSchema(editor._config.entity),
    toForm: (item) => ({ state: listOf(item.state) }),
    fromForm: (item, { state }) => {
      const states = listOf(state);
      return { ...item, state: states.length > 1 ? states : states[0] ?? "" };
    },
    newItem: () => ({ state: "" }),
    itemLabel: (item, i) => [item.state].flat().filter(Boolean).join(", ") || t("e_state_n", editor.hass, { n: i + 1 }),
    itemText: (item) => colorName(item.color, editor.hass),
    itemColor: (item) => item.color,
    itemExtra: (item, update) => html`
      ${colorControl(editor, item, (next) => update(withColor(item, "color", next.color)), { label: "e_background" })}
      ${colorControl(editor, item, update, { name: "color_on", label: "e_text_icon", ink: true })}
    `,
  });
