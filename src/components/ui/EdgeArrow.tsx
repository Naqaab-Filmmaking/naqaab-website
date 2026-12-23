import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";

/** How everything an arrow moves travels: quick off the mark, then easing to a stop without a bounce. */
export const GLIDE = { type: "spring", stiffness: 45, damping: 13.5, mass: 1 } as const;

/** A tall, invisible strip on one edge. Its arrow appears only while the cursor (or keyboard focus) is on it. */
export function EdgeArrow({ side, label, onClick, className }: { side: "left" | "right"; label: string; onClick: () => void; className?: string }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "group/edge absolute z-10 hidden items-center justify-center text-paper opacity-0 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100 md:[@media(hover:hover)]:flex",
        side === "left" ? "left-0" : "right-0",
        className,
      )}
    >
      <Icon
        size={44}
        strokeWidth={2}
        className={cn(
          "drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] transition-transform duration-300 ease-[var(--ease-cinema)] group-active/edge:scale-90",
          side === "left" ? "group-hover/edge:-translate-x-0.5" : "group-hover/edge:translate-x-0.5",
        )}
      />
    </button>
  );
}
