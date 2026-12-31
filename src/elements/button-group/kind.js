const SPLIT_TYPES = new Set(["split", "split-button", "materia-split-button"]);

/** True for a button of a group that is a split button. */
export const isSplitButton = (button) => SPLIT_TYPES.has(button?.type) || (Array.isArray(button?.options) && button.options.length > 0);
