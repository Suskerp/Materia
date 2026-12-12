/**
 * Custom styles: CSS a dashboard author writes for one card, in which every
 * ${ ... } is JavaScript. The text is evaluated as a template literal on each
 * update and the result becomes a <style> inside the card, so it can restyle
 * anything in it and react to state:
 *
 *   .container { outline: ${state === 'on' ? '2px solid gold' : 'none'}; }
 *
 * In scope: hass, entity (the id), state (its state string), stateObj,
 * active (the card's own on/off reading) and card (the card element).
 *
 * This is code from the dashboard config and runs with the viewer's session,
 * like any custom card. A template that throws yields no styles.
 */

const compiled = new Map();

function compile(source) {
  let fn = compiled.get(source);
  if (fn === undefined) {
    try {
      // The text IS the template literal, as written: ${ } may hold any
      // JavaScript, nested template literals included. (A literal backtick
      // or backslash in the CSS itself therefore needs a backslash before it.)
      const body = "return `" + source + "`;";
      fn = new Function("hass", "entity", "state", "stateObj", "active", "card", body);
    } catch (err) {
      console.warn("Materia custom styles: cannot parse", err);
      fn = null;
    }
    compiled.set(source, fn);
  }
  return fn;
}

/** The CSS for this moment; "" when there is none or the template fails. */
export function evalCustomStyles(source, scope) {
  if (typeof source !== "string" || !source.trim()) return "";
  const fn = compile(source);
  if (!fn) return "";
  try {
    const css = fn(scope.hass, scope.entity, scope.state, scope.stateObj, scope.active, scope.card);
    return css == null ? "" : String(css);
  } catch (err) {
    if (!evalCustomStyles._warned?.has(source)) {
      (evalCustomStyles._warned ??= new Set()).add(source);
      console.warn("Materia custom styles: template failed", err);
    }
    return "";
  }
}

/**
 * Keep the card's custom CSS in line with `css`. It goes in as the LAST
 * adopted stylesheet of the shadow root, after the card's own, so a custom
 * rule wins over a built-in rule of the same specificity: `.sub-btn { ... }`
 * just works. (A <style> element would come before the adopted sheets and
 * lose those ties.) Falls back to a <style> where sheets can't be constructed.
 */
export function applyCustomStyles(root, css) {
  if (typeof CSSStyleSheet === "function" && "adoptedStyleSheets" in root && CSSStyleSheet.prototype.replaceSync) {
    let sheet = root.__materiaCustomSheet;
    if (!css) {
      if (sheet) {
        root.adoptedStyleSheets = root.adoptedStyleSheets.filter((x) => x !== sheet);
        root.__materiaCustomSheet = null;
      }
      return;
    }
    if (!sheet) sheet = root.__materiaCustomSheet = new CSSStyleSheet();
    if (root.__materiaCustomCss !== css) {
      root.__materiaCustomCss = css;
      sheet.replaceSync(css);
    }
    const sheets = root.adoptedStyleSheets;
    if (sheets[sheets.length - 1] !== sheet) {
      root.adoptedStyleSheets = [...sheets.filter((x) => x !== sheet), sheet];
    }
    return;
  }
  let el = root.querySelector("style[data-custom]");
  if (!css) {
    el?.remove();
    return;
  }
  if (!el) {
    el = document.createElement("style");
    el.setAttribute("data-custom", "");
    root.appendChild(el);
  }
  if (el.textContent !== css) el.textContent = css;
}
