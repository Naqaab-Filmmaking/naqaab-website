"use client";

import { Check, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useState } from "react";
import { toggleSaved, useWatchlist } from "@/lib/watchlist";
import { cn } from "@/lib/cn";

const SPARKS = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

export function WatchlistButton({ slug, showLabel, className }: { slug: string; showLabel?: boolean; className?: string }) {
  const reduce = useReduceMotion();
  const [saves, setSaves] = useState(0); // each save sends out its own sparks
  const saved = !!useWatchlist()?.includes(slug);
  const label = saved ? "Remove from watchlist" : "Add to watchlist";
  const Icon = saved ? Check : Plus;
  return (
    <button
      type="button"
      onClick={() => {
        if (!saved) setSaves(saves + 1);
        toggleSaved(slug);
      }}
      aria-label={showLabel ? undefined : label}
      title={showLabel ? undefined : label}
      className={cn("press flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink-600/70 hover:bg-ink-500", saved ? "text-gold" : "text-paper", className)}
    >
      <span className="relative grid size-6 place-items-center">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={String(saved)}
            initial={reduce ? false : { scale: 0.2, rotate: -70, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 0.2, opacity: 0, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 380, damping: 16 }}
          >
            <Icon size={24} />
          </motion.span>
        </AnimatePresence>
        {saves > 0 &&
          !reduce &&
          SPARKS.map((a) => (
            <motion.span
              key={`${saves}-${a}`}
              aria-hidden
              initial={{ x: 0, y: 0, scale: 1 }}
              animate={{ x: Math.cos(a) * 34, y: Math.sin(a) * 34, scale: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute left-1/2 top-1/2 -ml-[3px] -mt-[3px] size-1.5 rounded-full bg-gold"
            />
          ))}
      </span>
      {showLabel && label}
    </button>
  );
}
