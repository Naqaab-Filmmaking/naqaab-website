"use client";

import { motion } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DriftWall } from "./DriftWall";

const posters = ["blur", "stay", "countdown", "fareb-ishq", "punched-in", "con-artist", "maal-practice"].map((p) => `/media/posters/${p}.jpg`);
const photos = [5, 8, 1, 6, 10, 3, 9].map((n) => `/media/photos/screening-${n}.jpg`);

/** Full-screen wall of our films with one pane of glass in front. Used where members sign in and set up. */
export function WallStage({ children, wide }: { children: ReactNode; wide?: boolean }) {
  const reduce = useReduceMotion();
  return (
    <main className="relative isolate -mt-[72px] grid min-h-dvh place-items-center overflow-clip px-4 pb-28 pt-28 md:pb-16 md:pl-[112px] md:pr-12">
      <div className="absolute inset-0 -z-10">
        <DriftWall sets={[posters, photos]} />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-ink-950),transparent_22%,transparent_70%,var(--color-ink-950)),radial-gradient(closest-side,rgba(8,7,6,0.3),transparent)]" />
      </div>
      {/* Waits for the page's own fade: glass cannot blur what is behind it while a parent is fading. */}
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", visualDuration: 0.8, bounce: 0.18, delay: 0.65 }}
        className={cn(
          "w-full rounded-[28px] border border-white/20 bg-ink-950/45 p-6 shadow-[0_40px_120px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-xl backdrop-saturate-150 sm:p-10",
          wide ? "max-w-4xl" : "max-w-md",
        )}
      >
        {children}
      </motion.div>
    </main>
  );
}
