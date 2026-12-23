import { randomBytes } from "node:crypto";
import { readPhoto, savePhoto } from "@/lib/photos";
import { requireStudio } from "@/lib/studio/auth";
import { record, spaceUsed } from "@/lib/studio/log";

const MAX_BYTES = 600 * 1024;
const FULL = 0.9 * 1024 ** 3; // the free plan holds 1 GB; the rest is for members' profile photos

export async function POST(request: Request) {
  const me = await requireStudio();
  const photo = await readPhoto(request, MAX_BYTES);
  if (!photo) return Response.json({ error: "That isn't a photo we can use." }, { status: 400 });
  if ((await spaceUsed()) + photo.bytes.length > FULL) return Response.json({ error: "Photo storage is full. Ask the dev team." }, { status: 507 });
  const name = `${randomBytes(9).toString("hex")}.${photo.type}`;
  await record({ actor: me.id, action: "upload", type: "file", item: name, data: { bytes: photo.bytes.length } });
  return Response.json({ src: await savePhoto(name, photo) });
}
