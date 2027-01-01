// Where the test Home Assistant is, and how the tools sign in to it.
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

export const PORT = 8124;
export const ADDRESS = `http://127.0.0.1:${PORT}`;
/** The test account and the browser profiles. This folder is outside the repository. */
export const FOLDER = join(tmpdir(), "materia-test-home");
export const SECRET = join(FOLDER, "secret.json");
export const tokens = async () => JSON.parse(await readFile(SECRET, "utf8")).tokens;
