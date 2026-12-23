"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useRef } from "react";
import { CountUp } from "@/components/motion/CountUp";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import type { SiteSettings } from "@/lib/cms";
import { Section, type Tone } from "./Section";
import { T } from "@/components/T";

const ease = [0.22, 1, 0.36, 1] as const;

/** Where each picture sits, and how fast it drifts. */
const PHOTOS = [
  { cls: "left-0 top-6 w-[62%] -rotate-3", speed: -60 },
  { cls: "right-0 top-0 w-[46%] rotate-[4deg]", speed: 40 },
  { cls: "bottom-0 left-[22%] w-[48%] rotate-[2deg]", speed: -20 },
];

/**
 * The Naqaab Collective (v1.4): a cinematic statement, a parallax photo collage,
 * a gold stats band with counters, and two opposing craft marquees.
 */
export function Collective({ tone, guest, collective }: { tone: Tone; guest: boolean; collective: SiteSettings["collective"] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduceMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const wordX = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["8%", "-28%"]);
  const ys = [
    useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : PHOTOS[0].speed]),
    useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : PHOTOS[1].speed]),
    useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : PHOTOS[2].speed]),
  ];
  const { stats: numbers = [], crafts = [] } = collective; // either can be emptied in the Studio
  const stats = numbers.filter((s) => s.verified);

  return (
    <Section id="collective" tone={tone}>
      <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0" />
      {/* Ambient: gold glow + giant moving word */}
      <div aria-hidden className="pointer-events-none absolute -left-40 top-20 size-[520px] rounded-full bg-gold/10 blur-[140px]" />
      <motion.p
        aria-hidden
        style={{ x: wordX }}
        className="type-wide pointer-events-none absolute left-0 top-10 whitespace-nowrap text-[22vw] font-black leading-none text-transparent [-webkit-text-stroke:1px_rgba(244,238,227,0.07)]"
      >
        <T>COLLECTIVE</T>
      </motion.p>

      <div className="gutter relative">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
          <div>
            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.8, ease }}
              className="mb-5 text-[15px] font-bold text-gold"
            >
              <T>The Naqaab Collective</T>
            </motion.p>
            <motion.h2
              className="type-wide display text-[clamp(3rem,7.4vw,7rem)]"
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.25 }}
              transition={{ staggerChildren: 0.09 }}
            >
              <WordReveal><T>Naqaab&nbsp;</T></WordReveal>
              <WordReveal><T>means&nbsp;</T></WordReveal>
              <WordReveal>
                <span className="text-gold"><T>mask.</T></span>
              </WordReveal>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease, delay: 0.3 }}
              className="type-wide mt-3 text-[clamp(1.6rem,3.2vw,2.8rem)] font-extrabold leading-tight text-paper/50"
            >
              <T>The work is the face.</T>
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: reduce ? 0 : 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.9, ease, delay: 0.4 }}
              data-edit="site/main"
              className="mt-8 max-w-xl text-xl leading-relaxed text-ink-300"
            >
              {collective.brief}
            </motion.p>
            {guest && (
              <Link href="/join" className="group mt-8 inline-flex items-center gap-3 rounded-full border border-gold/50 px-6 py-3 font-semibold text-gold transition hover:bg-gold hover:text-ink-950">
                <T>Make films with us</T> <ArrowRight size={18} className="nudge" />
              </Link>
            )}
          </div>

          <div data-edit="site/main" className="relative h-[380px] sm:h-[460px] lg:h-[520px]">
            {PHOTOS.map((p, i) => collective.photos?.[i] && (
              <motion.div
                key={collective.photos[i].src}
                style={{ y: ys[i] }}
                initial={{ opacity: 0, scale: reduce ? 1 : 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1, ease, delay: 0.1 * i }}
                className={`absolute ${p.cls}`}
              >
                <div className="grain group relative aspect-[4/3] overflow-hidden rounded-2xl border-[6px] border-ink-900 shadow-[0_30px_80px_rgba(0,0,0,0.6)] transition-transform duration-700 hover:rotate-0 hover:scale-[1.03]">
                  <Image src={collective.photos[i].src} alt={collective.photos[i].alt} fill sizes="(max-width:1024px) 60vw, 30vw" className="object-cover" />
                </div>
              </motion.div>
            ))}
            <Image
              src="/media/brand/mask.png"
              alt=""
              width={140}
              height={140}
              className="absolute -bottom-6 right-2 rotate-12 opacity-80 drop-shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
            />
          </div>
        </div>

        {stats.length > 0 && (
          <div data-edit="site/main" className="relative overflow-hidden rounded-[32px] bg-gold text-ink-950" style={{ marginTop: "calc(var(--head-gap) * 1.5)" }}>
            <Image src="/media/brand/mask.png" alt="" width={420} height={420} className="pointer-events-none absolute -right-16 -top-20 opacity-[0.12] mix-blend-multiply" />
            <Stagger className="relative grid grid-cols-2 md:grid-cols-5">
              {stats.map((s, i) => (
                <StaggerItem
                  key={s.label}
                  className={`border-ink-950/15 p-7 md:p-9 ${i > 0 ? "md:border-l" : ""} ${i % 2 === 1 ? "border-l md:border-l" : ""} ${i > 1 ? "border-t md:border-t-0" : ""} ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}
                >
                  <p className="type-wide text-[clamp(2.6rem,4.4vw,4rem)] font-black leading-none tracking-tight">
                    <CountUp to={s.value} suffix={s.suffix} />
                  </p>
                  <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-ink-950/70">{s.label}</p>
                </StaggerItem>
              ))}
            </Stagger>
            <p className="relative border-t border-ink-950/15 px-7 py-3 text-xs font-semibold text-ink-950/75 md:px-9">{collective.statsSource}</p>
          </div>
        )}
      </div>

      <div data-edit="site/main" className="relative space-y-4" style={{ marginTop: "var(--head-gap)" }} aria-label="Crafts we work in">
        <Marquee items={crafts} />
        <Marquee items={[...crafts].reverse()} reverse outline />
      </div>
    </Section>
  );
}

/** One word that rises out of its own mask; timing comes from the parent heading. */
function WordReveal({ children }: { children: React.ReactNode }) {
  const reduce = useReduceMotion();
  return (
    <span className="inline-block overflow-hidden pb-[0.06em] align-bottom">
      <motion.span
        className="inline-block"
        variants={{ hidden: { y: reduce ? 0 : "105%" }, show: { y: 0, transition: { duration: 1, ease } } }}
      >
        {children}
      </motion.span>
    </span>
  );
}

function Marquee({ items, reverse = false, outline = false }: { items: string[]; reverse?: boolean; outline?: boolean }) {
  return (
    <div className="overflow-hidden md:[mask-image:linear-gradient(to_right,transparent_100px,#000_160px)]">
      <div className={`flex w-max gap-10 whitespace-nowrap ${reverse ? "marquee-reverse" : "marquee"}`}>
        {[...items, ...items].map((c, i) => (
          <span
            key={i}
            className={`type-wide flex items-center gap-10 text-4xl font-black md:text-6xl ${
              outline ? "text-transparent [-webkit-text-stroke:1.5px_rgba(226,182,95,0.55)]" : "text-paper/90"
            }`}
          >
            {c}
            <span className="size-2.5 rounded-full bg-gold" />
          </span>
        ))}
      </div>
    </div>
  );
}
