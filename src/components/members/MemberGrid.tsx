"use client";

import Image from "next/image";
import { animate, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { initials } from "@/content/people";
import type { DirectoryEntry } from "@/lib/members";
import { useScrollLock } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/cn";
import { usePageState } from "@/lib/usePageState";
import { T } from "@/components/T";
import "./MemberGrid.css";

export type GridPerson = DirectoryEntry & { photo: string | null };

/**
 * Everyone as small grey tiles that grow and gain colour near the cursor, pushing the others aside,
 * and shrink back when it leaves. On touch screens, the ones in the middle of the screen grow instead.
 * A few people, or anyone who has motion turned off, get large tiles that stay still.
 * Clicking a tile opens the portrait.
 */
const FEW = 12;
const REST = 0.36; // sizes are in steps of the grid
const REACH = 3.3; // how far from the centre tiles are affected

type Spot = { x: number; y: number; size: number; near: number };

export function MemberGrid({ people }: { people: GridPerson[] }) {
  const list = useRef<HTMLUListElement>(null);
  const spots = useRef(new WeakMap<Element, Spot>());
  const [open, setOpen] = usePageState<{ person: GridPerson; tile: HTMLElement } | null>(null);
  useScrollLock(open !== null);

  useEffect(() => {
    const ul = list.current!;
    const tiles = [...ul.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = matchMedia("(hover: none)").matches;
    const large = still || tiles.length <= FEW;
    let mouse: { x: number; y: number } | null = null;
    let focused = -1;
    let frame = 0;
    let last = 0;
    let [cols, step, full, width, height] = [1, 1, 1, 1, 1];
    let [grown, shove] = [1.28, 0.46]; // how large the nearest get, and how far they push the rest

    const home = (i: number) => {
      const edge = large ? 0.5 : 0.4;
      return { x: ((i % cols) + edge) * step, y: (Math.floor(i / cols) + (large ? 0.5 : 0.7)) * step };
    };

    const measure = () => {
      width = ul.clientWidth;
      cols = large ? Math.max(2, Math.floor(width / 170)) : Math.max(4, Math.round(width / 122));
      step = large ? width / cols : width / (cols - 0.2);
      [grown, shove] = width < 640 ? [1.1, 0.35] : [1.28, 0.46];
      full = step * (large ? 0.9 : grown);
      height = (Math.ceil(tiles.length / cols) + (large ? 0 : 0.4)) * step;
      ul.style.height = `${height}px`;
      ul.style.setProperty("--tile", `${full}px`);
      wake();
    };

    const draw = (time: number) => {
      const ease = still ? 1 : 1 - Math.exp(-Math.min(time - last, 50) / 80);
      last = time;
      const box = ul.getBoundingClientRect();
      const inside = mouse && mouse.x >= box.left && mouse.x <= box.right && mouse.y >= box.top && mouse.y <= box.bottom;
      const lens =
        focused >= 0 ? home(focused)
        : inside ? { x: mouse!.x - box.left, y: mouse!.y - box.top }
        : touch ? { x: width / 2, y: Math.min(Math.max(innerHeight / 2 - box.top, 0), height) }
        : null;
      const spill = width < 640 ? 14 : 40;
      let moving = false;

      tiles.forEach((tile, i) => {
        const at = home(i);
        const goal: Spot = { ...at, size: full, near: 1 };
        if (!large) {
          const [dx, dy] = lens ? [at.x - lens.x, at.y - lens.y] : [0, 0];
          const t = lens ? Math.min(Math.hypot(dx, dy) / (REACH * step), 1) : 1;
          const push = (shove + 1) / (shove * t + 1); // strongest at the centre, nothing at the edge
          goal.near = (1 + Math.cos(Math.PI * t)) / 2;
          goal.size = step * (REST + (grown - REST) * goal.near);
          if (lens && t < 1) [goal.x, goal.y] = [lens.x + dx * push, lens.y + dy * push];
          goal.x = Math.min(Math.max(goal.x, goal.size / 2 - spill), width + spill - goal.size / 2);
        }
        const now = spots.current.get(tile) ?? { ...at, size: 0, near: 0 };
        const far = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) + Math.abs(goal.size - now.size);
        if (far < 0.1 && tile.style.visibility) return;
        const k = far < 0.1 ? 1 : ease;
        for (const key of ["x", "y", "size", "near"] as const) now[key] += (goal[key] - now[key]) * k;
        spots.current.set(tile, now);
        moving ||= k < 1;
        tile.style.visibility = "visible";
        tile.style.transform = `translate(${now.x - full / 2}px, ${now.y - full / 2}px) scale(${now.size / full})`;
        tile.style.setProperty("--near", now.near.toFixed(2));
      });
      frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse = { x: e.clientX, y: e.clientY };
      focused = -1;
      wake();
    };
    const onLeave = () => {
      mouse = null;
      wake();
    };
    const onFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      focused = target.matches(":focus-visible") ? tiles.indexOf(target.parentElement!) : -1;
      wake();
    };
    const onBlur = () => {
      focused = -1;
      wake();
    };

    const size = new ResizeObserver(measure);
    size.observe(ul.parentElement!);
    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    ul.addEventListener("focusin", onFocus);
    ul.addEventListener("focusout", onBlur);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      removeEventListener("pointermove", onMove);
      removeEventListener("scroll", wake);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      ul.removeEventListener("focusin", onFocus);
      ul.removeEventListener("focusout", onBlur);
    };
  }, [people]);

  return (
    <>
      <ul ref={list} className="relative mt-12">
        {people.map((p, index) => (
          <li key={p.id} className="@container invisible absolute left-0 top-0 size-(--tile) will-change-transform">
            <button
              onClick={(e) => setOpen({ person: p, tile: e.currentTarget })}
              className={cn("member-portrait-tile relative block size-full overflow-hidden [filter:grayscale(calc(1-var(--near)))_brightness(calc(0.7+0.3*var(--near)))]", open?.person.id === p.id && "opacity-0")}
            >
              {/* Named by this hidden line, not aria-label: the tile also shows initials and a first name, and a label must contain what's shown. */}
              <span className="sr-only">{`${p.name}, ${p.title}`}</span>
              <Portrait person={p} sizes="180px" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-ink-950/85 to-transparent px-[8cqw] pb-[7cqw] pt-[16cqw] text-left text-[11.5cqw] font-bold leading-tight opacity-[calc((var(--near)-0.55)*4)]">
                {p.name.split(" ")[0]}
              </span>
            </button>
            {/* Outside the button, so the button is still named only by the words people can say aloud. */}
            <span className={cn("member-stamp-code pointer-events-none", open?.person.id === p.id && "opacity-0")} aria-hidden>
              <T>NQ</T> {String(index + 1).padStart(3, "0")}
            </span>
          </li>
        ))}
      </ul>
      {open && <Opened {...open} onClose={() => setOpen(null)} />}
    </>
  );
}

