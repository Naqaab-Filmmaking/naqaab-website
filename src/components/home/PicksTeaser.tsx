import { Lock, MessagesSquare, Star, VenetianMask } from "lucide-react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ScrollZoom, Section, SectionHeading } from "./Section";
import { T } from "@/components/T";

const FEATURES = [
  { Icon: VenetianMask, t: "Rate in masks", d: "Score every film from half a mask to five." },
  { Icon: Star, t: "The Weekly Pick", d: "One film a week. Everyone watches. Everyone argues." },
  { Icon: MessagesSquare, t: "Spoiler-safe talk", d: "Separate spoiler-free and spoiler threads." },
];

/** NQ Picks teaser for guests: members-only, coming soon. Always on the light "paper" surface. */
export function PicksTeaser() {
  return (
    <Section id="picks" tone="paper">
      <div className="gutter">
        <SectionHeading
          tone="paper"
          eyebrow="NQ Picks"
          title="Where the club argues about cinema."
          sub="Members only. Coming soon."
          aside={
            <span className="inline-flex items-center gap-2 rounded-full bg-ink-950 px-4 py-2 text-sm font-bold text-gold">
              <Lock size={14} /> <T>Coming soon</T>
            </span>
          }
        />
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <Stagger className="space-y-4">
            {FEATURES.map(({ Icon, t, d }) => (
              <StaggerItem key={t} className="flex gap-5 rounded-2xl border border-ink-950/10 bg-white/50 p-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink-950 text-gold">
                  <Icon size={20} />
                </span>
                <div>
                  <p className="text-xl font-extrabold"><T>{t}</T></p>
                  <p className="text-ink-600"><T>{d}</T></p>
                </div>
              </StaggerItem>
            ))}
          </Stagger>

          <ScrollZoom className="relative">
            <div aria-hidden className="space-y-4 blur-[3px] select-none">
              {["Blur makes waiting feel like a thriller", "Stay turns a shadow into the scariest actor", "Countdown: eight minutes, one lift"].map((h, i) => (
                <div key={h} className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-sm" style={{ transform: `translateX(${i * 18}px)` }}>
                  <div className="h-16 w-12 rounded bg-ink-950/15" />
                  <div className="flex-1">
                    <p className="text-lg font-semibold italic">{h}</p>
                    <p className="mt-1 text-gold-ink">● ● ● ◐ ○</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute inset-0 grid place-items-center">
              <div className="max-w-sm rounded-3xl bg-ink-950 p-8 text-center text-paper shadow-2xl">
                <VenetianMask className="mx-auto mb-4 text-gold" size={34} />
                <p className="text-2xl font-extrabold"><T>Picks is for members.</T></p>
                <p className="mt-2 text-ink-300"><T>Members get in when it opens. The way in is recruitment.</T></p>
                <Link href="/join" className="press mt-6 inline-flex rounded-full bg-gold px-6 py-3 font-bold text-ink-950 transition hover:bg-gold-soft">
                  <T>Join the waitlist</T>
                </Link>
              </div>
            </div>
          </ScrollZoom>
        </div>
      </div>
    </Section>
  );
}
