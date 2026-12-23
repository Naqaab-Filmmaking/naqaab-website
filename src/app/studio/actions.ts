"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/app/actions";
import { MAX_PASSWORD, text } from "@/lib/limits";
import { findMember } from "@/lib/members";
import { hashPassword, verifyPassword } from "@/lib/password.mjs";
import { myAccess, openStudio, requireStudio, STUDIO_COOKIE, updateAccess, type Access } from "@/lib/studio/auth";
import { checkCode } from "@/lib/studio/code.mjs";
import { ORDER, original, readItem, type Item } from "@/lib/studio/content";
import { checkKind, KINDS, slugify, type Data, type Errors } from "@/lib/studio/fields";
import { entries, record } from "@/lib/studio/log";
import { resetPassword, setActive } from "@/lib/studio/people";

const MAX_TRIES = 5;
const LOCK_MINUTES = 30;
const WRONG = "That password or code isn't right.";

export async function signInToStudio(_prev: FormState, form: FormData): Promise<FormState> {
  const me = await myAccess();
  if (!me) return { error: WRONG };
  const { access } = me;
  if (access.locked_until && Date.parse(access.locked_until) > Date.now()) return { error: `Too many wrong tries. Wait ${LOCK_MINUTES} minutes.` };

  const given = String(form.get("password") ?? "").slice(0, MAX_PASSWORD);
  const code = text(form.get("code")).replace(/\s/g, "");
  const first = access.expires_at !== null;
  const next = String(form.get("next") ?? "");
  const secret = first ? text(form.get("secret")) : access.code_secret;
  if (first) {
    if (Date.parse(access.expires_at!) < Date.now()) return { error: "This temporary password has expired. Ask for a new one." };
    if (next.length < 14) return { error: "Use at least 14 characters for the new password." };
    if (next.length > MAX_PASSWORD) return { error: `Use at most ${MAX_PASSWORD} characters.` };
    if (next !== form.get("confirm")) return { error: "The two new passwords don't match." };
    if (next === given) return { error: "Choose a password of your own." };
    if (await verifyPassword(next, (await findMember("id", me.id))?.account?.password_hash)) return { error: "Don't reuse the password you sign in to the website with." };
  }
  if (!secret || !/^[A-Z2-7]{32}$/.test(secret)) return { error: "Reload the page and try again." };

  // Counted before it's checked, so many guesses sent at once can't get past the limit.
  const tries = access.failed_attempts + 1;
  const counted: Access = { ...access, failed_attempts: tries, locked_until: tries >= MAX_TRIES ? new Date(Date.now() + LOCK_MINUTES * 60_000).toISOString() : null };
  if (!(await updateAccess(access, { failed_attempts: counted.failed_attempts, locked_until: counted.locked_until }))) return { error: "Try again." };

  const correct = await verifyPassword(given, access.password_hash);
  const step = checkCode(secret, code, access.code_step);
  if (!correct || step === null) {
    await record({ actor: me.id, action: tries >= MAX_TRIES ? "wrong sign-in, locked" : "wrong sign-in" });
    return { error: WRONG };
  }
  await record({ actor: me.id, action: first ? "set up their sign-in" : "signed in" });
  const done: Partial<Access> = { failed_attempts: 0, locked_until: null, code_step: step, ...(first && { password_hash: await hashPassword(next), code_secret: secret, expires_at: null }) };
  if (!(await updateAccess(counted, done))) return { error: "Try again." };
  await openStudio({ ...counted, ...done });
  redirect("/studio");
}

export async function signOutOfStudio() {
  const me = await requireStudio();
  await record({ actor: me.id, action: "signed out" });
  (await cookies()).delete({ name: STUDIO_COOKIE, path: "/studio" });
  redirect("/profile");
}

type Saved = { ok: true; item: string; version: number } | { ok: false; error?: string; errors?: Errors };
const isKind = (type: unknown): type is string => typeof type === "string" && Object.hasOwn(KINDS, type);

/** For the form that opens beside the page. */
export async function openItem(type: string, item: string): Promise<Item | null> {
  await requireStudio();
  return isKind(type) ? readItem(type, String(item)) : null;
}

