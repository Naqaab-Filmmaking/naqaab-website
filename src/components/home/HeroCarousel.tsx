"use client";

import { ArrowRight, BadgeCheck, Info, Play, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMedia, useReduceMotion } from "@/lib/useReduceMotion";
import { useCallback, useEffect, useRef, useState } from "react";
import { WatchlistButton } from "@/components/films/WatchlistButton";
import { SplashLink } from "@/components/motion/Splash";
import { EdgeArrow, GLIDE } from "@/components/ui/EdgeArrow";
import type { HeroSlide } from "@/content/slides";
import { cn } from "@/lib/cn";
import { usePageState } from "@/lib/usePageState";

const ease = [0.22, 1, 0.36, 1] as const;
const INTERVAL = 8000;

const STRIP = {
  enter: (d: number) => ({ x: `${d * 100}%` }),
  rest: { x: "0%" },
  leave: (d: number) => ({ x: `${d * -100}%` }),
};
const FADE = { enter: { opacity: 0 }, rest: { opacity: 1 }, leave: { opacity: 0 } };

/**
 * Prime Video–style hero carousel (PRD Changes v1.2).
 * Auto-advances every 8 s, pauses on hover or keyboard focus, supports arrows, dots,
 * swipe and ←/→ keys, and stays still for visitors who prefer reduced motion.
 */
