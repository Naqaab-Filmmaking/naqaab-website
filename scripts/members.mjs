/**
 * Member database tool. Writes to Supabase when SUPABASE_URL and SUPABASE_SECRET_KEY are
 * set (in .env.local), otherwise to .data/members.json on this computer.
 *
 *   npm run members -- import "C:\path\Naqaab Database.xlsx"   add and update members
 *   npm run members -- password NQ0001                         new temporary password for one person
 *   npm run members -- password --all                          for everyone who has no account yet
 *
 * The spreadsheet and everything in .data hold personal details. Never commit them.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { readSheet } from "read-excel-file/node";
import { hashPassword, temporaryPassword } from "../src/lib/password.mjs";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
const FILE = ".data/members.json";
const KEYS = {
  members: ["id"],
  member_terms: ["member_id", "academic_year"],
  member_departments: ["member_id", "academic_year", "department"],
  member_skills: ["member_id", "skill"],
  member_accounts: ["member_id"],
};

const local = () => (existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {});
const saveLocal = (db) => {
  mkdirSync(".data", { recursive: true });
  writeFileSync(FILE, JSON.stringify(db, null, 1));
};
async function call(method, query, body, prefer = "return=minimal") {
  const headers = { apikey: key, "Content-Type": "application/json", Prefer: prefer };
  const res = await fetch(`${url}/rest/v1/${query}`, { method, headers, body: body && JSON.stringify(body) });
  if (!res.ok) throw new Error(`${method} ${query.split("?")[0]} failed (${res.status}): ${await res.text()}`);
  return method === "GET" ? res.json() : null;
}
async function all(table) {
  if (!url || !key) return local()[table] ?? [];
  const rows = [];
  for (;;) {
    const page = await call("GET", `${table}?select=*&order=${KEYS[table]}&limit=1000&offset=${rows.length}`); // Supabase sends at most 1000
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}
async function upsert(table, rows) {
  if (!rows.length) return;
  if (url && key) return call("POST", `${table}?on_conflict=${KEYS[table]}`, rows, "resolution=merge-duplicates,return=minimal");
  const db = local();
  const id = (r) => KEYS[table].map((k) => r[k]).join("|");
  const merged = new Map((db[table] ?? []).map((r) => [id(r), r]));
  for (const r of rows) merged.set(id(r), { ...merged.get(id(r)), ...r });
  saveLocal({ ...db, [table]: [...merged.values()] });
}
/** Lists that can shrink (skills, departments): drop rows the spreadsheet no longer has, for the people and years it covers. */
async function removeMissing(table, rows, covered) {
  const id = (r) => KEYS[table].map((k) => r[k]).join("|");
  const keep = new Set(rows.map(id));
  const gone = (await all(table)).filter((r) => covered(r) && !keep.has(id(r)));
  const drop = new Set(gone.map(id));
  if (url && key) for (const r of gone) await call("DELETE", `${table}?${KEYS[table].map((k) => `${k}=eq.${encodeURIComponent(r[k])}`).join("&")}`);
  else if (gone.length) saveLocal({ ...local(), [table]: local()[table].filter((r) => !drop.has(id(r))) });
}

const text = (v) => (v == null ? "" : String(v).trim().replace(/\s+/g, " "));
const list = (v) => [...new Set(text(v).split(/[,;]/).map(text).filter(Boolean))];
async function sheet(file, name, columns) {
  const [head, ...body] = await readSheet(file, name);
  const at = Object.fromEntries(columns.map((c) => [c, head.indexOf(c)]));
  const missing = columns.filter((c) => at[c] < 0);
  if (missing.length) throw new Error(`The "${name}" sheet has no column named: ${missing.join(", ")}`);
  return body.filter((r) => text(r[at["Naqaab ID"]])).map((r) => Object.fromEntries(columns.map((c) => [c, text(r[at[c]])])));
}

