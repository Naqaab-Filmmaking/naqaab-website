"use client";

import { usePathname } from "next/navigation";
import Galaxy from "./Galaxy";

/** These have the poster wall (`WallStage`), which would hide the stars. */
const WALL = ["/login", "/welcome", "/account"];

/**
 * One starfield behind the whole public site. It is fixed to the screen, so it costs the same
 * on a long page as on a short one. Surfaces with their own colour cover it.
 */
export function StarField() {
  if (WALL.includes(usePathname())) return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      {/* Kept faint and slow, so that scrolling is what moves you through it */}
      <Galaxy
        opacity={0.6}
        density={0.9}
        glowIntensity={0.22}
        flareIntensity={0.5}
        twinkleIntensity={0.2}
        starSpeed={0.15}
        rotationSpeed={0.015}
        repulsionStrength={1}
        scrollFlight={0.14}
        mouseRepulsion
        clickWarp
        dpr={1}
      />
      {/* Darkened edges, like a lens */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,var(--color-ink-950)_115%)]" />
    </div>
  );
}
