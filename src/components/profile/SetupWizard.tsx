"use client";

import { ArrowLeft, ArrowRight, Check, Loader2, Search, X } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useReduceMotion } from "@/lib/useReduceMotion";
import { useEffect, useRef, useState, useTransition } from "react";
import { completeProfile } from "@/app/actions";
import { cinemas } from "@/content/cinemas";
import { cn } from "@/lib/cn";
import type { Favourite, Profile } from "@/lib/profile";
import { FilmPoster } from "./FilmPoster";
import { T } from "@/components/T";

const TOP = 5;
const TITLES = [
  { title: "Is this you?", sub: "This is what the club has on record." },
  { title: "Where do you belong in cinema?", sub: "Pick your home first, then any others you watch." },
  { title: "Your top five films", sub: "Best first. Of all time, not of this week." },
];

type Props = { details: [label: string, value: string][]; profile: Profile | null; posters: boolean };

/** First sign-in: check details, choose a cinema, choose five films. Counts down like the start of a film reel. */
export function SetupWizard({ details, profile, posters }: Props) {
  const reduce = useReduceMotion();
  const top = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState(!!profile?.correction);
  const [correction, setCorrection] = useState(profile?.correction ?? "");
  const [tagline, setTagline] = useState(profile?.tagline ?? "");
  const [home, setHome] = useState<string[]>(profile?.cinemas ?? []);
  const [films, setFilms] = useState<Favourite[]>(profile?.favourites ?? []);
  const [error, setError] = useState("");
  const [saving, startSaving] = useTransition();

  const go = (to: number) => {
    setError("");
    setStep(to);
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  };
  const finish = () =>
    startSaving(async () => {
      const result = await completeProfile({ cinemas: home, favourites: films, tagline, correction: wrong ? correction : null });
      if (result?.error) setError(result.error);
    });

  const ready = [!wrong || !!correction.trim(), home.length > 0, films.length === TOP][step];
  const last = step === TITLES.length - 1;

  return (
    <div>
      <div ref={top} tabIndex={-1} style={{ outline: "none" }} className="flex items-center gap-5">
        <span className="leader" aria-hidden>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={step} initial={{ opacity: 0, scale: reduce ? 1 : 1.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              {TITLES.length - step}
            </motion.span>
          </AnimatePresence>
        </span>
        <div>
          <p className="text-sm font-bold text-gold">
            <T>Step</T> {step + 1} <T>of</T> {TITLES.length}
          </p>
          <h1 className="type-wide mt-1 text-2xl font-black leading-tight sm:text-3xl">{TITLES[step].title}</h1>
          <p className="mt-1 text-paper/80">{TITLES[step].sub}</p>
        </div>
      </div>

      <motion.div key={step} initial={{ opacity: 0, x: reduce ? 0 : 40 }} animate={{ opacity: 1, x: 0 }} transition={{ type: "spring", visualDuration: 0.55, bounce: 0.15 }} className="mt-8">
        {step === 0 && (
          <>
            <dl className="grid gap-px overflow-hidden rounded-2xl bg-white/12 sm:grid-cols-2">
              {details.map(([label, value]) => (
                <div key={label} className="bg-ink-950/70 px-5 py-4 last:odd:sm:col-span-2">
                  <dt className="text-sm text-ink-300"><T>{label}</T></dt>
                  <dd className="mt-0.5 break-words font-bold sm:text-lg">{value}</dd>
                </div>
              ))}
            </dl>
            <label className="mt-6 block font-semibold">
              <T>Your tagline</T> <span className="font-normal text-ink-300"><T>(optional)</T></span>
              <input
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                maxLength={120}
                placeholder="One line about you, like on a film poster"
                className="mt-2 w-full rounded-xl border border-white/20 bg-ink-950/60 px-4 py-3 font-normal placeholder:text-ink-300 focus:border-gold/60 focus:outline-none"
              />
            </label>
            <label className="mt-5 flex w-fit cursor-pointer items-center gap-3 font-semibold">
              <input type="checkbox" checked={wrong} onChange={(e) => setWrong(e.target.checked)} className="size-5 accent-gold" />
              <T>Something here is wrong</T>
            </label>
            {wrong && (
              <textarea
                value={correction}
                onChange={(e) => setCorrection(e.target.value)}
                maxLength={500}
                rows={3}
                aria-label="What should we fix?"
                placeholder="What should we fix? The club updates its records."
                className="mt-3 w-full rounded-xl border border-white/20 bg-ink-950/60 px-4 py-3 placeholder:text-ink-300 focus:border-gold/60 focus:outline-none"
              />
            )}
          </>
        )}

        {step === 1 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {cinemas.map((c) => {
              const place = home.indexOf(c.id);
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={place >= 0}
                  onClick={() => setHome(place >= 0 ? home.filter((h) => h !== c.id) : [...home, c.id])}
                  className={cn("press relative rounded-2xl border p-4 text-left", place >= 0 ? "border-gold bg-gold text-ink-950" : "border-white/15 bg-ink-950/60 hover:border-white/40")}
                >
                  <span className="block whitespace-nowrap pb-1 text-lg font-black leading-normal sm:text-2xl">{c.word}</span>
                  <span className="mt-2 block font-bold leading-tight">{c.name}</span>
                  <span className={cn("text-sm", place >= 0 ? "text-ink-950/80" : "text-ink-300")}>{c.language}</span>
                  {place >= 0 && (
                    <span className="absolute bottom-3 right-3 flex h-6 min-w-6 items-center justify-center rounded-full bg-ink-950 px-1.5 text-xs font-bold text-gold">
                      {place ? <Check size={14} /> : "Home"}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && <FilmPicker films={films} onChange={setFilms} home={home} posters={posters} />}
      </motion.div>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-alert/20 px-4 py-3 text-sm text-alert-soft">
          {error}
        </p>
      )}

      <div className="mt-8 flex items-center gap-3">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className="press flex h-13 items-center gap-2 rounded-xl border border-white/20 px-5 font-bold">
            <ArrowLeft size={18} className="nudge nudge-back" /> <T>Back</T>
          </button>
        ) : (
          <Link href={profile ? "/profile" : "/"} className="rounded-xl px-2 py-3 font-semibold text-paper/80 hover:text-paper">
            <T>{profile ? "Cancel" : "Do this later"}</T>
          </Link>
        )}
        <button
          type="button"
          disabled={!ready || saving}
          onClick={() => (last ? finish() : go(step + 1))}
          className="press ml-auto flex h-13 items-center gap-2 rounded-xl bg-paper px-6 font-bold text-ink-950 hover:bg-white disabled:opacity-40"
        >
          <T>{step === 0 ? (wrong ? "Continue" : "Yes, that’s me") : last ? (profile ? "Save profile" : "Roll the film") : "Continue"}</T>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <ArrowRight size={18} className="nudge" />}
        </button>
      </div>
    </div>
  );
}

function FilmPicker({ films, onChange, home, posters }: { films: Favourite[]; onChange: (f: Favourite[]) => void; home: string[]; posters: boolean }) {
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<{ query: string; films?: Favourite[] }>({ query: "" }); // no films: the search failed
  const term = query.trim();
  const ideas = home
    .flatMap((id) => cinemas.find((c) => c.id === id)?.films ?? [])
    .filter((t) => !films.some((f) => f.title === t))
    .slice(0, 8);

  useEffect(() => {
    if (!term) return;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/films?q=${encodeURIComponent(term)}`, { signal: stop.signal });
        setFound({ query: term, films: res.ok ? await res.json() : undefined });
      } catch {
        if (!stop.signal.aborted) setFound({ query: term });
      }
    }, 280);
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [term]);

  const toggle = (f: Favourite) => {
    if (films.some((x) => x.id === f.id)) onChange(films.filter((x) => x.id !== f.id));
    else if (films.length < TOP) {
      onChange([...films, f]);
      setQuery("");
      setFound({ query: "" });
    }
  };

  return (
    <>
      <ol className="grid grid-cols-5 gap-2 sm:gap-4">
        {Array.from({ length: TOP }, (_, i) => {
          const film = films[i];
          return (
            <li key={film?.id ?? i} className="relative aspect-[2/3]">
              {film ? (
                <motion.button
                  type="button"
                  layout
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", visualDuration: 0.45, bounce: 0.3 }}
                  onClick={() => toggle(film)}
                  aria-label={`Number ${i + 1}: ${film.title}. Remove`}
                  className="group absolute inset-0 overflow-hidden rounded-xl ring-2 ring-gold"
                >
                  <FilmPoster film={film} sizes="150px" />
                  <span className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-ink-950/85 group-hover:bg-alert">
                    <X size={14} />
                  </span>
                </motion.button>
              ) : (
                <span className="absolute inset-0 grid place-items-center rounded-xl border border-dashed border-white/30 bg-ink-950/40 text-3xl font-black text-paper/50">{i + 1}</span>
              )}
            </li>
          );
        })}
      </ol>

      {films.length < TOP ? (
        <>
          <label className="relative mt-6 block">
            <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-300" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={`Search for your number ${films.length + 1}`}
              placeholder={`Search for your number ${films.length + 1}`}
              className="w-full rounded-xl border border-white/20 bg-ink-950/60 py-4 pl-12 pr-4 text-lg placeholder:text-ink-300 focus:border-gold/60 focus:outline-none"
            />
          </label>

          {!term && (
            <div className="mt-4 flex flex-wrap gap-2">
              {ideas.map((t) => (
                <button key={t} type="button" onClick={() => setQuery(t)} className="press rounded-full border border-white/20 bg-ink-950/50 px-4 py-2 text-sm font-semibold">
                  {t}
                </button>
              ))}
            </div>
          )}

          <div role="status" className="mt-4 text-sm text-paper/80">
            <T>{term && found.query !== term && "Searching…"}</T>
            <T>{term && found.query === term && !found.films && "Film search isn’t answering. Try again in a minute."}</T>
            <T>{term && found.query === term && found.films?.length === 0 && "No film by that name. Check the spelling, or try its English title."}</T>
          </div>

          {term && !!found.films?.length && (
            <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {found.films.map((f) => (
                <li key={f.id}>
                  <button type="button" onClick={() => toggle(f)} disabled={films.some((x) => x.id === f.id)} className="press block w-full text-left disabled:opacity-35">
                    <span className="relative block aspect-[2/3] overflow-hidden rounded-xl ring-1 ring-white/15">
                      <FilmPoster film={f} sizes="150px" />
                    </span>
                    <span className="mt-1.5 block truncate text-sm font-semibold">{f.title}</span>
                    <span className="text-xs text-ink-300">{f.year ?? "Year unknown"}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-6 text-lg font-bold"><T>That’s a festival. Tap a film to swap it.</T></p>
      )}
      <FilmCredit posters={posters} />
    </>
  );
}

export function FilmCredit({ posters }: { posters: boolean }) {
  return (
    <p className="mt-6 text-xs text-ink-300">
      {posters ? "This product uses the TMDB API but is not endorsed or certified by TMDB." : "Film details from Wikidata."}
    </p>
  );
}
