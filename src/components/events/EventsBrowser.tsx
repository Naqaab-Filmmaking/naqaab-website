"use client";

import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { isExpired, type ClubEvent, type EventCategory } from "@/content/events";
import { useScrollLock } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import { usePageState } from "@/lib/usePageState";
import { EventCard } from "./EventCard";
import { T } from "@/components/T";

type When = "Upcoming" | "Today" | "This weekend" | "Expired";
const WHEN: When[] = ["Upcoming", "Today", "This weekend", "Expired"];
const CATS: EventCategory[] = ["Competition", "Screening", "Recruitment", "Workshop"];
const PRICES = ["Free", "Paid"] as const;

// Local date (not toISOString, which is UTC and would be a day behind before 5:30 AM IST).
const day = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function matchesWhen(e: ClubEvent, when: When | null) {
  if (!when) return true;
  if (when === "Expired") return isExpired(e);
  if (isExpired(e)) return false;
  if (when === "Upcoming") return true;
  if (!e.date) return false;
  // The clock is read only after someone picks Today / This weekend, never during prerender.
  const now = new Date();
  if (when === "Today") return e.date === day(now);
  const sat = new Date(now);
  sat.setDate(now.getDate() + ((6 - now.getDay() + 7) % 7));
  const sun = new Date(sat);
  sun.setDate(sat.getDate() + 1);
  return e.date === day(sat) || e.date === day(sun);
}

/**
 * BookMyShow-style browsing: filter sidebar on desktop (Date, Categories, Price),
 * chips on phones, and a grid of event cards. Expired events sort last.
 */
export function EventsBrowser({ events }: { events: ClubEvent[] }) {
  const [when, setWhen] = useState<When | null>(null);
  const [cats, setCats] = useState<EventCategory[]>([]);
  const [price, setPrice] = useState<(typeof PRICES)[number] | null>(null);
  const [sheet, setSheet] = usePageState(false);
  useScrollLock(sheet);

  const list = useMemo(() => {
    return events
      .filter((e) => matchesWhen(e, when))
      .filter((e) => !cats.length || cats.includes(e.category))
      .filter((e) => {
        if (!price) return true;
        const p = e.registration.status === "open" ? e.registration.price : "Free";
        return price === "Free" ? p === "Free" : p !== "Free";
      })
      .sort((a, b) => Number(isExpired(a)) - Number(isExpired(b)));
  }, [events, when, cats, price]);

  const active = (when ? 1 : 0) + cats.length + (price ? 1 : 0);
  const clear = () => {
    setWhen(null);
    setCats([]);
    setPrice(null);
  };

  const filters = (
    <div className="space-y-3">
      <FilterGroup title="Date">
        {WHEN.map((w) => (
          <Chip key={w} on={when === w} onClick={() => setWhen(when === w ? null : w)}>
            {w}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Categories">
        {CATS.map((c) => (
          <Chip key={c} on={cats.includes(c)} onClick={() => setCats((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]))}>
            {c}
          </Chip>
        ))}
      </FilterGroup>
      <FilterGroup title="Price">
        {PRICES.map((p) => (
          <Chip key={p} on={price === p} onClick={() => setPrice(price === p ? null : p)}>
            {p}
          </Chip>
        ))}
      </FilterGroup>
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block">
        <div className="sticky top-28">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-extrabold"><T>Filters</T></h2>
            {active > 0 && (
              <button onClick={clear} className="text-sm font-semibold text-gold">
                <T>Clear</T>
              </button>
            )}
          </div>
          {filters}
        </div>
      </aside>

      <section className="min-w-0">
        {/* Phone: quick chips + filter sheet */}
        <div className="no-scrollbar -mx-5 mb-6 flex gap-2 overflow-x-auto px-5 lg:hidden">
          <button onClick={() => setSheet(true)} className="flex shrink-0 items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-semibold">
            <SlidersHorizontal size={15} /> <T>Filters</T> {active > 0 && <span className="rounded-full bg-gold px-1.5 text-xs text-ink-950">{active}</span>}
          </button>
          {WHEN.map((w) => (
            <Chip key={w} on={when === w} onClick={() => setWhen(when === w ? null : w)} pill>
              {w}
            </Chip>
          ))}
        </div>

        <div className="mb-6 flex items-end justify-between">
          <p className="text-ink-400">
            <span className="font-bold text-paper">{list.length}</span> <T>{list.length === 1 ? "event" : "events"}</T>
          </p>
        </div>

        <AnimatePresence mode="popLayout">
          {list.length ? (
            <motion.div
              key={`${when}-${cats.join()}-${price}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 xl:grid-cols-4"
            >
              {list.map((e) => (
                <EventCard key={e.slug} event={e} />
              ))}
            </motion.div>
          ) : (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border border-dashed border-white/10 p-10 text-center">
              <p className="font-bold"><T>No events match these filters.</T></p>
              <button onClick={clear} className="mt-3 text-sm font-semibold text-gold">
                <T>Clear filters</T>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <AnimatePresence>
        {sheet && (
          <motion.div className="fixed inset-0 z-[70] flex items-end bg-ink-950/70 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSheet(false)}>
            <motion.div
              initial={{ y: 80 }}
              animate={{ y: 0 }}
              exit={{ y: 80 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full rounded-t-3xl border-t border-white/10 bg-ink-850 p-6 pb-10"
              data-lenis-prevent
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-extrabold"><T>Filters</T></h2>
                <button onClick={() => setSheet(false)} aria-label="Close filters" className="grid size-9 place-items-center rounded-full bg-white/8">
                  <X size={18} />
                </button>
              </div>
              {filters}
              <div className="mt-6 flex gap-3">
                <button onClick={clear} className="flex-1 rounded-xl border border-white/15 py-3 font-semibold">
                  <T>Clear</T>
                </button>
                <button onClick={() => setSheet(false)} className="press flex-1 rounded-xl bg-gold py-3 font-bold text-ink-950">
                  <T>Show</T> {list.length}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="rounded-xl border border-white/8 bg-ink-850">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between px-4 py-3.5 text-left font-bold">
        <span className={cn(open && "text-gold")}><T>{title}</T></span>
        <ChevronDown size={18} className={cn("text-ink-400 transition-transform", open && "rotate-180")} />
      </button>
      {open && <div className="flex flex-wrap gap-2 px-4 pb-4">{children}</div>}
    </div>
  );
}

function Chip({ on, onClick, children, pill }: { on: boolean; onClick: () => void; children: React.ReactNode; pill?: boolean }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "press shrink-0 border text-sm font-semibold",
        pill ? "rounded-full px-4 py-2" : "rounded-md px-3 py-1.5",
        on ? "border-gold bg-gold text-ink-950" : "border-white/15 text-ink-300 hover:border-white/35",
      )}
    >
      {children}
    </button>
  );
}
