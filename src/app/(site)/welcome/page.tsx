import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SetupWizard } from "@/components/profile/SetupWizard";
import { WallStage } from "@/components/wall/WallStage";
import { getMember } from "@/lib/auth";
import { memberDetails } from "@/lib/members";
import { getProfile } from "@/lib/profile";

export const metadata: Metadata = { title: "Set up your profile", robots: { index: false } };

export default function WelcomePage() {
  return (
    <WallStage wide>
      <Suspense fallback={<div className="h-96" />}>
        <Setup />
      </Suspense>
    </WallStage>
  );
}

async function Setup() {
  const member = await getMember();
  if (!member) redirect("/login");
  const [{ skills }, profile] = await Promise.all([memberDetails(member.id), getProfile(member.id).catch((e) => (console.error("[profile]", e), null))]);
  const details: [string, string][] = [
    ["Name", member.name],
    ["Role", member.role],
    ["Naqaab ID", member.id],
    ["Email", member.email],
    ["Crafts", skills.join(", ") || "None on record"],
  ];
  return <SetupWizard details={details} profile={profile} posters={!!process.env.TMDB_TOKEN} />;
}
