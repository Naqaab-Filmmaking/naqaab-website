import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/LoginForm";
import { MaskMark } from "@/components/ui/Logo";
import { WallStage } from "@/components/wall/WallStage";
import { demoLoginEnabled } from "@/lib/auth";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Member login" };

export default function LoginPage() {
  return (
    <WallStage>
      <MaskMark size={48} />
      <h1 className="type-wide mt-5 text-3xl font-black"><T>Member login</T></h1>
      <p className="mt-2 text-paper/80"><T>Use the email and password Naqaab sent you. First time? You’ll set a new password.</T></p>
      <div className="mt-7">
        <LoginForm />
      </div>
      {demoLoginEnabled() && (
        <p className="mt-6 rounded-xl border border-dashed border-gold/50 p-4 text-xs leading-relaxed text-paper/80">
          <span className="font-bold text-gold"><T>Test account</T></span> <T>(not on the live site):</T> <span className="select-all font-mono">{"member@naqaab.demo"}</span> <T>with password</T>{" "}
          <span className="select-all font-mono">{"naqaab-demo"}</span>.
        </p>
      )}
      <p className="mt-6 text-center text-sm text-paper/80">
        <T>Not a member yet?</T>{" "}
        <Link href="/join" className="font-semibold text-gold hover:underline">
          <T>Join the waitlist</T>
        </Link>
      </p>
    </WallStage>
  );
}
