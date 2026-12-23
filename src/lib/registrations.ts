import "server-only";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { isExpired } from "@/content/events";
import { getEvent } from "@/lib/cms";
import { text as s } from "@/lib/limits";

/** Event registrations (PRD Changes v1.6). One row per event + email; re-registering updates it. */

export type RegistrationInput = {
  event: string;
  name: string;
  email: string;
  phone: string;
  college: string;
  year?: string;
  teamName?: string;
  teamSize?: number;
  answers: Record<string, string>;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(\+?91)?[6-9]\d{9}$/;

/** YYYY-MM-DD in India, so a closing date lasts until midnight in Manipal. */
const todayInIndia = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

export async function parseRegistration(raw: Record<string, unknown>) {
  const ev = await getEvent(s(raw.event));
  const reg = ev?.registration;
  const value: RegistrationInput = {
    event: s(raw.event),
    name: s(raw.name),
    email: s(raw.email).toLowerCase(),
    phone: s(raw.phone).replace(/[\s-]/g, ""),
    college: s(raw.college),
    year: s(raw.year) || undefined,
    teamName: s(raw.teamName) || undefined,
    teamSize: Number(raw.teamSize) || undefined,
    answers: {},
  };
  const errors: Record<string, string> = {};

  if (!ev || !reg) errors.event = "This event doesn't exist.";
  else if (isExpired(ev)) errors.event = "This event is over.";
  else if (reg.status !== "open") errors.event = "Registrations for this event aren't open.";
  else if (reg.closesAt && todayInIndia() > reg.closesAt) errors.event = "Registrations for this event have closed.";

  if (value.name.length < 2) errors.name = "Enter your full name.";
  if (!EMAIL.test(value.email)) errors.email = "Enter a valid email address.";
  if (!PHONE.test(value.phone)) errors.phone = "Enter a 10-digit mobile number.";
  if (!value.college) errors.college = "Tell us your college and branch.";

  if (reg?.status === "open") {
    if (reg.kind === "team") {
      if (!value.teamName) errors.teamName = "Give your team a name.";
      const min = reg.teamSize?.min ?? 1;
      const max = reg.teamSize?.max ?? 10;
      if (!value.teamSize || value.teamSize < min || value.teamSize > max) errors.teamSize = `Team size must be ${min}–${max}.`;
    }
    for (const f of reg.extraFields ?? []) {
      const v = s(raw[f.name]);
      if (f.required && !v) errors[f.name] = `Choose ${f.label.toLowerCase()}.`;
      else if (v && f.options && !f.options.includes(v)) errors[f.name] = "Pick one of the options.";
      else if (v) value.answers[f.name] = v;
    }
  }
  return { value, errors, event: ev, ok: Object.keys(errors).length === 0 };
}

export const ticketCode = () => "NQ-" + randomBytes(4).toString("hex").toUpperCase().slice(0, 6);

/**
 * Supabase table `registrations` (unique event+email) when configured; `.data/registrations.json` in dev.
 * One registration per email and event. A second try with the same email changes nothing and gets no code back,
 * because we can't check the person owns that email: otherwise anyone could read or overwrite someone else's ticket.
 */
export async function saveRegistration(entry: RegistrationInput & { code: string }): Promise<{ code: string } | { taken: true }> {
  const row = { ...entry, created_at: new Date().toISOString() };
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (url && key) {
    const { teamName, teamSize, ...rest } = entry;
    const res = await fetch(`${url}/rest/v1/registrations`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json", Prefer: "return=minimal" },
      // Columns: supabase/schema.sql. The unique (event, email) index turns a repeat into 409.
      body: JSON.stringify({ ...rest, team_name: teamName, team_size: teamSize, updated_at: row.created_at }),
    });
    if (res.status === 409) return { taken: true };
    if (!res.ok) throw new Error(`Registration insert failed (${res.status})`);
    return { code: entry.code };
  }
  if (process.env.NODE_ENV === "production") throw new Error("Registration storage is not configured");
  const file = path.join(process.cwd(), ".data", "registrations.json");
  await fs.mkdir(path.dirname(file), { recursive: true });
  const list: Array<typeof row> = JSON.parse(await fs.readFile(file, "utf8").catch(() => "[]"));
  if (list.some((r) => r.event === row.event && r.email === row.email)) return { taken: true };
  list.push(row);
  await fs.writeFile(file, JSON.stringify(list, null, 2));
  return { code: entry.code };
}
