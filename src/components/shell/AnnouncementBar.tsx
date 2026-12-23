"use client";

import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import type { Announcement } from "@/content/announcements";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
};

const readDismissed = (key: string) => {
  try {
    return !!key && sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
};

/** Gold bar at the very top (PRD Changes v1.1, F5 / D2). Dismissed for the rest of the visit. */
export function AnnouncementBar({ announcement }: { announcement?: Announcement }) {
  const key = announcement ? `nq-ann-${announcement.id}` : "";
  const [closed, setClosed] = useState(false);
  const dismissedEarlier = useSyncExternalStore(
    subscribe,
    () => readDismissed(key),
    () => false,
  );
  const open = !closed && !dismissedEarlier;

  if (!announcement) return null;

  const dismiss = () => {
    setClosed(true);
    try {
      sessionStorage.setItem(key, "1");
    } catch {}
  };

  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={{ height: 0 }}
          animate={{ height: "auto" }}
          exit={{ height: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-50 overflow-hidden bg-gold text-ink-950"
          role="region"
          aria-label="Announcement"
          data-edit={`announcement/${announcement.id}`}
        >
          <div className="flex items-center justify-center gap-2 px-12 py-2.5 text-center text-[13px] font-semibold">
            <span>{announcement.message}</span>
            {announcement.href && (
              <Link href={announcement.href} className="group inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
                <span className="sr-only sm:not-sr-only">{announcement.linkLabel ?? "Learn more"}</span>
                <span className="grid size-[18px] place-items-center rounded-full bg-ink-950 text-gold transition-transform duration-500 ease-[var(--ease-soft)] group-hover:rotate-45">
                  <ArrowUpRight size={12} strokeWidth={2.5} />
                </span>
              </Link>
            )}
          </div>
          <button
            onClick={dismiss}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full transition hover:bg-ink-950/10"
          >
            <X size={15} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
