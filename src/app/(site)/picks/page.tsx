import { MessagesSquare, Star, VenetianMask } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PicksTeaser } from "@/components/home/PicksTeaser";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { getMember } from "@/lib/auth";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "NQ Picks", description: "NQ Picks, Naqaab's members-only film club. Coming soon." };

export default function PicksPage() {
  return (
    <Suspense fallback={<PicksTeaser />}>
      <PicksForSession />
    </Suspense>
  );
}

async function PicksForSession() {
  const member = await getMember();
  if (!member) return <PicksTeaser />;
  return (
    <main className="bg-paper px-5 py-20 text-ink-950 md:pl-[128px] md:pr-14 md:py-28">
      <Reveal>
        <p className="eyebrow mb-4 text-gold-ink"><T>NQ Picks · For members</T></p>
        <h1 className="type-wide display max-w-4xl text-[clamp(3rem,8vw,7rem)]"><T>Coming soon,</T> {member.name.split(" ")[0]}.</h1>
        <p className="mt-6 max-w-xl text-lg text-ink-600">
          <T>The club’s film room is being built: rate films in masks, join the Weekly Pick, and talk spoilers without ruining anything for anyone.</T>
        </p>
      </Reveal>
      <Stagger className="mt-14 grid gap-4 md:grid-cols-3">
        {[
          [VenetianMask, "Rate in masks", "Half a mask to five. Naqaab's rating and members' average, side by side."],
          [Star, "Weekly Pick", "One film a week, picked by the Picks team, discussed by everyone."],
          [MessagesSquare, "Spoiler-safe threads", "Spoiler-free first, spoilers behind a tap."],
        ].map(([Icon, t, d]) => {
          const I = Icon as typeof Star;
          return (
            <StaggerItem key={t as string} className="rounded-3xl border border-ink-950/10 bg-white/60 p-7">
              <I className="mb-5 text-gold-ink" size={28} />
              <p className="text-xl font-extrabold">{t as string}</p>
              <p className="mt-2 text-ink-600">{d as string}</p>
            </StaggerItem>
          );
        })}
      </Stagger>
    </main>
  );
}
