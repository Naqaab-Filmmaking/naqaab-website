"use client";

import { createContext, useContext } from "react";

const Texts = createContext<Record<string, string>>({});

/** Wording changed in the Studio, for everything inside. */
export function TextProvider({ texts, children }: { texts: Record<string, string>; children: React.ReactNode }) {
  return <Texts value={texts}>{children}</Texts>;
}

/** Words the Studio can change. Put every fixed word on the site inside it: <T>Our films</T>. Not for names, dates or other data. */
export function T({ children }: { children: React.ReactNode }) {
  const texts = useContext(Texts);
  if (typeof children !== "string" || !children) return children;
  return <span data-t={children}>{texts[children] ?? children}</span>;
}
