// A test Home Assistant for testers who click. It needs Docker. It has:
// - demo devices
// - a test account
// - four empty dashboards
//
//   node scripts/testing/home-assistant.mjs start [--version 2026.12.4]
//       downloads Home Assistant when it is not there, and starts it with dist/
//   node scripts/testing/home-assistant.mjs update [--dist <folder>]
//       loads another build of Materia
//   node scripts/testing/home-assistant.mjs get <dashboard>
//       prints the config of a dashboard, for example test-one
//   node scripts/testing/home-assistant.mjs set <dashboard> <file.json>
//       saves { "cards": [...] }, or a whole config with "views"
//   node scripts/testing/home-assistant.mjs remove
//       removes:
//       - the container
//       - the account
//       - the browser profiles
//
// Only this computer can open the address. MATERIA_DOCKER gives the path of the
// docker command when it is not in PATH.
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, promisify } from "node:util";
import { ADDRESS, FOLDER, PORT, SECRET, tokens } from "./test-home.mjs";

const NAME = "materia-test";
const IMAGE = "ghcr.io/home-assistant/home-assistant";
const DASHBOARDS = ["one", "two", "three", "four"].map((name) => `test-${name}`);
const CONFIG = fileURLToPath(new URL("./home-assistant.yaml", import.meta.url));
const run = promisify(execFile);
const docker = async (...args) => (await run(process.env.MATERIA_DOCKER ?? "docker", args, { maxBuffer: 1e8 })).stdout.trim();

