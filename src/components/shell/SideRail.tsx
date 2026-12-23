"use client";

import { Clapperboard, House, Images, Ticket, Users, UsersRound, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll, useSpring, useTransform, useVelocity, type MotionValue } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useEffect, useState } from "react";
import { railItems, type RailItem, type SectionId } from "@/lib/sections";
import { scrollToSection } from "@/components/motion/SmoothScroll";
import { T } from "@/components/T";

const ICONS: Partial<Record<SectionId, LucideIcon>> = {
  hero: House,
  productions: Clapperboard,
  collective: Users,
  events: Ticket,
  gallery: Images,
  team: UsersRound,
};

/** Pages that belong to an item. On any other page the disc fades out. */
const PAGES: [string, SectionId][] = [
  ["/movies", "productions"],
  ["/events", "events"],
  ["/members", "team"],
];

// Geometry (px). The rail's centre line is x = 48, shared with the logo.
const W = 64;
const PITCH = 54; // distance between item centres
const DOT = 40; // gold disc
const PAD = 5;
const HOLES = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="5" height="13.5"><rect y="3" width="5" height="7.5" rx="1.6" fill="#080706"/></svg>')}")`; // four to a frame, like real film

const centre = (i: number) => PAD + PITCH / 2 + i * PITCH;

const inOrder = (sections: SectionId[]) => sections.flatMap((s) => railItems.find((i) => i.section === s) ?? []);

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/**
 * Side rail: a strip of film, one frame per item, with the current one on a gold disc that slides inside it.
 * The film runs through as the page scrolls.
 * On Home the disc follows the scroll: it rests on an icon while its section is
 * on screen and glides to the next as the sections change. On other pages it glides to the matching item.
 */
export function SideRail({ sections }: { sections: SectionId[] }) {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const reduce = useReduceMotion();
  const items = inOrder(sections);
  const page = PAGES.find(([path]) => pathname.startsWith(path))?.[1];
  const pageIndex = items.findIndex((i) => i.id === page);
  const [scrolled, setScrolled] = useState(0);
  const index = onHome ? scrolled : pageIndex;
  const open = index >= 0;

  const spring = reduce ? { stiffness: 2000, damping: 200 } : { stiffness: 130, damping: 22, mass: 0.8 };
  const y = useSpring(centre(0), spring);
  const shown = useSpring(open ? 1 : 0, spring);
  const top = useTransform(y, (v) => v - DOT / 2);
  // The disc stretches a little along its path, like something soft, and is round again at rest.
  const speed = useVelocity(y);
  const scaleY = useTransform([shown, speed], ([on, v]: number[]) => (0.4 + 0.6 * on) * (1 + Math.min(0.22, Math.abs(v) / 1600)));
  const scaleX = useTransform([shown, speed], ([on, v]: number[]) => (0.4 + 0.6 * on) * (1 - Math.min(0.14, Math.abs(v) / 2500)));
  const { scrollY } = useScroll();
  const film = useTransform(scrollY, (v) => `0px ${reduce ? 0 : -v * 0.12}px`);

  useEffect(() => shown.set(open ? 1 : 0), [open, shown]);

  useEffect(() => {
    if (!onHome) {
      if (pageIndex >= 0) y.set(centre(pageIndex));
      return;
    }
    const ids = inOrder(sections).map((i) => i.section);
    let rest: ReturnType<typeof setTimeout> | undefined;
    const follow = () => {
      const line = innerHeight * 0.5;
      const travel = innerHeight * 0.2;
      // Each section after the first adds one step as its top passes the middle of the screen.
      let at = 0;
      for (const id of ids.slice(1)) {
        const el = document.getElementById(id);
        if (el) at += smooth((line + travel - el.getBoundingClientRect().top) / (2 * travel));
      }
      y.set(centre(reduce ? Math.round(at) : at));
      setScrolled(Math.round(at));
      clearTimeout(rest);
      rest = setTimeout(() => y.set(centre(Math.round(at))), 140); // scrolling stopped: settle on an icon
    };
    follow();
    addEventListener("scroll", follow, { passive: true });
    addEventListener("resize", follow);
    return () => {
      clearTimeout(rest);
      removeEventListener("scroll", follow);
      removeEventListener("resize", follow);
    };
  }, [onHome, pageIndex, sections, reduce, y]);

  const height = PAD * 2 + items.length * PITCH;

  return (
    <nav aria-label="Sections" className="fixed left-4 top-1/2 z-40 hidden -translate-y-1/2 md:block" style={{ width: W, height }}>
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className="relative h-full w-full rounded-[18px] bg-ink-700 shadow-[0_12px_24px_rgba(0,0,0,0.4)] ring-1 ring-white/10"
      >
        {["left-[4px]", "right-[4px]"].map((side) => (
          <motion.span key={side} aria-hidden className={`absolute inset-y-3 w-[5px] ${side}`} style={{ backgroundImage: HOLES, backgroundPosition: film }} />
        ))}
        {items.slice(1).map((item, i) => (
          <span key={item.id} aria-hidden className="absolute inset-x-[14px] h-px bg-ink-950/60" style={{ top: PAD + (i + 1) * PITCH }} />
        ))}
        <motion.div
          aria-hidden
          className="absolute top-0 rounded-full bg-gradient-to-b from-gold-soft to-gold"
          style={{ width: DOT, height: DOT, left: (W - DOT) / 2, y: top, opacity: shown, scaleX, scaleY }}
        />

        {items.map((item, i) => (
          <Item key={item.id} item={item} at={centre(i)} y={y} shown={shown} current={i === index} onHome={onHome} />
        ))}
      </motion.div>
    </nav>
  );
}

function Item({ item, at, y, shown, current, onHome }: { item: RailItem; at: number; y: MotionValue<number>; shown: MotionValue<number>; current: boolean; onHome: boolean }) {
  const reduce = useReduceMotion();
  const [hover, setHover] = useState(false);
  const Icon = ICONS[item.id] ?? House;
  // 1 when the disc is right behind this icon, 0 once it has left.
  const near = useTransform([y, shown], ([disc, on]: number[]) => Math.max(0, 1 - Math.abs(disc - at) / (DOT * 0.6)) * on);
  const color = useTransform(near, [0, 0.6], ["#b5ada3", "#080706"]);
  const scale = useTransform(near, [0, 1], [1, 1.14]);

  return (
    <Link
      href={item.href}
      onClick={(e) => {
        if (onHome && scrollToSection(item.section)) e.preventDefault();
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      aria-current={current ? "true" : undefined}
      aria-label={item.label}
      className="group absolute grid size-11 place-items-center rounded-full"
      style={{ top: at - 22, left: W / 2 - 22 }}
    >
      <motion.span className="grid place-items-center" style={{ color, scale }}>
        {/* A small happy wiggle when this becomes the current item. */}
        <motion.span initial={false} animate={{ rotate: current && !reduce ? [0, -16, 12, -6, 0] : 0 }} transition={{ duration: 0.7, delay: current ? 0.15 : 0 }}>
          <Icon size={19} strokeWidth={1.9} className="transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-125 group-active:scale-90" />
        </motion.span>
      </motion.span>
      <AnimatePresence>
        {hover && (
          <motion.span
            initial={{ opacity: 0, x: -8, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -6, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            className="pointer-events-none absolute left-[70px] whitespace-nowrap rounded-full border border-white/10 bg-ink-850/95 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-paper shadow-lg backdrop-blur-xl"
          >
            <T>{item.label}</T>
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );
}
