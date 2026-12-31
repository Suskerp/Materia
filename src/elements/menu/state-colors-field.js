import { html } from "lit";
import { itemListField } from "../../utils/item-list.js";
import { t } from "../../utils/i18n.js";
import { withColor } from "../../utils/palette.js";
import { colorControl, colorName } from "../../utils/rules-editor.js";

const STATE_SCHEMA = [{ name: "state", label: "e_state_csv", selector: { text: {} } }];

/** The colors of a menu by state (`state_colors`). */
export const stateColorsField = (editor) =>
  itemListField(editor, "state_colors", editor._config.state_colors, {
    addLabel: "e_state_colors",
    addText: "e_state_add",
    schema: STATE_SCHEMA,
    toForm: (item) => ({ state: Array.isArray(item.state) ? item.state.join(", ") : item.state }),
    fromForm: (item, { state = "" }) => {
      const states = state.split(",").map((part) => part.trim());
      return { ...item, state: states.length > 1 ? states : states[0] };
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
