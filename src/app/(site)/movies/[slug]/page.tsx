import { ArrowLeft, ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FilmRow } from "@/components/films/FilmRow";
import { posterSrc } from "@/components/films/PosterCard";
import { WatchlistButton } from "@/components/films/WatchlistButton";
import { YouTubePlayer } from "@/components/films/YouTubePlayer";
import { Reveal } from "@/components/motion/Reveal";
import { directorsOf } from "@/content/films";
import { getFilm, getFilms } from "@/lib/cms";
import { T } from "@/components/T";

export async function generateStaticParams() {
  return (await getFilms()).map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/movies/[slug]">): Promise<Metadata> {
  const film = await getFilm((await params).slug);
  if (!film) return {};
  const src = posterSrc(film);
  return {
    title: film.title,
    description: film.tagline ?? `${film.title}, a ${film.origin} film by Naqaab Filmmaking.`,
    openGraph: { images: src ? [src] : ["/media/brand/keyart-gold-mask.jpg"] },
  };
}

export default function FilmPage({ params }: PageProps<"/movies/[slug]">) {
  return (
    <Suspense fallback={<FilmSkeleton />}>
      <Film params={params} />
    </Suspense>
  );
}

function FilmSkeleton() {
  return (
    <main className="px-5 pb-24 pt-16 md:pl-[128px] md:pr-14">
      <div className="aspect-video w-full animate-pulse rounded-2xl bg-ink-850" />
      <div className="mt-12 h-20 w-2/3 animate-pulse rounded-xl bg-ink-850" />
    </main>
  );
}

async function Film({ params }: { params: PageProps<"/movies/[slug]">["params"] }) {
  const film = await getFilm((await params).slug);
  if (!film) notFound();
  const films = await getFilms();
  const directors = directorsOf(film);
  const related = films.filter((f) => f.slug !== film.slug && f.origin === film.origin);
  const facts = [
    ["Collection", film.origin],
    film.format && ["Type", film.format],
    film.published ? ["Released", new Date(film.published).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })] : ["Year", String(film.year)],
    film.language && ["Language", film.language],
    film.runtimeMin && ["Runtime", `${film.runtimeMin} min`],
    film.production && ["Production", film.production],
    film.genres?.length && ["Genre", film.genres.join(", ")],
  ].filter(Boolean) as [string, string][];

  return (
    <main data-edit={`film/${film.slug}`} className="pb-24 pt-6 md:pt-10">
      <div className="px-5 md:pl-[128px] md:pr-14">
        <Link href="/movies" className="group mb-8 inline-flex items-center gap-2 text-sm font-semibold text-ink-300 hover:text-paper">
          <ArrowLeft size={16} className="nudge nudge-back" /> <T>All films</T>
        </Link>
        <Reveal y={20}>
          <YouTubePlayer youtubeId={film.youtubeId} title={film.title} poster={film.poster} />
        </Reveal>

        <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
          <div>
            <Reveal>
              <p className="eyebrow mb-4 text-gold">{film.origin}</p>
              <h1 className="type-wide display text-[clamp(3rem,8vw,6.5rem)]">{film.title}</h1>
              {film.titleNative && <p className="mt-2 text-2xl text-ink-400">{film.titleNative}</p>}
              {directors.length > 0 && <p className="mt-5 text-lg text-ink-300"><T>A film by</T> {directors.join(" & ")}</p>}
              <WatchlistButton slug={film.slug} showLabel className="mt-6 h-12 pl-4 pr-5 font-bold" />
              {film.tagline && <p className="mt-8 max-w-2xl text-2xl font-semibold italic leading-snug">“{film.tagline}”</p>}
              {film.synopsis && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-300">{film.synopsis}</p>}
            </Reveal>

            {film.credits.length > 0 && (
              <Reveal className="mt-14">
                <h2 className="eyebrow mb-6 text-ink-400"><T>Cast & crew</T></h2>
                <dl className="grid gap-x-10 gap-y-7 sm:grid-cols-2">
                  {film.credits.map((c) => (
                    <div key={c.role} className="border-t border-white/10 pt-4">
                      <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-400">{c.role}</dt>
                      <dd className="mt-2 text-lg font-semibold leading-snug">{c.names.join(", ")}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}
          </div>

          <Reveal delay={0.1}>
            <aside className="rounded-3xl border border-white/8 bg-ink-850 p-7 lg:sticky lg:top-28">
              <dl className="space-y-4">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 border-b border-white/6 pb-4 last:border-0 last:pb-0">
                    <dt className="text-sm text-ink-400">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              {film.note && <p className="mt-6 rounded-xl bg-gold/10 p-4 text-sm font-semibold text-gold">{film.note}</p>}
              {film.youtubeId ? (
                <a
                  href={`https://www.youtube.com/watch?v=${film.youtubeId}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-white/15 py-3 font-semibold transition hover:border-white/40"
                >
                  <T>Watch on YouTube</T> <ExternalLink size={16} />
                </a>
              ) : (
                <p className="mt-6 text-sm text-ink-400"><T>This film premieres on YouTube soon.</T></p>
              )}
            </aside>
          </Reveal>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-24 pl-5 md:pl-[128px]">
          <FilmRow title={`More from ${film.origin}`} films={related} />
        </div>
      )}
    </main>
  );
}
