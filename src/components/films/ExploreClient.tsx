"use client";

import { ArrowLeft, Search, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollRow } from "@/components/ui/ScrollRow";
import { directorsOf, type Film } from "@/content/films";
import { cn } from "@/lib/cn";
import { PosterCard } from "./PosterCard";
import { T } from "@/components/T";

export type ExploreRow = { title: string; slugs: string[]; size?: "md" | "lg" };

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Explore Movies (PRD Changes v1.7): search-first, like YouTube / Netflix.
 * Sticky search pill + chips on top. Empty query and "All" → Netflix rows.
 * Typing or picking a chip → a results grid with a count. `?q=` keeps searches shareable.
 */
export function ExploreView({ films, rows, initialQuery = "", autoFocus = false }: { films: Film[]; rows: ExploreRow[]; initialQuery?: string; autoFocus?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(initialQuery);
  const [chip, setChip] = useState("All");

  const chips = useMemo(() => {
    const genres = [...new Set(films.flatMap((f) => f.genres ?? []))].sort();
    return ["All", ...new Set(["Naqaab Original", ...films.map((f) => f.origin)]), ...genres];
  }, [films]);

  useEffect(() => {
    if (autoFocus && matchMedia("(min-width: 768px)").matches) input.current?.focus();
  }, [autoFocus]);

  // Keep ?q= in the address bar without a navigation.
  useEffect(() => {
    const url = new URL(location.href);
    if (q.trim()) url.searchParams.set("q", q.trim());
    else url.searchParams.delete("q");
    url.searchParams.delete("focus");
    history.replaceState(history.state, "", url);
  }, [q]);

  // "/" focuses search, like YouTube.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  const needle = q.trim().toLowerCase();
  const browsing = !needle && chip === "All";
  const results = useMemo(
    () =>
      films.filter((f) => {
        if (chip !== "All" && f.origin !== chip && !(f.genres ?? []).includes(chip)) return false;
        if (!needle) return true;
        const hay = [f.title, f.titleNative, f.production, f.language, f.format, ...(f.genres ?? []), ...f.credits.flatMap((c) => c.names)].join(" ").toLowerCase();
        return hay.includes(needle);
      }),
    [films, chip, needle],
  );
  const bySlug = useMemo(() => new Map(films.map((f) => [f.slug, f])), [films]);

  return (
    <>
      {/* Sticky search header */}
      <div className="sticky top-[72px] z-30 border-b border-white/6 bg-ink-950/85 backdrop-blur-xl">
        <div className="gutter py-4">
          <motion.form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              input.current?.blur();
            }}
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease, delay: 0.15 }}
            className="mx-auto flex max-w-3xl items-stretch"
          >
            <label className="relative flex-1">
              <span className="sr-only"><T>Search films, directors and cast</T></span>
              <Search size={19} className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                ref={input}
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setQ("")}
                placeholder="Search films or people"
                enterKeyHint="search"
                className="h-12 w-full rounded-l-full border border-r-0 border-white/12 bg-ink-900 pl-12 pr-10 text-[16px] text-paper placeholder:text-ink-500 focus:border-gold/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {q && (
                <button type="button" onClick={() => (setQ(""), input.current?.focus())} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:text-paper">
                  <X size={18} />
                </button>
              )}
            </label>
            <button aria-label="Search" className="grid w-16 place-items-center rounded-r-full border border-white/12 bg-ink-800 text-ink-300 transition hover:bg-ink-700 hover:text-paper">
              <Search size={20} />
            </button>
          </motion.form>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 md:mx-0 md:justify-center md:px-0"
            role="group"
            aria-label="Filter films"
          >
            {chips.map((c) => (
              <button
                key={c}
                onClick={() => setChip(c)}
                aria-pressed={chip === c}
                className={cn(
                  "press shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-semibold",
                  chip === c ? "bg-paper text-ink-950" : "bg-white/8 text-paper/90 hover:bg-white/14",
                )}
              >
                <T>{c === "Naqaab Original" ? "Naqaab Originals" : c}</T>
              </button>
            ))}
          </motion.div>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {browsing ? (
          <motion.div key="rows" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="gutter-left space-y-12 pt-10">
            {rows.map((r, k) => {
              const list = r.slugs.map((s) => bySlug.get(s)).filter((f): f is Film => !!f);
              if (!list.length) return null;
              return (
                <motion.section key={r.title} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease, delay: 0.25 + k * 0.08 }} className="space-y-4">
                  <h2 className="text-xl font-bold tracking-tight md:text-2xl"><T>{r.title}</T></h2>
                  <ScrollRow>
                    {list.map((f, i) => (
                      <PosterCard key={f.slug} film={f} size={r.size} priority={k === 0 && i < 3} />
                    ))}
                  </ScrollRow>
                </motion.section>
              );
            })}
          </motion.div>
        ) : (
          <motion.section key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="gutter pt-8" aria-live="polite">
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="text-ink-300">
                <span className="font-bold text-paper">{results.length}</span> <T>{results.length === 1 ? "film" : "films"}</T>
                {needle && (
                  <>
                    {" "}<T>for “</T><span className="text-paper">{q.trim()}</span>”
                  </>
                )}
                {chip !== "All" && <> <T>in</T> {chip === "Naqaab Original" ? "Naqaab Originals" : chip}</>}
              </p>
              <button onClick={() => (setQ(""), setChip("All"))} className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold">
                <ArrowLeft size={15} className="nudge nudge-back" /> <T>Back to browse</T>
              </button>
            </div>
            {results.length ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-3 xl:grid-cols-4 [&>div>a]:w-full">
                {results.map((f, i) => (
                  <motion.div key={f.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease, delay: Math.min(i, 10) * 0.035 }}>
                    <PosterCard film={f} />
                    <p className="mt-2.5 truncate font-bold">{f.title}</p>
                    <p className="truncate text-sm text-ink-400">
                      {[directorsOf(f).join(" & "), f.origin, f.year].filter(Boolean).join(" · ")}
                    </p>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 px-6 py-14 text-center">
                <p className="text-lg font-bold"><T>No films match “</T>{q.trim()}”.</p>
                <p className="mt-1 text-ink-400"><T>Try a title, a director or an actor’s name.</T></p>
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}

/** Reads ?q= and ?focus=search; rendered inside Suspense by the page. */
export function ExploreWithParams(props: { films: Film[]; rows: ExploreRow[] }) {
  const params = useSearchParams();
  return <ExploreView {...props} initialQuery={params.get("q") ?? ""} autoFocus={params.get("focus") === "search"} />;
}
