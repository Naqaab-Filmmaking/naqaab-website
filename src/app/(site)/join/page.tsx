import type { Metadata } from "next";
import Image from "next/image";
import { WaitlistForm } from "@/components/forms/WaitlistForm";
import { Reveal } from "@/components/motion/Reveal";
import { getSiteSettings } from "@/lib/cms";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Join Naqaab",
  description: "Join the Naqaab Filmmaking recruitment waitlist.",
};

const STEPS = [
  ["Join the waitlist", "Tell us who you are and what you want to make."],
  ["Recruitments open", "You hear first, by email."],
  ["Apply and audition", "Every craft has its own round."],
  ["Get your member login", "Naqaab issues your account. Welcome in."],
];

export default async function JoinPage() {
  const { joinPhoto } = await getSiteSettings();
  return (
    <main className="px-5 pb-28 pt-10 md:pl-[128px] md:pr-14 md:pt-16">
      <div className="grid gap-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <Reveal>
          <p className="eyebrow mb-4 text-gold"><T>Join Naqaab</T></p>
          <h1 className="type-wide display text-[clamp(3rem,7vw,6rem)]"><T>Make films with us.</T></h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-300">
            <T>Membership opens only through Naqaab recruitments. Join the waitlist and you’ll be first to know when they start.</T>
          </p>
          <ol className="mt-10 space-y-5">
            {STEPS.map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/50 font-mono text-sm text-gold">{i + 1}</span>
                <div>
                  <p className="font-bold"><T>{t}</T></p>
                  <p className="text-sm text-ink-400"><T>{d}</T></p>
                </div>
              </li>
            ))}
          </ol>
          <div data-edit="site/main" className="relative mt-12 hidden aspect-[16/9] overflow-hidden rounded-3xl lg:block">
            <Image src={joinPhoto} alt="" fill sizes="40vw" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <WaitlistForm />
        </Reveal>
      </div>
    </main>
  );
}
