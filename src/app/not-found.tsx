import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="grid min-h-[70vh] place-items-center px-5 text-center md:pl-[128px]">
      <div>
        <p className="eyebrow text-gold">404</p>
        <h1 className="type-wide display mt-4 text-6xl">Cut. Wrong take.</h1>
        <p className="mt-4 text-ink-400">This page doesn’t exist.</p>
        <Link href="/" className="press mt-8 inline-flex rounded-full bg-paper px-6 py-3 font-bold text-ink-950">Back to Home</Link>
      </div>
    </main>
  );
}
