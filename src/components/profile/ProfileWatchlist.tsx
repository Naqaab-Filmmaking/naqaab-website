"use client";

import Link from "next/link";
import { PosterCard } from "@/components/films/PosterCard";
import { ScrollRow } from "@/components/ui/ScrollRow";
import type { Film } from "@/content/films";
import { useWatchlist } from "@/lib/watchlist";
import { T } from "@/components/T";

export function ProfileWatchlist({ films }: { films: Film[] }) {
  const slugs = useWatchlist();
  if (!slugs) return <div className="h-[311px]" />; // the list is only known in the browser
  const saved = slugs.map((s) => films.find((f) => f.slug === s)).filter((f): f is Film => !!f);
  if (!saved.length)
    return (
      <p className="rounded-2xl border border-dashed border-white/15 px-6 py-8 text-ink-300">
        <T>Nothing saved yet.</T>{" "}
        <Link href="/movies" className="font-semibold text-gold hover:underline">
          <T>Find something to watch</T>
        </Link>
      </p>
    );
  return (
    <ScrollRow>
      {saved.map((f) => (
        <PosterCard key={f.slug} film={f} />
      ))}
    </ScrollRow>
  );
}
