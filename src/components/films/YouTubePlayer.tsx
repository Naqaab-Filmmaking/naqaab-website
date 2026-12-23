"use client";

import { Clock, Play } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { T } from "@/components/T";
import { usePageState } from "@/lib/usePageState";

/**
 * Film player (PRD Changes v1.1, F6 / D7).
 * Shows the poster first and loads the privacy-enhanced YouTube player only on press,
 * so film pages stay fast and nothing is sent to YouTube until the visitor chooses to watch.
 */
export function YouTubePlayer({ youtubeId, title, poster }: { youtubeId?: string; title: string; poster?: string }) {
  const [playing, setPlaying] = usePageState(false); // leaving the page stops the film
  // The Play button on a film's hover card links to #play, so it starts without a second press.
  // The #play is then taken out of the address, so that coming back doesn't start it again.
  useEffect(() => {
    const start = () => {
      if (location.hash !== "#play") return;
      history.replaceState(null, "", location.pathname + location.search);
      setPlaying(true);
    };
    const soon = setTimeout(start);
    addEventListener("hashchange", start);
    return () => {
      clearTimeout(soon);
      removeEventListener("hashchange", start);
    };
  }, [setPlaying]);
  // Older uploads have no large thumbnail
  const [small, setSmall] = useState(false);
  const thumb = youtubeId ? `https://i.ytimg.com/vi/${youtubeId}/${small ? "hqdefault" : "maxresdefault"}.jpg` : undefined;
  const backdrop = thumb ?? poster;

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink-900 shadow-2xl shadow-black/60 ring-1 ring-white/8">
        {playing && youtubeId ? (
          <iframe
            className="fade-in absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
            title={`${title} — Naqaab Filmmaking`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0">
            {backdrop && (
              <>
                <Image src={backdrop} alt="" fill sizes="100vw" className="scale-110 object-cover opacity-50 blur-2xl" />
                {!thumb && poster && (
                  <div className="absolute inset-y-6 left-1/2 aspect-[1/1.414] -translate-x-1/2 overflow-hidden rounded-lg shadow-2xl">
                    <Image src={poster} alt={`${title} poster`} fill sizes="400px" priority className="object-cover" />
                  </div>
                )}
                {thumb && <Image src={thumb} alt="" fill sizes="100vw" onError={() => setSmall(true)} className="object-cover" />}
              </>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-ink-950/90 via-ink-950/20 to-transparent" />
            {youtubeId ? (
              <button
                onClick={() => setPlaying(true)}
                className="group absolute inset-0 grid place-items-center"
                aria-label={`Watch film: ${title}`}
              >
                <span className="flex flex-col items-center gap-4">
                  <span className="grid size-20 place-items-center rounded-full bg-gold text-ink-950 shadow-[0_0_60px_rgba(226,182,95,0.45)] transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-110 md:size-24">
                    <Play size={34} fill="currentColor" className="ml-1" />
                  </span>
                  <span className="type-wide text-sm font-extrabold uppercase tracking-[0.2em]"><T>Watch film</T></span>
                </span>
              </button>
            ) : (
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-6">
                <span className="grid size-10 place-items-center rounded-full bg-white/10 backdrop-blur">
                  <Clock size={18} />
                </span>
                <div>
                  <p className="font-bold"><T>Premiering soon on YouTube</T></p>
                  <p className="text-sm text-ink-300"><T>The film will play right here once it’s uploaded.</T></p>
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
}
