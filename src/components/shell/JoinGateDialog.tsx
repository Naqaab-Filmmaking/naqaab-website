"use client";

import { ArrowRight, LogIn, Star, MessageSquareQuote, Trophy, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { T } from "@/components/T";

const noop = () => () => {};

/** "Join Naqaab to access the community" (PRD Changes v1.8): shown when a guest pushes into NQ Picks. */
export function JoinGateDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    addEventListener("keydown", onKey);
    addEventListener("popstate", onClose); // Back and forward
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("popstate", onClose);
    };
  }, [open, onClose]);

  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] grid place-items-center bg-ink-950/75 p-5 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gate-title"
            initial={{ opacity: 0, y: 40, scale: 0.9, rotateX: 12 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 300, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-gold/25 bg-ink-850 p-7 text-center shadow-[0_40px_120px_rgba(0,0,0,0.7)] [perspective:800px]"
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(226,182,95,0.25),transparent)]" />
            <button onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-white/8 text-ink-300 hover:text-paper">
              <X size={18} />
            </button>
            <motion.div
              initial={{ scale: 0.6, rotate: -12 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 12, delay: 0.08 }}
              className="relative mx-auto grid size-20 place-items-center rounded-full bg-ink-950 ring-2 ring-gold/60"
            >
              <Image src="/media/brand/mask.png" alt="" width={52} height={52} />
            </motion.div>
            <p className="relative mt-5 text-[13px] font-bold uppercase tracking-[0.18em] text-gold"><T>NQ Picks · Members only</T></p>
            <h2 id="gate-title" className="type-wide relative mt-2 text-[1.7rem] font-black leading-tight">
              <T>Join Naqaab to access the community.</T>
            </h2>
            <ul className="relative mx-auto mt-5 max-w-xs space-y-2.5 text-left text-sm text-ink-300">
              {[
                [Star, "Rate films in masks"],
                [MessageSquareQuote, "Write spoiler-safe reviews"],
                [Trophy, "Vote the Weekly Pick"],
              ].map(([Icon, t], i) => {
                const I = Icon as typeof Star;
                return (
                  <motion.li key={t as string} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }} className="flex items-center gap-3">
                    <span className="grid size-8 place-items-center rounded-full bg-gold/12 text-gold">
                      <I size={15} />
                    </span>
                    {t as string}
                  </motion.li>
                );
              })}
            </ul>
            <div className="relative mt-7 grid gap-2.5">
              <Link href="/join" onClick={onClose} className="press sheen group inline-flex items-center justify-center gap-2 rounded-xl bg-gold py-3.5 font-bold text-ink-950 transition hover:bg-gold-soft">
                <T>Join Naqaab</T> <ArrowRight size={18} className="nudge" />
              </Link>
              <Link href="/login" onClick={onClose} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/12 py-3 text-sm font-semibold text-ink-300 hover:text-paper">
                <LogIn size={16} /> <T>I’m a member · Log in</T>
              </Link>
            </div>
            <p className="relative mt-4 text-xs text-ink-400"><T>Membership opens through Naqaab recruitments.</T></p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
