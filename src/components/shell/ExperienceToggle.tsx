"use client";

import { VenetianMask } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useEffect, useRef, useState } from "react";
import { JoinGateDialog } from "./JoinGateDialog";
import { T } from "@/components/T";

/**
 * Naqaab ⇄ NQ Picks switch (PRD Changes v1.8), shaped like a date pill: a big knob on one
 * side, a two-line label on the other. The knob can be dragged or tapped.
 *
 * "Haptic" feel: members slide it with light resistance. For guests the push toward Picks
 * meets a heavy reverse force: the knob gives a few pixels on an exponential curve, the
 * phone ticks (navigator.vibrate where supported), and on release it snaps back with a
 * bounce, the pill shakes, and the "Join Naqaab" dialog opens.
 */
const PAD = 4;
const KNOB = 36;

const buzz = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {}
};

export function ExperienceToggle({ pathname, member }: { pathname: string; member: boolean }) {
  const router = useRouter();
  const reduce = useReduceMotion();
  const picks = pathname.startsWith("/picks");
  const track = useRef<HTMLButtonElement>(null);
  const [travel, setTravel] = useState(132);
  const [gate, setGate] = useState(false);
  const x = useMotionValue(picks ? travel : 0);
  const shake = useMotionValue(0);
  const drag = useRef<{ startX: number; base: number; moved: boolean; ticks: number } | null>(null);

  // Measure travel from the rendered width (the pill is narrower on phones).
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTravel(el.clientWidth - PAD * 2 - KNOB));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Follow the route (e.g. arriving on /picks from another link).
  useEffect(() => {
    if (!drag.current) animate(x, picks ? travel : 0, { type: "spring", stiffness: 380, damping: 30 });
  }, [picks, travel, x]);

  const progress = useTransform(x, [0, travel], [0, 1], { clamp: true });
  const knobBg = useTransform(progress, [0, 1], ["#080706", "#e2b65f"]);
  const leftLabel = useTransform(progress, [0.35, 0.75], [0, 1]); // "NQ Picks" (shown when knob is right)
  const rightLabel = useTransform(progress, [0.25, 0.65], [1, 0]); // "Naqaab" (shown when knob is left)
  const strain = useTransform(x, [0, 34], ["rgba(255,255,255,0.12)", "rgba(216,67,47,0.65)"]);

  function reject() {
    buzz([25, 40, 25]);
    animate(x, 0, { type: "spring", stiffness: 900, damping: 11, mass: 0.7 });
    if (!reduce) animate(shake, [0, -7, 6, -4, 3, -1, 0], { duration: 0.45 });
    setTimeout(() => setGate(true), reduce ? 0 : 220);
  }

  function commit(toPicks: boolean) {
    if (toPicks && !member) return reject();
    buzz(12);
    animate(x, toPicks ? travel : 0, { type: "spring", stiffness: 420, damping: 32 });
    if (toPicks !== picks) router.push(toPicks ? "/picks" : "/");
  }

  function tap() {
    const toPicks = !picks;
    if (toPicks && !member) {
      // A visible "push" that the toggle refuses.
      animate(x, 26, { duration: 0.12, ease: "easeOut" }).then(reject);
      return;
    }
    commit(toPicks);
  }

  return (
    <>
      <motion.button
        ref={track}
        type="button"
        role="switch"
        aria-checked={picks}
        aria-label={picks ? "NQ Picks. Switch to Naqaab" : member ? "Naqaab. Switch to NQ Picks" : "Naqaab. NQ Picks is for members"}
        style={{ x: shake, borderColor: picks || member ? "rgba(255,255,255,0.12)" : strain }}
        className="relative h-11 w-[168px] touch-none select-none rounded-full border bg-white/[0.07] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl sm:w-[196px]"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { startX: e.clientX, base: picks ? travel : 0, moved: false, ticks: 0 };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.startX;
          if (Math.abs(dx) > 4) d.moved = true;
          let next = d.base + dx;
          if (!picks && !member && dx > 0) {
            // Heavy reverse force: approaches ~34px however far you pull.
            next = 34 * (1 - Math.exp(-dx / 70));
            const tick = Math.floor(next / 7);
            if (tick > d.ticks) {
              d.ticks = tick;
              buzz(6 + tick * 2);
            }
          } else {
            // Light rubber band past the ends.
            if (next < 0) next = next * 0.25;
            if (next > travel) next = travel + (next - travel) * 0.25;
          }
          x.set(next);
        }}
        onPointerUp={() => {
          const d = drag.current;
          drag.current = null;
          if (!d) return;
          if (!d.moved) return tap();
          if (!picks && !member && x.get() > 2) return reject();
          commit(x.get() > travel / 2);
        }}
        onPointerCancel={() => {
          drag.current = null;
          animate(x, picks ? travel : 0, { type: "spring", stiffness: 420, damping: 32 });
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            tap();
          }
          if (e.key === "ArrowRight" && !picks) tap();
          if (e.key === "ArrowLeft" && picks) tap();
        }}
      >
        {/* Two-line labels, crossfading as the knob passes */}
        <motion.span style={{ opacity: rightLabel }} className="pointer-events-none absolute inset-y-0 right-4 flex flex-col items-end justify-center text-right leading-none sm:right-5">
          <span className="text-[14px] font-bold text-paper"><T>Naqaab,</T></span>
          <span className="mt-1 text-[11px] font-medium text-ink-300"><T>{member ? "slide for Picks" : "Picks: members"}</T></span>
        </motion.span>
        <motion.span style={{ opacity: leftLabel }} className="pointer-events-none absolute inset-y-0 left-4 flex flex-col items-start justify-center leading-none sm:left-5">
          <span className="text-[14px] font-bold text-gold"><T>NQ Picks,</T></span>
          <span className="mt-1 text-[11px] font-medium text-ink-300"><T>film room</T></span>
        </motion.span>

        {/* Knob */}
        <motion.span
          style={{ x, backgroundColor: knobBg, width: KNOB, height: KNOB, top: PAD - 1, left: PAD - 1 }}
          whileTap={{ scale: 0.92 }}
          className="absolute grid cursor-grab place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,0.45)] ring-1 ring-white/15 active:cursor-grabbing"
        >
          {picks ? <VenetianMask size={18} className="text-ink-950" /> : <Image src="/media/brand/mask.png" alt="" width={24} height={24} draggable={false} />}
        </motion.span>
      </motion.button>
      <JoinGateDialog open={gate} onClose={() => setGate(false)} />
    </>
  );
}
