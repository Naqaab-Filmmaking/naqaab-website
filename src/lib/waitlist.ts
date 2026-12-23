import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";
import { text as str } from "@/lib/limits";

/** Recruitment waitlist (PRD Changes v1.1, F3). */

export const CRAFTS = [
  "Writing",
  "Direction",
  "Cinematography",
  "Editing",
  "Sound",
  "Acting",
  "Production design",
  "Publicity & design",
] as const;

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Postgraduate"] as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(\+?91)?[6-9]\d{9}$/;

export type WaitlistInput = {
  name: string;
  email: string;
  phone?: string;
  college: string;
  year: string;
  crafts: string[];
  heardFrom?: string;
  consent: boolean;
};

export type WaitlistResult = { ok: true; value: WaitlistInput } | { ok: false; errors: Partial<Record<keyof WaitlistInput, string>> };

/**
 * Turn raw form data into a clean entry, or explain what is wrong.
 * Each error message is shown under its field, so write it for the student filling the form.
 */
export function validateWaitlist(raw: Record<string, unknown>): WaitlistResult {
  const value: WaitlistInput = {
    name: str(raw.name),
    email: str(raw.email).toLowerCase(),
    phone: str(raw.phone) || undefined,
    college: str(raw.college),
    year: str(raw.year),
    crafts: CRAFTS.filter((c) => Array.isArray(raw.crafts) && raw.crafts.includes(c)),
    heardFrom: str(raw.heardFrom) || undefined,
    consent: raw.consent === true,
  };
  const errors: Partial<Record<keyof WaitlistInput, string>> = {};

  if (value.name.length < 2) errors.name = "Enter your full name.";
  if (!EMAIL.test(value.email)) errors.email = "Enter a valid email address.";
  if (value.phone && !PHONE.test(value.phone.replace(/[\s-]/g, ""))) errors.phone = "Enter a 10-digit mobile number, or leave it empty.";
  if (!value.college) errors.college = "Tell us your college and branch.";
  if (!YEARS.includes(value.year as (typeof YEARS)[number])) errors.year = "Choose your year of study.";
  if (!value.crafts.length) errors.crafts = "Pick at least one thing you'd like to do.";
  if (!value.consent) errors.consent = "Tick the box so we can email you.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

/**
 * Storage. With SUPABASE_URL + SUPABASE_SECRET_KEY set, entries are upserted into
 * the `waitlist` table (one row per email). In development without Supabase, entries go
 * to .data/waitlist.json so the flow can be tested end to end.
 */
export async function saveWaitlist(entry: WaitlistInput): Promise<{ stored: "supabase" | "local" }> {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  const row = { ...entry, crafts: entry.crafts, updated_at: new Date().toISOString() };

  if (url && key) {
    const { heardFrom, ...columns } = row; // columns: supabase/schema.sql
    const res = await fetch(`${url}/rest/v1/waitlist?on_conflict=email`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: JSON.stringify({ ...columns, heard_from: heardFrom }),
    });
    if (!res.ok) throw new Error(`Waitlist insert failed (${res.status})`);
    return { stored: "supabase" };
  }

  if (process.env.NODE_ENV === "production") throw new Error("Waitlist storage is not configured");

  const file = path.join(process.cwd(), ".data", "waitlist.json");
  await fs.mkdir(path.dirname(file), { recursive: true });
  const list: Array<typeof row> = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
  const i = list.findIndex((r) => r.email === row.email);
  if (i >= 0) list[i] = row;
  else list.push(row);
  await fs.writeFile(file, JSON.stringify(list, null, 2));
  return { stored: "local" };
}