/** Publishes an item, or keeps it as a draft that only the Studio shows. `version` is the one that was opened. */
export async function save(type: string, item: string | null, version: number, raw: Data, action: "publish" | "draft"): Promise<Saved> {
  const me = await requireStudio();
  if (!isKind(type) || !["publish", "draft"].includes(action)) return { ok: false, error: "Unknown item." };
  const kind = KINDS[type];
  const { data, errors } = checkKind(type, raw);
  if (Object.keys(errors).length) return { ok: false, errors };
  if (Buffer.byteLength(JSON.stringify(data)) > 30_000) return { ok: false, error: "This is too long. Make it shorter." };

  let id = item;
  if (id === null) {
    const base = slugify(String(data[kind.title!] ?? "")) || kind.name;
    const used = new Set((await entries("studio_latest", { type })).map((e) => e.item));
    id = base;
    for (let n = 2; used.has(id) || original(type, id); n++) id = `${base}-${n}`;
  } else {
    const valid = kind.single ? id === "main" : type === "text" ? id.length <= 1000 : /^[a-z0-9-]{1,80}$/i.test(id);
    if (!valid) return { ok: false, error: "Unknown item." };
    const now = (await entries("studio_latest", { type, item: id, limit: 1 }))[0]?.id ?? 0;
    if (now !== version) return { ok: false, error: "Someone else changed this while you were editing. Reload the page to see it." };
  }
  await record({ actor: me.id, action, type, item: id, data });
  updateTag("studio");
  return { ok: true, item: id, version: (await entries("studio_latest", { type, item: id, limit: 1 }))[0].id };
}

export async function removeItem(type: string, item: string) {
  const me = await requireStudio();
  if (!isKind(type) || KINDS[type].single || !(await readItem(type, item))) return;
  await record({ actor: me.id, action: "remove", type, item });
  updateTag("studio");
  redirect(`/studio/list?type=${type}`);
}

/** Saves the order of a whole list. */
export async function reorder(type: string, ids: string[]) {
  const me = await requireStudio();
  if (!isKind(type) || !KINDS[type].ordered || !Array.isArray(ids) || ids.length > 500 || !ids.every((i) => typeof i === "string" && i.length <= 80)) return;
  await record({ actor: me.id, action: "publish", type, item: ORDER, data: { ids } });
  updateTag("studio");
}

/** Publishes an older version again. 0 is the original. Nothing in the log changes: this adds a new entry. */
export async function bringBack(type: string, item: string, version: number): Promise<string | void> {
  const me = await requireStudio();
  if (!isKind(type) || typeof item !== "string") return "Unknown item.";
  const entry = version ? (await entries("studio_log", { type, item, before: Number(version) + 1, limit: 1 }))[0] : undefined;
  const data = version ? entry?.id === version && entry.data : original(type, item)?.data;
  if (!data) return "That version can't be brought back.";
  if (item !== ORDER && Object.keys(checkKind(type, data).errors).length) return "That version no longer fits the current form.";
  await record({ actor: me.id, action: "publish", type, item, data });
  updateTag("studio");
}

export type PersonState = { password?: string; error?: string };

/** Gives a member a new temporary website password. The log keeps the member's ID, never the password. */
export async function newPassword(memberId: string): Promise<PersonState> {
  const me = await requireStudio();
  if (!/^NQ\d{4}$/.test(memberId)) return { error: "Unknown member." };
  await record({ actor: me.id, action: "gave a new website password", type: "member", item: memberId });
  return resetPassword(memberId).then((password) => ({ password }), (e) => (console.error("[studio]", e), { error: "That didn't work. Try again." }));
}

export async function changeActive(memberId: string, active: boolean): Promise<PersonState> {
  const me = await requireStudio();
  if (!/^NQ\d{4}$/.test(memberId)) return { error: "Unknown member." };
  if (memberId === me.id) return { error: "You can't switch off your own account." };
  await record({ actor: me.id, action: active ? "switched a member on" : "switched a member off", type: "member", item: memberId });
  return setActive(memberId, active === true).then(() => ({}), (e) => (console.error("[studio]", e), { error: "That didn't work. Try again." }));
}
