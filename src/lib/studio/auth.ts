import "server-only";
import { timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { getSession, sign, stampOf } from "@/lib/auth";
import { remote } from "@/lib/members";

/**
 * Who may enter the Studio (table `studio_access`, filled only by `npm run studio`).
 * Getting in takes three things: being signed in as that member, a separate Studio password,
 * and a code from their authenticator app. A session lasts one hour.
 */
export type Access = {
  member_id: string;
  password_hash: string;
  expires_at: string | null;
  code_secret: string | null;
  code_step: number;
  failed_attempts: number;
  locked_until: string | null;
};

export const STUDIO_COOKIE = "nq_studio";
const MINUTES = 60;

// Without the database (`npm run dev:test`), access is kept in this file. With it, test accounts can't enter,
// so nobody's testing ends up in the permanent log.
const FILE = path.join(process.cwd(), ".data", "studio-access.json");
const readLocal = async (): Promise<Record<string, Access>> =>
  process.env.NODE_ENV === "production" ? {} : JSON.parse(await fs.readFile(FILE, "utf8").catch(() => "{}"));

const getAccess = cache(async (memberId: string): Promise<Access | null> => {
  const db = remote(`studio_access?member_id=eq.${encodeURIComponent(memberId)}`);
  if (!db) return (await readLocal())[memberId] ?? null;
  const res = await fetch(db.url, { headers: db.headers, cache: "no-store" });
  if (!res.ok) throw new Error(`Reading Studio access failed (${res.status})`);
  return (await res.json())[0] ?? null;
});

/** Saves only if nobody else changed the attempt count meanwhile, so guesses sent at the same moment can't skip the lock. */
export async function updateAccess(access: Access, patch: Partial<Access>): Promise<boolean> {
  const id = access.member_id;
  const db = remote(`studio_access?member_id=eq.${encodeURIComponent(id)}&failed_attempts=eq.${access.failed_attempts}&code_step=eq.${access.code_step}`);
  if (db) {
    const res = await fetch(db.url, { method: "PATCH", headers: { ...db.headers, Prefer: "return=representation" }, body: JSON.stringify(patch) });
    if (!res.ok) throw new Error(`Updating Studio access failed (${res.status})`);
    return (await res.json()).length === 1;
  }
  const all = await readLocal();
  if (all[id]?.failed_attempts !== access.failed_attempts || all[id].code_step !== access.code_step) return false;
  await fs.writeFile(FILE, JSON.stringify({ ...all, [id]: { ...all[id], ...patch } }, null, 1));
  return true;
}

/** The signed-in member's Studio access, or null for everyone who isn't a designated developer. */
export const myAccess = cache(async (): Promise<{ id: string; name: string; access: Access } | null> => {
  const session = await getSession();
  if (!session || session.mustChange) return null;
  const access = await getAccess(session.member.id).catch((e) => (console.error("[studio]", e), null));
  return access && { id: session.member.id, name: session.member.name, access };
});

const stamp = (a: Access) => stampOf(a.password_hash + a.code_secret);

export async function openStudio(access: Access) {
  const body = Buffer.from(JSON.stringify({ id: access.member_id, stamp: stamp(access), exp: Date.now() + MINUTES * 60_000 })).toString("base64url");
  (await cookies()).set(STUDIO_COOKIE, `${body}.${sign(`studio.${body}`)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/studio", // never sent to the rest of the site
    maxAge: MINUTES * 60,
  });
}

/** Call first in every Studio page, action and route. Outsiders get "page not found", as if the Studio didn't exist. */
export const requireStudio = cache(async (): Promise<{ id: string; name: string }> => {
  const me = await myAccess();
  if (!me) notFound();
  const [body = "", given = ""] = ((await cookies()).get(STUDIO_COOKIE)?.value ?? "").split(".");
  const expected = Buffer.from(sign(`studio.${body}`));
  if (expected.length === given.length && timingSafeEqual(expected, Buffer.from(given))) {
    const { id, stamp: mark, exp } = JSON.parse(Buffer.from(body, "base64url").toString());
    if (id === me.id && mark === stamp(me.access) && exp > Date.now() && !me.access.expires_at) return { id: me.id, name: me.name };
  }
  redirect("/studio/sign-in");
});
