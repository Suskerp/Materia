/* A field in seconds for an option in ms (no Lit, no DOM: node-testable).
 * The name of the field is `<option>:s`. */

/** The field. `min`, `max` and `step` are in seconds. */
export const secondsField = (option, label, min, max, { step = 0.5, ...field } = {}) => ({
  name: `${option}:s`,
  label,
  selector: { number: { min, max, step, mode: "box", unit_of_measurement: "s" } },
  ...field,
});

/** The values in seconds. `defaults`: { option: ms }, or undefined when the card has no value. */
export const secondsData = (config, defaults) =>
  Object.fromEntries(
    Object.entries(defaults)
      .map(([option, ms]) => [`${option}:s`, config?.[option] ?? ms])
      .filter(([, ms]) => ms != null)
      .map(([name, ms]) => [name, Number(ms) / 1000])
  );

/** The change of a field in seconds as [option, ms], or null for another field. */
export const secondsChange = (name, value) => (name.endsWith(":s") ? [name.slice(0, -2), value == null || value === "" ? undefined : Math.round(value * 1000)] : null);
