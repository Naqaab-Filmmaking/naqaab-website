"use client";

import { animate, useMotionValue, useMotionValueEvent } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { EdgeArrow, GLIDE } from "./EdgeArrow";

/** Sideways-scrolling row. Edge arrows exist only in a direction that still has something to show. */
export function ScrollRow({ children }: { children: ReactNode }) {
  const reduce = useReduceMotion();
  const row = useRef<HTMLDivElement>(null);
  const goal = useRef(0); // where the current glide ends, so quick presses add up
  const at = useMotionValue(0);
  const [more, setMore] = useState({ left: false, right: false });

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const update = () => {
      const left = el.scrollLeft > 8;
      const right = el.scrollLeft < el.scrollWidth - el.clientWidth - 8;
      setMore((m) => (m.left === left && m.right === right ? m : { left, right }));
    };
    const size = new ResizeObserver(update); // also reports once at the start
    size.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    return () => {
      size.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  const snap = (on: boolean) => row.current && (row.current.style.scrollSnapType = on ? "" : "none");
  useMotionValueEvent(at, "change", (v) => {
    if (row.current && at.isAnimating()) row.current.scrollLeft = v;
  });

  /** Glides by one screenful and lands on the start of a film. */
  const move = (d: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const gliding = at.isAnimating();
    const from = gliding ? goal.current : el.scrollLeft;
    const view = el.clientWidth;
    const films = [...el.children] as HTMLElement[];
    const next =
      d > 0
        ? films.find((f) => f.offsetLeft > from + 1 && f.offsetLeft + f.offsetWidth > from + view + 1)
        : films.find((f) => f.offsetLeft >= from - view);
    goal.current = Math.max(0, Math.min(next?.offsetLeft ?? from + d * view, el.scrollWidth - view));
    if (!gliding) at.jump(el.scrollLeft);
    snap(false); // snapping would fight the glide
    animate(at, goal.current, { ...(reduce ? { duration: 0 } : GLIDE), onComplete: () => snap(true) });
  };

  /** The visitor scrolls by hand: hand over at once. */
  const letGo = () => {
    if (!at.isAnimating()) return;
    at.stop();
    snap(true);
  };

  return (
    <div className="relative -my-4">
      <div ref={row} onWheel={letGo} onTouchStart={letGo} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto py-4 pr-10">
        {children}
      </div>
      {more.left && <EdgeArrow side="left" label="Scroll back" onClick={() => move(-1)} className="inset-y-4 w-16 bg-gradient-to-r from-ink-950/90 to-transparent" />}
      {more.right && <EdgeArrow side="right" label="Scroll for more" onClick={() => move(1)} className="inset-y-4 w-16 bg-gradient-to-l from-ink-950/90 to-transparent" />}
    </div>
  );
}
