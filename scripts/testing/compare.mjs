// Compares two builds on the dashboards of a real home. It answers the question
// whether an update changes something that the owner did not ask for.
//
//   node scripts/testing/compare.mjs --old v0.103.0 <dashboard.json> [more files]
//     --old <tag or folder>  the previous build
//     --new <tag or folder>  the new build, dist/ by default
//
// A file holds the config of one dashboard, from the code editor of Home
// Assistant (as JSON) or from its API. It is private: keep it outside the
// repository. The tool does not connect to Home Assistant. It gives each entity
// a made-up state, and it does this for three situations:
// - on: everything is active
// - off: nothing is active
// - unavailable: no device answers
//
// It draws each Materia card, also one inside another card, with both builds.
// Then it clicks each control. It compares:
// - texts, icons, colors and sizes
// - service calls, pop-ups and navigation
// - errors
//
// The result is a list of differences. Explain each one, or repair it.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { DIST, runScenario } from "./lab.mjs";

const SITUATIONS = ["on", "off", "unavailable"];
const CARDS_PER_RUN = 24;
const BROWSERS = Math.min(8, Math.max(4, Math.floor(availableParallelism() / 2)));
const DOMAINS = "sensor|binary_sensor|light|switch|climate|cover|lock|vacuum|media_player|weather|input_[a-z]+|select|number|button|scene|script|automation|alarm_control_panel|person|camera|image|fan|humidifier|water_heater|sun|timer|schedule|counter|event|calendar|remote|update|device_tracker|todo|siren|valve|zone";
const SERVICES = /\.(turn_on|turn_off|toggle|start|stop|pause|press|open|close|lock|unlock|set_\w+|select_\w+)$/;

const run = promisify(execFile);
const here = fileURLToPath(new URL(".", import.meta.url));

/** The folder with a build. For a tag, it reads the build from git. */
async function buildFolder(name, temporary) {
  if (existsSync(join(name, "materia.js"))) return name;
  const target = join(temporary, name.replace(/[^\w.-]/g, "_"));
  const archive = `${target}.tar`;
  await mkdir(target);
  await run("git", ["archive", "-o", archive, name, "dist"], { cwd: here + "../.." });
  await run("tar", ["-xf", archive, "-C", target]);
  return join(target, "dist");
}

/** Each Materia card in a dashboard, with the view that it is in. */
function cardsOf(dashboard) {
  const found = [];
  const walk = (value, view) => {
    if (!value || typeof value !== "object") return;
    if (typeof value.type === "string" && value.type.startsWith("custom:materia-")) found.push({ view, config: value });
    for (const inner of Object.values(value)) walk(inner, view);
  };
  dashboard.views.forEach((view, i) => walk(view, view.title ?? view.path ?? `view ${i + 1}`));
  return found;
}

/** The entity ids in a text. */
const entitiesIn = (text) => [...new Set(text.match(new RegExp(`\\b(?:${DOMAINS})\\.[a-z0-9_]+\\b`, "g")) ?? [])].filter((id) => !SERVICES.test(id)).sort();

/** The lines that occur more often in `a` than in `b`. */
function extra(a, b) {
  const left = new Map();
  for (const line of b) left.set(line, (left.get(line) ?? 0) + 1);
  return a.filter((line) => {
    const count = left.get(line) ?? 0;
    left.set(line, count - 1);
    return count <= 0;
  });
}

function differences(old, now) {
  const lines = [];
  if (old.error !== now.error) lines.push(`error: ${old.error ?? "none"} -> ${now.error ?? "none"}`);
  if (Math.abs(old.size[0] - now.size[0]) > 1 || Math.abs(old.size[1] - now.size[1]) > 1) lines.push(`size: ${old.size.join("x")} -> ${now.size.join("x")}`);
  if (JSON.stringify(old.grid) !== JSON.stringify(now.grid)) lines.push(`grid: ${JSON.stringify(old.grid)} -> ${JSON.stringify(now.grid)}`);
  for (const part of ["see", "do"]) {
    lines.push(...extra(old[part], now[part]).map((line) => `- ${line}`), ...extra(now[part], old[part]).map((line) => `+ ${line}`));
  }
  return lines;
}

/** Runs the jobs, a few at the same time. */
async function pool(jobs, size) {
  const results = [];
  let next = 0;
  await Promise.all(Array.from({ length: size }, async () => {
    while (next < jobs.length) {
      const at = next++;
      results[at] = await jobs[at]();
    }
  }));
  return results;
}

const { values, positionals } = parseArgs({ allowPositionals: true, options: { old: { type: "string" }, new: { type: "string", default: DIST } } });
if (!values.old || !positionals.length) {
  console.error("Give the previous build and a dashboard. See the top of scripts/testing/compare.mjs.");
  process.exit(1);
}

const temporary = await mkdtemp(join(tmpdir(), "materia-compare-"));
let failed = false;
try {
  const [old, now] = [await buildFolder(values.old, temporary), await buildFolder(values.new, temporary)];
  for (const file of positionals) {
    const text = await readFile(file, "utf8");
    const json = JSON.parse(text);
    const dashboard = json.views ? json : json.config ?? json.data?.config;
    const cards = cardsOf(dashboard);
    const entities = entitiesIn(text);
    const jobs = [];
    for (const situation of SITUATIONS) {
      for (let from = 0; from < cards.length; from += CARDS_PER_RUN) {
        const data = { situation, entities, cards: cards.slice(from, from + CARDS_PER_RUN).map(({ config }) => config) };
        for (const dist of [old, now]) {
          jobs.push(async () => {
            const result = await runScenario({ scenario: join(here, "lab/compare.js"), dist, data, size: "1200x3000" });
            return { ...result, from, situation, now: dist === now, cards: result.lines.map((line) => JSON.parse(line)) };
          });
        }
      }
    }
    const results = await pool(jobs, BROWSERS);

    console.log(`\n${basename(file)}: ${cards.length} cards, ${entities.length} entities`);
    for (const { error, situation, now: isNew, from, cards: done } of results) {
      if (!error) continue;
      failed = true;
      console.log(`✖ ${isNew ? "new" : "old"} build, ${situation}, cards ${from + 1} and later (${done.length} done): ${error}`);
    }
    // The same difference in many cards is one line with a count.
    const found = new Map();
    for (let i = 0; i < results.length; i += 2) {
      const [before, after] = [results[i], results[i + 1]];
      before.cards.forEach((card, n) => {
        if (!after.cards[n]) return;
        const lines = differences(card, after.cards[n]);
        if (!lines.length) return;
        const { view, config } = cards[before.from + n];
        const key = `${config.type.slice("custom:".length)}\n    ${lines.slice(0, 12).join("\n    ")}${lines.length > 12 ? `\n    and ${lines.length - 12} more` : ""}`;
        found.set(key, [...(found.get(key) ?? []), `${view}, card ${before.from + n + 1}, ${before.situation}`]);
      });
    }
    if (!found.size) console.log(failed ? "No difference in the cards that both builds drew." : "No differences.");
    for (const [key, places] of found) console.log(`${key}\n    at: ${places.slice(0, 3).join("; ")}${places.length > 3 ? ` and ${places.length - 3} more` : ""}`);
  }
} finally {
  await rm(temporary, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
