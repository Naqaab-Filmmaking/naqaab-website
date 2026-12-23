import Image from "next/image";
import type { Favourite } from "@/lib/profile";

/** A film from the search. Without artwork it gets a typed poster in its own colour. Fills its parent. */
export function FilmPoster({ film, sizes }: { film: Favourite; sizes: string }) {
  if (film.poster) return <Image src={`https://image.tmdb.org/t/p/w500${film.poster}`} alt={film.title} fill sizes={sizes} className="object-cover" />;
  const hue = [...film.title].reduce((sum, c) => (sum * 31 + c.charCodeAt(0)) % 3600, 7) % 360;
  const longest = Math.max(...film.title.split(/\s/).map((w) => w.length)); // long words shrink to fit
  return (
    <span className="@container absolute inset-0" style={{ background: `linear-gradient(150deg, hsl(${hue} 48% 36%), hsl(${hue + 25} 45% 14%) 60%, #080706)` }}>
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-[3cqw] p-[8cqw] text-left">
        <span className="text-[max(10px,8cqw)] font-bold text-gold">{film.year ?? "Film"}</span>
        <span className="type-condensed line-clamp-4 font-black uppercase leading-[0.95] text-paper" style={{ fontSize: `${Math.min(15, 140 / longest)}cqw` }}>{film.title}</span>
      </span>
    </span>
  );
}
