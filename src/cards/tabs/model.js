/** The value of a tab in the config: the label when there is no value. */
export const tabValue = (tab) => {
  const { value, label } = typeof tab === "string" ? { label: tab } : tab ?? {};
  return String(value == null || value === "" ? label ?? "" : value);
};

/**
 * The name of each tab for `selected` and for the memory of the browser. A tab
 * without a value, or with the value of an earlier tab, uses its place: "#2".
 */
export function tabNames(tabs) {
  const values = tabs.map(tabValue);
  return values.map((value, i) => (value && values.indexOf(value) === i ? value : `#${i + 1}`));
}

/** The name of the selected tab after a change of the list. A removed tab keeps
 *  its name, so that an undo of the removal selects it again. */
export function followSelected(selected, before, after) {
  const from = tabNames(before).indexOf(String(selected));
  if (from < 0) return selected;
  const moved = after.indexOf(before[from]);
  const to = moved < 0 && after.length === before.length ? from : moved;
  return to < 0 ? selected : tabNames(after)[to];
}
