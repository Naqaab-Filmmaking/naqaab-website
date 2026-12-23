import { Suspense } from "react";
import { StarField } from "@/components/galaxy/StarField";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { SplashProvider } from "@/components/motion/Splash";
import { GuestChrome, SessionChrome } from "@/components/shell/Chrome";
import { Footer } from "@/components/shell/Footer";
import { TextProvider } from "@/components/T";
import { getLook, getTexts } from "@/lib/cms";

/** Public site chrome. Every page in the `(site)` group gets it; `/studio` does not. */
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [texts, { gold, background }] = await Promise.all([getTexts(), getLook()]);
  const look =
    `:root{--color-ink-950:${background};--color-gold:${gold};` +
    (gold === "#e2b65f" ? "}" : `--color-gold-soft:color-mix(in oklab,${gold},white 35%);--color-gold-deep:color-mix(in oklab,${gold},black 18%)}`);
  return (
    <TextProvider texts={texts}>
      <style>{look}</style>
      <Suspense>
        <SmoothScroll />
        <StarField />
      </Suspense>
      <SplashProvider>
        {/* The menus read the current address, which Next doesn't know yet when it prepares /movies/[slug]
            and /events/[slug] for a new item. Without the outer Suspense those pages fail after a publish. */}
        <Suspense>
          <Suspense fallback={<GuestChrome />}>
            <SessionChrome />
          </Suspense>
        </Suspense>
        {children}
        <Footer />
      </SplashProvider>
    </TextProvider>
  );
}
