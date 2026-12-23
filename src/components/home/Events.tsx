import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FeaturedTicket, TicketRow } from "@/components/events/FeaturedTicket";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { isExpired, type ClubEvent } from "@/content/events";
import { ScrollZoom, Section, SectionHeading, type Tone } from "./Section";
import { T } from "@/components/T";

/**
 * Home Events (v1.10): a "box office" layout. The event you can act on now is a wide
 * boarding-pass ticket; everything else (including finished events, marked Expired) is a
 * list of slim ticket strips beside it. Stacks on phones.
 */
export function Events({ tone, events }: { tone: Tone; events: ClubEvent[] }) {
  const featured =
    events.find((e) => !isExpired(e) && e.registration.status === "open") ?? events.find((e) => !isExpired(e)) ?? events[0];
  const rest = events.filter((e) => e !== featured).sort((a, b) => Number(isExpired(a)) - Number(isExpired(b)));

  return (
    <Section id="events" tone={tone}>
      <div className="gutter">
        <SectionHeading
          tone={tone}
          eyebrow="Events"
          title="Be in the room."
          sub="Competitions, screenings and recruitments. Pick a ticket and register in a minute."
          aside={
            <Link href="/events" className="group inline-flex items-center gap-2 font-semibold text-gold">
              <T>See all events</T> <ArrowRight size={18} className="nudge" />
            </Link>
          }
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:items-start [&>*]:min-w-0">
          {featured && (
            <ScrollZoom>
              <FeaturedTicket event={featured} />
            </ScrollZoom>
          )}
          <Stagger className="space-y-3">
            {rest.map((e) => (
              <StaggerItem key={e.slug}>
                <TicketRow event={e} />
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>
    </Section>
  );
}
