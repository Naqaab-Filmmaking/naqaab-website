"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { createContext, Suspense, useCallback, useContext, useEffect, useRef, useState } from "react";
import { T } from "@/components/T";

/**
 * "Splash" page change into Explore (PRD Changes v1.7).
 * 1. cover   – a gold ring, then an ink disc, grow from the click point; the mask pulses in.
 * 2. (router.push happens once the screen is covered)
 * 3. reveal  – when the new pathname arrives, the cover lifts away and Explore animates in.
 * Reduced motion, modified clicks (new tab) and missing provider all fall back to a normal link.
 */

type Phase = "idle" | "cover" | "wait" | "reveal";
type Ctx = { start: (href: string, x: number, y: number) => void; phase: Phase };

const SplashCtx = createContext<Ctx | null>(null);
export const useSplash = () => useContext(SplashCtx);

const ease = [0.76, 0, 0.24, 1] as const;

export function SplashProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const reduce = useReduceMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [origin, setOrigin] = useState({ x: 0, y: 0, r: 0 });
  const target = useRef<string | null>(null);

  const start = useCallback(
    (href: string, x: number, y: number) => {
      if (reduce || phase !== "idle") return router.push(href);
      router.prefetch(href);
      target.current = href;
      // Radius that reaches the farthest corner from the click point.
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      setOrigin({ x, y, r });
      setPhase("cover");
    },
    [phase, reduce, router],
  );

  const covered = () => {
    if (phase !== "cover" || !target.current) return;
    setPhase("wait");
    router.push(target.current);
  };

  const arrived = useCallback(() => {
    (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis?.scrollTo(0, { immediate: true });
    window.scrollTo(0, 0);
    setPhase("reveal");
  }, []);

  return (
    <SplashCtx.Provider value={{ start, phase }}>
      {children}
      <Suspense fallback={null}>
        <ArrivalWatcher phase={phase} target={target} onArrive={arrived} />
      </Suspense>
      <AnimatePresence onExitComplete={() => (target.current = null)}>
        {phase !== "idle" && (
          <motion.div
            key="splash"
            aria-hidden
            className="pointer-events-auto fixed inset-0 z-[100]"
            initial={{ opacity: 1 }}
            animate={phase === "reveal" ? { opacity: 0, y: "-6%", transition: { duration: 0.55, ease, delay: 0.1 } } : { opacity: 1, y: 0 }}
            onAnimationComplete={() => phase === "reveal" && setPhase("idle")}
          >
            {/* Gold ring leads… */}
            <motion.div
              className="absolute inset-0 bg-gold"
              initial={{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }}
              animate={{ clipPath: `circle(${origin.r}px at ${origin.x}px ${origin.y}px)` }}
              transition={{ duration: 0.6, ease }}
            />
            {/* …ink follows and becomes the backdrop. */}
            <motion.div
              className="absolute inset-0 bg-ink-950"
              initial={{ clipPath: `circle(0px at ${origin.x}px ${origin.y}px)` }}
              animate={{ clipPath: `circle(${origin.r}px at ${origin.x}px ${origin.y}px)` }}
              transition={{ duration: 0.6, ease, delay: 0.14 }}
              onAnimationComplete={covered}
            />
            <motion.div
              className="absolute inset-0 grid place-items-center"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="flex flex-col items-center gap-4">
                <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}>
                  <Image src="/media/brand/mask.png" alt="" width={96} height={96} priority className="opacity-90" />
                </motion.div>
                <span className="type-wide text-sm font-bold uppercase tracking-[0.3em] text-gold"><T>Explore</T></span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SplashCtx.Provider>
  );
}

/** Lives in its own Suspense boundary so usePathname never blocks the page shell. */
function ArrivalWatcher({ phase, target, onArrive }: { phase: Phase; target: React.RefObject<string | null>; onArrive: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    if (phase !== "wait") return;
    const want = target.current?.split(/[?#]/)[0];
    if (pathname === want) {
      // One frame so the new page paints under the cover before it lifts.
      const id = requestAnimationFrame(onArrive);
      return () => cancelAnimationFrame(id);
    }
    const safety = setTimeout(onArrive, 4000); // never leave the screen covered
    return () => clearTimeout(safety);
  }, [pathname, phase, target, onArrive]);
  return null;
}

/** A Link that plays the splash. Ctrl/⌘/middle-click and new tabs behave like a normal link. */
export function SplashLink({ href, onClick, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  const splash = useSplash();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (!splash || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        splash.start(href, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2);
      }}
    />
  );
}
