// Unit tests that need a browser: sizes, places, focus and the preview. All
// other faults of one card have a unit test in test/.
//
// `lab` gives:
// - set(entity, state, attributes)  changes the made-up home
// - card(config)                    puts a card on the page
// - editor(config)                  opens an editor, and gives:
//   - config                        what it saves
//   - open(accepts)                 opens the first row of the list that `accepts` is true for
//   - last(tag)                     the innermost element with this tag
// - find(card, selector)            a part of a card
// - text(card, selector)            the text of a card or of a part
// - refuse(card)                    makes Home Assistant refuse its actions
// - calls                           the actions that the cards ran
// - wait(ms)
// A test returns the texts of what is wrong. It returns nothing when all is good.
import { cases } from "./cases.js";

export const TESTS = {
  "button: the name for a screen reader wins from the label": async ({ card, find }) => {
    const faults = [];
    for (const type of ["button", "split-button"]) {
      const element = await card({ type: `custom:materia-${type}`, label: "Text", aria_label: "Spoken", options: [{ label: "A" }] });
      const button = type === "button" ? element : find(element, "materia-button");
      if (!find(button, "button[aria-label='Spoken']")) faults.push(type);
    }
    return faults.join(", ");
  },
  "color picker: name, state and Escape": async ({ editor, wait }) => {
    const page = await editor({ type: "custom:materia-badge", entity: "sensor.power" });
    const picker = page.last("materia-color-picker");
    const button = picker?.renderRoot.querySelector("button");
    if (!button) return "no color picker";
    const faults = [button.getAttribute("aria-expanded") !== "false" && "no aria-expanded", !button.hasAttribute("aria-labelledby") && "no name"];
    button.click();
    await wait(60);
    const chosen = picker.renderRoot.querySelector("[role=option]");
    faults.push(!chosen && "no options");
    chosen?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
    await wait(60);
    faults.push(picker.renderRoot.querySelector("[role=option]") && "Escape does not close it", picker.renderRoot.activeElement !== button && "the focus is lost");
    return faults.filter(Boolean).join(", ");
  },
  "volume: the arc shows, and ends at the dot": async ({ set, card, find }) => {
    set("media_player.den", "playing", { volume_level: 0.4, volume_steps: undefined, limit: undefined, is_volume_muted: false });
    const volume = await card({ type: "custom:materia-volume", entity: "media_player.den", style: "arc" });
    const faults = [];
    const angle = (x, y) => (Math.atan2(y - 150, x - 150) * 180) / Math.PI;
    const path = find(volume, ".lvl");
    const [x, y] = path.getAttribute("d").split(" ").slice(-2).map(Number);
    const dot = find(volume, ".dot");
    if (!(Math.abs(angle(x, y) - angle(dot.getAttribute("cx"), dot.getAttribute("cy"))) < 1)) faults.push(`the arc is ${path.getAttribute("d")}`);
    for (const name of [".trk", ".lvl"]) {
      const { fill, strokeWidth } = getComputedStyle(find(volume, name));
      if (fill !== "none" || strokeWidth !== "16px") faults.push(`${name} has fill ${fill} and width ${strokeWidth}`);
    }
    return faults.join(", ");
  },
  "volume: the buttons fit in a narrow card": async ({ set, card, find, wait }) => {
    set("media_player.den", "playing", { volume_level: 0.4 });
    const faults = [];
    for (const style of ["knob", "arc", "tap"]) {
      const volume = await card({ type: "custom:materia-volume", entity: "media_player.den", style });
      for (const width of [160, 198]) {
        volume.style.width = `${width}px`;
        await wait(20);
        const edge = volume.getBoundingClientRect();
        for (const button of volume.shadowRoot.querySelectorAll(".pfoot button, .tfoot button")) {
          const { left, right, width: size } = button.getBoundingClientRect();
          if (left < edge.left || right > edge.right || size < 47.5) faults.push(`${style} at ${width} px: ${button.getAttribute("aria-label")} is ${size} px wide and ends at ${right - edge.left}`);
        }
      }
    }
    return faults.join(", ");
  },
  "panel host: a high panel scrolls in the same height": async ({ card, find, wait }) => {
    const spacer = (height) => ({ type: "custom:materia-spacer", height });
    const faults = [];
    for (const height of [160, 48]) {
      const host = await card({ type: "custom:materia-panel-host", cards: [spacer(height)], panels: { a: { heading: "A", cards: [spacer(100), { type: "custom:materia-expander", name: "More", cards: [spacer(20)] }] } } });
      await wait(40);
      const before = host.offsetHeight;
      host.dispatchEvent(new CustomEvent("materia-open-panel", { detail: { request: { panel: "a" } } }));
      await wait(80);
      const stack = find(host, "materia-stack");
      const last = stack.shadowRoot.querySelector("materia-expander");
      if (host.offsetHeight !== before) faults.push(`the host goes from ${before} to ${host.offsetHeight} px`);
      if (!(last.offsetHeight > 40)) faults.push(`the expander is ${last.offsetHeight} px high`);
      for (const scroller of [find(host, ".inline"), find(host, ".m-panel-body")]) scroller.scrollTop = 1000;
      const { bottom } = last.getBoundingClientRect();
      if (bottom > host.getBoundingClientRect().bottom + 1) faults.push(`in ${height} px, the end of the panel stays out of view`);
    }
    return faults.join(", ");
  },
  "joined stack: the corners follow the place, and cards beside each other are as high": async ({ card, wait }) => {
    const row = { type: "custom:materia-card", entity: "switch.pump" };
    const tile = { type: "custom:materia-glance-tile", variant: "binary", entity: "binary_sensor.motion" };
    const gone = { ...row, visibility: [{ condition: "state", entity: "switch.pump", state: "never" }] };
    const faults = [];
    const look = async (config) => {
      const stack = await card({ type: "custom:materia-stack", joined: true, ...config });
      stack.style.width = "360px";
      await wait(40);
      return [...stack.shadowRoot.querySelectorAll("materia-card, materia-glance-tile, materia-switch")].filter((el) => el.offsetHeight).map((el) => {
        const face = el.shadowRoot.querySelector(".container, .rect-tile, .row");
        const style = getComputedStyle(face);
        const { width, height } = face.getBoundingClientRect();
        return { corners: ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((name) => parseInt(style[`border${name}Radius`])).join(" "), width: Math.round(width), height: Math.round(height) };
      });
    };
    const expect = (name, seen, corners) => seen.map((one) => one.corners).join(", ") !== corners && faults.push(`${name}: ${seen.map((one) => one.corners).join(", ")}`);
    const top = "28 4 4 4, 4 28 4 4";
    const two = "28 4 4 28, 4 28 28 4";
    const groups = { 1: "28 28 28 28", 2: two, 3: `${top}, 4 4 28 28`, 4: `${top}, 4 4 4 28, 4 4 28 4`, 5: `${top}, 4 4 4 4, 4 4 4 4, 4 4 28 28` };
    for (const [n, corners] of Object.entries(groups)) expect(`${n} cards`, await look({ columns: 2, cards: Array(+n).fill(row) }), corners);
    expect("a hidden card", await look({ columns: 2, cards: [row, gone, row] }), two);
    expect("a stack inside", await look({ cards: [row] }), "28 28 28 28");
    const last = (await look({ columns: 2, cards: [row, row, row] })).at(-1);
    if (last.width !== 360) faults.push(`a last card alone is ${last.width} px wide`);
    const mixed = await look({ columns: 2, cards: [row, tile, { type: "custom:materia-switch", entity: "switch.pump" }, { ...tile, grid_options: { rows: 3 } }] });
    const grid = await look({ joined: false, gap: 10, columns: 2, cards: [row, row, row] });
    if (grid.map((one) => one.width).join() !== "175,175,360") faults.push(`a grid without a group has widths ${grid.map((one) => one.width)}`);
    if (mixed.map((one) => one.height).join() !== "120,120,184,184") faults.push(`heights ${mixed.map((one) => one.height)}`);
    return faults.join("; ");
  },
  "text: each card uses the font of Materia, not the font of the theme": async ({ card, wait }) => {
    document.documentElement.style.setProperty("font-family", "serif");
    document.body.style.setProperty("font-family", "serif");
    const faults = new Set();
    for (const [name, config] of Object.entries(cases)) {
      const element = await card(config);
      await wait(10);
      const look = (root) => {
        for (const one of root.querySelectorAll("*")) {
          const text = [...one.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim());
          if (text && !["style", "title"].includes(one.localName) && !/Figtree/.test(getComputedStyle(one).fontFamily.split(",")[0])) faults.add(`${name}: ${one.localName}.${one.getAttribute("class") ?? ""}`);
          if (one.shadowRoot) look(one.shadowRoot);
        }
      };
      look(element.shadowRoot ?? element);
    }
    document.documentElement.style.removeProperty("font-family");
    document.body.style.removeProperty("font-family");
    return [...faults].join("; ");
  },
  "joined stack: each card between two others has the small corners": async ({ card, wait }) => {
    const row = { type: "custom:materia-card", entity: "switch.pump" };
    const faults = [];
    // These draw their own group of cards or buttons, without one surface around it.
    const loose = /^custom:materia-(stack|spacer|heading|chips|cards|tabs|button|button-group|split-button|badge|clock|menu-list|attention|alerts|panel-host|weather-hero|weather-tile|forecast-daily|alarm|weekly-scheduler|media|media-progress)$/;
    // A large hero has its own shape, and these three have the surface on a part of the card.
    const other = ["select-hero", "card weather", "weather-metric", "card with cards"];
    const small = { type: "custom:materia-select-hero", entity: "select.mode", variant: "sidekick" };
    for (const [name, config] of Object.entries({ ...cases, "small select-hero": small })) {
      if (loose.test(config.type) || other.includes(name)) continue;
      const stack = await card({ type: "custom:materia-stack", joined: true, cards: [row, config, row] });
      stack.style.width = "360px";
      await wait(30);
      const el = [...stack.shadowRoot.querySelectorAll("*")].filter((one) => one.localName.startsWith("materia-"))[1];
      if (!el) continue;
      const all = el.getBoundingClientRect();
      const face = [...el.shadowRoot.querySelectorAll("*")].find((one) => {
        const box = one.getBoundingClientRect();
        return box.width > all.width - 4 && box.height > all.height * 0.6 && getComputedStyle(one).borderTopLeftRadius !== "0px";
      });
      if (!face) {
        faults.push(`${name}: no corners`);
        continue;
      }
      const style = getComputedStyle(face);
      const seen = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((corner) => parseInt(style[`border${corner}Radius`])).join(" ");
      if (seen !== "4 4 4 4") faults.push(`${name}: ${seen}`);
    }
    return faults.join("; ");
  },
  "rows: one text size on all cards, at each width": async ({ card, wait }) => {
    const plug = { type: "custom:materia-switch", entity: "switch.pump" };
    const row = { type: "custom:materia-card", entity: "switch.pump" };
    const group = { type: "custom:materia-stack", joined: true };
    const cards = [
      row,
      plug,
      { type: "custom:materia-card", variant: "energy", grid_entity: "sensor.power" },
      { type: "custom:materia-card", variant: "weather", entity: "weather.home" },
      { type: "custom:materia-card", entity: "switch.pump", cards: [plug] },
      { type: "custom:materia-menu", entity: "select.mode" },
      { type: "custom:materia-expander", entity: "switch.pump", cards: [plug] },
      { ...group, cards: [row, plug] },
      { ...group, direction: "row", cards: [row, plug] },
    ];
    const look = (root, selector) => {
      const own = [...root.querySelectorAll(selector)].filter((el) => el.offsetHeight).map((el) => {
        const { fontSize, lineHeight, fontWeight } = getComputedStyle(el);
        return `${fontSize}/${lineHeight}/${fontWeight}`;
      });
      return [...own, ...[...root.querySelectorAll("*")].flatMap((el) => (el.shadowRoot ? look(el.shadowRoot, selector) : []))];
    };
    const faults = [];
    for (const config of cards) {
      const element = await card(config);
      for (const width of [170, 400, 1000]) {
        element.style.width = `${width}px`;
        await wait(40);
        for (const [line, selector, size] of [["name", ".name, .r-name, .line1, .text-container > .label", "14px/20px/500"], ["second line", ".state, .r-sub, .line2, .text-container > .value", "12px/16px/400"]]) {
          const seen = [...new Set(look(element.shadowRoot, selector))].join(" and ");
          if (seen !== size) faults.push(`${config.type.slice(7)} at ${width} px: ${line} of ${seen || "nothing"}`);
        }
      }
      element.remove();
    }
    return faults.join("; ");
  },
  "switch and expander: the same low row, and the opened cards are on the card of the row": async ({ card, wait }) => {
    const plug = { type: "custom:materia-switch", entity: "switch.pump" };
    const faults = [];
    const heights = [];
    for (const config of [plug, { type: "custom:materia-expander", entity: "switch.pump", cards: [plug] }]) {
      const element = await card(config);
      element.style.width = "400px";
      await wait(40);
      heights.push(element.shadowRoot.querySelector("ha-card").offsetHeight);
      if (!element.shadowRoot.querySelector(".disclosure")) continue;
      element.shadowRoot.querySelector(".disclosure").click();
      await wait(700);
      const face = element.shadowRoot.querySelector("ha-card").getBoundingClientRect();
      const child = element.shadowRoot.querySelector(".body materia-switch").getBoundingClientRect();
      if (child.left < face.left + 10 || child.bottom > face.bottom - 10) faults.push("the opened card is not inside the card of the row");
    }
    if (heights.join() !== "56,56") faults.push(`heights ${heights}`);
    return faults.join("; ");
  },
  "keyboard: Enter on a card does the same as a tap": async ({ card, find, wait }) => {
    const faults = [];
    const entity = "switch.pump";
    for (const [type, config, part] of [
      ["card", { entity, tap_action: { action: "more-info" } }, ".container"],
      ["card", { entity, tap_action: { action: "more-info" }, cards: [{ type: "custom:materia-switch", entity }] }, ".container"],
      ["hero", { entity }, ".text"],
      ["list", { entities: [entity] }, ".row"],
      ["badge", { entity, tap_action: { action: "more-info" } }, ".badge"],
      ["heading", { heading: "Lights", tap_action: { action: "more-info", entity } }, ".row"],
      ["media", { entity: "media_player.tv" }, ".wrap"],
    ]) {
      const element = await card({ type: `custom:materia-${type}`, ...config });
      await wait(40);
      const target = find(element, part);
      if (target?.tabIndex !== 0 || target.getAttribute("role") !== "button") { faults.push(`${type}: no button`); continue; }
      let opened = 0;
      const count = () => (opened += 1);
      for (const name of ["hass-more-info", "hass-action"]) element.addEventListener(name, count);
      target.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true, cancelable: true }));
      await wait(400);
      if (opened !== 1) faults.push(`${type}: ${opened} times`);
    }
    const lamp = await card({ type: "custom:materia-card", entity: "light.living", show_slider: true });
    const levels = [];
    lamp._callService = (_domain, _service, data) => levels.push(Math.round(data.brightness / 2.55));
    const face = find(lamp, ".container");
    const from = Number(face.getAttribute("aria-valuenow"));
    if (face.getAttribute("role") !== "slider") faults.push("light: no slider");
    face.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }));
    if (levels[0] !== from - 5) faults.push(`light: ${from} to ${levels}`);
    return faults.join("; ");
  },
  "options menu: the keyboard reaches every option, and the group stays on one line": async ({ card, wait }) => {
    const faults = [];
    const names = ["Standard", "Deep", "Ultra deep", "Fast", "Custom mode"];
    for (const type of ["button-group", "select-hero"]) {
      const group = await card({ type: `custom:materia-${type}`, entity: "select.mode", options: names.map((label) => ({ label, value: label === "Fast" ? "Quiet" : label })) });
      const root = group.shadowRoot;
      const key = (at, name) => at.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, composed: true, cancelable: true }));
      for (const width of [360, 300, 220]) {
        group.style.width = `${width}px`;
        await wait(60);
        const buttons = [...root.querySelectorAll("button")];
        const edge = group.getBoundingClientRect().right;
        if (new Set(buttons.map((button) => button.getBoundingClientRect().top)).size !== 1) faults.push(`${type} at ${width} px: more than one line`);
        if (buttons.some((button) => button.getBoundingClientRect().right > edge + 1)) faults.push(`${type} at ${width} px: wider than the card`);
        if (buttons.length < 3) faults.push(`${type} at ${width} px: ${buttons.length} buttons`);
      }
      group.style.width = "360px";
      await wait(60);
      const more = root.querySelector("button.more");
      const menu = root.querySelector("materia-options-menu");
      more.focus();
      key(more, "ArrowDown");
      await wait(60);
      const rows = [...menu.shadowRoot.querySelectorAll(".prow")];
      if (menu.shadowRoot.activeElement !== rows[0]) faults.push(`${type}: the focus is not on the first option of the menu`);
      if (more.getAttribute("aria-expanded") !== "true") faults.push(`${type}: the button does not say that the menu is open`);
      key(rows[0], "ArrowUp");
      if (menu.shadowRoot.activeElement !== rows.at(-1)) faults.push(`${type}: the arrow does not go around`);
      key(rows.at(-1), "Escape");
      await wait(60);
      if (menu.open || root.activeElement !== more) faults.push(`${type}: Escape does not go back to the button`);
      key(more, "ArrowLeft");
      await wait(60);
      if (root.activeElement === more) faults.push(`${type}: the arrow does not leave the menu button`);
      group.remove();
    }
    return faults.join("; ");
  },
  "climate panel: a mode menu and a full tank keep the height, and the keyboard reaches the menu": async ({ card, wait }) => {
    const faults = [];
    const base = { type: "custom:materia-climate-panel", entity: "climate.living" };
    const heights = [];
    for (const mode_layout of ["buttons", "menu"]) {
      const element = await card({ ...base, mode_layout, mode_size: "m" });
      element.style.width = "380px";
      await wait(60);
      heights.push(element.offsetHeight);
    }
    if (heights[0] !== heights[1]) faults.push(`buttons ${heights[0]} px and menu ${heights[1]} px`);
    const tank = { type: "custom:materia-climate-panel", entity: "humidifier.dryer", tank_emptied_action: { action: "perform-action", perform_action: "script.x" } };
    const tanks = [];
    for (const entity of ["sensor.humidity", "sensor.full"]) {
      const element = await card({ ...tank, tank_entity: entity });
      element.style.width = "380px";
      await wait(60);
      tanks.push(element.shadowRoot.querySelector(".tank").offsetHeight);
    }
    if (tanks.join() !== "56,56") faults.push(`tank rows of ${tanks} px`);

    const element = await card({ ...base, mode_layout: "menu" });
    await wait(60);
    const root = element.shadowRoot;
    const button = root.querySelector(".mode");
    const key = (at, name) => at.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true, composed: true, cancelable: true }));
    button.focus();
    await wait(200); // a scroll of the page closes the menu
    key(button, "ArrowDown");
    await wait(60);
    const menu = root.querySelector("materia-options-menu");
    const rows = [...menu.shadowRoot.querySelectorAll(".prow")];
    if (!rows.length || menu.shadowRoot.activeElement !== rows[0]) faults.push("the focus is not on the first mode");
    if (button.getAttribute("aria-expanded") !== "true") faults.push("the button does not say that the menu is open");
    if (rows.length) key(rows[0], "Escape");
    await wait(60);
    if (menu.open || root.activeElement !== button) faults.push("Escape does not go back to the button");
    button.click();
    await wait(60);
    element.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true }));
    if (menu.open) faults.push("a tap next to the menu does not close it");
    return faults.join("; ");
  },
  "glance tile: a weather forecast has one height, with data and without": async ({ card, wait }) => {
    const heights = [];
    for (const compare_entity of [undefined, "sensor.temperature", "sensor.nothing"]) {
      const element = await card({ type: "custom:materia-glance-tile", variant: "forecast", entity: "weather.home", forecast_key: "dew_point", compare_entity });
      element.style.width = "360px";
      await wait(80);
      heights.push(element.offsetHeight);
    }
    return new Set(heights).size === 1 ? "" : `heights ${heights}`;
  },
  "menu: it stays in line with its field, also when the field changes its width": async ({ card, wait }) => {
    const menu = await card({ type: "custom:materia-menu", entity: "select.mode", options: [{ label: "On", value: "on" }, { label: "Off", value: "off" }] });
    const field = menu.renderRoot.querySelector(".trigger");
    field.click();
    await wait(500);
    menu.style.cssText = "display:block;width:300px";
    await wait(100);
    const { right, width } = menu._portalRoot.querySelector(".portal-panel").getBoundingClientRect();
    menu._open = false;
    await wait(400);
    return Math.abs(right - field.getBoundingClientRect().right) > 1 || width < 112 ? `${width} px wide, ends at ${right}` : "";
  },
  "menu: it stays on the screen, and the keyboard goes through its options": async ({ card, wait }) => {
    const faults = [];
    const options = Array.from({ length: 40 }, (_, i) => ({ label: `Option ${i + 1}`, value: `${i + 1}` }));
    for (const menu_variant of ["vibrant", "standard"]) {
      const menu = await card({ type: "custom:materia-menu", entity: "select.mode", options, menu_variant });
      const field = menu.renderRoot.querySelector(".trigger");
      field.focus();
      field.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
      await wait(500);
      const root = menu._portalRoot;
      const panel = root?.querySelector(".portal-panel");
      if (!panel) return "the menu is not open";
      const { top, bottom, right } = panel.getBoundingClientRect();
      if (top < 0 || bottom > innerHeight) faults.push(`${menu_variant}: from ${top} to ${bottom} on a screen of ${innerHeight}`);
      if (Math.abs(right - field.getBoundingClientRect().right) > 1) faults.push(`${menu_variant}: the menu ends at ${right} and the field at ${field.getBoundingClientRect().right}, in a page of ${document.documentElement.clientWidth} and a window of ${innerWidth}`);
      const press = (key) => root.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      if (!root.activeElement) return "no option has the focus";
      press("End");
      if (!root.activeElement.innerText.includes("Option 40")) faults.push("End does not go to the last option");
      press("ArrowDown");
      if (!/Option 1$/.test(root.activeElement.innerText.trim())) faults.push("the arrow does not go around");
      press("Escape");
      await wait(400);
      if (menu._open || menu.renderRoot.activeElement !== field) faults.push("Escape does not go back to the field");
    }
    return faults.join(", ");
  },
  "button and lock: a hold opens no context menu": async ({ card, wait }) => {
    const faults = [];
    const action = { action: "none" };
    for (const [config, selector] of [
      [{ type: "custom:materia-button", label: "Open", confirm: "hold", tap_action: action }, "button"],
      [{ type: "custom:materia-lock", entity: "lock.front", gesture: "hold" }, "materia-drag-confirm"],
    ]) {
      const { renderRoot } = await card(config);
      const found = renderRoot.querySelector(selector);
      const el = found?.shadowRoot?.querySelector(".track") ?? found;
      if (!el) { faults.push(`${config.type} has no ${selector}`); continue; }
      const { left, top } = el.getBoundingClientRect();
      const at = { bubbles: true, composed: true, cancelable: true, button: 0, clientX: left + 40, clientY: top + 20, pointerId: 1, isPrimary: true };
      const menu = () => !el.dispatchEvent(new MouseEvent("contextmenu", at));
      el.dispatchEvent(new PointerEvent("pointerdown", at));
      await wait(100);
      if (!menu()) faults.push(`${config.type}: the menu opens during a hold`);
      window.dispatchEvent(new PointerEvent("pointerup", at));
      await wait(50);
      if (menu()) faults.push(`${config.type}: the menu stays blocked after the hold`);
    }
    return faults.join(", ");
  },
  "button: a hold changes the shape once, and the release changes it back": async ({ card, wait }) => {
    const { renderRoot } = await card({ type: "custom:materia-button", label: "Open", confirm: "hold", confirm_hold_ms: 400, wide: true, tap_action: { action: "none" } });
    const el = renderRoot.querySelector("button");
    const btn = renderRoot.querySelector(".btn");
    const shape = () => `${Math.round(parseFloat(getComputedStyle(btn).borderTopLeftRadius))} px, ${Math.round(btn.getBoundingClientRect().width)} wide`;
    const { left, top } = el.getBoundingClientRect();
    const at = { bubbles: true, composed: true, button: 0, clientX: left + 20, clientY: top + 10, pointerId: 1, isPrimary: true };
    const rest = shape();
    el.dispatchEvent(new PointerEvent("pointerdown", at));
    await wait(380);
    const pressed = shape();
    const seen = new Set();
    for (let i = 0; i < 20; i++) {
      await wait(30);
      seen.add(shape());
    }
    window.dispatchEvent(new PointerEvent("pointerup", at));
    await wait(700);
    if (pressed === rest) return `no pressed shape: ${rest}`;
    if (seen.size > 1 || !seen.has(pressed)) return `pressed: ${pressed}, then: ${[...seen].join(" | ")}`;
    return shape() === rest ? "" : `after the release: ${shape()}, before: ${rest}`;
  },
  "lock: the handle keeps its size while the lock works": async ({ card, wait }) => {
    await card({ type: "custom:materia-lock", entity: "lock.front" });
    const slider = document.createElement("materia-drag-confirm");
    document.body.append(slider);
    await wait(50);
    const handle = slider.shadowRoot.querySelector(".handle");
    const before = handle.getBoundingClientRect().height;
    slider.pending = true;
    await wait(900);
    const after = handle.getBoundingClientRect().height;
    slider.remove();
    return Math.abs(after - before) > 0.1 ? `${before} px, then ${after} px` : "";
  },
  "button: a completed hold never runs back, and a hold that ends too early does": async ({ card, wait }) => {
    const faults = [];
    const { renderRoot } = await card({ type: "custom:materia-button", label: "Open", confirm: "hold", confirm_hold_ms: 200, tap_action: { action: "none" } });
    const el = renderRoot.querySelector("button");
    const at = { bubbles: true, composed: true, button: 0, clientX: 40, clientY: 20, pointerId: 1, isPrimary: true };
    const fill = () => renderRoot.querySelector(".commit-fill");
    const part = () => Number(el.style.getPropertyValue("--mb-p"));
    const { left, top } = el.getBoundingClientRect();
    Object.assign(at, { clientX: left + 20, clientY: top + 10 });
    el.dispatchEvent(new PointerEvent("pointerdown", at));
    await wait(400);
    window.dispatchEvent(new PointerEvent("pointerup", at));
    for (let i = 0; i < 8; i++) {
      await wait(50);
      if (part() !== 1 || !fill()) faults.push(`${part()} at ${400 + 50 * (i + 1)} ms`);
    }
    await wait(900);
    if (fill()) faults.push("the fill stays");
    el.dispatchEvent(new PointerEvent("pointerdown", at));
    await wait(80);
    window.dispatchEvent(new PointerEvent("pointerup", at));
    await wait(50);
    if (part() !== 0 || !fill()) faults.push("a short hold does not run back");
    return faults.join(", ");
  },
  "glance tile: the name and the number look the same on each tile with a level": async ({ card, wait }) => {
    const faults = [];
    const stack = await card({ type: "custom:materia-stack", joined: true, columns: 3, cards: ["upright", "percent", "upright"].map((variant, i) => ({ type: "custom:materia-glance-tile", variant, entity: ["sensor.temperature", "sensor.humidity", "sensor.battery"][i] })) });
    for (const width of [340, 430, 700]) {
      stack.style.width = `${width}px`;
      await wait(40);
      const seen = [...stack.shadowRoot.querySelectorAll("materia-glance-tile")].map((tile) => [".header", ".big", ".unit"].map((part) => {
        const el = tile.shadowRoot.querySelector(part);
        const { fontSize, fontWeight, letterSpacing, color } = getComputedStyle(el);
        return [part, fontSize, fontWeight, letterSpacing, color, Math.round(el.getBoundingClientRect().top)].join(" ");
      }).join(", "));
      if (seen.length !== 3 || new Set(seen).size !== 1) faults.push(`${width} px: ${seen.join(" / ")}`);
    }
    return faults.join("; ");
  },
  "glance tile: a tapped day keeps the height of the card": async ({ card, wait }) => {
    const faults = [];
    const tile = await card({ type: "custom:materia-glance-tile", variant: "detail", entity: "sensor.energy", days: 7, precision: 2 });
    for (const width of [180, 330, 361, 400]) {
      tile.style.cssText = `display:block;width:${width}px`;
      await wait(150);
      const height = tile.offsetHeight;
      const bars = [...tile.renderRoot.querySelectorAll(".detail-bars i")];
      if (!bars.length) return "no bars";
      for (const bar of bars) {
        bar.click();
        await wait(30);
        if (tile.offsetHeight !== height) faults.push(`${width} px wide: ${height} becomes ${tile.offsetHeight}`);
      }
      const line = tile.renderRoot.querySelector(".detail-primary .gauge-value");
      // Some systems have a wider font: 6 % more.
      line.style.fontSize = `${parseFloat(getComputedStyle(line).fontSize) * 1.06}px`;
      line.querySelector(".gauge-unit").style.letterSpacing = "1px";
      if (width > 300 && line.scrollWidth > line.clientWidth) faults.push(`${width} px wide: the day is cut off`);
    }
    return faults.join(", ");
  },
  "glance tile: a narrow tile holds a long number, and the names of its parts": async ({ set, card, find, wait }) => {
    const faults = [];
    const energy = { unit_of_measurement: "kWh", device_class: "energy" };
    set("sensor.power", "12345.6", energy);
    set("sensor.heat_pump", "2345.6", energy);
    const inside = (tile, part) => part.getBoundingClientRect().bottom <= find(tile, ".rect-tile").getBoundingClientRect().bottom;
    const plain = await card({ type: "custom:materia-glance-tile", variant: "energy", entity: "sensor.power" });
    plain.style.cssText = "display:block;width:128px";
    await wait(60);
    const number = find(plain, ".fit");
    if (!inside(plain, find(plain, ".glyph"))) faults.push("the icon is below the tile");
    if (number.scrollWidth > number.clientWidth) faults.push("the number is too wide");
    for (const variant of ["ring", "bar"]) {
      const parts = await card({ type: "custom:materia-glance-tile", variant, entities: [{ entity: "sensor.power", name: "Battery" }, { entity: "sensor.heat_pump", name: "Kitchen" }] });
      parts.style.cssText = "display:block;width:128px";
      await wait(60);
      const names = [...parts.renderRoot.querySelectorAll(".part-names em")];
      if (names.length !== 2 || names.some((name) => name.scrollWidth > name.clientWidth || name.scrollHeight > 24)) faults.push(`${variant}: a name is not complete`);
    }
    return faults.join(", ");
  },
  "tabs and attention: a card inside keeps its own layout": async ({ card, wait }) => {
    const inner = [{ type: "custom:materia-button", label: "A" }];
    const holders = [{ type: "custom:materia-tabs", items: [{ label: "A", cards: inner }] }, ...inner.map((held) => ({ type: "custom:materia-attention", mode: "frame", items: [], card: held }))];
    const seen = [];
    for (const config of holders) {
      const holder = await card(config);
      await wait(60);
      for (const element of holder.shadowRoot.querySelectorAll("materia-button")) seen.push([`${element.localName} in ${config.type.slice(7)}`, getComputedStyle(element).display]);
    }
    return seen.length !== 2 ? `${seen.length} cards` : seen.filter(([, display]) => display !== "flex").map((part) => part.join(": ")).join(", ");
  },
  "switch beside the title of a panel: a label and its switch, and no row": async ({ card, find, wait }) => {
    const plug = { type: "custom:materia-switch", entity: "switch.pump", name: "Link zones" };
    const open = { type: "custom:materia-button", label: "Open", tap_action: { action: "materia-panel", panel: "a" } };
    const config = { type: "custom:materia-panel-host", panels: { a: { heading: "Volume", actions: [plug], cards: [plug] } }, cards: [open] };
    const faults = [];
    for (const mode of ["inline", "sheet"]) {
      const host = await card({ ...config, mode });
      find(find(host, "materia-button"), "button").click();
      await wait(600);
      const sheet = document.querySelector("materia-sheet");
      const holder = mode === "sheet" ? sheet : host;
      const beside = holder?.shadowRoot.querySelector("materia-switch[in-title]");
      if (!beside) { faults.push(`${mode}: no switch beside the title`); continue; }
      const shown = (part) => !!beside.shadowRoot.querySelector(part)?.offsetWidth;
      if (shown(".r-icon") || shown(".r-sub")) faults.push(`${mode}: an icon or a second line shows`);
      if (!shown(".r-name") || !shown(".m3-switch")) faults.push(`${mode}: the name or the switch has no width`);
      sheet?.close();
      await wait(600);
    }
    return faults.join("; ");
  },
  "panel host: the colors of an image reach the cards and a pop-up, and go away again": async ({ card, find, wait }) => {
    const lamp = { type: "custom:materia-card", entity: "light.living" };
    const open = { type: "custom:materia-button", label: "Open", tap_action: { action: "materia-panel", panel: "a" } };
    const image = (color) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="${color}"/></svg>`)}`;
    const config = { type: "custom:materia-panel-host", mode: "sheet", panels: { a: { heading: "A", cards: [lamp] } }, cards: [open, lamp] };
    localStorage.setItem("material-you-custom-colors", JSON.stringify({ path: "/local/c.json", text: JSON.stringify({ colors: { light: "#FEE082" } }) }));
    const host = await card({ ...config, image: image("#1b8a3a") });
    host.hass = { ...host.hass, states: { ...host.hass.states, "input_text.material_you_json_file": { state: "/local/c.json", attributes: {} } } };
    await wait(400);
    const colors = (el) => ["--md-sys-color-primary", "--md-sys-cust-color-light"].map((name) => getComputedStyle(el).getPropertyValue(name).trim()).join(" ");
    const faults = [];
    const green = colors(find(host, "materia-card"));
    find(find(host, "materia-button"), "button").click();
    await wait(600);
    const sheet = document.querySelector("materia-sheet");
    const [surface, high] = ["--ha-card-background", "--md-sys-color-surface-container-highest"].map((name) => getComputedStyle(sheet).getPropertyValue(name).trim());
    if (!high || surface !== high) faults.push(`a card in the pop-up has the color ${surface}, not ${high}`);
    if (colors(sheet) !== green) faults.push(`pop-up ${colors(sheet)}, card ${green}`);
    sheet.close();
    await wait(600);
    host.setConfig({ ...config, image: image("#b3261e") });
    await wait(400);
    const red = colors(find(host, "materia-card"));
    if (red === green || red.split(" ").length !== 2 || red.split(" ")[1] === green.split(" ")[1]) faults.push(`green ${green}, red ${red}`);
    host.setConfig({ ...config, image: image("#808080") });
    await wait(400);
    if (host.hasAttribute("tinted") || host.style.getPropertyValue("--md-sys-color-primary")) faults.push("an image without a color changes the colors");
    localStorage.removeItem("material-you-custom-colors");
    return faults.join("; ");
  },
  "sheet: the page behind it does not scroll": async ({ card, wait }) => {
    const row = { type: "custom:materia-switch", entity: "switch.pump", tap_action: { action: "none" } };
    const button = await card({ type: "custom:materia-button", label: "Open", tap_action: { action: "materia-panel", heading: "a", cards: [row] } });
    const root = document.documentElement;
    const page = document.body.appendChild(document.createElement("div"));
    page.style.height = "5000px";
    const before = root.style.overflow;
    const held = (el) => {
      const touch = new Touch({ identifier: 1, target: el, clientX: 5, clientY: 5 });
      const event = (type) => new TouchEvent(type, { touches: [touch], bubbles: true, composed: true, cancelable: true });
      el.dispatchEvent(event("touchstart"));
      return !el.dispatchEvent(event("touchmove"));
    };
    const faults = [];
    button.shadowRoot.querySelector("button").click();
    await wait(60);
    const sheet = document.querySelector("materia-sheet");
    const parts = [".scrim", ".heading"].map((part) => sheet.shadowRoot.querySelector(part));
    if (getComputedStyle(root).overflowY !== "hidden") faults.push("the page is free");
    if (!parts.every(held)) faults.push("a touch moves the page");
    const long = sheet.appendChild(document.createElement("div"));
    long.style.height = "3000px";
    await wait(20);
    if (held(long)) faults.push("a long sheet does not scroll");
    const app = document.querySelector("home-assistant") ?? document.body.appendChild(document.createElement("home-assistant"));
    let asked = 0;
    app.addEventListener("hass-more-info", () => asked++, { once: true });
    sheet.firstElementChild.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: "switch.pump" }, bubbles: true, composed: true }));
    if (asked !== 1) faults.push("the more-info dialog does not open from a sheet");
    sheet.close();
    if (root.style.overflow !== before || held(page)) faults.push("the page stays held");
    page.remove();
    await wait(600);
    return faults.join(", ");
  },
  "full screen: a panel on top of it closes back to it": async ({ card, wait }) => {
    const open = (panel, extra) => ({ type: "custom:materia-button", label: `to ${panel}`, tap_action: { action: "materia-panel", panel, heading: panel, ...extra } });
    const row = { type: "custom:materia-switch", entity: "switch.pump", tap_action: { action: "none" } };
    const panels = { a: { heading: "a", cards: [open("b"), row] }, b: { heading: "b", cards: [open("c")] }, c: { heading: "c", cards: [row] } };
    const faults = [];
    const sheets = () => [...document.querySelectorAll("materia-sheet")];
    const names = () => sheets().map((sheet) => sheet.heading).join();
    const within = (root, tag) => {
      for (const el of root.querySelectorAll("*")) {
        const found = el.localName === tag ? el : el.shadowRoot && within(el.shadowRoot, tag);
        if (found) return found;
      }
      return null;
    };
    const deep = () => {
      let at = document.activeElement;
      while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement;
      return at;
    };
    const escape = async (at = document.body) => {
      at.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true }));
      await wait(600);
    };
    const first = { size: "fullscreen" };
    for (const [name, config] of Object.entries({
      "own cards": open("a", { ...first, cards: [open("b", { cards: [open("c", { cards: [row] })] }), row] }),
      "panel host": { type: "custom:materia-panel-host", mode: "sheet", cards: [open("a", first)], panels },
    })) {
      const element = await card(config);
      const tap = async (holder) => {
        const button = holder.localName === "materia-button" ? holder : within(holder, "materia-button") ?? within(holder.shadowRoot, "materia-button");
        const target = within(button.shadowRoot, "button");
        target.focus();
        target.click();
        await wait(700);
        return target;
      };
      const expect = (what, seen, wanted) => seen !== wanted && faults.push(`${name}, ${what}: "${seen}", not "${wanted}"`);
      const opener = await tap(element);
      expect("open", names(), "a");
      const full = sheets()[0];
      if (!full) continue;
      const small = !matchMedia("(min-width: 840px) and (min-height: 480px)").matches;
      const box = full.shadowRoot.querySelector(".sheet").getBoundingClientRect();
      if (small && (box.width !== innerWidth || box.height !== innerHeight)) faults.push(`${name}: ${box.width} x ${box.height} px is not the full screen`);
      if (!full.contains(document.activeElement)) faults.push(`${name}: the focus is not in the full screen`);
      const edges = full.shadowRoot.querySelectorAll(".edge");
      edges[1].focus();
      if (small && !deep().matches(".close")) faults.push(`${name}: the focus leaves at the end`);
      edges[0].focus();
      if (deep().matches(".edge, .sheet, .close")) faults.push(`${name}: the focus leaves at the start`);
      const inner = await tap(full);
      expect("second", names(), "a,b");
      await escape();
      expect("Escape in the second", names(), "a");
      if (deep() !== inner) faults.push(`${name}: the focus is not back on the button in the full screen`);
      await tap(full);
      await tap(sheets()[1]);
      expect("third replaces the second", names(), "a,c");
      await escape();
      expect("Escape in the third", names(), "a");
      const dialog = document.createElement("dialog");
      full.append(dialog);
      await escape(dialog);
      expect("Escape in a dialog of a card", names(), "a");
      dialog.remove();
      await escape();
      expect("Escape in the full screen", names(), "");
      if (deep() !== opener) faults.push(`${name}: the focus is not back on the opener`);
      await tap(element);
      await tap(sheets()[0]);
      element.remove();
      await wait(600);
      expect("card removed", names(), "");
      sheets().forEach((sheet) => sheet.remove());
    }
    return faults.join("; ");
  },
  "full screen: back closes the top layer, and leaves no entry behind": async ({ card, wait }) => {
    const faults = [];
    const expect = (what, seen, wanted) => seen !== wanted && faults.push(`${what}: "${seen}", not "${wanted}"`);
    const open = (panel, extra) => ({ type: "custom:materia-button", label: panel, tap_action: { action: "materia-panel", panel, heading: panel, ...extra } });
    const go = { type: "custom:materia-button", label: "go", tap_action: { action: "navigate", navigation_path: "#other" } };
    const scheduler = { type: "custom:materia-weekly-scheduler", groups: [{ name: "Heating", members: [{ entity: "climate.living" }], schedule: "schedule.heating" }] };
    const element = await card(open("a", { size: "fullscreen", cards: [open("b", { cards: [go] }), scheduler] }));
    const within = (root, tag) => {
      for (const el of root.querySelectorAll("*")) {
        const found = el.localName === tag ? el : el.shadowRoot && within(el.shadowRoot, tag);
        if (found) return found;
      }
      return null;
    };
    const sheets = () => [...document.querySelectorAll("materia-sheet")];
    const names = () => sheets().map((sheet) => sheet.heading).join();
    const tap = async (holder) => {
      const button = holder.localName === "materia-button" ? holder : within(holder, "materia-button") ?? within(holder.shadowRoot, "materia-button");
      within(button.shadowRoot, "button").click();
      await wait(600);
    };
    const back = async () => {
      history.back();
      await wait(600);
    };
    const close = async () => {
      sheets().at(-1).shadowRoot.querySelector(".close").click();
      await wait(600);
    };
    const start = location.href;
    history.pushState({ page: 1 }, "");
    const page = () => expect("the entry of the page", JSON.stringify(history.state), '{"page":1}');

    await tap(element);
    expect("open", names(), "a");
    await back();
    expect("back", names(), "");
    page();
    await tap(element);
    await close();
    expect("the close button", names(), "");
    page();
    await tap(element);
    const count = history.length;
    await tap(sheets()[0]);
    expect("a sheet on top", names(), "a,b");
    await back();
    expect("back with a sheet on top", names(), "a");
    await tap(sheets()[0]);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    await wait(600);
    expect("the history after Escape", `${names()} ${history.state.materiaLayer} ${history.length - count}`, "a 1 1");

    const schedule = within(sheets()[0], "materia-weekly-scheduler") ?? within(sheets()[0].querySelector("materia-stack").shadowRoot, "materia-weekly-scheduler");
    schedule._openPeriod(-1);
    await wait(100);
    expect("the dialog of the schedule", !!schedule.shadowRoot.querySelector("dialog[open]"), true);
    await back();
    expect("back with that dialog open", `${names()} ${!!schedule.shadowRoot.querySelector("dialog[open]")}`, "a false");

    // As Home Assistant opens and closes a more-info dialog.
    history.replaceState({ ...history.state, opensDialog: true }, "");
    history.pushState({ dialog: "ha-more-info-dialog" }, "");
    await back();
    expect("back from more-info", names(), "a");

    await tap(sheets()[0]);
    expect("a sheet after more-info", names(), "a,b");
    await tap(sheets()[1]);
    expect("a navigation from the sheet", `${names()} ${location.hash}`, " #other");
    await back();
    expect("back after the navigation", `${names()} ${location.hash}`, " ");
    page();
    expect("the address", location.href, start);
    await back();
    return faults.join("; ");
  },
  "weekly scheduler: its parts have the surface, on the page and in a pop-up": async ({ card, wait }) => {
    const faults = [];
    const room = (name) => ({ name, members: [{ entity: "climate.living" }], schedule: "schedule.heating" });
    const scheduler = { type: "custom:materia-weekly-scheduler", show_title: false, groups: [room("Bedroom"), room("Office")] };
    const look = (element) => {
      const { backgroundColor, boxShadow, borderTopWidth } = getComputedStyle(element.shadowRoot.querySelector("ha-card"));
      return `${backgroundColor} ${boxShadow} ${borderTopWidth}`;
    };
    const root = document.documentElement;
    root.style.setProperty("--ha-card-background", "rgb(1, 2, 3)");
    const page = await card(scheduler);
    const row = getComputedStyle(page.shadowRoot.querySelector(".group")).backgroundColor;
    if (row !== "rgb(1, 2, 3)") faults.push(`row on the page: ${row}`);
    if (look(page) !== "rgba(0, 0, 0, 0) none 0px") faults.push(`page: ${look(page)}`);
    for (const size of [undefined, "fullscreen", "large"]) {
      const button = await card({ type: "custom:materia-button", label: "Open", tap_action: { action: "materia-panel", heading: "Schedules", size, cards: [scheduler] } });
      button.shadowRoot.querySelector("button").click();
      await wait(500);
      const sheet = document.querySelector("materia-sheet");
      const inside = sheet.querySelector("materia-weekly-scheduler");
      if (look(inside) !== "rgba(0, 0, 0, 0) none 0px") faults.push(`${size ?? "sheet"}: ${look(inside)}`);
      sheet.close();
      await wait(600);
    }
    root.style.removeProperty("--ha-card-background");
    return faults.join("; ");
  },
  "press response: cards with an action answer a press in the same way, and a scroll or a drag ends it": async ({ card, wait }) => {
    const faults = [];
    const down = (el, x = 20, y = 20) => el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: x, clientY: y, pointerId: 1, isPrimary: true }));
    const go = { action: "navigate", navigation_path: "#" };
    for (const [config, selector] of [
      [{ type: "custom:materia-card", entity: "sensor.power", tap_action: go }, ".container"],
      [{ type: "custom:materia-card", variant: "weather", entity: "weather.home", tap_action: go }, ".glance"],
    ]) {
      const { renderRoot } = await card(config);
      const el = renderRoot.querySelector(selector) ?? renderRoot.querySelector("materia-card-weather")?.renderRoot.querySelector(selector);
      if (!el) { faults.push(`${config.type} has no ${selector}`); continue; }
      const look = () => [getComputedStyle(el, "::after").opacity, getComputedStyle(el).borderTopLeftRadius].join(" ");
      if (look() !== "0 28px") faults.push(`${config.type} at rest: ${look()}`);
      down(el);
      await wait(500);
      if (look() !== "0.1 20px") faults.push(`${config.type} pressed: ${look()}`);
      window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 }));
      if (el.hasAttribute("data-pressed")) faults.push(`${config.type} stays pressed while the page scrolls`);
    }
    const still = (await card({ type: "custom:materia-card", entity: "sensor.power", tap_action: { action: "none" } })).renderRoot.querySelector(".container");
    down(still);
    if (still.hasAttribute("data-pressed")) faults.push("a card without an action answers");
    window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 }));
    const lamp = (await card({ type: "custom:materia-card", entity: "light.living", show_slider: true })).renderRoot.querySelector(".container");
    if (!lamp.classList.contains("slider-active")) return "the light has no slider";
    down(lamp);
    if (!lamp.hasAttribute("data-pressed")) faults.push("a card with a slider does not answer");
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 60, clientY: 20, pointerId: 1 }));
    if (lamp.hasAttribute("data-pressed")) faults.push("the card stays pressed while the slider moves");
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: 60, clientY: 20, pointerId: 1 }));
    const bell = (await card({ type: "custom:materia-hero", variant: "plain", entity: "sensor.power", cards: [{ type: "custom:materia-button", label: "Hold", confirm: "hold" }] })).renderRoot;
    const inside = bell.querySelector(".controls materia-button");
    if (!inside) return "the hero has no button";
    await wait(100);
    down(inside.renderRoot.querySelector(".touch-target") ?? inside);
    if (bell.querySelector(".hero").hasAttribute("data-pressed")) faults.push("a press on a button inside a card changes the whole card");
    window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 }));
    down(bell.querySelector(".text"));
    if (!bell.querySelector(".hero").hasAttribute("data-pressed")) faults.push("a hero does not answer a press on its text");
    window.dispatchEvent(new PointerEvent("pointercancel", { pointerId: 1 }));
    return faults.join("; ");
  },
  "weekly scheduler: a day button changes its shape together with its color, and the ends stay round": async ({ card, wait }) => {
    const faults = [];
    const scheduler = await card({ type: "custom:materia-weekly-scheduler", groups: [{ name: "Heating", schedule: "schedule.heating", members: [{ entity: "climate.living" }] }] });
    scheduler.style.cssText = "display:block;width:380px";
    await wait(200);
    const days = [...scheduler.renderRoot.querySelectorAll(".days > button")];
    if (days.length !== 7) return `${days.length} day buttons`;
    for (const [day, corner] of [[days[0], "borderTopLeftRadius"], [days[6], "borderTopRightRadius"]]) {
      const round = getComputedStyle(day)[corner];
      day.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0 }));
      await wait(400);
      if (!day.hasAttribute("data-pressed")) faults.push("a press has no pressed shape");
      if (getComputedStyle(day)[corner] !== round) faults.push(`an end of the group becomes ${getComputedStyle(day)[corner]}`);
      window.dispatchEvent(new PointerEvent("pointerup"));
      day.click();
      if (day.hasAttribute("data-pressed")) faults.push("the pressed shape stays after the choice");
      await wait(50);
      if (day.getAttribute("aria-pressed") !== "true") faults.push("the day is not chosen");
    }
    const rules = scheduler.constructor.styles.flat(9).map((style) => style.cssText).join("");
    if (/\.days[^{]*\(:active/.test(rules)) faults.push("a plain :active delays the shape on a touch screen");
    return faults.join("; ");
  },
  "weekly scheduler: in a full-screen pop-up, a group opens on top of the list with one title bar": async ({ card, wait }) => {
    const root = document.documentElement;
    root.style.setProperty("--md-sys-color-surface", "rgb(1, 2, 3)");
    const group = (name) => ({ name, schedule: "schedule.heating", members: [{ entity: "climate.living" }] });
    const button = await card({ type: "custom:materia-button", label: "Plan", tap_action: { action: "materia-panel", size: "fullscreen", heading: "Plan", card: { type: "custom:materia-weekly-scheduler", groups: [group("Bedroom"), group("Office")] } } });
    const sheets = () => [...document.querySelectorAll("materia-sheet:not([closing])")];
    const icon = (sheet) => sheet.renderRoot.querySelector(".bar .close ha-icon").getAttribute("icon");
    button._handleAction(button.config.tap_action);
    await wait(500);
    const [list] = sheets(), overview = list?.querySelector("materia-weekly-scheduler");
    if (!overview) return "the list does not open";
    const faults = [];
    if (icon(list) !== "mdi:close") faults.push(`the list has ${icon(list)}`);
    overview._wide = false;
    overview._openGroup(0);
    await wait(500);
    const top = sheets().at(-1);
    if (sheets().length !== 2) faults.push(`${sheets().length} sheets`);
    else {
      if (icon(top) !== "mdi:arrow-left" || top.heading !== "Bedroom") faults.push(`the group has ${icon(top)} and "${top.heading}"`);
      if (top.querySelector("materia-weekly-scheduler").renderRoot.querySelector(".head")) faults.push("there is a second title");
      const behind = getComputedStyle(top.renderRoot.querySelector(".sheet")).backgroundColor;
      if (behind !== "rgb(1, 2, 3)") faults.push(`the list shows through the group: ${behind}`);
      top.close();
      await wait(500);
      if (sheets().length !== 1 || sheets()[0] !== list) faults.push("the list is gone after the arrow");
    }
    for (const sheet of sheets()) sheet.close();
    await wait(450);
    root.style.removeProperty("--md-sys-color-surface");
    return faults.join("; ");
  },
  "weekly scheduler: in a pop-up, the days stay in view while a long day scrolls": async ({ card, wait }) => {
    const button = await card({ type: "custom:materia-button", label: "Plan", tap_action: { action: "materia-panel", size: "fullscreen", heading: "Plan", card: { type: "custom:materia-weekly-scheduler", groups: [{ name: "Heating", schedule: "schedule.heating", members: [{ entity: "climate.living" }] }] } } });
    button._handleAction(button.config.tap_action);
    await wait(500);
    const sheet = document.querySelector("materia-sheet:not([closing])");
    const scheduler = sheet?.querySelector("materia-weekly-scheduler"), scroll = sheet?.renderRoot.querySelector(".sheet");
    if (!scheduler) return "the pop-up does not open";
    scheduler.style.cssText = "display:block;width:380px"; // a phone
    await wait(100);
    scheduler.renderRoot.querySelector(".day").style.minHeight = "2000px";
    const top = scheduler.renderRoot.querySelector(".top"), days = scheduler.renderRoot.querySelector(".days");
    scroll.scrollTop = 600;
    await wait(50);
    const view = scroll.getBoundingClientRect(), box = days.getBoundingClientRect(), faults = [];
    if (scroll.scrollTop < 500) faults.push("the pop-up does not scroll");
    if (getComputedStyle(top).position !== "sticky") faults.push("the top is not in place");
    if (box.top < view.top || box.bottom > view.bottom) faults.push("the days are out of view");
    sheet.close();
    await wait(450);
    return faults.join("; ");
  },
  "hero: a pop-up from a button inside it has the colors of the page": async ({ card, wait }) => {
    const root = document.documentElement, token = "--md-sys-color-secondary-container";
    root.style.setProperty(token, "rgb(1, 2, 3)");
    const button = { type: "custom:materia-button", label: "Open", tap_action: { action: "materia-panel", heading: "Panel", card: { type: "custom:materia-button", label: "Inside" } } };
    const hero = await card({ type: "custom:materia-hero", entity: "sensor.power", color: "rgb(0, 90, 0)", cards: [button] });
    await wait(200);
    const inside = hero.renderRoot.querySelector("materia-button");
    inside._handleAction(inside.config.tap_action);
    await wait(400);
    const sheet = document.querySelector("materia-sheet:not([closing])");
    const faults = [];
    if (getComputedStyle(inside).getPropertyValue(token).includes("1, 2, 3")) faults.push("the button in the hero has the color of the page");
    if (!sheet) faults.push("the pop-up does not open");
    else if (!getComputedStyle(sheet).getPropertyValue(token).includes("1, 2, 3")) faults.push(`the pop-up has ${getComputedStyle(sheet).getPropertyValue(token)}`);
    sheet?.close();
    root.style.removeProperty(token);
    await wait(450);
    return faults.join("; ");
  },
  "weekly scheduler: a drag of a handle saves at once, and Undo brings the old times back": async ({ card, wait }) => {
    const faults = [];
    const today = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"][new Date().getDay()];
    for (const width of ["380px", "1000px"]) {
      let stored = { id: "heating", name: "Heating", [today]: [{ from: "08:00:00", to: "12:00:00", data: { temperature: 20 } }] };
      let refuse = false;
      const scheduler = await card({ type: "custom:materia-weekly-scheduler", groups: [{ name: "Heating", schedule: "schedule.heating", members: [{ entity: "climate.living" }] }] });
      const callWS = async (message) => {
        await wait(30);
        if (message.type === "schedule/list") return [structuredClone(stored)];
        if (message.type !== "schedule/update") return {};
        if (refuse) throw new Error("refused");
        const { type, schedule_id, ...week } = message;
        stored = { id: schedule_id, ...structuredClone(week) };
        return stored;
      };
      scheduler.style.cssText = `display:block;width:${width}`;
      scheduler._schedules = null;
      scheduler.hass = { ...scheduler.hass, callWS };
      await wait(300);
      const times = () => stored[today].map(({ from, to }) => `${from.slice(0, 5)}-${to.slice(0, 5)}`).join(" ");
      const shown = () => scheduler.renderRoot.querySelector(".has-period")?.dataset.from;
      const drag = async (dy) => {
        const grip = scheduler.renderRoot.querySelector(".grip.start");
        const box = grip.getBoundingClientRect(), at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
        const send = (type, y) => grip.dispatchEvent(new PointerEvent(type, { ...at, clientY: at.clientY + y, pointerId: 1, pointerType: "touch", isPrimary: true, bubbles: true, composed: true, cancelable: true }));
        send("pointerdown", 0);
        for (let i = 1; i <= 4; i++) send("pointermove", (dy * i) / 4);
        await wait(20);
        const held = shown();
        send("pointerup", dy);
        await wait(20);
        if (shown() !== held) faults.push(`${width}: the period jumps back while it is saved`);
        await wait(300);
      };
      await drag(40);
      const moved = times();
      if (moved === "08:00-12:00" || !moved.endsWith("-12:00")) faults.push(`${width}: after the drag ${moved}`);
      if (scheduler.renderRoot.querySelector("dialog")?.open) faults.push(`${width}: the editor opens`);
      const snackbar = () => scheduler.renderRoot.querySelector(".snackbar");
      if (!snackbar()?.textContent.includes(moved.slice(0, 5))) faults.push(`${width}: the message is "${snackbar()?.textContent.trim()}"`);
      snackbar()?.querySelector("button")?.click();
      await wait(300);
      if (times() !== "08:00-12:00" || shown() !== "480") faults.push(`${width}: after Undo ${times()}, on the screen ${shown()}`);
      refuse = true;
      await drag(40);
      if (shown() !== "480") faults.push(`${width}: a refused drag stays on the screen`);
      scheduler.remove();
    }
    return faults.join("; ");
  },
  "pop-up: a button inside opens another pop-up": async ({ set, card, find, wait }) => {
    const open = (panel, extra) => ({ type: "custom:materia-button", label: `to ${panel}`, tap_action: { action: "materia-panel", panel, ...extra } });
    const last = { type: "custom:materia-hero", entity: "light.living", name: "Last" };
    const panels = { a: { heading: "A", cards: [open("b")] }, b: { heading: "B", cards: [last] } };
    const faults = [];
    for (const [name, config] of Object.entries({
      "own cards": open("a", { cards: [open("b", { cards: [last] })] }),
      "panel host": { type: "custom:materia-panel-host", mode: "sheet", cards: [open("a")], panels },
    })) {
      const element = await card(config);
      const tap = async (holder) => {
        const button = holder.localName === "materia-button" ? holder : find(holder, "materia-button") ?? holder.querySelector("materia-button");
        find(button, "button").click();
        await wait(700);
      };
      const popUps = () => [...document.querySelectorAll("materia-sheet")];
      await tap(element);
      if (popUps().length !== 1) faults.push(`${name}: ${popUps().length} pop-ups after one tap`);
      else {
        await tap(popUps()[0]);
        const hero = popUps()[0]?.querySelector("materia-hero");
        if (popUps().length !== 1 || !hero) faults.push(`${name}: the second pop-up is not open`);
        else {
          set("light.living", "off");
          element.hass = { ...element.hass, states: { ...element.hass.states, "light.living": { ...element.hass.states["light.living"], state: "off" } } };
          await wait(60);
          if (hero.hass.states["light.living"].state !== "off") faults.push(`${name}: the second pop-up gets no new states`);
        }
      }
      element.remove();
      await wait(500);
      if (popUps().length) faults.push(`${name}: a pop-up stays after its card is gone`);
      popUps().forEach((popUp) => popUp.remove());
      set("light.living", "on");
    }
    return faults.join(", ");
  },
};
