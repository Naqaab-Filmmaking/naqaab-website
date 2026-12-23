"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { encodeSession, getMember, getSession, sessionCookieOptions, SESSION_COOKIE, signIn } from "@/lib/auth";
import { MAX_PASSWORD, text } from "@/lib/limits";
import { findMember, updateAccount } from "@/lib/members";
import { cleanProfile, getProfile, saveProfile, type Profile } from "@/lib/profile";
import { hashPassword, verifyPassword } from "@/lib/password.mjs";

const NO_MATCH = "That email and password don't match. After several wrong tries, wait 15 minutes.";

export type FormState = { error?: string; done?: string };

/** New members set up their profile first. If profiles can't be read, signing in still works. */
async function landing(memberId: string) {
  const profile = await getProfile(memberId).catch((e) => (console.error("[profile]", e), undefined));
  return profile === null ? "/welcome" : "/";
}

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = text(form.get("email"));
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter the email and password Naqaab sent you." };

  if (password.length > MAX_PASSWORD) return { error: NO_MATCH };

  let user;
  try {
    user = await signIn(email, password);
  } catch (e) {
    console.error("[login]", e);
    return { error: "We can't check that right now. Try again in a minute." };
  }
  if (!user) return { error: NO_MATCH };

  (await cookies()).set(SESSION_COOKIE, encodeSession(user.id, user.passwordHash), sessionCookieOptions);
  redirect(user.mustChange ? "/account" : await landing(user.id));
}

export async function changePassword(_prev: FormState, form: FormData): Promise<FormState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.demo) return { error: "Test accounts can't change their password." };

  const next = String(form.get("next") ?? "");
  if (next.length < 10) return { error: "Use at least 10 characters." };
  if (next.length > MAX_PASSWORD) return { error: `Use at most ${MAX_PASSWORD} characters.` };
  if (next !== form.get("confirm")) return { error: "The two new passwords don't match." };

  const hash = (await findMember("id", session.member.id))?.account?.password_hash;
  if (!session.mustChange && !(await verifyPassword(String(form.get("current") ?? "").slice(0, MAX_PASSWORD), hash))) return { error: "Your current password isn't right." };
  if (await verifyPassword(next, hash)) return { error: "Choose a password you aren't already using." };

  const passwordHash = await hashPassword(next);
  await updateAccount(session.member.id, { password_hash: passwordHash, must_change: false });
  (await cookies()).set(SESSION_COOKIE, encodeSession(session.member.id, passwordHash), sessionCookieOptions);
  if (!session.mustChange) return { done: "Password changed. Your other devices are signed out." };
  redirect(await landing(session.member.id));
}

export async function completeProfile(input: Profile): Promise<FormState> {
  const member = await getMember();
  if (!member) redirect("/login");
  const profile = cleanProfile(input);
  if (typeof profile === "string") return { error: profile };
  let next: string;
  try {
    next = (await getProfile(member.id)) ? "/profile" : "/"; // the first time, carry on to Home
    await saveProfile(member.id, profile);
  } catch (e) {
    console.error("[profile]", e);
    return { error: "We couldn't save your profile. Try again in a minute." };
  }
  redirect(next);
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
  redirect("/");
}
