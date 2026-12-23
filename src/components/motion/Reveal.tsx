"use client";

import { motion, type Variants } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import type { ReactNode } from "react";

/** Content floats up and settles like something light being set down. */
const settle = { type: "spring", visualDuration: 0.75, bounce: 0.18 } as const;

/** Fades and rises content into view once. */
export function Reveal({
  children,
  delay = 0,
  y = 36,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "section" | "li" | "header";
}) {
  const reduce = useReduceMotion();
  const Tag = motion[as];
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: reduce ? 0 : y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ ...settle, delay, opacity: { duration: 0.6, delay } }}
    >
      {children}
    </Tag>
  );
}

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

/** Parent that staggers its <StaggerItem> children into view. */
export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div className={className} variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.12 }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReduceMotion();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: reduce ? 0 : 28, scale: reduce ? 1 : 0.96 },
        show: { opacity: 1, y: 0, scale: 1, transition: { ...settle, opacity: { duration: 0.5 } } },
      }}
    >
      {children}
    </motion.div>
  );
}
