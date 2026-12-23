import type { Metadata } from "next";
import { EventsBrowser } from "@/components/events/EventsBrowser";
import { FeaturedTicket } from "@/components/events/FeaturedTicket";
import { Reveal } from "@/components/motion/Reveal";
import { isExpired } from "@/content/events";
import { getEvents } from "@/lib/cms";
import { T } from "@/components/T";

export const metadata: Metadata = {
  title: "Events",
  description: "Browse and register for Naqaab Filmmaking events: competitions, screenings, workshops and recruitments.",
};

export default async function EventsPage() {
  const events = await getEvents();
  const open = events.filter((e) => !isExpired(e) && e.registration.status === "open");
  return (
    <main className="gutter pb-28 pt-8 md:pt-12">
      <Reveal>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-[15px] font-bold text-gold"><T>Box office</T></p>
            <h1 className="headline"><T>Events in Manipal</T></h1>
          </div>
          <p className="text-sm text-ink-300"><T>Register in a minute. No account needed.</T></p>
        </div>
      </Reveal>

      {open.length > 0 && (
        <section aria-label="Open for registration" className="mb-14 space-y-5">
          {open.map((e, i) => (
            <Reveal key={e.slug} delay={0.05 * i}>
              <FeaturedTicket event={e} priority={i === 0} />
            </Reveal>
          ))}
        </section>
      )}

      <EventsBrowser events={events} />
    </main>
  );
}
