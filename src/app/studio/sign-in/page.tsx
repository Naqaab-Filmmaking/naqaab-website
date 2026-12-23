import { notFound } from "next/navigation";
import { renderSVG } from "uqr";
import { SignInForm } from "@/components/studio/SignInForm";
import { myAccess } from "@/lib/studio/auth";
import { newSecret } from "@/lib/studio/code.mjs";

export const instant = false;

export default async function StudioSignIn() {
  const me = await myAccess();
  if (!me) notFound();
  const secret = me.access.expires_at ? newSecret() : undefined;
  const address = `otpauth://totp/${encodeURIComponent(`Naqaab Studio:${me.id}`)}?secret=${secret}&issuer=${encodeURIComponent("Naqaab Studio")}`;
  return (
    <main className="studio-door">
      <h1>Studio</h1>
      <p>Signed in to the website as {me.name}.</p>
      <SignInForm setup={secret ? { secret, qr: renderSVG(address) } : undefined} />
    </main>
  );
}
