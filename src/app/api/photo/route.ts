import { getMember, sign } from "@/lib/auth";
import { readPhoto, removePhoto, savePhoto } from "@/lib/photos";
import { getProfile, setPhoto } from "@/lib/profile";

const MAX_BYTES = 150 * 1024;

/** One photo per member, so a new one takes no extra space. The name can't be guessed from their ID. */
const nameFor = (id: string) => `members/${sign(`photo.${id}`).slice(0, 32)}.jpg`;

export async function POST(request: Request) {
  const member = await getMember();
  if (!member || !(await getProfile(member.id))) return Response.json({ error: "Set up your profile first." }, { status: 401 });
  const photo = await readPhoto(request, MAX_BYTES);
  if (photo?.type !== "jpeg") return Response.json({ error: "That isn't a photo we can use." }, { status: 400 });
  const src = `${await savePhoto(nameFor(member.id), photo)}?v=${Date.now().toString(36)}`;
  await setPhoto(member.id, src);
  return Response.json({ src });
}

export async function DELETE() {
  const member = await getMember();
  if (!member) return Response.json({ error: "Log in first." }, { status: 401 });
  await setPhoto(member.id, null);
  await removePhoto(nameFor(member.id));
  return Response.json({});
}
