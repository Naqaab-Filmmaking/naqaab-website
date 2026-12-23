"use client";

import { useMemo, useSyncExternalStore } from "react";

/** Slugs of films saved to watch later, newest first. Kept in this browser only, so it works without signing in. */
const KEY = "nq_watchlist";
const CHANGED = "nq-watchlist";

const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]"; // storage blocked
  }
};

const parse = (raw: string): string[] => {
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list.filter((s) => typeof s === "string") : [];
  } catch {
    return [];
  }
};

const subscribe = (cb: () => void) => {
  addEventListener("storage", cb); // other tabs
  addEventListener(CHANGED, cb); // this tab
  return () => {
    removeEventListener("storage", cb);
    removeEventListener(CHANGED, cb);
  };
};

/** Undefined until the page is running in the browser, where the list lives. */
export function useWatchlist() {
  const raw = useSyncExternalStore(subscribe, read, () => undefined);
  return useMemo(() => (raw === undefined ? undefined : parse(raw)), [raw]);
}

export function toggleSaved(slug: string) {
  const list = parse(read());
  const next = list.includes(slug) ? list.filter((s) => s !== slug) : [slug, ...list];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return; // storage blocked: nothing is saved, and the button keeps showing +
  }
  dispatchEvent(new Event(CHANGED));
}
