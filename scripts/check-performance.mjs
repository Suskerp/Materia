// Runs the performance checks of docs/PERFORMANCE.md on the built cards, in a
// browser without a window. Works on:
// - Windows
// - macOS
// - Linux
//
//   node scripts/check-performance.mjs             all cards of dist/
//   node scripts/check-performance.mjs glance      only the cases with "glance" in their name
//   node scripts/check-performance.mjs --dist DIR  another build, to compare
//
// It needs one of these browsers:
// - Chrome
// - Edge
// - Chromium
// MATERIA_BROWSER gives the path of another one.
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { NO_VISIBLE_EFFECT } from "./performance/no-visible-effect.js";

// The computers of GitHub are slower.
const TIMEOUT_MS = process.env.CI ? 300_000 : 120_000;
const PARTS = Math.min(8, Math.max(4, Math.floor(availableParallelism() / 2))); // browsers at the same time
const args = process.argv.slice(2);
const distAt = args.indexOf("--dist");
const dist = resolve(distAt < 0 ? fileURLToPath(new URL("../dist", import.meta.url)) : args.splice(distAt, 2)[1]);
const filter = args[0] || "";
const pages = fileURLToPath(new URL("./performance", import.meta.url));

function findBrowser() {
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

const browser = findBrowser();
if (!browser) {
  console.error("No Chrome, Edge or Chromium found. Set MATERIA_BROWSER to the path of one.");
  process.exit(1);
}

/** Runs one part of the cases in its own browser. */
async function runPart(part) {
  let finish;
  const finished = new Promise((done) => (finish = done));
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    if (request.method === "POST") {
      let body = "";
      for await (const chunk of request) body += chunk;
      response.end();
      finish(JSON.parse(body));
      return;
    }
    try {
      const file = basename(pathname) || "index.html";
      const data = await readFile(join(pathname.startsWith("/dist/") ? dist : pages, file));
      response.setHeader("content-type", file.endsWith(".html") ? "text/html; charset=utf-8" : "text/javascript; charset=utf-8");
      response.end(data);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));

  const profile = await mkdtemp(join(tmpdir(), "materia-performance-"));
  const child = spawn(browser, [
    "--headless=new",
    "--disable-gpu",
    "--no-first-run",
    "--no-default-browser-check",
    "--window-size=1000,800",
    `--user-data-dir=${profile}`,
    ...(process.platform === "linux" ? ["--no-sandbox"] : []), // CI containers have no sandbox
    `http://127.0.0.1:${server.address().port}/?part=${part}/${PARTS}&filter=${encodeURIComponent(filter)}`,
  ], { stdio: "ignore" });
  child.on("error", (error) => finish({ crash: error.message }));
  child.on("exit", (code) => finish({ crash: `The browser stopped with code ${code}.` }));
  const timer = setTimeout(() => finish({ crash: `No result after ${TIMEOUT_MS / 1000} seconds.` }), TIMEOUT_MS);

  const result = await finished;
  clearTimeout(timer);
  if (child.pid && child.exitCode === null) {
    const stopped = new Promise((done) => child.once("exit", done));
    child.kill();
    await stopped;
  }
  server.closeAllConnections();
  server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {});
  return result;
}

const results = await Promise.all(Array.from({ length: PARTS }, (_, part) => runPart(part)));
const crash = results.find((result) => result.crash)?.crash;
if (crash) {
  console.error(crash);
  process.exit(1);
}
const problems = results.flatMap((result) => result.problems);
// A field works when it changes the card in one of the cases of that card.
const fields = {};
for (const result of results) for (const [field, works] of Object.entries(result.fields ?? {})) (fields[field] ??= []).push(...works);
for (const [field, works] of Object.entries(fields)) {
  const name = field.slice(field.indexOf(": ") + 2);
  if (!works.includes(true) && !NO_VISIBLE_EFFECT[field] && !NO_VISIBLE_EFFECT[name]) problems.push({ check: "options-work", name: field, detail: "this field does not change the card" });
}
for (const { check, name, detail } of problems) console.error(`✖ ${check}: ${name}: ${detail}`);
for (const [check, { text }] of Object.entries(results[0].checks)) {
  const cards = results.reduce((sum, result) => sum + result.checks[check].cards, 0);
  const failed = new Set(problems.filter((p) => p.check === check).map((p) => p.name)).size;
  console.log(`${failed ? "✖" : "✔"} ${check}: ${text} (${cards - failed} of ${cards})`);
}
if (problems.length) {
  console.error("See docs/PERFORMANCE.md for the rule behind each check.");
  process.exit(1);
}