const TINTS = ["#a8562f", "#2f4590", "#1f6b70", "#a67a24", "#7a2c3c", "#586433", "#4d5b70", "#6d3f74"];

/** Their photo, or their initials on a colour. Fills its parent, which must be an `@container`. */
function Portrait({ person: { id, name, photo }, sizes }: { person: GridPerson; sizes: string }) {
  if (photo) return <Image src={photo} alt="" fill sizes={sizes} unoptimized={photo.startsWith("/uploads/")} draggable={false} className="object-cover" />;
  const tint = TINTS[[...id].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % TINTS.length];
  return (
    <span aria-hidden className="type-wide absolute inset-0 grid place-items-center text-[33cqw] font-black text-paper" style={{ background: `linear-gradient(160deg, ${tint}, color-mix(in srgb, ${tint} 45%, #080706))` }}>
      {initials(name)}
    </span>
  );
}

const boxOf = (el: HTMLElement) => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top, width, height, borderRadius: width * 0.14 };
};

/** The portrait grows out of its tile, and goes back into it. */
function Opened({ person, tile, onClose }: { person: GridPerson; tile: HTMLElement; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [closing, setClosing] = useState(false);

  useLayoutEffect(() => {
    const d = dialog.current!;
    d.showModal(); // keeps the keyboard inside, and gives focus back to the tile on close
    const width = Math.min(336, innerWidth - 48, (innerHeight - 170) / 1.5);
    const height = width * 1.5;
    const goal = { width, height, left: (innerWidth - width) / 2, top: (innerHeight - height - 76) / 2, borderRadius: 18 };
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const opening = animate(card.current!, Object.fromEntries(Object.entries(boxOf(tile)).map(([k, from]) => [k, [from, goal[k as keyof typeof goal]]])), still ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 30 });
    return () => {
      opening.stop();
      d.close();
    };
  }, [tile]);

  const close = async () => {
    if (closing) return;
    setClosing(true);
    await animate(card.current!, boxOf(tile), { duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] });
    onClose();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={`${person.name}, ${person.title}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={close}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none touch-none overflow-hidden bg-transparent p-0 text-paper backdrop:bg-transparent"
    >
      <motion.div className="absolute inset-0 bg-ink-950/85" initial={{ opacity: 0 }} animate={{ opacity: closing ? 0 : 1 }} transition={{ duration: 0.3 }} />
      <div ref={card} className="@container absolute overflow-hidden">
        <Portrait person={person} sizes="336px" />
      </div>
      <motion.button
        autoFocus
        className="absolute inset-x-0 mx-auto w-fit max-w-[90vw] px-3 top-[calc(50%+min(252px,(100vw-48px)*0.75,(100dvh-170px)/2)-22px)] text-center"
        initial={{ opacity: 0, y: 12 }}
        animate={closing ? { opacity: 0 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: closing ? 0 : 0.12 }}
      >
        <span className="block text-xl font-bold">{person.name}</span>
        <span className={cn("mt-1 block", person.committee === "Board" ? "text-gold" : "text-ink-300")}>{person.title}</span>
        <span className="sr-only"><T>Close</T></span>
      </motion.button>
    </dialog>
  );
}
