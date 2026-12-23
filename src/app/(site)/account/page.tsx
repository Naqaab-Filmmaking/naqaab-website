import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PasswordForm } from "@/components/forms/PasswordForm";
import { WallStage } from "@/components/wall/WallStage";
import { getSession } from "@/lib/auth";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Choose your password", robots: { index: false } };

/** First sign-in only. After that, the password is changed on the profile page. */
export default function AccountPage() {
  return (
    <WallStage>
      <Suspense fallback={<div className="h-80" />}>
        <Account />
      </Suspense>
    </WallStage>
  );
}

async function Account() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.mustChange) redirect("/profile");
  return (
    <>
      <h1 className="type-wide text-3xl font-black"><T>Welcome,</T> {session.member.name.split(" ")[0]}.</h1>
      <p className="mb-8 mt-2 text-paper/80"><T>Replace your temporary password to finish signing in.</T></p>
      <PasswordForm first />
    </>
  );
}
