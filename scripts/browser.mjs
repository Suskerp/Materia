// The browser that the checks and the test tools use.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";

/** The path of Chrome, Edge or Chromium. MATERIA_BROWSER gives the path of another one. */
export function findBrowser() {
  const { MATERIA_BROWSER, PROGRAMFILES, LOCALAPPDATA } = process.env;
  if (MATERIA_BROWSER) return MATERIA_BROWSER;
  const windows = [PROGRAMFILES, process.env["PROGRAMFILES(X86)"], LOCALAPPDATA].filter(Boolean).flatMap((dir) => [
    join(dir, "Google/Chrome/Application/chrome.exe"),
    join(dir, "Microsoft/Edge/Application/msedge.exe"),
  ]);
  const paths = {
    win32: windows,
    darwin: ["Google Chrome", "Microsoft Edge", "Chromium"].map((name) => `/Applications/${name}.app/Contents/MacOS/${name}`),
  }[process.platform] ?? ["google-chrome", "chromium", "chromium-browser", "microsoft-edge"].map((name) => `/usr/bin/${name}`);
  return paths.find(existsSync);
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

/** Starts a browser without a window. The folder `profile` keeps its data. */
export async function startBrowser({ profile, url = "about:blank", size = "1280,1000", detached = false }) {
  const browser = findBrowser();
  if (!browser) throw new Error("Cannot find Chrome, Edge or Chromium. Set MATERIA_BROWSER to the path of one.");
  const portFile = join(profile, "DevToolsActivePort");
  await rm(portFile, { force: true });
  const child = spawn(browser, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--hide-scrollbars",
    // A test browser uses no keychain, no downloads and no extensions.
    "--use-mock-keychain",
    "--disable-background-networking",
    "--disable-component-update",
    "--disable-extensions",
    // Timers keep their speed when many browsers run.
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--remote-debugging-port=0",
    `--window-size=${size}`,
    `--user-data-dir=${profile}`,
    ...(process.platform === "linux" ? ["--no-sandbox"] : []),
    url,
  ], { stdio: "ignore", detached });
  for (let i = 0; i < 100 && !existsSync(portFile); i++) await sleep(100);
  if (!existsSync(portFile)) {
    child.kill();
    throw new Error("The browser did not start.");
  }
  return child;
}

/** Connects to the page of a browser that `startBrowser` started. `onEvent` receives the events of the page. */
export async function connectPage(profile, onEvent = () => {}) {
  const port = (await readFile(join(profile, "DevToolsActivePort"), "utf8")).split("\n")[0];
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const target = targets.find(({ type }) => type === "page");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((done, fail) => {
    socket.onopen = done;
    socket.onerror = () => fail(new Error("No connection with the page."));
  });
  const waiting = new Map();
  let last = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (!message.id) return onEvent(message);
    const { done, fail } = waiting.get(message.id);
    waiting.delete(message.id);
    if (message.error) fail(new Error(message.error.message));
    else done(message.result);
  };
  return {
    url: target.url,
    close: () => socket.close(),
    send: (method, params = {}) => new Promise((done, fail) => {
      waiting.set(++last, { done, fail });
      socket.send(JSON.stringify({ id: last, method, params }));
    }),
  };
}