async function importMembers(file) {
  const people = await sheet(file, "People", ["Naqaab ID", "Full Name", "Status", "Learner ID", "Personal Email", "Domains of Interest"]);
  const tenure = await sheet(file, "Tenure", ["Academic Year", "Naqaab ID", "Committee", "Executive Role", "Department Head Of"]);

  // Sign in with the college email. Fall back to the personal one when it is missing or malformed.
  const members = people.map((p) => {
    const college = p["Learner ID"].toLowerCase();
    const email = college.endsWith("@learner.manipal.edu") ? college : p["Personal Email"].toLowerCase();
    return { id: p["Naqaab ID"], name: p["Full Name"], email: email || null, active: p.Status === "Active" };
  });
  const problems = [];
  for (const m of members) {
    if (!/^NQ\d{4}$/.test(m.id) || !m.name) throw new Error(`Bad row in People: ID "${m.id}"`);
    if (members.some((o) => o !== m && o.id === m.id)) throw new Error(`${m.id} appears twice in People`);
    if (!m.email) problems.push(`${m.id} has no email, so they cannot sign in`);
  }
  for (const m of members.filter((m) => m.email && members.some((o) => o !== m && o.email === m.email))) {
    problems.push(`${m.id} shares an email with someone else, so neither can sign in`);
    m.shared = true;
  }
  const known = new Set(members.map((m) => m.id));
  const terms = tenure.filter((t) => known.has(t["Naqaab ID"]));
  const rows = {
    members: members.map(({ shared, ...m }) => (shared ? { ...m, email: null } : m)),
    member_terms: terms.map((t) => ({ member_id: t["Naqaab ID"], academic_year: t["Academic Year"], committee: t.Committee, position: t["Executive Role"] || null })),
    member_departments: terms.flatMap((t) => list(t["Department Head Of"]).map((department) => ({ member_id: t["Naqaab ID"], academic_year: t["Academic Year"], department }))),
    member_skills: people.flatMap((p) => list(p["Domains of Interest"]).map((skill) => ({ member_id: p["Naqaab ID"], skill }))),
  };

  // People no longer in the spreadsheet lose access but keep their history.
  const left = (await all("members")).filter((m) => m.active && !known.has(m.id)).map((m) => ({ ...m, active: false }));
  await upsert("members", [...left, ...rows.members]);
  await upsert("member_terms", rows.member_terms);
  const years = new Set(rows.member_terms.map((t) => `${t.member_id}|${t.academic_year}`));
  await removeMissing("member_departments", rows.member_departments, (r) => years.has(`${r.member_id}|${r.academic_year}`));
  await removeMissing("member_skills", rows.member_skills, (r) => known.has(r.member_id));
  await upsert("member_departments", rows.member_departments);
  await upsert("member_skills", rows.member_skills);
  console.log(`Saved to ${url && key ? "Supabase" : FILE}`);
  for (const [t, r] of Object.entries(rows)) console.log(`  ${t}: ${r.length}`);
  if (left.length) console.log(`  deactivated: ${left.length} no longer in the spreadsheet`);
  if (problems.length) console.log(`\nFix in the spreadsheet, then import again:\n  ${problems.join("\n  ")}`);
}

async function issue(who) {
  const members = (await all("members")).filter((m) => m.active && m.email);
  const has = new Set((await all("member_accounts")).map((a) => a.member_id));
  const people = who === "--all" ? members.filter((m) => !has.has(m.id)) : members.filter((m) => m.id === who?.toUpperCase());
  if (!people.length) throw new Error(who === "--all" ? "Everyone who can sign in already has an account." : `No active member with an email has the ID ${who}.`);
  const out = [];
  for (const m of people) out.push({ ...m, password: temporaryPassword() });
  await upsert("member_accounts", await Promise.all(out.map(async (m) => ({ member_id: m.id, password_hash: await hashPassword(m.password), must_change: true, failed_attempts: 0, locked_until: null }))));
  if (who !== "--all") return console.log(`${out[0].name}\n  email:              ${out[0].email}\n  temporary password: ${out[0].password}`);
  mkdirSync(".data", { recursive: true });
  const csv = (v) => `"${v.replaceAll('"', '""')}"`;
  writeFileSync(".data/temporary-passwords.csv", ["Name,Email,Temporary password", ...out.map((m) => [m.name, m.email, m.password].map(csv).join(","))].join("\r\n"));
  console.log(`${out.length} temporary passwords saved to .data/temporary-passwords.csv\nSend each person only their own, then delete the file.`);
}

const [command, arg] = process.argv.slice(2);
const run = { import: importMembers, password: issue }[command];
if (!run || !arg) {
  console.log('Use:\n  npm run members -- import "path to the spreadsheet"\n  npm run members -- password NQ0001\n  npm run members -- password --all');
  process.exitCode = 1;
} else {
  run(arg).catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
}
