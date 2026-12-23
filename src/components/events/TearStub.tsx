"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useMedia, useReduceMotion } from "@/lib/useReduceMotion";
import { usePageState } from "@/lib/usePageState";

const RIP = 0.4; // how far (share of the stub's size) to pull before it tears off
const FRAY = 7; // px: how far the torn edge wanders from the perforation

type Edge = { stub: string; kept: string };

/**
 * A torn edge, as two clip-paths cut from one random line, so the stub and the ticket get
 * matching ragged edges. `across` is a vertical tear (stub on the right, wide screens);
 * otherwise the tear runs sideways (stub underneath, phones).
 */
function tearLine(across: boolean): Edge {
  const steps = across ? 16 : 26;
  const at = Array.from({ length: steps + 1 }, (_, i) => ({
    p: (i / steps) * 100,
    d: Math.round((i % 2 ? 0.55 : 0.2) * FRAY + Math.random() * 0.45 * FRAY), // zig-zag with some chance in it
  }));
  if (across)
    return {
      stub: `polygon(${at.map(({ p, d }) => `${d}px ${p}%`).join(", ")}, 100% 100%, 100% 0%)`,
      kept: `polygon(0% 0%, ${at.map(({ p, d }) => `calc(100% - ${FRAY - d}px) ${p}%`).join(", ")}, 0% 100%)`,
    };
  return {
    stub: `polygon(${at.map(({ p, d }) => `${p}% ${d}px`).join(", ")}, 100% 100%, 0% 100%)`,
    kept: `polygon(0% 0%, 100% 0%, ${at
      .slice()
      .reverse()
      .map(({ p, d }) => `${p}% calc(100% - ${FRAY - d}px)`)
      .join(", ")})`,
  };
}

/**
 * An event ticket whose stub you tear off to register (v1.33). Pull the stub sideways (to the
 * right; on phones the stub sits under the ticket and tears along its top edge): a short pull springs back, a full one
 * rips it along a ragged edge, it falls away, and the event's register sheet opens. A tap or
 * Enter tears it too. `main` is the rest of the ticket, a link to the event's page.
 * Events you can't register for get a plain stub that links to the page.
 */
export function TearableTicket({ href, title, canTear, main, stub, className }: { href: string; title: string; canTear: boolean; main: ReactNode; stub: ReactNode; className?: string }) {
  const router = useRouter();
  const reduce = useReduceMotion();
  const wide = useMedia("(min-width: 768px)");
  const box = useRef<HTMLButtonElement>(null);
  const dragged = useRef(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(() => Math.min(x.get() / (wide ? 30 : 45), wide ? 28 : 14)); // bends as it gives, then tumbles
  // Reset when the page is hidden, so Back shows the ticket whole again.
  const [edge, setEdge] = usePageState<Edge | null>(null);
  useEffect(() => {
    if (edge) return;
    x.set(0);
    y.set(0);
  }, [edge, x, y]);

  const spring = { type: "spring", stiffness: 420, damping: 30 } as const;
  const back = () => Promise.all([animate(x, 0, spring), animate(y, 0, spring)]);

  async function tear() {
    if (edge) return;
    setEdge(tearLine(wide));
    if (!reduce) {
      const el = box.current!;
      // A small jolt as the fibres give, then away and down.
      if (wide) {
        await animate(x, x.get() + 14, { duration: 0.09, ease: "easeOut" });
        await Promise.all([
          animate(x, el.offsetWidth * 1.9, { type: "spring", stiffness: 90, damping: 16 }),
          animate(y, 160, { duration: 0.7, ease: [0.5, 0, 0.85, 0.3], delay: 0.05 }),
        ]);
      } else {
        await animate(y, 10, { duration: 0.09, ease: "easeOut" });
        await Promise.all([
          animate(x, el.offsetWidth * 1.3, { type: "spring", stiffness: 90, damping: 16 }),
          animate(y, 180, { duration: 0.7, ease: [0.5, 0, 0.85, 0.3], delay: 0.05 }),
        ]);
      }
    }
    router.push(`${href}#register`);
  }

  const stubClass = "relative shrink-0 select-none md:w-[200px]";
  return (
    <div className={cn("group", className)}>
      <div className="flex flex-col drop-shadow-[0_30px_60px_rgba(0,0,0,0.45)] transition-transform duration-700 ease-[var(--ease-soft)] group-hover:-translate-y-1 md:flex-row">
        <div className="min-w-0 flex-1" style={{ clipPath: edge?.kept }}>
          {main}
        </div>
        {canTear ? (
          <motion.button
            ref={box}
            type="button"
            aria-label={`Tear the stub to register for ${title}`}
            // Sideways on every screen, so scrolling the page over a phone's stub never tears it.
            drag={edge ? false : "x"}
            dragConstraints={{ left: 0, right: 900 }}
            dragElastic={0}
            dragMomentum={false}
            style={{ x, y, rotate, transformOrigin: "0% 0%", clipPath: edge?.stub }}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={() => {
              const el = box.current!;
              if (x.get() > Math.min(el.offsetWidth * RIP, 140)) tear();
              else back();
              setTimeout(() => (dragged.current = false));
            }}
            onClick={() => !dragged.current && tear()}
            className={cn(stubClass, "z-[1] cursor-grab touch-pan-y text-left active:cursor-grabbing")}
          >
            {stub}
          </motion.button>
        ) : (
          <Link href={href} tabIndex={-1} aria-hidden className={stubClass}>
            {stub}
          </Link>
        )}
      </div>
    </div>
  );
}
