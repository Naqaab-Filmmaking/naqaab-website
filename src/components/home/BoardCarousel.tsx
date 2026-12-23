"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { initials, type Person } from "@/content/people";
import "./BoardCarousel.css";

const TURN = 3800; // ms each person gets: about half gliding to the centre, half resting there
const EDGE_TURN = 2500; // the same with the cursor at the far left or right
const CHOSEN = 2000; // extra time for a card someone picked
const PACE = 2.7; // how briskly a card glides; lower is slower

/**
 * The board as an endless deck of cards. One person glides to the centre, rests, and the next follows.
 * The cursor steers it: left or right sets the direction, and the middle keeps that person in front. The look comes from ThreeUI's "Character Filmstrip" (MIT,
 * © 2026 Meng To, see BoardCarousel.LICENSE.txt); the motion is ours, so everyone gets a turn in front.
 */
export function BoardCarousel({ people }: { people: Person[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = ref.current!;
    const cards = [...stage.querySelectorAll<HTMLButtonElement>("button")];
    const count = cards.length;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const listeners = new AbortController();
    const { signal } = listeners;

    let phase = 0; // which card is in front; fractions are in between
    let speed = 0;
    let goal = 0; // the card it is gliding to
    let movedAt = performance.now(); // when that glide began
    let settleAt = 0; // when a swipe or wheel counts as finished
    let pointer: number | null = null; // -1 (left edge) to 1 (right edge)
    let swipe: { x: number; from: number } | null = null;
    let previous = performance.now();
    let frame = 0;

    const wrap = (d: number) => d - count * Math.round(d / count);
    const go = (to: number) => {
      goal = to;
      settleAt = performance.now() + 150;
      movedAt = performance.now() + CHOSEN;
    };
    const show = (i: number) => go(phase + wrap(i - phase));

    cards.forEach((card, i) => {
      card.addEventListener("click", () => show(i), { signal });
      card.addEventListener("focus", () => show(i), { signal });
    });
    stage.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType === "touch") swipe = { x: e.clientX, from: phase };
      },
      { signal },
    );
    stage.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "touch") {
          const box = stage.getBoundingClientRect();
          pointer = ((e.clientX - box.left) / box.width - 0.5) * 2;
        } else if (swipe) go(swipe.from - (e.clientX - swipe.x) / 90);
      },
      { signal },
    );
    stage.addEventListener(
      "pointerleave",
      () => {
        swipe = pointer = null;
      },
      { signal },
    );
    stage.addEventListener(
      "wheel",
      (e) => {
        if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; // the page scrolls
        e.preventDefault();
        go(goal + e.deltaX / 200);
      },
      { signal, passive: false },
    );
    stage.addEventListener(
      "keydown",
      (e) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = (((Math.round(goal) + step) % count) + count) % count;
        show(next);
        cards[next].focus({ preventScroll: true });
      },
      { signal },
    );

    function move(time: number) {
      const dt = Math.min(0.05, Math.max(0, (time - previous) / 1000));
      previous = time;
      if (!swipe && time > settleAt) goal = Math.round(goal);
      if (reduced) {
        phase = goal;
        return;
      }
      const side = pointer ?? 0;
      const held = pointer !== null && Math.abs(side) < 0.2;
      const turn = TURN - (TURN - EDGE_TURN) * Math.abs(side);
      const arrived = Math.abs(goal - phase) < 0.05;
      if (arrived && time - movedAt > turn && !held && !swipe && !stage.querySelector(":focus-visible")) {
        goal += side < 0 ? -1 : 1;
        movedAt = time;
      }
      // A spring without bounce: eases away from one person and eases in to the next.
      const pace = swipe ? PACE * 4 : PACE;
      speed += (pace * pace * (goal - phase) - 2 * pace * speed) * dt;
      phase += speed * dt;
    }

    function draw(time: number) {
      move(time);
      const compact = stage.clientWidth < 650; // phones: the deck runs top to bottom
      const half = (compact ? stage.clientHeight : stage.clientWidth) / 2;
      const size = compact ? cards[0].offsetHeight : cards[0].offsetWidth;
      const span = compact ? 2 : Math.max(2, Math.min(5, Math.floor((count - 1) / 2))); // cards visible on each side
      // Position along the deck: a wide step around the front card, then even steps that end at the edge.
      const first = size * (compact ? 0.66 : 0.74);
      const last = half - size * (compact ? 0.25 : 0.24);
      const even = (last - first * 1.13) / (span - 1.13);
      const wide = (first - even) / 0.885;
      const current = ((Math.round(phase) % count) + count) % count;

      cards.forEach((card, i) => {
        const delta = wrap(i - phase);
        const distance = Math.abs(delta);
        const focus = Math.exp(-distance * distance * 1.1);
        const along = wide * Math.tanh(1.4 * delta) + even * delta;
        const tilt = -Math.tanh(1.5 * delta) * (compact ? 7 : 60); // side cards turn inward, so they stay tall but take little width
        const small = compact ? 0.45 : 0.78;
        const [x, y] = compact ? [Math.sin(delta * 0.9) * 25, along] : [along, 0];

        card.style.setProperty("--focus", focus.toFixed(4));
        card.style.zIndex = String(Math.round(1000 - distance * 100));
        card.style.opacity = String(Math.min(1, Math.max(0, (span + 0.5 - distance) * 2))); // only fades where the loop joins
        card.style.transform =
          `translate(-50%, -50%) translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) perspective(1450px) ` +
          `rotateY(${tilt.toFixed(2)}deg) rotateZ(${(compact ? -1.4 * delta : 0).toFixed(2)}deg) ` +
          `scale(${(small + focus * (1 - small)).toFixed(4)})`;
        card.setAttribute("aria-current", String(i === current));
      });
      frame = requestAnimationFrame(draw);
    }

    // Only animate while on screen. Browsers already pause frames in hidden tabs.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      movedAt = Math.max(movedAt, performance.now());
      if (entry.isIntersecting) frame = requestAnimationFrame(draw);
    });
    observer.observe(stage);
    return () => {
      observer.disconnect();
      listeners.abort();
      cancelAnimationFrame(frame);
    };
  }, [people]);

  return (
    <div ref={ref} className="board-stage" role="group" aria-label="The board. Use the arrow keys to browse.">
      <div className="board-deck">
        {people.map((p) => (
          <button key={p.id} type="button" data-edit={`person/${p.id}`} className="board-card">
            <span className="board-portrait">
              {p.photo ? <Image src={p.photo} alt="" fill sizes="360px" draggable={false} /> : <span className="board-initials type-wide">{initials(p.name)}</span>}
            </span>
            <span className="board-footer">
              <span className="type-condensed min-w-0">
                <span className="board-name">{p.name}</span>
                <span className="sr-only">, </span>
                <span className="board-role">{p.role}</span>
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
