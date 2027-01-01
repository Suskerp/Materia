// A browser without a window for one tester, with real mouse and keyboard
// events. It opens the test Home Assistant of home-assistant.mjs and signs in.
//
//   node scripts/testing/click.mjs <name> start
//   node scripts/testing/click.mjs <name> do '<JSON list of steps>'
//   node scripts/testing/click.mjs <name> stop
//
// Each tester uses its own name, so the browsers do not share data. Steps:
//   {"goto": "/test-one/0?edit=1"}        opens a page, "wait" gives the time in ms
//   {"tap": "text", "nth": 0, "in": "tag"} clicks the element with this text, label
//                                         or title. "optional": no error when it is missing
//   {"click": [x, y]}  {"double": [x, y]}  {"hover": [x, y]}  {"hold": [x, y, ms]}
//   {"drag": [x1, y1, x2, y2]}  {"scroll": [x, y, distance]}
//   {"type": "text"}   {"key": "Enter"}   {"key": "SelectAll"}
//   {"wait": ms}
//   {"size": [width, height]}  {"scheme": "dark"}   only until this command ends
//   {"shot": "file.png"}  {"texts": true}  {"eval": "expression"}
//   {"errors": true}                      the errors since this command started
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { connectPage, startBrowser } from "../browser.mjs";
import { ADDRESS, FOLDER, tokens } from "./test-home.mjs";

const [name, command, list] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(name ?? "") || !["start", "do", "stop"].includes(command)) {
  console.error("Give a name and start, do or stop. See the top of scripts/testing/click.mjs.");
  process.exit(1);
}
const profile = join(FOLDER, "browsers", name);
const processFile = `${profile}.pid`;
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

if (command === "start") {
  await mkdir(profile, { recursive: true });
  const child = await startBrowser({ profile, detached: true });
  child.unref();
  await writeFile(processFile, String(child.pid));
  const page = await connectPage(profile);
  await page.send("Page.navigate", { url: `${ADDRESS}/manifest.json` });
  await sleep(700);
  const account = JSON.stringify({ ...(await tokens()), hassUrl: ADDRESS, clientId: `${ADDRESS}/`, expires: 0 });
  await page.send("Runtime.evaluate", { expression: `localStorage.setItem("hassTokens", ${JSON.stringify(account)})` });
  page.close();
  console.log("Started.");
  process.exit(0);
}
if (command === "stop") {
  const id = Number(await readFile(processFile, "utf8").catch(() => 0));
  try {
    if (id) process.kill(id);
  } catch {
    // The browser has already stopped.
  }
  await rm(processFile, { force: true });
  console.log("Stopped.");
  process.exit(0);
}

const errors = new Set();
const page = await connectPage(profile, ({ method, params }) => {
  if (method === "Runtime.exceptionThrown") errors.add((params.exceptionDetails.exception?.description ?? params.exceptionDetails.text).slice(0, 400));
  if (method === "Runtime.consoleAPICalled" && params.type === "error") errors.add(`console: ${params.args.map(({ value, description }) => value ?? description).join(" ").slice(0, 300)}`);
  if (method === "Page.javascriptDialogOpening") page.send("Page.handleJavaScriptDialog", { accept: true });
});
const { send } = page;
await send("Runtime.enable");
await send("Page.enable");

async function evaluate(expression) {
  const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, replMode: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
}
const mouse = (type, x, y, options = {}) => send("Input.dispatchMouseEvent", { type, x, y, button: type === "mouseMoved" && !options.buttons ? "none" : "left", clickCount: 1, ...options });
async function click(x, y, times = 1) {
  await mouse("mouseMoved", x, y);
  for (let clickCount = 1; clickCount <= times; clickCount++) {
    await mouse("mousePressed", x, y, { clickCount });
    await mouse("mouseReleased", x, y, { clickCount });
  }
  await sleep(250);
}

// The functions below run in the page.
function elementsIn(page) {
  const found = [];
  const walk = (part) => {
    for (const element of part.querySelectorAll("*")) {
      found.push(element);
      if (element.shadowRoot) walk(element.shadowRoot);
    }
  };
  walk(page);
  return found;
}
const ownText = (element) => [...element.childNodes].filter((node) => node.nodeType === 3).map((node) => node.data.trim()).join(" ").trim();
function locate(text, nth, tag) {
  const isInside = (element, outer) => {
    for (let at = element; at; at = at.assignedSlot ?? at.parentNode ?? at.host) if (at === outer) return true;
    return false;
  };
  const middle = (element) => {
    element.scrollIntoView({ block: "nearest" });
    const box = element.getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2, width: box.width, height: box.height };
  };
  // An element behind a dialog does not count.
  const isOnTop = (element) => {
    const { x, y, width, height } = middle(element);
    if (!width || !height) return false;
    let top = document.elementFromPoint(x, y);
    for (let inner = top; inner?.shadowRoot; ) {
      inner = inner.shadowRoot.elementFromPoint(x, y);
      if (!inner || inner === top) break;
      top = inner;
    }
    return top && (isInside(top, element) || isInside(element, top));
  };
  const names = (element) => [ownText(element), element.getAttribute("aria-label"), element.label, element.getAttribute("title")];
  const found = elementsIn(document).filter((element) => (!tag || element.localName === tag) && names(element).includes(text) && element.checkVisibility() && isOnTop(element));
  return found[nth] ? { ...middle(found[nth]), tag: found[nth].localName, count: found.length } : null;
}
function visibleTexts() {
  return elementsIn(document).filter((element) => !["style", "script"].includes(element.localName) && ownText(element) && element.checkVisibility()).flatMap((element) => {
    const box = element.getBoundingClientRect();
    return box.width && box.bottom > 0 && box.top < innerHeight ? [`${Math.round(box.x)},${Math.round(box.y)} ${ownText(element).slice(0, 80)}`] : [];
  }).join("\n");
}
const inPage = (run, ...args) => evaluate(`(() => { ${elementsIn}; const ownText = ${ownText}; return (${run})(...${JSON.stringify(args)}); })()`);

