import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { remote } from "@/lib/members";
import { hashPassword, temporaryPassword } from "@/lib/password.mjs";

/** What the Studio can see and do with people. Names and roles come from the club's spreadsheet (`npm run members`). */
type Row = Record<string, unknown>;

const readFile = async (name: string) =>
  process.env.NODE_ENV === "production" ? null : JSON.parse(await fs.readFile(path.join(process.cwd(), ".data", `${name}.json`), "utf8").catch(() => "null"));

/** A whole table. The database sends at most 1,000 rows at a time. */
async function readAll(table: string, order: string, select = "*"): Promise<Row[]> {
  if (!remote("")) return ["waitlist", "registrations"].includes(table) ? ((await readFile(table)) ?? []) : table === "member_profiles" ? Object.entries((await readFile("profiles")) ?? {}).map(([member_id, p]) => ({ member_id, ...(p as Row) })) : ((await readFile("members"))?.[table] ?? []);
  const all: Row[] = [];
  for (;;) {
    const db = remote(`${table}?select=${select}&order=${order}&limit=1000&offset=${all.length}`)!;
    const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
    if (!res.ok) throw new Error(`Reading ${table} failed (${res.status})`);
    const rows: Row[] = await res.json();
    all.push(...rows);
    if (rows.length < 1000) return all;
  }
}

export const TABLES = { members: "Members", registrations: "Event sign-ups", waitlist: "Waitlist" } as const;
export type TableName = keyof typeof TABLES;

export async function readPeople(table: TableName): Promise<Row[]> {
  if (table === "waitlist") return readAll("waitlist", "email");
  if (table === "registrations") return readAll("registrations", "event,email");
  const [members, accounts, profiles] = await Promise.all([
    readAll("members", "id"),
    readAll("member_accounts", "member_id", "member_id,must_change"),
    readAll("member_profiles", "member_id", "member_id,correction"),
  ]);
  return members.map((m) => {
    const account = accounts.find((a) => a.member_id === m.id);
    return {
      id: m.id,
      name: m.name,
      email: m.email,
      active: m.active,
      account: !account ? "No password yet" : account.must_change ? "Not signed in yet" : "Signs in",
      correction: profiles.find((p) => p.member_id === m.id)?.correction ?? null,
    };
  });
}

async function write(method: "POST" | "PATCH", query: string, row: Row) {
  const db = remote(query);
  if (!db) throw new Error("This needs the database (Supabase)");
  const res = await fetch(db.url, { method, headers: { ...db.headers, Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify(row) });
  if (!res.ok) throw new Error(`Changing ${query.split("?")[0]} failed (${res.status})`);
  if (!(await res.json()).length) throw new Error("Nobody has that ID");
}

export async function resetPassword(memberId: string) {
  const password = temporaryPassword();
  await write("POST", "member_accounts?on_conflict=member_id", { member_id: memberId, password_hash: await hashPassword(password), must_change: true, failed_attempts: 0, locked_until: null });
  return password;
}

export const setActive = (memberId: string, active: boolean) => write("PATCH", `members?id=eq.${memberId}`, { active });

/** For spreadsheets. A cell that starts like a formula is kept as plain text, so it can't run. */
export function toCsv(rows: Row[]) {
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const cell = (v: unknown) => {
    const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
  };
  return "﻿" + [columns, ...rows.map((r) => columns.map((c) => r[c]))].map((line) => line.map(cell).join(",")).join("\r\n");
}
