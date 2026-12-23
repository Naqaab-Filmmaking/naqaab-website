import "server-only";
import { announcements } from "@/content/announcements";
import { events } from "@/content/events";
import { films } from "@/content/films";
import { gallery } from "@/content/gallery";
import { memberNotices } from "@/content/member";
import { team } from "@/content/people";
import { collective, joinPhoto, profileBanner, site } from "@/content/site";
import { slides } from "@/content/slides";
import { homeDefaults } from "@/lib/sections";
import { slugify, type Data } from "./fields";
import { entries, type Entry } from "./log";

/** One thing on the site. `version` is the log entry it comes from, or 0 for the original in src/content. */
export type Item = { id: string; data: Data; version: number };

const withId = <T extends object>(list: T[], id: (t: T) => string) => list.map((t): Item => ({ id: id(t), data: t as Data, version: 0 }));

/** What the site started with. The Studio's changes are applied on top. */
const originals = (type: string): Item[] => {
  switch (type) {
    case "film": return withId(films, (f) => f.slug);
    case "event": return withId(events, (e) => e.slug);
    case "slide": return withId(slides, (s) => s.id);
    case "announcement": return withId(announcements, (a) => a.id);
    case "notice": return withId(memberNotices, (n) => n.id);
    case "person": return withId(team, (p) => slugify(p.name));
    case "photo": return withId(gallery, (p) => slugify(p.src.replace(/^.*\/|\.\w+$/g, "")));
    case "home": return [{ id: "main", data: homeDefaults, version: 0 }];
    case "site": return [{ id: "main", data: { ...site, joinPhoto, profileBanner, collective }, version: 0 }];
    case "look": return [{ id: "main", data: { gold: "#e2b65f", background: "#080706" }, version: 0 }];
    default: return [];
  }
};

/** The order of a list is saved as its own item. */
export const ORDER = "_order";

/** Applies log entries (the newest one of each item) to the originals. */
export function applyEntries(type: string, rows: Entry[]): Item[] {
  const changed = new Map(rows.map((r) => [r.item, r]));
  const start = originals(type);
  const items = start
    .map((o) => {
      const row = changed.get(o.id);
      return row ? { id: o.id, data: row.data as Data, version: row.id, removed: row.action === "remove" } : { ...o, removed: false };
    });
  const added = rows
    .filter((r) => r.item && r.item !== ORDER && !start.some((o) => o.id === r.item))
    .map((r) => ({ id: r.item!, data: r.data as Data, version: r.id, removed: r.action === "remove" }));
  const order = (changed.get(ORDER)?.data as { ids?: string[] } | undefined)?.ids;
  const all = order ? [...items, ...added.reverse()] : [...added, ...items]; // new items first, until someone arranges the list
  const place = (id: string) => (order?.includes(id) ? order.indexOf(id) : 1e6);
  return all
    .filter((i) => !i.removed)
    .sort((a, b) => place(a.id) - place(b.id))
    .map(({ id, data, version }) => ({ id, data, version }));
}

export const original = (type: string, id: string) => originals(type).find((o) => o.id === id);

/** Everything of one type as the Studio sees it: newest saved version, drafts included. Never cached. */
export async function readItems(type: string) {
  const rows = await entries("studio_latest", { type });
  return { items: applyEntries(type, rows), drafts: new Set(rows.filter((r) => r.action === "draft").map((r) => r.item)), removed: rows.filter((r) => r.action === "remove").map((r) => r.item!) };
}

/** Wording that nobody has changed yet still opens, showing the original words. */
export async function readItem(type: string, id: string): Promise<Item | null> {
  const row = (await entries("studio_latest", { type, item: id, limit: 1 }))[0];
  if (row?.action === "remove") return type === "text" ? { id, data: { to: id }, version: row.id } : null;
  if (row) return { id, data: row.data as Data, version: row.id };
  return original(type, id) ?? (type === "text" ? { id, data: { to: id }, version: 0 } : null);
}
