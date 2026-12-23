import Image from "next/image";
import { briefOf, directorsOf, type Film } from "@/content/films";
import { cn } from "@/lib/cn";
import { FilmHover, type HoverInfo } from "./FilmHover";
import { Thumbnail } from "./Thumbnail";

export const posterSrc = (f: Film) =>
  f.poster ?? (f.youtubeId ? `https://i.ytimg.com/vi/${f.youtubeId}/hqdefault.jpg` : undefined);

const length = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);

const hoverInfo = (f: Film): HoverInfo => ({
  title: f.title,
  origin: f.origin,
  format: f.format,
  facts: [String(f.year), f.runtimeMin ? length(f.runtimeMin) : "", f.language ?? "", f.genres?.join(", ") ?? ""].filter(Boolean),
  // Without a story, the brief already names who made it.
  directors: f.synopsis || f.tagline ? directorsOf(f).join(" & ") : undefined,
  brief: briefOf(f),
  playable: Boolean(f.youtubeId),
});

/** Typographic tile for films without artwork yet. Sized from its own width, so it looks the same at every size. */
export function TypePoster({ film }: { film: Film }) {
  return (
    <div className="@container relative h-full w-full overflow-hidden bg-gradient-to-br from-ink-700 via-ink-850 to-ink-950">
      <Image src="/media/brand/mask.png" alt="" width={220} height={220} className="absolute -right-[8%] -top-[20%] w-1/2 opacity-[0.07]" />
      <div className="absolute inset-x-0 bottom-0 flex flex-col p-[5cqw]">
        <span className="eyebrow mb-[2cqw] text-gold" style={{ fontSize: "max(8px, 3.6cqw)" }}>
          {film.origin}
        </span>
        <span className="type-wide display text-[8cqw]">{film.title}</span>
      </div>
    </div>
  );
}

/**
 * A film's art, filling a wide (16:9) box. The YouTube thumbnail fills it (cropping removes its black
 * bars). A film with only a portrait poster shows it whole beside its title, over a blurred copy.
 */
export function FilmArt({ film, alt = "", sizes, priority, eager }: { film: Film; alt?: string; sizes: string; priority?: boolean; eager?: boolean }) {
  const src = posterSrc(film);
  if (!src) return <TypePoster film={film} />;
  const load = eager ? ({ loading: "eager", decoding: "sync" } as const) : { priority };
  if (!film.poster) return <Thumbnail src={src} alt={alt} fill sizes={sizes} className="object-cover" {...load} />;
  return (
    <div className="@container absolute inset-0 overflow-hidden bg-ink-900">
      <Image src={src} alt="" aria-hidden fill sizes="64px" className="scale-125 object-cover opacity-45 blur-xl" {...load} />
      <div className="absolute inset-y-0 right-[4%] w-[42%]">
        <Image src={src} alt={alt} fill sizes={sizes} className="object-contain object-right" {...load} />
      </div>
      <p className="type-wide display absolute bottom-[8%] left-[6%] line-clamp-3 w-[44%] text-[7cqw]">{film.title}</p>
    </div>
  );
}

export function PosterCard({ film, size = "md", priority = false }: { film: Film; size?: "md" | "lg"; priority?: boolean }) {
  const sizes = "(max-width: 768px) 300px, 400px"; // the same for both, so the grown card reuses the loaded file
  return (
    <FilmHover
      slug={film.slug}
      info={hoverInfo(film)}
      art={<FilmArt film={film} sizes={sizes} eager />}
      className={cn(
        "relative block aspect-video shrink-0 snap-start overflow-hidden rounded-xl bg-ink-800 shadow-lg shadow-black/30 ring-1 ring-white/6",
        size === "lg" ? "w-[300px] md:w-[400px]" : "w-[240px] md:w-[300px]",
      )}
    >
      <FilmArt film={film} alt={`${film.title} poster`} sizes={sizes} priority={priority} />
    </FilmHover>
  );
}
