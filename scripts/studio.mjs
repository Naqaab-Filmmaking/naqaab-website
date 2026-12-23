/**
 * Chooses who may enter the Studio. This is the only way to give or take away access,
 * so someone who breaks into the Studio still can't let others in.
 *
 *   npm run studio -- allow NQ0001    gives a temporary Studio password (also resets a lost phone or password)
 *   npm run studio -- remove NQ0001   takes access away at once
 *   npm run studio -- list
 *
 * Test accounts (`allow demo-member`) only get in with `npm run dev:test`, which never touches the live site.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { hashPassword, temporaryPassword } from "../src/lib/password.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
const FILE = ".data/studio-access.json";
const LOG = ".data/studio-log.jsonl";
const local = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {});
const isLocal = (id) => id.startsWith("demo-") || !url || !key;

async function call(method, query, body, prefer = "return=minimal") {
  const res = await fetch(`${url}/rest/v1/${query}`, { method, headers: { apikey: key, "Content-Type": "application/json", Prefer: prefer }, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${query.split("?")[0]} failed (${res.status}): ${await res.text()}`);
  return method === "GET" ? res.json() : null;
}

async function log(action, item) {
  const entry = { actor: "command line", action, type: "access", item };
  if (!isLocal(item)) return call("POST", "studio_log", entry);
  mkdirSync(".data", { recursive: true });
  const id = existsSync(LOG) ? readFileSync(LOG, "utf8").split("\n").filter(Boolean).length + 1 : 1;
  writeFileSync(LOG, JSON.stringify({ data: null, ...entry, id, at: new Date().toISOString() }) + "\n", { flag: "a" });
}

async function allow(id) {
  if (!isLocal(id) && !(await call("GET", `members?select=id&active=is.true&id=eq.${encodeURIComponent(id)}`)).length) throw new Error(`No active member has the ID ${id}.`);
  const password = temporaryPassword();
  const row = {
    member_id: id,
    password_hash: await hashPassword(password),
    expires_at: new Date(Date.now() + 24 * 3600_000).toISOString(),
    code_secret: null,
    code_step: 0,
    failed_attempts: 0,
    locked_until: null,
  };
  await log("access given", id);
  if (isLocal(id)) {
    writeFileSync(FILE, JSON.stringify({ ...local(), [id]: row }, null, 1));
  } else await call("POST", "studio_access?on_conflict=member_id", row, "resolution=merge-duplicates,return=minimal");
  console.log(`${id} can now open the Studio from their profile.\n  temporary Studio password: ${password}\n  It works once, within 24 hours. Give it to them in person.`);
}

async function remove(id) {
  await log("access removed", id);
  if (isLocal(id)) writeFileSync(FILE, JSON.stringify(Object.fromEntries(Object.entries(local()).filter(([k]) => k !== id)), null, 1));
  else await call("DELETE", `studio_access?member_id=eq.${encodeURIComponent(id)}`);
  console.log(`${id} can no longer open the Studio.`);
}

async function list() {
  const rows = [...Object.values(local()), ...(url && key ? await call("GET", "studio_access?select=member_id,expires_at") : [])];
  console.log(rows.map((r) => `${r.member_id}${r.expires_at ? "  (has not set it up yet)" : ""}`).join("\n") || "Nobody has access.");
}

const [command, arg = ""] = process.argv.slice(2);
const run = { allow, remove, list }[command];
const id = arg.startsWith("demo-") ? arg : arg.toUpperCase();
if (!run || (run !== list && !/^(NQ\d{4}|demo-[a-z]+)$/.test(id))) {
  console.log("Use:\n  npm run studio -- allow NQ0001\n  npm run studio -- remove NQ0001\n  npm run studio -- list");
  process.exitCode = 1;
} else {
  run(id).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
