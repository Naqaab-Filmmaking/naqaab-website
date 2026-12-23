"use client";

import { Clapperboard, House, Ticket, UserPlus, UserRound, VenetianMask } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SplashLink } from "@/components/motion/Splash";
import { cn } from "@/lib/cn";
import type { Role } from "@/lib/sections";
import { T } from "@/components/T";

/** Phone navigation (PRD Changes v1.1, D8). */
export function MobileTabBar({ role }: { role: Role }) {
  const pathname = usePathname();
  const items = [
    { href: "/", label: "Home", Icon: House },
    { href: "/movies", label: "Movies", Icon: Clapperboard },
    { href: "/events", label: "Events", Icon: Ticket },
    { href: "/picks", label: "Picks", Icon: VenetianMask },
    role === "member"
      ? { href: "/profile", label: "Me", Icon: UserRound }
      : { href: "/join", label: "Join", Icon: UserPlus },
  ];
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/8 bg-ink-900/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, Icon }) => {
          const on = href === "/" ? pathname === "/" : pathname.startsWith(href);
          const Tab = href === "/movies" && !on ? SplashLink : Link;
          return (
            <li key={label}>
              <Tab href={href} className="flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em]">
                <Icon size={21} className={cn(on ? "text-gold" : "text-ink-300")} />
                <span className={cn(on ? "text-gold" : "text-ink-400")}><T>{label}</T></span>
              </Tab>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
