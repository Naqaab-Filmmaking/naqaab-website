import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { remote } from "@/lib/members";

/**
 * The Studio's permanent log (table `studio_log`). The site's content is the newest entry for each
 * item, so an edit and its record are the same thing. Entries can only be added.
 * Without Supabase, development uses `.data/studio-log.jsonl`.
 */
export type Entry = { id: number; at: string; actor: string; action: string; type: string | null; item: string | null; data: unknown; seal?: string };
export type NewEntry = Pick<Entry, "actor" | "action"> & Partial<Pick<Entry, "type" | "item" | "data">>;

const FILE = path.join(process.cwd(), ".data", "studio-log.jsonl");
const localLog = async (): Promise<Entry[]> =>
  process.env.NODE_ENV === "production"
    ? []
    : (await fs.readFile(FILE, "utf8").catch(() => "")).split("\n").filter(Boolean).map((line) => JSON.parse(line));

/** Throws when the entry can't be written. Always call it before doing what it describes. */
export async function record(entry: NewEntry) {
  const db = remote("studio_log");
  if (db) {
    const res = await fetch(db.url, { method: "POST", headers: { ...db.headers, Prefer: "return=minimal" }, body: JSON.stringify(entry) });
    if (!res.ok) throw new Error(`Writing the Studio log failed (${res.status}): ${await res.text()}`);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("The Studio log is not configured");
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const id = (await localLog()).length + 1;
  await fs.appendFile(FILE, JSON.stringify({ type: null, item: null, data: null, ...entry, id, at: new Date().toISOString() }) + "\n");
}

const VIEWS = { studio_log: null, studio_live: ["publish", "remove"], studio_latest: ["publish", "remove", "draft"] };

/** `studio_live` is what the site shows, `studio_latest` adds drafts, `studio_log` is everything. Newest first. */
export async function entries(view: keyof typeof VIEWS, where: { type?: string; item?: string; before?: number; limit?: number } = {}): Promise<Entry[]> {
  const { type, item, before, limit = 1000 } = where;
  const query = new URLSearchParams({ select: "*", order: "id.desc", limit: String(limit) });
  if (type) query.set("type", `eq.${type}`);
  if (item) query.set("item", `eq.${item}`);
  if (before) query.set("id", `lt.${before}`);
  const db = remote(`${view}?${query}`);
  if (db) {
    const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
    if (!res.ok) throw new Error(`Reading ${view} failed (${res.status})`);
    return res.json();
  }
  const actions = VIEWS[view];
  const seen = new Set<string>();
  return (await localLog())
    .reverse()
    .filter((e) => {
      if ((type && e.type !== type) || (item && e.item !== item) || (before && e.id >= before)) return false;
      if (!actions) return true;
      const key = `${e.type}\n${e.item}`;
      return actions.includes(e.action) && !seen.has(key) && seen.add(key);
    })
    .slice(0, limit);
}

/** The first entry that was tampered with, or null when the log is genuine. Undefined on a computer without the database. */
export async function brokenEntry(): Promise<number | null | undefined> {
  const db = remote("rpc/studio_log_broken");
  if (!db) return undefined;
  const res = await fetch(db.url, { method: "POST", headers: db.headers, body: "{}", cache: "no-store" });
  if (!res.ok) throw new Error(`Checking the Studio log failed (${res.status})`);
  return res.json();
}

/** Bytes of photos uploaded so far. */
export async function spaceUsed(): Promise<number> {
  const db = remote("studio_space");
  if (!db) return (await localLog()).reduce((sum, e) => sum + (e.action === "upload" ? (e.data as { bytes: number }).bytes : 0), 0);
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading the space used failed (${res.status})`);
  return (await res.json())[0].bytes;
}
