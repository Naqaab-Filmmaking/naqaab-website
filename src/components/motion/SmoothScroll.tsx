"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/** Siena-style smooth scrolling. Off when the visitor prefers reduced motion. */
export function SmoothScroll() {
  const pathname = usePathname();
  // A new page starts still: a glide left over from the last one would carry it down the page.
  useLayoutEffect(() => {
    window.__lenis?.stop();
    window.__lenis?.start();
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Slightly softer glide than v1.0 (lerp 0.09 → 0.075) for a more fluid feel.
    const lenis = new Lenis({ autoRaf: true, lerp: 0.075, wheelMultiplier: 0.95, anchors: { offset: -88 } });
    window.__lenis = lenis;
    return () => {
      lenis.destroy();
      delete window.__lenis;
    };
  }, []);
  return null;
}

/** Keeps the page behind a pop-up still. */
export function useScrollLock(on: boolean) {
  useEffect(() => {
    if (!on) return;
    const { style, clientWidth } = document.documentElement;
    if (innerWidth > clientWidth) style.scrollbarGutter = "stable"; // the page doesn't shift sideways
    window.__lenis?.stop();
    style.overflow = "hidden";
    return () => {
      style.overflow = style.scrollbarGutter = "";
      window.__lenis?.start();
    };
  }, [on]);
}

/** Scroll to a home section by id, smoothly when Lenis is running. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (!el) return false;
  if (window.__lenis) window.__lenis.scrollTo(el, { offset: id === "hero" ? -200 : -88 });
  else el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}
