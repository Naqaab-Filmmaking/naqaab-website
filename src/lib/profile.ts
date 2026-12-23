import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cinemas } from "@/content/cinemas";
import { text } from "@/lib/limits";
import { remote } from "@/lib/members";

/** What members tell us about themselves (table `member_profiles`). Their name, role and skills come from the member database. */
export type Favourite = { id: string; title: string; year: number | null; poster: string | null };
export type Profile = {
  cinemas: string[]; // ids from content/cinemas.ts; the first one is home
  favourites: Favourite[]; // five, best first
  tagline: string | null; // one line about themselves
  correction: string | null; // what they said is wrong in the club's records
  photo?: string | null; // saved on its own, by setPhoto
};

export const FAVOURITES = 5;

/** Checks what the browser sent. Returns a message when something is missing. */
export function cleanProfile(raw: Profile): Profile | string {
  const chosen = cinemas.map((c) => c.id);
  const home = Array.isArray(raw?.cinemas) ? [...new Set(raw.cinemas)].filter((c) => chosen.includes(c)) : [];
  if (!home.length) return "Choose at least one cinema.";
  const films = (Array.isArray(raw.favourites) ? raw.favourites : [])
    .filter((f) => /^(tmdb:\d{1,12}|wd:Q\d{1,12})$/.test(f?.id) && typeof f.title === "string" && f.title)
    .map((f) => ({
      id: f.id,
      title: f.title.slice(0, 200),
      year: Number.isInteger(f.year) ? f.year : null,
      poster: typeof f.poster === "string" && /^\/[\w-]{1,80}\.(jpg|png)$/.test(f.poster) ? f.poster : null,
    }));
  if (films.length !== FAVOURITES || new Set(films.map((f) => f.id)).size !== FAVOURITES) return `Choose ${FAVOURITES} different films.`;
  return { cinemas: home, favourites: films, tagline: text(raw.tagline, 120) || null, correction: text(raw.correction, 500) || null };
}

// Test accounts are not in the database, so theirs stay on this computer, like everyone's when Supabase isn't set up.
const FILE = path.join(process.cwd(), ".data", "profiles.json");
const table = (memberId: string, query: string) => (memberId.startsWith("demo-") ? null : remote(`member_profiles?${query}`));
const readLocal = async (): Promise<Record<string, Profile>> => JSON.parse(await fs.readFile(FILE, "utf8").catch(() => "{}"));

/** Null when they haven't set one up yet. */
export async function getProfile(memberId: string): Promise<Profile | null> {
  const db = table(memberId, `select=cinemas,favourites,tagline,correction,photo&member_id=eq.${encodeURIComponent(memberId)}`);
  if (!db) return (await readLocal())[memberId] ?? null;
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading the profile failed (${res.status})`);
  return (await res.json())[0] ?? null;
}

/** Photos members added to their profile, by member ID. */
export async function memberPhotos(): Promise<Record<string, string | null | undefined>> {
  const db = remote("member_profiles?select=member_id,photo&photo=not.is.null");
  if (!db) return Object.fromEntries(Object.entries(await readLocal()).map(([id, p]) => [id, p.photo]));
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading the photos failed (${res.status})`);
  return Object.fromEntries((await res.json()).map((p: { member_id: string; photo: string }) => [p.member_id, p.photo]));
}

export async function saveProfile(memberId: string, profile: Profile) {
  const db = table(memberId, "on_conflict=member_id");
  if (db) {
    const res = await fetch(db.url, {
      method: "POST",
      headers: { ...db.headers, Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ member_id: memberId, ...profile, updated_at: new Date().toISOString() }),
    });
    if (!res.ok) throw new Error(`Saving the profile failed (${res.status})`);
    return;
  }
  await saveLocal(memberId, profile);
}

async function saveLocal(memberId: string, patch: Partial<Profile>) {
  if (process.env.NODE_ENV === "production") throw new Error("Profile storage is not configured");
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const all = await readLocal();
  await fs.writeFile(FILE, JSON.stringify({ ...all, [memberId]: { ...all[memberId], ...patch } }, null, 1));
}

/** Only for someone who has a profile. */
export async function setPhoto(memberId: string, photo: string | null) {
  const db = table(memberId, `member_id=eq.${encodeURIComponent(memberId)}`);
  if (!db) return saveLocal(memberId, { photo });
  const res = await fetch(db.url, { method: "PATCH", headers: db.headers, body: JSON.stringify({ photo }) });
  if (!res.ok) throw new Error(`Saving the photo failed (${res.status})`);
}
