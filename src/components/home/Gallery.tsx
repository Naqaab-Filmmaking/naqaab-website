"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";
import type { Photo } from "@/content/gallery";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ScrollZoom, Section, SectionHeading, type Tone } from "./Section";
import { useScrollLock } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import { usePageState } from "@/lib/usePageState";

export function Gallery({ tone, photos: gallery }: { tone: Tone; photos: Photo[] }) {
  const [open, setOpen] = usePageState<number | null>(null);
  useScrollLock(open !== null);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % gallery.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen, gallery.length]);

  return (
    <Section id="gallery" tone={tone}>
      <div className="gutter">
        <SectionHeading tone={tone} eyebrow="Gallery" title="A full room, every time." sub="Scenes from the 10DFC 2026 premiere." />
        <ScrollZoom>
        <Stagger className="grid auto-rows-[200px] grid-cols-2 gap-3 md:auto-rows-[240px] md:grid-cols-4">
          {gallery.map((p, i) => (
            <StaggerItem key={p.src} className={cn(p.wide && "col-span-2", i === 0 && "md:row-span-2")}>
              <button
                data-edit={`photo/${p.id}`}
                onClick={() => setOpen(i)}
                className="group relative block h-full w-full overflow-hidden rounded-2xl"
                aria-label={`Open photo: ${p.alt}`}
              >
                <Image src={p.src} alt={p.alt} fill sizes="(max-width:768px) 50vw, 33vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-cinema)] group-hover:scale-110" />
                <span className="absolute inset-0 bg-ink-950/0 transition-colors duration-500 group-hover:bg-ink-950/20" />
              </button>
            </StaggerItem>
          ))}
        </Stagger>
        </ScrollZoom>
      </div>

      <AnimatePresence>
        {open !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] grid place-items-center bg-ink-950/95 p-4 backdrop-blur"
            onClick={() => setOpen(null)}
            role="dialog"
            aria-modal="true"
            aria-label={gallery[open].alt}
          >
            <motion.div
              key={open}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative aspect-video w-full max-w-6xl"
            >
              <Image src={gallery[open].src} alt={gallery[open].alt} fill sizes="100vw" className="rounded-xl object-contain" />
            </motion.div>
            <p className="absolute bottom-6 text-sm text-ink-300">{gallery[open].alt}</p>
            <button className="absolute right-5 top-5 grid size-11 place-items-center rounded-full bg-white/10" aria-label="Close">
              <X />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </Section>
  );
}
