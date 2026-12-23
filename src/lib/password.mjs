import { randomBytes, randomInt, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/** Password hashing, shared by the site and scripts/members.mjs. */
const derive = promisify(scrypt);

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16).toString("base64url");
  return `${salt}:${/** @type {Buffer} */ (await derive(password, salt, 64)).toString("base64url")}`;
}

/** Takes the same time when there is no hash, so a reply never reveals who has an account.
 * @param {string} password @param {string | undefined} stored */
export async function verifyPassword(password, stored) {
  const [salt, hash] = (stored ?? "none:").split(":");
  const given = /** @type {Buffer} */ (await derive(password, salt, 64));
  const expected = Buffer.from(hash, "base64url");
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** 12 characters, without look-alikes such as 0/O and 1/l. */
export function temporaryPassword() {
  const letters = "abcdefghjkmnpqrstuvwxyz23456789";
  return Array.from({ length: 3 }, () => Array.from({ length: 4 }, () => letters[randomInt(letters.length)]).join("")).join("-");
}