async function post(path, body, token) {
  const form = body instanceof URLSearchParams;
  const response = await fetch(ADDRESS + path, {
    method: "POST",
    headers: { ...(!form && { "content-type": "application/json" }), ...(token && { authorization: `Bearer ${token}` }) },
    body: form ? body : JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

/** Opens the websocket API and gives a function that sends one command. */
async function connect() {
  const { refresh_token } = await tokens();
  const { access_token } = await post("/auth/token", new URLSearchParams({ grant_type: "refresh_token", refresh_token, client_id: `${ADDRESS}/` }));
  const socket = new WebSocket(`${ADDRESS.replace("http", "ws")}/api/websocket`);
  const waiting = new Map();
  let last = 0;
  await new Promise((done, fail) => {
    socket.onerror = () => fail(new Error("No connection with the test Home Assistant."));
    socket.onmessage = ({ data }) => {
      const message = JSON.parse(data);
      if (message.type === "auth_required") socket.send(JSON.stringify({ type: "auth", access_token }));
      else if (message.type === "auth_ok") done();
      else if (message.type === "auth_invalid") fail(new Error(message.message));
      else waiting.get(message.id)?.(message);
    };
  });
  const call = (type, options = {}) => new Promise((done, fail) => {
    waiting.set(++last, ({ success, result, error }) => (success ? done(result) : fail(new Error(`${type}: ${error.message}`))));
    socket.send(JSON.stringify({ id: last, type, ...options }));
  });
  return { call, close: () => socket.close() };
}

async function waitUntilReady() {
  for (let i = 0; i < 90; i++) {
    const ready = await fetch(`${ADDRESS}/api/onboarding`).then(({ ok }) => ok, () => false);
    if (ready) return;
    await new Promise((done) => setTimeout(done, 1000));
  }
  throw new Error(`Home Assistant did not start. See: docker logs ${NAME}`);
}

async function createAccount() {
  const client_id = `${ADDRESS}/`;
  const account = { username: "tester", password: randomBytes(12).toString("hex") };
  const { auth_code } = await post("/api/onboarding/users", { client_id, name: "Tester", language: "en", ...account });
  const received = await post("/auth/token", new URLSearchParams({ grant_type: "authorization_code", code: auth_code, client_id }));
  await writeFile(SECRET, JSON.stringify({ ...account, tokens: received }), { mode: 0o600 });
  await post("/api/onboarding/core_config", {}, received.access_token);
  await post("/api/onboarding/analytics", {}, received.access_token);
  await post("/api/onboarding/integration", { client_id, redirect_uri: client_id }, received.access_token);
}

/** Copies a build to Home Assistant. A new address makes each browser load it again. */
async function loadBuild(dist, call) {
  await docker("exec", NAME, "mkdir", "-p", "/config/www/materia");
  await docker("cp", `${resolve(dist)}/.`, `${NAME}:/config/www/materia/`);
  const resource = { url: `/local/materia/materia.js?v=${Date.now()}`, res_type: "module" };
  const [old] = await call("lovelace/resources");
  if (old) await call("lovelace/resources/update", { resource_id: old.id, ...resource });
  else await call("lovelace/resources/create", resource);
}

async function start({ version, dist }) {
  if (await docker("ps", "-a", "-q", "--filter", `name=^${NAME}$`)) throw new Error(`The container ${NAME} is already there. Use update or remove.`);
  await mkdir(FOLDER, { recursive: true, mode: 0o700 });
  console.log("Starting. The first time, the download takes a few minutes.");
  await docker("create", "--name", NAME, "-p", `127.0.0.1:${PORT}:8123`, `${IMAGE}:${version}`);
  await docker("cp", CONFIG, `${NAME}:/config/configuration.yaml`);
  // Home Assistant serves /local only when this folder is there at the start.
  const empty = join(FOLDER, "www");
  await mkdir(empty, { recursive: true });
  await docker("cp", empty, `${NAME}:/config/`);
  await docker("start", NAME);
  await waitUntilReady();
  await createAccount();
  const { call, close } = await connect();
  await loadBuild(dist, call);
  for (const url_path of DASHBOARDS) {
    await call("lovelace/dashboards/create", { url_path, title: url_path, icon: "mdi:test-tube", mode: "storage", require_admin: false, show_in_sidebar: true });
    await call("lovelace/config/save", { url_path, config: page([]) });
  }
  const entities = (await call("get_states")).map(({ entity_id, state }) => `${entity_id} = ${state}`).sort();
  const list = join(FOLDER, "entities.txt");
  await writeFile(list, `${entities.join("\n")}\n`);
  close();
  console.log(`Ready: ${ADDRESS}, dashboards ${DASHBOARDS.join(", ")}\nThe ${entities.length} entities are in ${list}`);
}

const page = (cards) => ({ views: [{ title: "Home", type: "sections", sections: [{ type: "grid", cards }] }] });

const { values, positionals: [command, url_path, file] } = parseArgs({
  allowPositionals: true,
  options: {
    version: { type: "string", default: "2026.12.4" },
    dist: { type: "string", default: fileURLToPath(new URL("../../dist", import.meta.url)) },
  },
});

const commands = {
  start: () => start(values),
  async update() {
    const { call, close } = await connect();
    await loadBuild(values.dist, call);
    close();
    console.log("The new build is there. Reload the pages.");
  },
  async get() {
    const { call, close } = await connect();
    console.log(JSON.stringify(await call("lovelace/config", { url_path }), null, 2));
    close();
  },
  async set() {
    const json = JSON.parse(await readFile(file, "utf8"));
    const { call, close } = await connect();
    await call("lovelace/config/save", { url_path, config: json.views ? json : page(json.cards) });
    close();
    console.log("Saved.");
  },
  async remove() {
    const image = await docker("inspect", "--format", "{{.Config.Image}}", NAME).catch(() => "");
    if (image) await docker("rm", "-f", "-v", NAME);
    if (existsSync(FOLDER)) await rm(FOLDER, { recursive: true, force: true });
    console.log(image ? `Removed. The download is still there: docker image rm ${image}` : "There was no container.");
  },
};
if (!commands[command]) {
  console.error("Use start, update, get, set or remove. See the top of scripts/testing/home-assistant.mjs.");
  process.exit(1);
}
try {
  await commands[command]();
} catch (error) {
  console.error(error.code === "ENOENT" && error.syscall?.includes("docker") ? "Cannot find the docker command. Start Docker, or set MATERIA_DOCKER." : error.message);
  process.exit(1);
}
process.exit(0);
