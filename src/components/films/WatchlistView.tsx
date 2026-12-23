"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { SplashLink } from "@/components/motion/Splash";
import { briefOf, type Film } from "@/content/films";
import { useWatchlist } from "@/lib/watchlist";
import { FilmArt } from "./PosterCard";
import { WatchlistButton } from "./WatchlistButton";
import { T } from "@/components/T";

export function WatchlistView({ films }: { films: Film[] }) {
  const slugs = useWatchlist();
  if (!slugs) return null; // the list is only known in the browser
  const saved = slugs.map((s) => films.find((f) => f.slug === s)).filter((f): f is Film => !!f);

  if (!saved.length)
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-white/12 px-6 py-16 text-center">
        <p className="text-xl font-bold"><T>Nothing saved yet.</T></p>
        <p className="mt-2 text-ink-300"><T>Press + on any film to keep it here.</T></p>
        <SplashLink href="/movies" className="press mt-6 inline-flex rounded-xl bg-paper px-6 py-3 font-bold text-ink-950 hover:bg-white">
          <T>Explore films</T>
        </SplashLink>
      </div>
    );

  return (
    <>
      <p className="mt-3 text-ink-300">
        {saved.length} <T>{saved.length === 1 ? "film" : "films"}</T><T>, saved in this browser.</T>
      </p>
      <ul className="mt-10 grid gap-5 xl:grid-cols-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {saved.map((f) => {
            const href = `/movies/${f.slug}`;
            return (
              <motion.li
                key={f.slug}
                layout
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="flex gap-4 rounded-2xl bg-ink-850 p-3 ring-1 ring-white/6 sm:gap-6 sm:p-4"
              >
                <Link href={href} tabIndex={-1} aria-hidden className="relative aspect-video w-32 shrink-0 self-start overflow-hidden rounded-xl sm:w-64">
                  <FilmArt film={f} sizes="256px" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col py-1 sm:py-2">
                  <p className="text-sm font-bold text-gold">
                    {f.origin} · {f.year}
                  </p>
                  <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
                    <Link href={href}>{f.title}</Link>
                  </h2>
                  <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-ink-300">{briefOf(f)}</p>
                  <div className="mt-auto flex items-center gap-3 pt-4">
                    <Link href={`${href}#play`} className="press flex h-12 items-center gap-2.5 rounded-xl bg-paper pl-4 pr-5 font-bold text-ink-950 hover:bg-white">
                      <Play size={18} fill="currentColor" /> <T>Play</T>
                    </Link>
                    <WatchlistButton slug={f.slug} className="size-12" />
                  </div>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </>
  );
}
