"use client";

import { BadgeCheck, Info, Play } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { WatchlistButton } from "./WatchlistButton";
import { T } from "@/components/T";
import { usePageState } from "@/lib/usePageState";

const REST = 170; // ms the cursor rests on a poster before it grows
const GROW = 1.45;
const SHAPE = 9 / 16; // thumbnail height / width
const PANEL = 250; // the tallest the details under the thumbnail get, used to keep the card on screen
const EDGE = 12;
const TOP = 84; // clear of the top bar

/** What the grown card says. A line is left out when the film doesn't have that detail. */
export type HoverInfo = { title: string; origin: string; facts: string[]; format?: string; directors?: string; brief: string; playable: boolean };

type Props = { slug: string; info: HoverInfo; art: ReactNode; className: string; children: ReactNode };
type Box = { left: number; top: number; width: number; x: number; y: number; scale: number };

/** The grown card's place on the page, and the transform that puts it back on the thumbnail. */
function grow(r: DOMRect): Box {
  const screen = document.documentElement.clientWidth;
  const tallest = (innerHeight - TOP - EDGE - PANEL) / SHAPE; // widest card that still fits the screen's height
  const width = Math.min(Math.max(300, Math.min(r.width * GROW, 480, tallest)), screen - 2 * EDGE);
  const height = width * SHAPE + PANEL;
  const fit = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
  const left = fit(r.left + (r.width - width) / 2, EDGE, screen - width - EDGE);
  const top = fit(r.top + (r.height - height) / 2, TOP, innerHeight - height - EDGE);
  return { left: left + scrollX, top: top + scrollY, width, x: r.left - left, y: r.top - top, scale: r.width / width };
}

/** One gentle curve for the whole card: quick to start, long soft landing, no bounce. */
const EASE = [0.22, 1, 0.36, 1] as const;
const GROWING = { duration: 0.48, ease: EASE };
const SHRINKING = { duration: 0.3, ease: [0.4, 0, 0.2, 1] as const };

const round = "press grid size-12 shrink-0 place-items-center rounded-full bg-ink-600/70 text-paper hover:bg-ink-500";

/**
 * A thumbnail that grows out of its own place on hover and shows the film's details.
 * The grown copy is drawn on <body> because the rows clip whatever leaves them; it starts exactly
 * on the thumbnail, which hides meanwhile, so it reads as one picture. Touch and keyboard go
 * straight to the film page, which has the same actions.
 */
