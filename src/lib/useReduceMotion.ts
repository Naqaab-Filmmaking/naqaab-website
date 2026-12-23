"use client";
import { useSyncExternalStore } from "react";

/**
 * Whether a media query matches. The server and the first browser render both say false, so the
 * page hydrates without a mismatch; React then re-renders with the real answer straight away.
 */
export function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

/** True when the visitor asked for less motion. Use this, not motion's `useReducedMotion`, which reads it during the first render. */
export const useReduceMotion = () => useMedia("(prefers-reduced-motion: reduce)");
