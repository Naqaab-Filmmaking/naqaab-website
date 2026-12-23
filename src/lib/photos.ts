import "server-only";
import { promises as fs } from "node:fs";
import path from "node:path";

/** Photos live in Supabase storage (bucket `media`), or in public/uploads on a computer without it. */
const TYPES: [string, (b: Buffer) => boolean][] = [
  ["webp", (b) => b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP"],
  ["jpeg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["png", (b) => b.toString("latin1", 0, 8) === "\x89PNG\r\n\x1a\n"],
];

/** Reads an uploaded photo. Null when it's too big, or isn't really a photo whatever its name says. */
export async function readPhoto(request: Request, maxBytes: number): Promise<{ bytes: Buffer<ArrayBuffer>; type: string } | null> {
  if (!(Number(request.headers.get("content-length")) <= maxBytes)) return null;
  const bytes = Buffer.from(await request.arrayBuffer());
  const type = TYPES.find(([, is]) => is(bytes))?.[0];
  return type && bytes.length <= maxBytes ? { bytes, type } : null;
}

/** Saves a photo, replacing any with the same name, and returns its address. */
export async function savePhoto(name: string, photo: { bytes: Buffer<ArrayBuffer>; type: string }): Promise<string> {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (url && key) {
    const res = await fetch(`${url}/storage/v1/object/media/${name}`, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": `image/${photo.type}`, "x-upsert": "true", "Cache-Control": "max-age=31536000" },
      body: photo.bytes,
    });
    if (!res.ok) throw new Error(`Saving the photo failed (${res.status}): ${await res.text()}`);
    return `${url}/storage/v1/object/public/media/${name}`;
  }
  if (process.env.NODE_ENV === "production") throw new Error("Photo storage is not configured");
  const file = path.join(process.cwd(), "public", "uploads", name);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, photo.bytes);
  return `/uploads/${name}`;
}

export async function removePhoto(name: string) {
  const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env;
  if (!url || !key) return fs.rm(path.join(process.cwd(), "public", "uploads", name), { force: true });
  const res = await fetch(`${url}/storage/v1/object/media/${name}`, { method: "DELETE", headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!res.ok && res.status !== 404 && res.status !== 400) throw new Error(`Removing the photo failed (${res.status})`); // already gone is fine
}
