import type { Metadata } from "next";
import { WatchlistView } from "@/components/films/WatchlistView";
import { getFilms } from "@/lib/cms";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Watchlist", robots: { index: false } };

export default async function WatchlistPage() {
  return (
    <main className="gutter min-h-[70vh] pb-28 pt-8 md:pt-12">
      <h1 className="headline"><T>Your watchlist</T></h1>
      <WatchlistView films={await getFilms()} />
    </main>
  );
}
