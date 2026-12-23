import { createHmac, randomBytes } from "node:crypto";

/** Six-digit codes from an authenticator app (RFC 6238, every 30 seconds). */
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** 160 random bits, written the way authenticator apps expect. */
export const newSecret = () => Array.from(randomBytes(32), (b) => LETTERS[b % 32]).join("");

/** @param {string} secret @param {number} step */
export function codeAt(secret, step) {
  const bits = [...secret].map((c) => LETTERS.indexOf(c).toString(2).padStart(5, "0")).join("");
  const key = Buffer.from(/** @type {string[]} */ (bits.match(/.{8}/g)).map((b) => parseInt(b, 2)));
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(step));
  const hash = createHmac("sha1", key).update(counter).digest();
  const at = hash[19] & 15;
  return String((hash.readUInt32BE(at) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/** The time step a code belongs to, or null. Allows for a clock 30 seconds off, and never the same code twice.
 * @param {string} secret @param {string} code @param {number} lastUsed */
export function checkCode(secret, code, lastUsed) {
  const now = Math.floor(Date.now() / 30_000);
  return [now, now - 1, now + 1].find((step) => step > lastUsed && codeAt(secret, step) === code) ?? null;
}
