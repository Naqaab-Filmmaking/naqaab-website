import { ArrowRight, CalendarDays, ChevronRight, MapPin, Scissors, Ticket, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ctaLabel, dateStrip, isExpired, priceLabel, type ClubEvent } from "@/content/events";
import { cn } from "@/lib/cn";
import { Barcode, DateBlock } from "./EventCard";
import { TearableTicket } from "./TearStub";
import { T } from "@/components/T";

/**
 * The event you can act on now, as a wide boarding-pass ticket (v1.10).
 * Main part: banner art, status, title, summary, facts and the Register button.
 * Stub (right on md+, below on phones): price, date, barcode, "Admit one".
 * The two parts meet at a perforation with notches (`.ticket-main` / `.ticket-stub`);
 * on hover the art drifts, a light sweeps the ticket and the stub tilts as if being torn.
 */
export function FeaturedTicket({ event: e, className, priority = false }: { event: ClubEvent; className?: string; priority?: boolean }) {
  const expired = isExpired(e);
  const open = !expired && e.registration.status === "open";
  const facts = [
    { Icon: CalendarDays, v: dateStrip(e) },
    { Icon: MapPin, v: e.venue ?? "Manipal" },
    e.eligibility && { Icon: Users, v: e.eligibility },
  ].filter(Boolean) as { Icon: typeof MapPin; v: string }[];

  const href = `/events/${e.slug}`;
  const main = (
    <Link href={href} data-edit={`event/${e.slug}`} className="block h-full focus-visible:outline-none">
        <div className="ticket-main sheen relative min-h-[360px] flex-1 overflow-hidden rounded-t-[26px] bg-ink-850 md:min-h-[400px] md:rounded-l-[26px] md:rounded-tr-none">
          <Image
            src={e.image}
            alt=""
            fill
            priority={priority}
            sizes="(max-width:768px) 100vw, 60vw"
            className={cn("object-cover transition-transform duration-[1.6s] ease-[var(--ease-cinema)] group-hover:scale-[1.05]", expired && "grayscale")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/75 to-ink-950/10 md:bg-gradient-to-r md:from-ink-950 md:via-ink-950/80 md:to-ink-950/5" />
          <div className="relative flex h-full flex-col justify-end gap-4 p-6 md:max-w-[560px] md:p-9">
            <div className="flex flex-wrap items-center gap-2">
              {open ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-950/80 px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-ok ring-1 ring-ok/30">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-ok/70" />
                    <span className="relative size-2 rounded-full bg-ok" />
                  </span>
                  <T>Registering now</T>
                </span>
              ) : expired ? (
                <span className="rounded-full bg-ink-950/80 px-3 py-1 text-xs font-black uppercase tracking-[0.12em] text-alert-soft ring-1 ring-alert/30"><T>Expired</T></span>
              ) : null}
              <span className="rounded-full bg-ink-950/80 px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-paper/90 backdrop-blur">{e.category}</span>
            </div>
            <h2 className="type-wide text-[clamp(1.9rem,1.2rem+2.4vw,3rem)] font-black leading-[0.98] tracking-tight">{e.title}</h2>
            <p className="max-w-md text-[15px] leading-relaxed text-paper/80 md:text-base">{e.summary}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-paper/85">
              {facts.map(({ Icon, v }) => (
                <li key={v} className="inline-flex items-center gap-1.5">
                  <Icon size={15} className="text-gold" /> {v}
                </li>
              ))}
            </ul>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <span
                className={cn(
                  "press inline-flex items-center gap-2 rounded-xl px-5 py-3 font-bold",
                  open ? "bg-gold text-ink-950 shadow-[0_10px_30px_-10px_rgba(226,182,95,0.7)] group-hover:bg-gold-soft" : "border border-white/15 bg-white/[0.06] text-paper",
                )}
              >
                {open && <Ticket size={18} />} {ctaLabel(e)}
                <ArrowRight size={17} className="nudge" />
              </span>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-paper/70 transition-colors group-hover:text-paper">
                <T>Details</T> <ChevronRight size={15} />
              </span>
            </div>
          </div>
        </div>

    </Link>
  );
  const stub = (
        <div
          className={cn(
            "ticket-stub relative flex h-full origin-left items-center justify-between gap-4 rounded-b-[26px] px-6 py-5 text-ink-950 transition-transform duration-700 ease-[var(--ease-soft)] group-hover:rotate-[1.6deg] md:w-[200px] md:flex-col md:items-stretch md:justify-between md:rounded-r-[26px] md:rounded-bl-none md:px-6 md:py-8",
            expired ? "bg-paper-200" : "bg-paper",
          )}
        >
          {/* perforation: horizontal on phones, vertical on md+ */}
          <span aria-hidden className="absolute inset-x-4 top-0 border-t-2 border-dashed border-ink-950/20 md:inset-x-auto md:inset-y-4 md:left-0 md:border-l-2 md:border-t-0" />
          <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-4">
            <DateBlock event={e} className="md:w-14 md:py-2" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink-600"><T>Admit one</T></p>
              <p className={cn("text-2xl font-black leading-tight", expired ? "text-alert-ink" : "text-ink-950")}>{priceLabel(e)}</p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 md:items-start">
            <Barcode className="h-8 md:h-10" />
            {open ? (
              <span className="tear-hint inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] font-black uppercase tracking-[0.14em] text-gold-ink">
                <Scissors size={13} className="-scale-x-100" /> <T>Tear to register</T>
              </span>
            ) : (
              <span className="type-wide text-[11px] font-black uppercase tracking-[0.25em] text-gold-ink"><T>Naqaab</T></span>
            )}
          </div>
        </div>
  );

  return <TearableTicket href={href} title={e.title} canTear={open} main={main} stub={stub} className={className} />;
}

/** Slim ticket strip for lists: date block, title, venue, status, chevron. Notched left and right. */
export function TicketRow({ event: e }: { event: ClubEvent }) {
  const expired = isExpired(e);
  const open = !expired && e.registration.status === "open";
  return (
    <Link
      href={`/events/${e.slug}`}
      data-edit={`event/${e.slug}`}
      className="ticket-strip press group relative flex items-center gap-4 rounded-2xl bg-ink-850 px-5 py-3.5 ring-1 ring-inset ring-white/[0.06] transition-[background-color,transform] duration-300 hover:bg-ink-800 focus-visible:bg-ink-800"
    >
      <DateBlock event={e} dark />
      <span aria-hidden className="h-9 border-l-2 border-dashed border-white/10" />
      <div className="min-w-0 flex-1">
        <p className={cn("truncate font-bold leading-tight", expired ? "text-ink-300" : "text-paper")}>{e.title}</p>
        <p className="mt-0.5 truncate text-sm text-ink-400">
          {e.category} · {e.venue ?? "Manipal"}
        </p>
      </div>
      <span
        className={cn(
          "hidden shrink-0 rounded-full px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.1em] sm:inline-block",
          open ? "bg-ok/15 text-ok" : expired ? "bg-alert/15 text-alert-soft" : "bg-white/8 text-ink-300",
        )}
      >
        {open ? "Open" : expired ? "Expired" : ctaLabel(e)}
      </span>
      <ChevronRight size={18} className="nudge shrink-0 text-ink-400 group-hover:text-paper" />
    </Link>
  );
}
