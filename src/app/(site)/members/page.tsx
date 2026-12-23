import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { MemberGrid } from "@/components/members/MemberGrid";
import { getMember } from "@/lib/auth";
import { getTeam } from "@/lib/cms";
import { listMembers } from "@/lib/members";
import { memberPhotos } from "@/lib/profile";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Members", robots: { index: false } };

export default function MembersPage() {
  return (
    <main className="gutter min-h-[70vh] overflow-x-clip pb-28 pt-8 md:pt-12">
      <h1 className="headline"><T>Naqaab Family</T></h1>
      <Suspense fallback={<p className="mt-8 text-ink-300"><T>Loading members…</T></p>}>
        <Directory />
      </Suspense>
    </main>
  );
}

async function Directory() {
  if (!(await getMember())) redirect("/login");
  const [members, photos, board] = await Promise.all([
    listMembers(),
    memberPhotos().catch((e) => (console.error("[members]", e), {} as Record<string, undefined>)),
    getTeam(),
  ]);
  // Their own photo, else the portrait on their board card
  return <MemberGrid people={members.map((m) => ({ ...m, photo: photos[m.id] ?? board.find((p) => p.name === m.name)?.photo ?? null }))} />;
}
