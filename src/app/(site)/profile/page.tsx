import { ArrowRight, ChevronDown, Clapperboard, KeyRound, LogOut, Pencil } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { logout } from "@/app/actions";
import { FilmArt } from "@/components/films/PosterCard";
import { PasswordForm } from "@/components/forms/PasswordForm";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { FilmPoster } from "@/components/profile/FilmPoster";
import { ProfilePhoto } from "@/components/profile/ProfilePhoto";
import { ProfileWatchlist } from "@/components/profile/ProfileWatchlist";
import { FilmCredit } from "@/components/profile/SetupWizard";
import { cinemas } from "@/content/cinemas";
import { creditsOf } from "@/content/films";
import { initials } from "@/content/people";
import { profileBanner } from "@/content/site";
import { getMember } from "@/lib/auth";
import { getFilms, getSiteSettings } from "@/lib/cms";
import { cn } from "@/lib/cn";
import { memberDetails } from "@/lib/members";
import { getProfile } from "@/lib/profile";
import { myAccess } from "@/lib/studio/auth";
import { T } from "@/components/T";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };

export default async function ProfilePage() {
  const settings = await getSiteSettings();
  return (
    <main className="-mt-[72px] min-h-dvh pb-28">
      <div data-edit="site/main" className="relative h-[300px] overflow-hidden md:h-[400px]">
        {/* Stops 2px short so no sliver of picture shows at the bottom edge */}
        <div className="absolute inset-x-0 bottom-0.5 top-0">
          <Image src={settings.profileBanner ?? profileBanner} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        {/* Keeps the menu above and the name below readable on any picture */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-ink-950/95" />
      </div>
      <Suspense fallback={<Loading />}>
        <MemberProfile />
      </Suspense>
    </main>
  );
}

async function MemberProfile() {
  const member = await getMember();
  if (!member) redirect("/login");
  const [{ skills, year }, profile, films] = await Promise.all([
    memberDetails(member.id),
    getProfile(member.id).catch((e) => (console.error("[profile]", e), null)),
    getFilms(),
  ]);
  const watches = (profile?.cinemas ?? []).map((id) => cinemas.find((c) => c.id === id)).filter((c) => !!c);
  const work = creditsOf(member.name, films);
  const favourites = profile?.favourites ?? [];

  return (
    <div className="gutter relative -mt-24 md:-mt-28">
      <Reveal className="flex flex-col gap-5 md:flex-row md:items-end md:gap-8">
        <ProfilePhoto initials={initials(member.name)} photo={profile?.photo ?? null} canChange={!!profile} />
        <div className="min-w-0 flex-1 md:pb-3">
          <h1 className="headline break-words">{member.name}</h1>
          <p className="mt-2 text-lg font-semibold text-gold">
            {member.role}
            {watches[0] && <span className="text-paper/80"> · {watches[0].name}</span>}
          </p>
          {profile?.tagline && <p className="mt-2 max-w-2xl text-xl text-paper/90">{profile.tagline}</p>}
        </div>
        <Link
          href="/welcome"
          className={cn("press flex h-12 w-fit shrink-0 items-center gap-2.5 rounded-xl px-5 font-bold md:mb-4", profile ? "border border-white/20 bg-ink-850" : "bg-paper text-ink-950 hover:bg-white")}
        >
          {profile ? <Pencil size={17} /> : null} <T>{profile ? "Edit profile" : "Set up your profile"}</T> {profile ? null : <ArrowRight size={18} className="nudge" />}
        </Link>
      </Reveal>

      <div className="mt-14 grid gap-14 xl:grid-cols-[minmax(0,1fr)_360px] xl:gap-16">
        <div className="min-w-0 space-y-16">
          {favourites.length > 0 && (
            <Part title="Top five">
              {/* The favourite is as tall as the other four together */}
              <Stagger className="grid max-w-[820px] grid-cols-4 gap-2.5 sm:gap-4">
                {favourites.map((f, i) => (
                  <StaggerItem key={f.id} className={i ? "" : "col-span-2 row-span-2"}>
                    <figure className="group relative aspect-[2/3] overflow-hidden rounded-xl ring-1 ring-white/10 transition-transform duration-700 ease-[var(--ease-soft)] hover:-translate-y-1.5">
                      <FilmPoster film={f} sizes={i ? "200px" : "(max-width: 640px) 50vw, 400px"} />
                      <figcaption className="sr-only">
                        <T>Number</T> {i + 1}: {f.title}
                      </figcaption>
                      <span aria-hidden className={cn("absolute left-2 top-2 grid place-items-center rounded-full bg-ink-950/85 font-black text-gold", i ? "size-7 text-sm" : "size-11 text-xl")}>
                        {i + 1}
                      </span>
                    </figure>
                  </StaggerItem>
                ))}
              </Stagger>
              <FilmCredit posters={favourites.some((f) => f.poster)} />
            </Part>
          )}

          {work.length > 0 && (
            <Part title="Filmography">
              <ul className="divide-y divide-white/10">
                {work.map(({ film, roles }) => {
                  return (
                    <li key={film.slug}>
                      <Link href={`/movies/${film.slug}`} className="group flex items-center gap-5 py-4">
                        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg"><FilmArt film={film} sizes="112px" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xl font-extrabold">{film.title}</span>
                          <span className="text-ink-300">{roles.join(", ")}</span>
                        </span>
                        <span className="text-ink-300">{film.year}</span>
                        <ArrowRight size={18} className="nudge shrink-0 text-gold" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Part>
          )}

          <Part title="Watchlist">
            <ProfileWatchlist films={films} />
          </Part>
        </div>

        <aside className="space-y-12">
          <div className="clapper max-w-[420px]">
            <div className="clapper-stick clapper-top" />
            <div className="clapper-stick" />
            <dl className="grid grid-cols-2 gap-px rounded-b-2xl bg-white/20 pt-px">
              <Slate label="Roll" value={member.id.startsWith("demo") ? "Test account" : member.id} />
              <Slate label="Take" value={year ?? "Not on record"} />
              <Slate label="Crafts" value={skills.join(", ") || "Not on record"} full />
              <Slate label="Email, only you see this" value={member.email} full />
            </dl>
          </div>

          {watches.length > 0 && (
            <Part title="Watches">
              <ul className="space-y-4">
                {watches.map((c, i) => (
                  <li key={c.id} className="flex items-baseline justify-between gap-4">
                    <span className={cn("font-black leading-normal", i ? "text-2xl text-paper/80" : "text-4xl text-gold")}>{c.word}</span>
                    <span className="text-right text-ink-300">{c.name}</span>
                  </li>
                ))}
              </ul>
            </Part>
          )}

          <Part title="Account">
            <div className="divide-y divide-white/10 rounded-2xl bg-ink-850 ring-1 ring-white/10">
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 font-semibold">
                  <KeyRound size={18} className="text-gold" /> <T>Change password</T>
                  <ChevronDown size={18} className="ml-auto transition-transform duration-500 ease-[var(--ease-soft)] group-open:rotate-180" />
                </summary>
                <div className="px-5 pb-5 pt-1">
                  <PasswordForm first={false} />
                </div>
              </details>
              <Suspense fallback={null}>
                <StudioLink />
              </Suspense>
              <form action={logout}>
                <button className="flex w-full items-center gap-3 px-5 py-4 text-left font-semibold">
                  <LogOut size={18} className="text-gold" /> <T>Log out</T>
                </button>
              </form>
            </div>
          </Part>
        </aside>
      </div>
    </div>
  );
}

/** Holds the place of the photo and name while the member's details load. */
function Loading() {
  return (
    <div aria-hidden className="gutter relative -mt-24 flex animate-pulse flex-col gap-5 md:-mt-28 md:flex-row md:items-end md:gap-8">
      <div className="size-32 shrink-0 rounded-full bg-ink-800 ring-8 ring-ink-950 md:size-44" />
      <div className="space-y-4 md:pb-5">
        <div className="h-10 w-64 max-w-full rounded-lg bg-ink-800 md:h-14 md:w-96" />
        <div className="h-5 w-40 rounded bg-ink-800" />
      </div>
    </div>
  );
}

/** On its own, so checking for Studio access never holds up the page. */
async function StudioLink() {
  if (!(await myAccess())) return null;
  return (
    <a href="/studio" className="flex items-center gap-3 px-5 py-4 font-semibold">
      <Clapperboard size={18} className="text-gold" /> <T>Open the Studio</T>
    </a>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-6 text-2xl font-extrabold tracking-tight"><T>{title}</T></h2>
      {children}
    </section>
  );
}

function Slate({ label, value, full }: { label: string; value: string; full?: boolean }) {
  return (
    <div className={cn("bg-ink-900 px-4 py-3", full && "col-span-2 last:rounded-b-2xl")}>
      <dt className="text-xs text-ink-300"><T>{label}</T></dt>
      <dd className="type-condensed mt-0.5 break-words text-lg font-bold leading-tight">{value}</dd>
    </div>
  );
}
