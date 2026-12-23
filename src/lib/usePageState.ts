"use client";

import { useLayoutEffect, useState } from "react";

/**
 * `useState` that goes back to its first value when the visitor leaves the page. Next keeps the last few
 * pages alive but hidden, so that Back is instant; without this a film would play on, and a pop-up would
 * still be open on return. `initial` must not change between renders.
 */
export function usePageState<T>(initial: T) {
  const [value, set] = useState(initial);
  useLayoutEffect(() => () => set(() => initial), [initial]);
  return [value, set] as const;
}