export function FilmHover({ slug, info, art, className, children }: Props) {
  const reduce = useReduceMotion();
  const link = useRef<HTMLAnchorElement>(null);
  const [stage, setStage] = usePageState<"idle" | "waiting" | "open">("idle");
  const [box, setBox] = usePageState<Box | null>(null);
  const href = `/movies/${slug}`;

  useEffect(() => {
    if (stage === "idle") return;
    const off = new AbortController();
    const on = { signal: off.signal, passive: true, capture: true };
    const close = () => setStage("idle");

    if (stage === "open") {
      addEventListener("scroll", (e) => e.target !== document && close(), on); // the row moved; the page may scroll, the card goes with it
      addEventListener("resize", close, on);
      addEventListener("pointermove", (e) => !(e.target as Element).closest?.("[data-film-card]") && close(), on);
      addEventListener("keydown", (e) => e.key === "Escape" && close(), on);
      return () => off.abort();
    }

    let timer = 0;
    const wait = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!link.current) return;
        setBox(grow(link.current.getBoundingClientRect()));
        setStage("open");
      }, REST);
    };
    wait();
    addEventListener("scroll", wait, on); // don't grow while the page or row is still moving
    return () => {
      clearTimeout(timer);
      off.abort();
    };
  }, [stage, setStage, setBox]);

  /** The thumbnail is hidden exactly as long as its grown copy exists. The delay means a slow computer never shows a gap. */
  const standIn = useCallback((card: HTMLDivElement | null) => {
    const thumb = link.current;
    if (!card || !thumb) return;
    thumb.style.transition = "opacity 0s 250ms";
    thumb.style.opacity = "0";
    return () => {
      thumb.style.transition = thumb.style.opacity = "";
    };
  }, []);

  const small = box && (reduce ? { opacity: 0 } : { x: box.x, y: box.y, scale: box.scale });
  const large = reduce ? { opacity: 1 } : { x: 0, y: 0, scale: 1 };
  const fade = { initial: { opacity: 0 }, animate: { opacity: 1, transition: { duration: 0.4 } }, exit: { opacity: 0, transition: { duration: 0.2 } } };

  return (
    <>
      <Link
        ref={link}
        href={href}
        data-edit={`film/${slug}`}
        className={className}
        // Real movement only: a card closed with Escape must not reopen under a still cursor.
        onPointerMove={(e) => e.pointerType === "mouse" && (e.movementX || e.movementY) && setStage((s) => (s === "idle" ? "waiting" : s))}
        onPointerLeave={() => setStage((s) => (s === "waiting" ? "idle" : s))}
      >
        {children}
      </Link>
      {box &&
        createPortal(
          <AnimatePresence>
            {stage === "open" && (
              <motion.div
                data-film-card
                data-edit={`film/${slug}`}
                initial={small!}
                animate={large}
                exit={{ ...small!, pointerEvents: "none", transition: SHRINKING }}
                transition={GROWING}
                style={{ left: box.left, top: box.top, width: box.width, originX: 0, originY: 0, willChange: "transform" }}
                className="absolute z-[39]"
              >
                <motion.div {...fade} className="absolute inset-0 rounded-xl shadow-[0_30px_80px_rgba(0,0,0,0.85)]" />
                <div ref={reduce ? undefined : standIn} className="relative aspect-video overflow-hidden rounded-t-xl bg-ink-800">
                  <Link href={href} tabIndex={-1} aria-hidden className="absolute inset-0">
                    {art}
                  </Link>
                  {/* Melts the picture into the details, so the two read as one card. */}
                  <motion.span {...fade} className="pointer-events-none absolute inset-x-0 -bottom-px h-1/5 bg-gradient-to-t from-ink-900 to-transparent" />
                </div>
                <motion.div
                  initial={{ opacity: 0, y: reduce ? 0 : -10 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.42, ease: EASE, delay: 0.1 } }}
                  exit={{ opacity: 0, transition: { duration: 0.14 } }}
                  className="relative -mt-px rounded-b-xl bg-ink-900 px-5 pb-5 pt-1"
                >
                  <p className="truncate text-xl font-extrabold leading-tight tracking-tight">{info.title}</p>
                  <p className="mt-1.5 flex items-center gap-1.5 text-sm font-medium text-paper/85">
                    <BadgeCheck size={15} className="shrink-0 text-gold" /> {info.origin}
                  </p>
                  <div className="mt-3 flex items-center gap-2.5">
                    <Link href={info.playable ? `${href}#play` : href} className="press flex h-12 flex-1 items-center justify-center gap-2.5 rounded-lg bg-paper text-base font-bold text-ink-950 hover:bg-white">
                      {info.playable ? (
                        <>
                          <Play size={18} fill="currentColor" /> <T>Play</T>
                        </>
                      ) : (
                        <T>View film</T>
                      )}
                    </Link>
                    <Link href={href} aria-label="More info" title="More info" className={round}>
                      <Info size={22} />
                    </Link>
                    <WatchlistButton slug={slug} className="size-12" />
                  </div>
                  <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold text-ink-400">
                    {info.format && <span className="rounded bg-white/12 px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-paper">{info.format}</span>}
                    {info.facts.map((fact) => (
                      <span key={fact}>{fact}</span>
                    ))}
                  </p>
                  {info.directors && (
                    <p className="mt-2 truncate text-sm text-ink-400">
                      <T>Directed by</T> <span className="font-semibold text-paper/90">{info.directors}</span>
                    </p>
                  )}
                  <p className="mt-2 line-clamp-3 text-sm font-medium leading-snug text-paper/90">{info.brief}</p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
