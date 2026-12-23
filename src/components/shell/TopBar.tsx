"use client";

import { Bookmark, LayoutGrid, LogIn, LogOut, UserPlus, UserRound, UsersRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { logout } from "@/app/actions";
import { SplashLink } from "@/components/motion/Splash";
import { Logo } from "@/components/ui/Logo";
import { ExperienceToggle } from "./ExperienceToggle";
import { initials } from "@/content/people";
import { cn } from "@/lib/cn";
import { T } from "@/components/T";

export type TopBarMember = { name: string; role: string } | null;

/**
 * Top bar (PRD Changes v1.3): logo on the left; on the right an iOS-style
 * Naqaab / NQ Picks segmented control, then Prime Video–style icons:
 * Explore Movies (grid) and the avatar, which opens a menu:
 * profile and account links for members, Member login / Join Naqaab for guests.
 */
export function TopBar({ member }: { member: TopBarMember }) {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [solid, setSolid] = useState(false);
  const [menu, setMenu] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useMotionValueEvent(scrollY, "change", (y) => setSolid(y > 40));

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(false);
    const onDown = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setMenu(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    addEventListener("popstate", close); // Back and forward
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
      removeEventListener("popstate", close);
    };
  }, [menu]);

  const close = () => setMenu(false);
  const onMovies = pathname.startsWith("/movies");
  const Explore = onMovies ? Link : SplashLink; // no splash from a film back to the films

  return (
    <header
      className={cn(
        "sticky top-0 z-40 h-[72px] transition-[background,backdrop-filter,border-color] duration-500",
        solid ? "border-b border-white/6 bg-ink-950/75 backdrop-blur-xl" : "border-b border-transparent bg-transparent",
      )}
    >
      <div className="flex h-full items-center gap-3 pl-4 pr-3 sm:pl-5 sm:pr-4 md:pl-[31px] md:pr-8 lg:pr-12">
        <span className="sm:hidden">
          <Logo compact />
        </span>
        <span className="hidden sm:block">
          <Logo />
        </span>

        <div ref={wrap} className="relative ml-auto flex items-center gap-1.5 sm:gap-3">
          <ExperienceToggle pathname={pathname} member={!!member} />

          <div className="flex items-center gap-0.5 sm:gap-1">
            <Explore
              href="/movies"
              onClick={close}
              aria-label="Explore Movies"
              title="Explore Movies"
              aria-current={onMovies ? "page" : undefined}
              className={cn(iconCls, onMovies && "bg-white/12 text-paper")}
            >
              <LayoutGrid size={21} strokeWidth={1.8} />
            </Explore>
          </div>

          <button
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-label={member ? `${initials(member.name)}, your account` : "Log in or join"}
            className={cn(
              "grid size-10 place-items-center rounded-full bg-gradient-to-br text-sm font-bold transition sm:size-11",
              member ? "from-gold to-gold-deep text-ink-950" : "from-[#b4495e] to-[#7a2d55] text-paper",
              menu || (member && pathname === "/profile") ? "ring-2 ring-paper ring-offset-2 ring-offset-ink-950" : "hover:ring-2 hover:ring-white/40",
            )}
          >
            {member ? initials(member.name) : <UserRound size={21} strokeWidth={1.8} />}
          </button>

          <AnimatePresence>
            {menu && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className={cn(
                  "absolute right-0 top-[calc(100%+10px)] max-h-[calc(100dvh-11rem)] origin-top-right overflow-y-auto rounded-2xl border border-white/10 bg-ink-850/95 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl",
                  member ? "w-56" : "w-72",
                )}
              >
                {member ? (
                  <div>
                    <p className="mb-2 border-b border-white/8 px-3 pb-3 pt-2 leading-tight">
                      <span className="block truncate text-[15px] font-bold">{member.name}</span>
                      <span className="mt-1 block truncate text-[13px] text-gold">{member.role}</span>
                    </p>
                    <Link href="/profile" onClick={close} className={itemCls}>
                      <UserRound size={17} /> <T>Profile</T>
                    </Link>
                    <Link href="/watchlist" onClick={close} className={itemCls}>
                      <Bookmark size={17} /> <T>Watchlist</T>
                    </Link>
                    <Link href="/members" onClick={close} className={itemCls}>
                      <UsersRound size={17} /> <T>Members</T>
                    </Link>
                    <div className="my-2 h-px bg-white/8" />
                    <form
                      action={() => {
                        close();
                        return logout();
                      }}
                    >
                      <button className={itemCls}>
                        <LogOut size={17} /> <T>Log out</T>
                      </button>
                    </form>
                  </div>
                ) : (
                  <div className="p-2">
                    <Link href="/watchlist" onClick={close} className={itemCls}>
                      <Bookmark size={17} /> <T>Watchlist</T>
                    </Link>
                    <div className="my-2 h-px bg-white/8" />
                    <p className="px-2 pb-3 pt-1 text-sm text-ink-400"><T>Naqaab members log in here. Not a member yet? Join the waitlist for recruitments.</T></p>
                    <Link
                      href="/login"
                      onClick={close}
                      className="press flex items-center justify-center gap-2 rounded-xl bg-paper py-3 font-bold text-ink-950 transition hover:bg-white"
                    >
                      <LogIn size={17} /> <T>Member login</T>
                    </Link>
                    <Link
                      href="/join"
                      onClick={close}
                      className="press mt-2 flex items-center justify-center gap-2 rounded-xl bg-gold py-3 font-bold text-ink-950 transition hover:bg-gold-soft"
                    >
                      <UserPlus size={17} /> <T>Join Naqaab</T>
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

const itemCls = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-ink-300 transition hover:bg-white/6 hover:text-paper";
const iconCls = "grid size-10 place-items-center rounded-full text-paper/85 transition hover:bg-white/8 hover:text-paper sm:size-11";
