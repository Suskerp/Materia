// Runs a test scenario in a made-up home, in a browser without a window.
//
//   node scripts/testing/lab.mjs <scenario.js>
//     --dist <folder>    another build
//     --shot <file.png>  a picture of the page at the end
//     --size <WxH>       the size of the window, 1200x1600 by default
//     --timeout <s>      the time limit, 90 seconds by default
//
// A scenario imports "/lab/lab.js". It prints with out(...) and ends with done().
// scripts/testing/lab/example.js shows the main functions. A scenario can import
// other files from its own folder.
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { connectPage, startBrowser } from "../browser.mjs";

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));
export const DIST = folder("../../dist");
const TYPES = { html: "text/html", js: "text/javascript", mjs: "text/javascript", json: "application/json" };

/**
 * Runs one scenario. `data` is what the scenario reads from "/data.json".
 * Gives { lines, error }: what the scenario printed, and why it failed.
 */
export async function runScenario({ scenario, dist = DIST, data = null, size = "1200x1600", shot, timeout = 90, onLine = () => {} }) {
  const roots = { dist: resolve(dist), lab: folder("./lab"), performance: folder("../performance"), scenario: dirname(resolve(scenario)) };
  const lines = [];
  let finish;
  const finished = new Promise((done) => (finish = done));
  const server = createServer(async (request, response) => {
    const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (request.method === "POST") {
      let body = "";
      for await (const chunk of request) body += chunk;
      response.end();
      if (path === "/done") return finish(body);
      lines.push(body);
      return onLine(body);
    }
    try {
      const [, root, ...rest] = path === "/" ? ["", "lab", "index.html"] : path.split("/");
      const content = path === "/data.json" ? JSON.stringify(data) : await readFile(join(roots[root], ...rest));
      response.setHeader("content-type", `${TYPES[(rest.at(-1) ?? root).split(".").pop()] ?? "application/octet-stream"}; charset=utf-8`);
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));

  const profile = await mkdtemp(join(tmpdir(), "materia-lab-"));
  const timer = setTimeout(() => finish(`No done() after ${timeout} seconds.`), timeout * 1000);
  let child;
  let error;
  try {
    child = await startBrowser({
      profile,
      size: size.replace("x", ","),
      url: `http://127.0.0.1:${server.address().port}/?scenario=${encodeURIComponent(basename(scenario))}`,
    });
    child.once("exit", (code) => finish(`The browser stopped with code ${code}.`));
    error = await finished;
    if (shot && child.exitCode === null) {
      const page = await connectPage(profile);
      const { data: picture } = await page.send("Page.captureScreenshot");
      await writeFile(shot, Buffer.from(picture, "base64"));
      page.close();
    }
  } catch (problem) {
    error = problem.message;
  } finally {
    clearTimeout(timer);
    if (child && child.exitCode === null && child.signalCode === null) {
      const stopped = new Promise((done) => child.once("exit", done));
      child.kill();
      await stopped;
    }
    server.closeAllConnections();
    server.close();
    await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }).catch(() => {});
  }
  return { lines, error };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: { dist: { type: "string" }, shot: { type: "string" }, size: { type: "string" }, timeout: { type: "string" } },
  });
  if (positionals.length !== 1) {
    console.error("Give the file of one scenario. See the top of scripts/testing/lab.mjs.");
    process.exit(1);
  }
  const { error } = await runScenario({ ...values, timeout: Number(values.timeout ?? 90), scenario: positionals[0], onLine: console.log });
  if (error) {
    console.error(error);
    process.exit(1);
  }
}
