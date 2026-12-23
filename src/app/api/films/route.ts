import { NextResponse, type NextRequest } from "next/server";
import { getMember } from "@/lib/auth";
import { searchFilms } from "@/lib/moviedb";

/** Film search for the profile setup. Members only, so nobody else can use up our search limit. */
export async function GET(request: NextRequest) {
  if (!(await getMember())) return NextResponse.json({ error: "Sign in first." }, { status: 401 });
  const query = request.nextUrl.searchParams.get("q")?.trim().slice(0, 80) ?? "";
  if (!query) return NextResponse.json([]);
  try {
    return NextResponse.json(await searchFilms(query));
  } catch (e) {
    console.error("[films]", e);
    return NextResponse.json({ error: "Film search isn't answering." }, { status: 502 });
  }
}
