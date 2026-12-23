"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { T } from "@/components/T";

export type Tone = "base" | "alt" | "paper";

const TONE: Record<Tone, string> = {
  base: "text-paper", // see-through: the starfield shows
  alt: "bg-stage/80 text-paper",
  paper: "bg-paper text-ink-950",
};

/**
 * Every Home section uses this shell (v1.5): the same vertical rhythm, a surface tone
 * that alternates down the page, and no numbers or divider rules.
 */
export function Section({
  id,
  tone = "base",
  className,
  children,
}: {
  id: string;
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} data-tone={tone} className={cn("section relative overflow-x-clip", TONE[tone], className)}>
      {children}
    </section>
  );
}

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Section heading (v1.7): a small coloured eyebrow, a short headline, and the explanation
 * as a normal grey line underneath (the v1.5 one-sentence two-tone headline ran to three lines).
 * The block rises as it enters.
 */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  aside,
  tone = "base",
  align = "left",
}: {
  eyebrow: string;
  title: ReactNode;
  sub?: ReactNode;
  aside?: ReactNode;
  tone?: Tone;
  align?: "left" | "center";
}) {
  const reduce = useReduceMotion();
  const from = { opacity: 0, y: reduce ? 0 : 28 };
  const to = { opacity: 1, y: 0 };
  const paper = tone === "paper";
  return (
    <header
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
      )}
      style={{ marginBottom: "var(--head-gap)" }}
    >
      <div className={cn("max-w-4xl", align === "center" && "mx-auto")}>
        {/* One trigger for the whole block, fired as soon as it enters, so no empty gap waits for text. */}
        <motion.div initial="from" whileInView="to" viewport={{ once: true, amount: 0.15 }} transition={{ staggerChildren: 0.08 }}>
          <motion.p
            variants={{ from, to }}
            transition={{ duration: 0.7, ease }}
            className={cn("mb-3 text-[15px] font-bold tracking-[-0.01em]", paper ? "text-gold-ink" : "text-gold")}
          >
            <T>{eyebrow}</T>
          </motion.p>
          <motion.h2 variants={{ from, to }} transition={{ duration: 0.8, ease }} className="headline">
            <T>{title}</T>
          </motion.h2>
          {sub && (
            <motion.p
              variants={{ from, to }}
              transition={{ duration: 0.8, ease }}
              className={cn("mt-4 max-w-2xl text-lg leading-relaxed md:text-xl", paper ? "text-ink-600" : "text-ink-300", align === "center" && "mx-auto")}
            >
              <T>{sub}</T>
            </motion.p>
          )}
        </motion.div>
      </div>
      {aside && (
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }} className="shrink-0">
          {aside}
        </motion.div>
      )}
    </header>
  );
}

/**
 * Apple's "zoom into place": a media block grows from 92% to full size and its
 * corners soften as it scrolls toward the middle of the screen.
 */
export function ScrollZoom({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.35"] });
  const scale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.92, 1]);
  // Zoom only, no fade: a faded ticket or card is unreadable text (WCAG contrast) until it's far up the screen.
  return (
    <motion.div ref={ref} style={{ scale }} className={cn("origin-top will-change-transform", className)}>
      {children}
    </motion.div>
  );
}