const KEYS = { Enter: [13, "\r"], Escape: [27], Tab: [9], Backspace: [8], Delete: [46], ArrowDown: [40], ArrowUp: [38], ArrowLeft: [37], ArrowRight: [39], " ": [32, " "] };
const STEPS = {
  async goto({ goto: path, wait = 4000 }) {
    await send("Page.navigate", { url: ADDRESS + path });
    await sleep(wait);
  },
  async tap({ tap: text, nth = 0, in: tag, optional }) {
    const place = await inPage(locate, text, nth, tag ?? null);
    if (!place) {
      if (optional) return console.log(`There is no "${text}".`);
      throw new Error(`There is no "${text}".`);
    }
    await sleep(100);
    await click(place.x, place.y);
    console.log(`tap "${text}" (${place.tag}, ${place.count} found) at ${Math.round(place.x)},${Math.round(place.y)}`);
  },
  click: ({ click: [x, y] }) => click(x, y),
  double: ({ double: [x, y] }) => click(x, y, 2),
  async hover({ hover: [x, y] }) {
    await mouse("mouseMoved", x, y);
    await sleep(200);
  },
  async hold({ hold: [x, y, ms = 900] }) {
    await mouse("mouseMoved", x, y);
    await mouse("mousePressed", x, y);
    await sleep(ms);
    await mouse("mouseReleased", x, y);
    await sleep(250);
  },
  async drag({ drag: [x1, y1, x2, y2] }) {
    await mouse("mouseMoved", x1, y1);
    await mouse("mousePressed", x1, y1);
    for (let i = 1; i <= 12; i++) {
      await mouse("mouseMoved", x1 + ((x2 - x1) * i) / 12, y1 + ((y2 - y1) * i) / 12, { buttons: 1 });
      await sleep(20);
    }
    await mouse("mouseReleased", x2, y2);
    await sleep(300);
  },
  async scroll({ scroll: [x, y, deltaY] }) {
    await send("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY });
    await sleep(400);
  },
  async type({ type: text }) {
    await send("Input.insertText", { text });
    await sleep(200);
  },
  async key({ key }) {
    if (key === "SelectAll") {
      await send("Input.dispatchKeyEvent", { type: "keyDown", key: "a", code: "KeyA", commands: ["selectAll"] });
      await send("Input.dispatchKeyEvent", { type: "keyUp", key: "a", code: "KeyA" });
      return;
    }
    if (!KEYS[key]) throw new Error(`Unknown key "${key}". Use ${Object.keys(KEYS).join(", ")} or SelectAll.`);
    const [windowsVirtualKeyCode, text] = KEYS[key];
    const event = { key, code: key === " " ? "Space" : key, windowsVirtualKeyCode };
    await send("Input.dispatchKeyEvent", { type: text ? "keyDown" : "rawKeyDown", text, ...event });
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...event });
    await sleep(200);
  },
  wait: ({ wait }) => sleep(wait),
  size: ({ size: [width, height] }) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false }),
  scheme: ({ scheme }) => send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] }),
  async shot({ shot }) {
    const { data } = await send("Page.captureScreenshot");
    await writeFile(resolve(shot), Buffer.from(data, "base64"));
    console.log(`picture: ${resolve(shot)}`);
  },
  texts: async () => console.log(await inPage(visibleTexts)),
  eval: async ({ eval: expression }) => console.log(JSON.stringify(await evaluate(expression))),
  errors: () => console.log(`errors: ${JSON.stringify([...errors])}`),
};

let exitCode = 0;
try {
  for (const step of JSON.parse(list)) {
    const kind = Object.keys(STEPS).find((key) => key in step);
    if (!kind) throw new Error(`Unknown step ${JSON.stringify(step)}.`);
    await STEPS[kind](step);
  }
} catch (error) {
  console.error(error.message);
  exitCode = 1;
}
page.close();
process.exit(exitCode);