export function HeroCarousel({ slides, memberName }: { slides: HeroSlide[]; memberName?: string }) {
  const reduce = useReduceMotion();
  const [i, setI] = useState(0);
  const [paused, setPaused] = usePageState(false);
  const [dir, setDir] = useState(1);
  const touchX = useRef<number | null>(null);
  const n = slides.length;

  const go = useCallback(
    (next: number, d = next > i ? 1 : -1) => {
      setDir(d);
      setI(((next % n) + n) % n);
    },
    [i, n],
  );

  useEffect(() => {
    if (reduce || paused || n < 2) return;
    const t = setTimeout(() => go(i + 1, 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, reduce, n, go]);

  const s = slides[i];
  const CtaLink = s.cta.href === "/movies" ? SplashLink : Link;
  const film = s.cta.href.match(/^\/movies\/([^/?#]+)/)?.[1]; // only film slides can be saved
  const first = memberName?.split(/\s+/)[0];
  const title = s.id === "welcome" && first ? `Welcome back, ${first}.` : s.title;

  return (
    <section
      id="hero"
      aria-roledescription="carousel"
      aria-label="Featured"
      className="relative -mt-[72px] h-[min(calc(100svh-8rem),880px)] min-h-[580px] md:h-[min(calc(100svh-2.5rem),880px)] md:min-h-[585px] overflow-hidden bg-ink-950"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(i + 1, 1);
        if (e.key === "ArrowLeft") go(i - 1, -1);
      }}
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      {/* Picture and text travel as one panel, edge to edge with the next, like frames on a strip. */}
      <AnimatePresence initial={false} custom={dir}>
        <motion.div
          key={s.id}
          data-edit={`slide/${s.id}`}
          custom={dir}
          variants={reduce ? FADE : STRIP}
          initial="enter"
          animate="rest"
          exit="leave"
          transition={GLIDE}
          className="absolute inset-0 overflow-hidden bg-ink-950"
        >
          <div className="grain absolute inset-0">
            <SlideArt slide={s} reduce={!!reduce} />
          </div>
          {/* Text sits below the picture on small screens and beside it on wide ones. The shade covers the
              text side almost fully, so words inside a photo or poster never show through. */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 from-25% via-ink-950/90 via-62% to-ink-950/10 xl:bg-gradient-to-r xl:from-15% xl:via-ink-950/95 xl:via-54% xl:to-transparent xl:to-74%" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />
          {/* Copy */}
          <div className="relative flex h-full items-end pb-20 pt-20 xl:items-center">
            <div
              className="w-full max-w-[760px] px-5 md:pl-[128px]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${n}: ${title}`}
            >
              <p className="mb-4 text-[13px] font-bold uppercase tracking-[0.16em] text-gold">{s.eyebrow}</p>
              <h1 className="type-wide display text-[clamp(2.4rem,min(7.2vw,11.5svh),6.4rem)]">{title}</h1>
              {s.meta && <p className="mt-4 text-base font-bold text-paper/95 md:text-lg">{s.meta}</p>}
              {s.status && (
                <p className={cn("mt-3 flex items-center gap-2 font-bold", s.status.tone === "green" ? "text-ok" : "text-gold")}>
                  <TrendingUp size={20} strokeWidth={2.4} /> {s.status.text}
                </p>
              )}
              <p className="mt-3 line-clamp-3 max-w-xl text-base leading-relaxed text-paper/85 md:line-clamp-2 md:text-lg">{s.synopsis}</p>
              <div className="mt-5 flex items-center gap-3">
                <CtaLink
                  href={s.cta.href}
                  className="press sheen inline-flex h-14 items-center gap-3 rounded-xl bg-paper pl-5 pr-6 text-lg font-bold text-ink-950 transition hover:bg-white md:h-16"
                >
                  {s.cta.icon === "play" ? <Play size={22} fill="currentColor" /> : <ArrowRight size={22} className="nudge" />}
                  {s.cta.label}
                </CtaLink>
                {film && <WatchlistButton slug={film} className="size-14 backdrop-blur md:size-16" />}
                {s.infoHref && (
                  <RoundAction href={s.infoHref} label="More details">
                    <Info size={24} />
                  </RoundAction>
                )}
              </div>
              {s.trust && (
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-paper/85">
                  <BadgeCheck size={18} className="text-gold" /> {s.trust}
                </p>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Keeps the top bar readable over posters */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-ink-950/90 from-35% to-transparent" />

      {/* Controls */}
      {n > 1 && (
        <>
          {/* Arrows show only when the cursor is at an edge. The left one sits beside the side rail. */}
          <EdgeArrow side="left" label="Previous slide" onClick={() => go(i - 1, -1)} className="inset-y-0 w-32 pl-[84px]" />
          <EdgeArrow side="right" label="Next slide" onClick={() => go(i + 1, 1)} className="inset-y-0 w-24" />
          <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 items-center" role="tablist" aria-label="Slides">
            {slides.map((sl, k) => (
              <button
                key={sl.id}
                role="tab"
                aria-selected={k === i}
                aria-label={`Go to slide ${k + 1}`}
                onClick={() => go(k)}
                className="group flex h-6 min-w-6 items-center justify-center"
              >
                {/* A 24px hit area (WCAG 2.5.8) around the small dot */}
                <span
                  className="relative h-2 overflow-hidden rounded-full bg-paper/30 transition-[width,background-color] duration-500 ease-[var(--ease-cinema)] group-hover:bg-paper/55"
                  style={{ width: k === i ? 28 : 8 }}
                >
                  {k === i && !reduce && !paused && (
                    <motion.span
                      key={`${sl.id}-${i}`}
                      className="absolute inset-0 origin-left bg-paper"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: INTERVAL / 1000, ease: "linear" }}
                    />
                  )}
                  {k === i && (reduce || paused) && <span className="absolute inset-0 bg-paper" />}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      {s.badge && (
        <span className="absolute bottom-7 right-6 rounded bg-ink-700/80 px-2 py-1 text-xs font-bold uppercase tracking-wider text-paper backdrop-blur md:right-14">
          {s.badge}
        </span>
      )}
    </section>
  );
}

function SlideArt({ slide, reduce }: { slide: HeroSlide; reduce: boolean }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const wide = useMedia("(min-width: 768px)"); // phones keep the still art and skip a 600 KB video
  if (slide.keyArt) {
    const k = slide.keyArt;
    return (
      <>
        {/* Warm stage light behind a designed title card (no poster for this film yet). */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_80%_at_78%_45%,rgba(226,182,95,0.28),transparent_65%)]" />
        <Image src="/media/brand/mask.png" alt="" width={900} height={900} className="absolute -right-[8%] top-1/2 w-[70vw] max-w-[900px] -translate-y-1/2 opacity-[0.06] xl:hidden" />
        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 30, rotate: reduce ? 0 : 2 }}
          animate={{ opacity: 1, y: 0, rotate: 0 }}
          transition={{ duration: 1.1, ease, delay: 0.15 }}
          className="absolute bottom-[30%] right-[7%] top-[13%] hidden aspect-[1/1.414] overflow-hidden rounded-2xl bg-gradient-to-br from-[#2a2117] via-ink-850 to-ink-950 shadow-[0_40px_120px_rgba(0,0,0,0.7)] ring-1 ring-gold/25 xl:flex xl:flex-col xl:justify-end xl:p-8"
        >
          <Image src="/media/brand/mask.png" alt="" width={420} height={420} className="absolute -right-16 -top-10 opacity-[0.12]" />
          <div className="absolute inset-x-0 top-0 h-1/2 bg-[radial-gradient(70%_60%_at_30%_0%,rgba(226,182,95,0.22),transparent)]" />
          <span className="relative mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-gold">{k.kicker}</span>
          <span className="type-wide display relative text-[clamp(1.5rem,2.1vw,2.3rem)] leading-[0.95]">{k.title}</span>
          {k.line && <span className="relative mt-4 max-w-[16rem] text-sm font-semibold text-paper/75">{k.line}</span>}
        </motion.div>
      </>
    );
  }
  if (slide.poster && !slide.art) {
    return (
      <>
        <Image src={slide.poster} alt="" fill sizes="100vw" className="scale-125 object-cover opacity-40 blur-3xl" priority />
        <div className="absolute right-[6%] top-[calc(50%+4px)] hidden aspect-[1/1.414] w-[min(28vw,calc((min(100svh,880px)-240px)/1.414))] -translate-y-1/2 overflow-hidden rounded-2xl shadow-[0_40px_120px_rgba(0,0,0,0.7)] ring-1 ring-white/10 xl:block">
          <Image src={slide.poster} alt="" fill sizes="40vw" className="object-cover" priority />
        </div>
        <div className="absolute inset-0 xl:hidden">
          <Image src={slide.poster} alt="" fill sizes="100vw" className="object-cover object-top opacity-70" />
        </div>
      </>
    );
  }
  return (
    <>
      {slide.art && <Image src={slide.art} alt="" fill sizes="100vw" priority className="object-cover object-[65%_45%]" />}
      {slide.video && wide && !reduce && !videoFailed && (
        <video
          className="absolute inset-0 h-full w-full object-cover object-[65%_45%]"
          autoPlay
          muted
          playsInline
          preload="auto"
          onError={() => setVideoFailed(true)}
        >
          <source src={slide.video.webm} type="video/webm" />
          <source src={slide.video.mp4} type="video/mp4" />
        </video>
      )}
    </>
  );
}

function RoundAction({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="press grid size-14 place-items-center rounded-full bg-ink-600/70 text-paper backdrop-blur transition hover:bg-ink-500 md:size-16"
    >
      {children}
    </Link>
  );
}
