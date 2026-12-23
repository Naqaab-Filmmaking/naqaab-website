"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import "./DriftWall.css";

const COLUMNS = 8;
const TILE = 338; // px, tile plus gap: matches DriftWall.css
const SPEED = 30; // px a second
const VARIANCE = 0.45; // how much the columns' speeds differ
const PARALLAX = 5; // degrees the wall leans towards the cursor

/**
 * A leaning wall of posters and photos whose columns drift past each other. Background only: nothing in it
 * can be focused or clicked. Columns take turns showing each set, so a picture never sits beside itself;
 * the sets must be the same length. Adapted from React Bits' DriftWall (© David Haz, see DriftWall.LICENSE.txt).
 */
export function DriftWall({ sets }: { sets: string[][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const loop = sets[0].length * TILE;

  useEffect(() => {
    const wall = ref.current!;
    const plane = wall.firstElementChild as HTMLElement;
    const columns = [...plane.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const at = columns.map((_, c) => loop * ((c * 0.37) % 1));
    const speed = columns.map(() => 0);
    const lean = { x: 0, y: 0, toX: 0, toY: 0 };
    let under = -1; // the column under the cursor stops
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const follow = 1 - Math.exp(-dt / 0.35);
      lean.x += (lean.toX - lean.x) * follow;
      lean.y += (lean.toY - lean.y) * follow;
      plane.style.transform = `translate(-50%, -50%) scale(1.18) rotateX(${16 - lean.y}deg) rotateY(${lean.x - 14}deg) translateZ(-120px)`;
      columns.forEach((column, c) => {
        const own = 1 + VARIANCE * (((c * 0.618 + 0.35) % 1) * 2 - 1);
        const goal = c === under ? 0 : SPEED * own * (c % 2 ? -1 : 1);
        speed[c] += (goal - speed[c]) * (1 - Math.exp(-dt / 0.4));
        at[c] = (((at[c] + speed[c] * dt) % loop) + loop) % loop;
        column.style.transform = `translate3d(0, ${loop / 2 - at[c]}px, 0)`;
      });
      if (!still) frame = requestAnimationFrame(draw);
    };
    draw(last);
    if (still) return;

    const off = new AbortController();
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        lean.toX = (e.clientX / innerWidth - 0.5) * PARALLAX;
        lean.toY = (e.clientY / innerHeight - 0.5) * PARALLAX;
        under = columns.findIndex((c) => c.contains(e.target as Node));
      },
      { signal: off.signal, passive: true },
    );
    return () => {
      off.abort();
      cancelAnimationFrame(frame);
    };
  }, [loop]);

  return (
    <div ref={ref} aria-hidden className="drift-wall">
      <div className="drift-plane">
        {Array.from({ length: COLUMNS }, (_, c) => (
          <div key={c} className="drift-col">
            {[0, 1].flatMap((copy) =>
              sets[c % sets.length].map((_, i, images) => (
                <div key={`${copy}-${i}`} className="drift-tile">
                  <span>
                    <Image src={images[(i + c * 2) % images.length]} alt="" width={220} height={320} sizes="220px" draggable={false} />
                  </span>
                </div>
              )),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
