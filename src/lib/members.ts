import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * The member database (tables: supabase/schema.sql). Supabase when configured; in development
 * without it, `.data/members.json`, which holds the same tables and is never committed.
 */
export type Account = { password_hash: string; must_change: boolean; failed_attempts: number; locked_until: string | null };
export type MemberRecord = { id: string; name: string; email: string; title: string; account?: Account };

const FILE = path.join(process.cwd(), ".data", "members.json");
const headers = (key: string) => ({ apikey: key, "Content-Type": "application/json" });

export function remote(query: string) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  return url && key ? { url: `${url}/rest/v1/${query}`, headers: headers(key) } : null;
}

const readLocal = async (): Promise<Record<string, Record<string, unknown>[]>> =>
  process.env.NODE_ENV === "production" ? {} : JSON.parse(await fs.readFile(FILE, "utf8").catch(() => "{}"));

async function read<T>(table: string, query: string): Promise<T[]> {
  const db = remote(`${table}?${query}`);
  if (!db) return ((await readLocal())[table] ?? []) as T[]; // the whole table: callers filter too
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading ${table} failed (${res.status})`);
  return res.json();
}

const rows = async <T>(table: string, column: string, value: string) =>
  (await read<T & Record<string, unknown>>(table, `${column}=eq.${encodeURIComponent(value)}`)).filter((r) => r[column] === value);

type Term = { member_id: string; academic_year: string; committee: string; position: string | null };
type Head = { member_id: string; academic_year: string; department: string };

/** "President", "Head, Marketing", or the committee for everyone else. */
function titleOf(term: Term | undefined, heads: Head[]) {
  const departments = heads.filter((h) => h.academic_year === term?.academic_year && h.member_id === term.member_id).map((h) => h.department);
  return term?.position ?? (departments.length ? `Head, ${departments.join(" & ")}` : (term?.committee ?? "Member"));
}

/** An active member with this year's title, or null. */
export async function findMember(by: "id" | "email", value: string): Promise<MemberRecord | null> {
  const [m] = await rows<{ id: string; name: string; email: string; active: boolean }>("members", by, value);
  if (!m?.active) return null;
  const [terms, heads, [account]] = await Promise.all([
    rows<Term>("member_terms", "member_id", m.id),
    rows<Head>("member_departments", "member_id", m.id),
    rows<Account>("member_accounts", "member_id", m.id),
  ]);
  const term = terms.sort((a, b) => b.academic_year.localeCompare(a.academic_year))[0];
  return { id: m.id, name: m.name, email: m.email, title: titleOf(term, heads), account };
}

/** What the club's records say about someone, for their own profile. */
export async function memberDetails(id: string): Promise<{ skills: string[]; year: string | null }> {
  if (id.startsWith("demo-")) return { skills: ["Direction", "Editing", "Screenwriting"], year: "2026-27" };
  const [skills, terms] = await Promise.all([rows<{ skill: string }>("member_skills", "member_id", id), rows<Term>("member_terms", "member_id", id)]);
  return { skills: skills.map((s) => s.skill), year: terms.map((t) => t.academic_year).sort().at(-1) ?? null };
}

export type DirectoryEntry = { id: string; name: string; committee: string; title: string };
const COMMITTEES = ["Board", "Mancom", "Workcom"];

/** Everyone active this year, by committee. Names and roles only: show this to members, never to guests. */
export async function listMembers(): Promise<DirectoryEntry[]> {
  const [members, terms, heads] = await Promise.all([
    read<{ id: string; name: string; active: boolean }>("members", "select=id,name,active&active=is.true"),
    read<Term>("member_terms", "order=academic_year.desc,member_id"),
    read<Head>("member_departments", "order=academic_year.desc"),
  ]);
  const year = terms.reduce((latest, t) => (t.academic_year > latest ? t.academic_year : latest), "");
  const current = new Map(terms.filter((t) => t.academic_year === year).map((t) => [t.member_id, t]));
  return members
    .filter((m) => m.active && current.has(m.id))
    .map((m) => ({ id: m.id, name: m.name, committee: current.get(m.id)!.committee, title: titleOf(current.get(m.id), heads) }))
    .sort((a, b) => COMMITTEES.indexOf(a.committee) - COMMITTEES.indexOf(b.committee) || (a.committee === "Board" ? a.id.localeCompare(b.id) : a.name.localeCompare(b.name)));
}

export async function updateAccount(memberId: string, patch: Partial<Account>) {
  const db = remote(`member_accounts?member_id=eq.${encodeURIComponent(memberId)}`);
  if (db) {
    const res = await fetch(db.url, { method: "PATCH", headers: db.headers, body: JSON.stringify(patch) });
    if (!res.ok) throw new Error(`Updating the account failed (${res.status})`);
    return;
  }
  const data = await readLocal();
  const account = data.member_accounts?.find((a) => a.member_id === memberId);
  if (!account) throw new Error("No such account");
  Object.assign(account, patch);
  await fs.writeFile(FILE, JSON.stringify(data, null, 1));
}
