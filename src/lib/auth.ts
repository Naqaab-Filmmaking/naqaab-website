import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { cache } from "react";
import { findMember, updateAccount } from "@/lib/members";
import { verifyPassword } from "@/lib/password.mjs";

/**
 * Member sessions.
 *
 * Real members come from the member database (lib/members.ts). An admin issues a temporary
 * password, and the member must replace it before they count as signed in. Two demo accounts
 * also work in development; production refuses them unless ALLOW_DEMO_LOGIN=true.
 */

export type Member = {
  id: string;
  name: string;
  email: string;
  role: string; // shown under the name: a board position, "Mancom" or "Workcom"
};

type DemoMember = Member & { password: string };

const DEMO_MEMBERS: DemoMember[] = [
  {
    id: "demo-president",
    name: "Tharun Adithyan",
    email: "president@naqaab.demo",
    role: "President",
    password: "naqaab-demo",
  },
  {
    id: "demo-member",
    name: "Demo Member",
    email: "member@naqaab.demo",
    role: "Workcom",
    password: "naqaab-demo",
  },
];

export const SESSION_COOKIE = "nq_session";
const SESSION_DAYS = 14;

export const demoLoginEnabled = () =>
  process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_LOGIN === "true";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET (32+ chars) is required in production");
  return "dev-only-secret-change-me-dev-only-secret";
};

export const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

/** Part of the session, so changing a password signs out every other device. */
export const stampOf = (passwordHash: string) => createHash("sha256").update(passwordHash).digest("base64url").slice(0, 12);

export function encodeSession(memberId: string, passwordHash = "demo") {
  const body = Buffer.from(JSON.stringify({ id: memberId, stamp: stampOf(passwordHash), exp: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  return `${body}.${sign(body)}`;
}

function decodeSession(token: string | undefined): { id: string; stamp: string } | null {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = Buffer.from(sign(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { id, stamp, exp } = JSON.parse(Buffer.from(body, "base64url").toString()) as { id: string; stamp: string; exp: number };
    return exp > Date.now() ? { id, stamp } : null;
  } catch {
    return null;
  }
}

const publicMember = (d: DemoMember): Member => ({ id: d.id, name: d.name, email: d.email, role: d.role });

export type Session = { member: Member; mustChange: boolean; demo: boolean };

/** Whoever is signed in, including people who still have to replace a temporary password. */
export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await connection(); // session expiry is checked against the current time, at request time
  const session = decodeSession(token);
  if (!session) return null;
  const demo = demoLoginEnabled() && DEMO_MEMBERS.find((d) => d.id === session.id);
  if (demo) return { member: publicMember(demo), mustChange: false, demo: true };
  try {
    const m = await findMember("id", session.id);
    if (!m?.account || stampOf(m.account.password_hash) !== session.stamp) return null;
    return { member: { id: m.id, name: m.name, email: m.email, role: m.title }, mustChange: m.account.must_change, demo: false };
  } catch (e) {
    console.error("[auth]", e); // database down: show the guest site instead of an error
    return null;
  }
});

/** The signed-in member, or null for guests. The Studio's "See it as a guest" sets `nq_view`. */
export async function getMember(): Promise<Member | null> {
  const session = await getSession();
  if ((await cookies()).get("nq_view")?.value === "guest") return null;
  return session && !session.mustChange ? session.member : null;
}

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

/** Checks an email and password. Five wrong tries lock the account for 15 minutes. */
export async function signIn(email: string, password: string) {
  const demo = verifyDemoCredentials(email, password);
  if (demo) return { id: demo.id, passwordHash: undefined, mustChange: false };
  const m = await findMember("email", email.trim().toLowerCase());
  const correct = await verifyPassword(password, m?.account?.password_hash);
  if (!m?.account || (m.account.locked_until && Date.parse(m.account.locked_until) > Date.now())) return null;
  if (!correct) {
    const tries = m.account.failed_attempts + 1;
    const locked = tries >= MAX_ATTEMPTS;
    await updateAccount(m.id, { failed_attempts: locked ? 0 : tries, locked_until: locked ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null });
    return null;
  }
  if (m.account.failed_attempts || m.account.locked_until) await updateAccount(m.id, { failed_attempts: 0, locked_until: null });
  return { id: m.id, passwordHash: m.account.password_hash, mustChange: m.account.must_change };
}

function verifyDemoCredentials(email: string, password: string): Member | null {
  if (!demoLoginEnabled()) return null;
  const m = DEMO_MEMBERS.find((d) => d.email.toLowerCase() === email.trim().toLowerCase());
  if (!m) return null;
  const a = Buffer.from(m.password);
  const b = Buffer.from(password);
  return a.length === b.length && timingSafeEqual(a, b) ? publicMember(m) : null;
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 86400,
};
