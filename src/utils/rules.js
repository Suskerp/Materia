/**
 * The option `rules` of a card: a color, an icon and (materia-card) a second line
 * for a state. The card uses the first rule that fits.
 *
 *   { below: 18, … }             the number is lower than 18
 *   { above: 24, … }             the number is higher than 24
 *   { above: 18, below: 24, … }  the number is 18, 24 or between them
 *   { state: "on", … }           the state is "on"
 *   { template: "{{ … }}", … }   the template gives true
 */

const TRUE = new Set(["true", "yes", "on", "enable", "1"]);

/** What a rule tests: "below", "above", "between", "is" or "custom". */
export function ruleKind(rule) {
  if (!rule || typeof rule !== "object") return "";
  if ("template" in rule) return "custom";
  if ("state" in rule) return "is";
  if ("above" in rule) return "below" in rule ? "between" : "above";
  return "below" in rule ? "below" : "";
}

const number = (value) => (value == null || String(value).trim() === "" ? NaN : Number(value));

/** `answer`: the result of the template of the rule. */
export function ruleFits(rule, state, answer) {
  const n = number(state);
  switch (ruleKind(rule)) {
    case "custom":
      return TRUE.has(String(answer).trim().toLowerCase());
    case "is":
      return state != null && rule.state != null && rule.state !== "" && String(rule.state) === String(state);
    case "between":
      return n >= number(rule.above) && n <= number(rule.below);
    case "above":
      return n > number(rule.above);
    case "below":
      return n < number(rule.below);
    default:
      return false;
  }
}

/**
 * A text color that is readable on `color`. The theme has a text color for most
 * of its colors, with "on-" in the name. For another color, the browser takes
 * white on a dark color and a dark tone on a light color.
 */
export function inkOn(color) {
  if (!color || color === "transparent" || color === "none") return undefined;
  const contrast = `oklch(from ${color} clamp(0.22, (0.6 - l) * 1000, 1) 0 0)`;
  const [, group, name] = /^\s*var\(\s*(--md-sys-(?:cust-)?color-)([\w-]+)/.exec(color) ?? [];
  if (!name) return contrast;
  const base = name.replace(/-container$/, "");
  const last = `var(${group}on-${base}, ${contrast})`;
  return base === name ? last : `var(${group}on-${name}, ${last})`;
}

/** The config of the card while `rule` fits. */
export function withRule(config, rule) {
  if (!rule) return config;
  const next = { ...config };
  if (rule.icon) next.icon = rule.icon;
  if (rule.subtitle) next.subtitle = rule.subtitle;
  if (rule.color) {
    next.color = rule.color;
    next.color_on = inkOn(rule.color);
  }
  return next;
}

const FIELDS = { color: "_resolvedColor", color_on: "_resolvedColorOn", icon: "_resolvedIcon", subtitle: "_resolvedSubtitle" };

/**
 * Gives a card the option `rules`. During an update, `config` holds the color
 * and the icon of the rule that fits. `_ruleColor` is the color of that rule.
 */
export const RulesMixin = (Base) =>
  class extends Base {
    willUpdate(changed) {
      this.__applyRules();
      super.willUpdate?.(changed);
    }

    get _ruleColor() {
      return this.__rule?.color;
    }

    __applyRules() {
      if (this.config !== this.__ruleConfig) this.__ownConfig = this.config;
      const own = this.__ownConfig;
      const rules = Array.isArray(own?.rules) ? own.rules : [];
      if (!this.hass || (!rules.length && !this.__ruleCount)) return;

      for (let i = 0; i < Math.max(rules.length, this.__ruleCount ?? 0); i++) this._resolveTemplateValue(`rule${i}`, rules[i]?.template);
      this.__ruleCount = rules.length;

      const state = this.hass.states?.[own.entity]?.state;
      const rule = rules.find((item, i) => ruleFits(item, state, this._tplResults?.[`rule${i}`]));
      if (rule === this.__rule && this.config === this.__ruleConfig) return;
      this.__rule = rule;
      this.config = this.__ruleConfig = withRule(own, rule);
      // A template of the card stops while a rule replaces it.
      for (const [option, result] of Object.entries(FIELDS)) if (result in this) this._resolveField(option, result);
    }
  };
