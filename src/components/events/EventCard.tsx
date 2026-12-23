import { CalendarClock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { isExpired, priceLabel, type ClubEvent } from "@/content/events";
import { cn } from "@/lib/cn";
import { T } from "@/components/T";

/** Day + month for the stub ("05" / "Nov"), or null when the date isn't fixed yet. */
function stubDate(e: ClubEvent) {
  const iso = isExpired(e) ? (e.endDate ?? e.date) : e.date;
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  return { day: String(d.getDate()).padStart(2, "0"), mon: d.toLocaleDateString("en-IN", { month: "short" }) };
}

/** Date block used on every ticket: day/month, or a calendar + TBA when undated. */
export function DateBlock({ event: e, dark = false, className }: { event: ClubEvent; dark?: boolean; className?: string }) {
  const d = stubDate(e);
  const expired = isExpired(e);
  return (
    <div
      className={cn(
        "flex w-12 shrink-0 flex-col items-center justify-center rounded-lg py-1.5",
        expired ? (dark ? "bg-white/8 text-ink-300" : "bg-ink-950/10 text-ink-600") : "bg-ink-950 text-gold",
        className,
      )}
    >
      {d ? (
        <>
          <span className="text-xl font-black leading-none">{d.day}</span>
          <span className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.1em]">{d.mon}</span>
        </>
      ) : (
        <>
          <CalendarClock size={18} strokeWidth={2.2} />
          <span className="mt-1 text-[11px] font-bold uppercase tracking-[0.1em]"><T>TBA</T></span>
        </>
      )}
    </div>
  );
}

export function Barcode({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("flex h-6 items-end gap-[2px] opacity-70", className)}>
      {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3].map((w, i) => (
        <span key={i} className="h-full bg-ink-950" style={{ width: w }} />
      ))}
    </span>
  );
}

/**
 * Event card as a cinema ticket (v1.8, polished v1.10): poster half + cream stub joined by
 * a perforated line with side notches (`.ticket-top` / `.ticket-bottom`). Hover lifts and
 * tilts the ticket while the stub tilts further, as if being torn. Expired: greyscale + stamp.
 */
export function EventCard({ event: e, className }: { event: ClubEvent; className?: string }) {
  const expired = isExpired(e);
  const open = !expired && e.registration.status === "open";
  return (
    <Link href={`/events/${e.slug}`} data-edit={`event/${e.slug}`} className={cn("group block focus-visible:outline-none", className)}>
      <div className="transition-transform duration-700 ease-[var(--ease-soft)] group-hover:-translate-y-1.5 group-hover:-rotate-[1.2deg] group-focus-visible:-translate-y-1.5 group-active:scale-[0.98]">
        {/* Poster half */}
        <div className="ticket-top relative aspect-[4/5] overflow-hidden rounded-t-2xl bg-ink-800 ring-1 ring-inset ring-white/5 group-focus-visible:ring-2 group-focus-visible:ring-gold">
          <Image
            src={e.poster ?? e.image}
            alt=""
            fill
            sizes="(max-width:640px) 50vw, (max-width:1280px) 25vw, 240px"
            className={cn("object-cover transition duration-700 ease-[var(--ease-cinema)] group-hover:scale-[1.06]", expired && "grayscale contrast-[0.9]")}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/75 via-transparent to-ink-950/20" />
          {open && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ink-950/80 px-2.5 py-1 text-[11px] font-black uppercase tracking-[0.12em] text-ok backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-ok" /> <T>Registering</T>
            </span>
          )}
          {expired && (
            <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 -rotate-[14deg] rounded-md border-[3px] border-alert bg-ink-950/35 px-3 py-1 text-xl font-black uppercase tracking-[0.18em] text-alert-soft backdrop-blur-[1px]">
              <T>Expired</T>
            </span>
          )}
          <span className="absolute bottom-3 left-3 rounded bg-paper px-2 py-0.5 text-[11px] font-black uppercase tracking-[0.12em] text-ink-950">{e.category}</span>
        </div>

        {/* Stub */}
        <div
          className={cn(
            "ticket-bottom relative origin-top-left rounded-b-2xl px-3.5 pb-3.5 pt-3 text-ink-950 transition-transform duration-700 ease-[var(--ease-soft)] group-hover:translate-y-[3px] group-hover:rotate-[2.2deg]",
            expired ? "bg-paper-200" : "bg-paper",
          )}
        >
          <span aria-hidden className="absolute inset-x-3 top-0 border-t-2 border-dashed border-ink-950/20" />
          {/* Phones: the title gets the full width on top, date and venue below. Wider: date on the left. */}
          <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 sm:items-start sm:gap-y-0.5">
            <h3 className={cn("col-span-2 line-clamp-3 text-[15px] font-extrabold leading-tight sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:line-clamp-2", expired && "text-ink-700")}>{e.title}</h3>
            <DateBlock event={e} className="sm:row-span-2 sm:row-start-1" />
            <p className="truncate text-xs text-ink-600 sm:col-start-2">{e.venue ?? "Manipal"}</p>
          </div>
          <div className="mt-2.5 flex items-end justify-between gap-2">
            <div className="leading-tight">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-ink-600"><T>Admit one</T></p>
              <p className={cn("text-sm font-black", expired ? "text-alert-ink" : "text-ink-950")}>{priceLabel(e)}</p>
            </div>
            <Barcode />
          </div>
        </div>
      </div>
    </Link>
  );
}
