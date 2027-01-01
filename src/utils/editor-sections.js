/**
 * The same sections in the same order in each visual editor (no Lit, no DOM):
 * 1. the entity and the name, above the sections
 * 2. Content
 * 3. the sections that only this card has
 * 4. Appearance
 * 5. Interactions
 * 6. More: what people seldom need
 */

const CONTENT = new Set(["e_content", "e_setup", "e_button", "e_leadin_button", "e_tabs", "db_eyebrow"]);
const MORE = new Set(["e_custom_styles", "e_advanced", "e_ma_title", "e_disabled"]);
const TOP = new Set(["entity", "name"]);

const ICONS = {
  e_content: "mdi:card-text-outline",
  e_appearance: "mdi:palette-outline",
  e_interactions: "mdi:gesture-tap",
  e_more: "mdi:tune",
};

/**
 * Puts the sections of an editor in the standard order. A field with
 * `top: true` also goes above the sections: a choice that decides which other
 * fields there are. With `top: false`, the name stays in its section.
 *
 * With `belowList: true`, an only section keeps its heading and stands below the
 * list of the editor: a card that is a list starts with that list.
 *
 * Returns { top, sections, listAt }. `listAt`: the number of sections above the
 * list of the editor.
 */
export function arrangeSections(own) {
  const top = [];
  const parts = { e_content: [], own: [], e_appearance: [], e_interactions: [], e_more: [] };
  const single = own.length === 1;
  own.forEach((section, index) => {
    let fields = section.fields ?? [];
    if (index === 0) {
      top.push(...fields.filter((field) => field.top ?? TOP.has(field.name)));
      fields = fields.filter((field) => !top.includes(field));
    }
    if (!single && section.title !== "e_actions") {
      parts.e_interactions.push(...fields.filter((field) => field.name === "tap_action"));
      fields = fields.filter((field) => field.name !== "tap_action");
    }
    if (!fields.length) return;
    if (index === 0 && CONTENT.has(section.title)) parts.e_content.push(...fields);
    else if (section.title === "e_appearance") parts.e_appearance.push(...fields);
    else if (section.title === "e_actions") parts.e_interactions.push(...fields);
    else if (MORE.has(section.title)) parts.e_more.push(...fields);
    else parts.own.push({ ...section, fields });
  });

  const standard = (title) => (parts[title].length ? [{ title, icon: ICONS[title], fields: parts[title] }] : []);
  const sections = [...standard("e_content"), ...parts.own, ...standard("e_appearance"), ...standard("e_interactions"), ...standard("e_more")];

  // One short section does not need a heading.
  if (sections.length === 1 && !parts.e_more.length && !own[0].belowList) return { top: [...top, ...sections[0].fields], sections: [], listAt: 0 };

  return {
    top,
    // The sections are closed. Without fields above them, the first one is open.
    sections: sections.map((section, index) => ({ ...section, key: section.title, expanded: !top.length && index === 0 })),
    listAt: parts.e_content.length ? 1 : 0,
  };
}
