import { html } from "lit";
import { activeStateOptions, chosenStates } from "../../utils/active-state-options.js";
import { choiceField } from "../../utils/choice-field.js";
import { itemListField } from "../../utils/item-list.js";
import { rulesField } from "../../utils/rules-editor.js";
import { isTemplate } from "../../utils/smart-editor.js";
import { t } from "../../utils/i18n.js";
import { subButtonSchema, cleanSubButton } from "./sub-button-schema.js";
import { defaultCoverSubButtons } from "./sub-buttons.js";

/** The editor fields that the card and the room card share. */

const domainOf = (config) => config?.entity?.split(".")[0] ?? "";

/** Only a light with a brightness gets a slider by itself. */
const canDim = (state) => (state?.attributes.supported_color_modes ?? []).some((mode) => mode !== "onoff") || state?.attributes.brightness !== undefined;

/** The source of the buttons of a cover. A list in the config always has priority, also an empty list. */
export const buttonSource = (config) => (Array.isArray(config?.sub_buttons) ? "own" : config?.show_sub_buttons === false ? "none" : "standard");

/** The values that the card uses when the config does not set these options. */
export function cardDefaults(config, hass) {
  if (!config?.entity) return { subtitle_inline: true, ...config };
  const domain = domainOf(config);
  return {
    show_stop: true,
    show_state: true,
    subtitle_inline: true,
    ...(domain === "cover" ? { show_slider: true } : {}),
    ...(domain === "light" ? { show_slider: canDim(hass?.states?.[config.entity]) } : {}),
    ...config,
  };
}

/**
 * The text below the name:
 * - the state
 * - the time of the last change
 * - the extra text
 */
export const textFields = (editor) => [
  { heading: "e_below_name" },
  { name: "show_state", label: "e_state", template: true, selector: { boolean: {} } },
  { name: "show_last_changed", label: "e_time_last_change", selector: { boolean: {} } },
  { name: "subtitle", label: "e_extra_text", template: true, selector: { text: {} } },
  ...(editor._config?.subtitle
    ? [choiceField(editor, {
        name: "subtitle_inline",
        label: "e_text_place",
        sub: true,
        options: [[true, "e_text_beside"], [false, "e_text_own_line"]],
        write: (value) => editor._setField("subtitle_inline", value),
      })]
    : []),
];

/** The slider of a light or a cover. */
export function sliderFields(editor) {
  const domain = domainOf(editor._config);
  if (domain !== "light" && domain !== "cover") return [];
  const on = cardDefaults(editor._config, editor.hass).show_slider;
  return [
    { heading: "e_slider" },
    { name: "show_slider", label: domain === "light" ? "e_slider_brightness" : "e_slider_position", selector: { boolean: {} } },
    ...(domain === "light" && on ? [{ name: "slider_turn_off", label: "e_slider_zero", sub: true, selector: { boolean: {} } }] : []),
  ];
}

const buttonList = (editor, keepEmpty) =>
  itemListField(editor, "sub_buttons", editor._config.sub_buttons, {
    keepEmpty,
    schema: (btn) => subButtonSchema(btn, editor.hass),
    itemLabel: (btn, i) =>
      [btn.name, btn.label].find((text) => text && !isTemplate(text)) ||
      (btn.type && btn.type !== "button" ? t(`e_sub_type_${btn.type}`, editor.hass) : "") ||
      (!isTemplate(btn.icon) && btn.icon) ||
      t("e_button_n", editor.hass, { n: i + 1 }),
    fromForm: (btn, value) => cleanSubButton({ ...btn, ...value }),
    newItem: () => ({ icon: "mdi:star" }),
    addText: "ed_add_button",
  });

/**
 * The config with another source for the buttons of a cover. "My own" starts
 * with `list`, or with the standard buttons.
 */
export function withButtonSource(config, source, state, list) {
  const { sub_buttons, show_sub_buttons, ...rest } = config;
  if (source === "none") return { ...rest, show_sub_buttons: false };
  if (source === "own") return { ...rest, sub_buttons: list ?? defaultCoverSubButtons(config.entity, state, config.show_stop !== false) };
  return rest;
}

/** The buttons on the card. Only a cover has standard buttons. */
export function buttonFields(editor) {
  const heading = { heading: "e_cp_buttons" };
  if (domainOf(editor._config) !== "cover") return [heading, { name: "sub_buttons", render: () => buttonList(editor) }];
  const source = buttonSource(editor._config);
  return [
    heading,
    choiceField(editor, {
      name: "button_source",
      options: [["none", "e_buttons_none"], ["standard", "e_buttons_standard"], ["own", "e_buttons_own"]],
      write: (next) => {
        const config = editor._config;
        // The editor restores the list when the user chooses "My own" again.
        if (Array.isArray(config.sub_buttons)) editor._ownButtons = { entity: config.entity, list: config.sub_buttons };
        const kept = editor._ownButtons?.entity === config.entity ? editor._ownButtons.list : undefined;
        editor._commit(withButtonSource(config, next, editor.hass?.states?.[config.entity], kept));
      },
    }),
    ...(source === "standard" ? [{ name: "show_stop", label: "e_stop_button", sub: true, selector: { boolean: {} } }] : []),
    ...(source === "own" ? [{ name: "sub_buttons", render: () => buttonList(editor, true) }] : []),
  ];
}

/** The states in which the card has its active colors. */
const activeStates = (editor) => ({
  name: "active_state",
  render: (value) => {
    const { hass } = editor;
    const state = hass?.states?.[editor._config.entity];
    const options = activeStateOptions(state, value);
    const label = t("e_counts_as_on", hass);
    const save = (e) => {
      e.stopPropagation();
      editor._setField("active_state", e.detail.value ?? []);
    };
    const chosen = chosenStates(state, value, options);
    return options
      ? html`<materia-choice-field
          multiple
          .label=${label}
          .options=${options.map((option) => ({ value: option, label: hass.formatEntityState?.(state, option) || option }))}
          .value=${chosen}
          @value-changed=${save}
        ></materia-choice-field>`
      : html`<ha-selector
          .hass=${hass}
          .selector=${{ state: { entity_id: editor._config.entity, multiple: true } }}
          .label=${label}
          .value=${chosen}
          .required=${false}
          @value-changed=${save}
        ></ha-selector>`;
  },
});

/** The colors while the entity is active, and the rules. */
export const colorFields = (editor) => [
  { heading: "e_when_on" },
  { name: "color", label: "e_color", color: true, template: true, selector: { text: {} } },
  { name: "color_on", label: "e_text_icon_color", color: true, template: true, selector: { text: {} } },
  ...(editor._config?.entity && domainOf(editor._config) !== "scene" ? [activeStates(editor)] : []),
  rulesField(editor),
];
