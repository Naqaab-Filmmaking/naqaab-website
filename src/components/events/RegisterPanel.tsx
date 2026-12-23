"use client";

import { ArrowLeft, ArrowRight, BellRing, CalendarDays, Check, Clock, Loader2, MapPin, Ticket, X } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ctaLabel, dateStrip, formatEventDate, isExpired, type ClubEvent } from "@/content/events";
import { cn } from "@/lib/cn";
import { MAX_TEXT } from "@/lib/limits";
import { usePageState } from "@/lib/usePageState";
import { useScrollLock } from "@/components/motion/SmoothScroll";
import { T } from "@/components/T";

/**
 * BookMyShow-style booking card (sticky on desktop, bottom bar on phones) and a
 * step-by-step register sheet: Details → Event questions → Review → Ticket.
 * Expired events show a disabled "Event over" button and point to the films.
 */
export function RegisterPanel({ event: e }: { event: ClubEvent }) {
  const [open, setOpen] = usePageState(false);
  const backdropDown = useRef(false);
  useScrollLock(open);
  // false on the server and during hydration, true after: safe gate for the portal.
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const r = e.registration;
  const expired = isExpired(e);
  const canOpen = !expired && (r.status === "open" || r.status === "notify");

  // Tearing the stub off this event's ticket (TearableTicket) lands here with #register.
  useEffect(() => {
    const check = () => {
      if (location.hash !== "#register" || !canOpen) return;
      history.replaceState(null, "", location.pathname + location.search);
      setOpen(true);
    };
    const t = setTimeout(check);
    addEventListener("hashchange", check);
    return () => {
      clearTimeout(t);
      removeEventListener("hashchange", check);
    };
  }, [canOpen, setOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (k: KeyboardEvent) => k.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  const price = r.status === "open" ? r.price : expired ? "Event over" : r.status === "notify" ? "Opening soon" : "Closed";
  const cta = canOpen ? (
    <button onClick={() => setOpen(true)} className={btn}>
      {r.status === "open" ? <Ticket size={18} /> : <BellRing size={18} />} {ctaLabel(e)}
    </button>
  ) : (
    <button disabled className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.06] px-5 py-3 font-bold text-ink-300">
      {ctaLabel(e)}
    </button>
  );

  return (
    <>
      {/* Desktop booking card */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/10 bg-ink-850 lg:block">
        <ul className="space-y-3.5 p-6 text-[15px]">
          <Fact Icon={CalendarDays}>{expired ? `Ended ${formatEventDate(e.endDate ?? e.date)}` : e.date ? formatEventDate(e.date) : e.dateNote}</Fact>
          {e.time && <Fact Icon={Clock}>{e.time}{e.duration ? ` · ${e.duration}` : ""}</Fact>}
          {!e.time && e.duration && <Fact Icon={Clock}>{e.duration}</Fact>}
          <Fact Icon={MapPin}>{e.venue ?? "Venue to be announced"}</Fact>
        </ul>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 px-6 py-5">
          <div>
            <p className={cn("text-lg font-black", expired && "text-alert-soft")}>{price}</p>
            {r.status === "open" && r.closesAt && <p className="text-xs text-ink-400"><T>Closes</T> {formatEventDate(r.closesAt)}</p>}
          </div>
          <div className="w-40">{cta}</div>
        </div>
        {expired && (
          <div className="border-t border-white/10 bg-alert/10 px-6 py-4 text-sm">
            <p className="font-bold text-paper"><T>This event is over.</T></p>
            {r.status === "closed" && r.note && <p className="mt-1 text-ink-300">{r.note}</p>}
            {e.films?.length ? (
              <Link href="/movies" className="mt-3 inline-flex items-center gap-1.5 font-semibold text-gold">
                <T>Watch the films</T> <ArrowRight size={15} className="nudge" />
              </Link>
            ) : null}
          </div>
        )}
        {r.status === "notify" && <p className="border-t border-white/10 px-6 py-4 text-sm text-ink-400">{r.note}</p>}
      </div>

      {/* Phone bottom bar (sits above the tab bar) */}
      <div data-booking-bar className="fixed inset-x-0 bottom-[calc(60px+env(safe-area-inset-bottom))] z-30 flex items-center justify-between gap-4 border-t border-white/10 bg-ink-900/95 px-5 py-3 backdrop-blur-xl md:bottom-0 lg:hidden">
        <div className="min-w-0">
          <p className={cn("truncate font-bold", expired && "text-alert-soft")}>{price}</p>
          <p className="truncate text-xs text-ink-400">{dateStrip(e)}</p>
        </div>
        <div className="w-40 shrink-0">{cta}</div>
      </div>

      {/* Portalled to <body>: the sticky <aside> is its own stacking context and would trap z-index. */}
      {mounted &&
        createPortal(
      <AnimatePresence>
        {open && canOpen && (
          <motion.div
            className="fixed inset-0 z-[70] flex items-end justify-center bg-ink-950/80 backdrop-blur-sm md:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            // Close only on a click that starts and ends on the backdrop. Pulling the ticket stub
            // past the panel's edge ends over the backdrop too, and must not close the sheet.
            onPointerDown={(ev) => (backdropDown.current = ev.target === ev.currentTarget)}
            onClick={(ev) => backdropDown.current && ev.target === ev.currentTarget && setOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={`Register for ${e.title}`}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              onClick={(ev) => ev.stopPropagation()}
              className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-ink-850 p-6 md:rounded-3xl md:p-8"
              data-lenis-prevent
            >
              {r.status === "open" ? <RegisterSteps event={e} onClose={() => setOpen(false)} /> : <NotifyForm event={e} onClose={() => setOpen(false)} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
          document.body,
        )}
    </>
  );
}

const noop = () => () => {};

const btn =
  "press sheen inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-5 py-3 font-bold text-ink-950 shadow-[0_8px_24px_-8px_rgba(226,182,95,0.55)] hover:bg-gold-soft disabled:opacity-60";

function Fact({ Icon, children }: { Icon: typeof Clock; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-ink-300">
      <Icon size={18} className="shrink-0 text-ink-400" />
      <span>{children}</span>
    </li>
  );
}

/* ---------- Step-by-step registration ---------- */

type Values = Record<string, string>;
const STEP_FIELDS = [["name", "email", "phone"], ["college", "year", "teamName", "teamSize"]];

function RegisterSteps({ event: e, onClose }: { event: ClubEvent; onClose: () => void }) {
  const r = e.registration.status === "open" ? e.registration : null;
  const team = r?.kind === "team";
  const extra = r?.extraFields ?? [];
  const steps = ["Your details", "About you", "Review"];
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [sending, setSending] = useState(false);
  const [code, setCode] = useState("");

  const set = (k: string) => (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setV((s) => ({ ...s, [k]: ev.target.value }));

  // Quick client checks so people can't skip ahead with empty fields; the server re-validates everything.
  function check(i: number) {
    const err: Record<string, string> = {};
    if (i === 0) {
      if ((v.name ?? "").trim().length < 2) err.name = "Enter your full name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v.email ?? "").trim())) err.email = "Enter a valid email address.";
      if (!/^(\+?91)?[6-9]\d{9}$/.test((v.phone ?? "").replace(/[\s-]/g, ""))) err.phone = "Enter a 10-digit mobile number.";
    }
    if (i === 1) {
      if (!(v.college ?? "").trim()) err.college = "Tell us your college and branch.";
      if (team && !(v.teamName ?? "").trim()) err.teamName = "Give your team a name.";
      for (const f of extra) if (f.required && !v[f.name]) err[f.name] = `Choose ${f.label.toLowerCase()}.`;
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  }

  /** Sends the registration; true when it was saved, and the ticket shows. */
  async function submit(form: HTMLFormElement): Promise<boolean> {
    setSending(true);
    setMsg("");
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: e.slug, ...v, website: new FormData(form).get("website") }), // website = bot trap
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setCode(data.code);
        return true;
      }
      const errs: Record<string, string> = data.errors ?? {};
      setErrors(errs);
      setMsg(errs.event ?? data.message ?? "Check the highlighted fields.");
      const back = STEP_FIELDS.findIndex((fs) => fs.some((f) => errs[f])) ;
      const extraBack = extra.some((f) => errs[f.name]) ? 1 : -1;
      const to = back >= 0 ? back : extraBack;
      if (to >= 0) setStep(to);
    } catch {
      setMsg("You seem to be offline. Try again when you're connected.");
    } finally {
      setSending(false);
    }
    return false;
  }

  if (code) return <TicketView event={e} code={code} name={v.name} onClose={onClose} />;

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-gold"><T>Register</T></p>
          <h2 className="mt-1 truncate text-xl font-black">{e.title}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full bg-white/8">
          <X size={18} />
        </button>
      </div>

      {/* Stepper */}
      <ol className="mb-6 grid grid-cols-3 gap-2" aria-label="Registration steps">
        {steps.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined}>
            <div className="h-1 overflow-hidden rounded-full bg-white/10">
              <motion.div className="h-full bg-gold" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.35 }} />
            </div>
            <p className={cn("mt-2 text-xs font-semibold", i === step ? "text-paper" : "text-ink-400")}>{s}</p>
          </li>
        ))}
      </ol>

      <form
        noValidate
        onSubmit={(ev) => {
          ev.preventDefault();
          if (step < 2) {
            if (check(step)) setStep(step + 1);
          } else submit(ev.currentTarget);
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.2 }} className="space-y-4">
            {step === 0 && (
              <>
                <F name="name" label="Full name" autoComplete="name" value={v.name ?? ""} onChange={set("name")} error={errors.name} />
                <F name="email" label="Email" type="email" autoComplete="email" value={v.email ?? ""} onChange={set("email")} error={errors.email} />
                <F name="phone" label="Mobile number" type="tel" inputMode="tel" autoComplete="tel" value={v.phone ?? ""} onChange={set("phone")} error={errors.phone} />
              </>
            )}
            {step === 1 && (
              <>
                <F name="college" label="College & branch" value={v.college ?? ""} onChange={set("college")} error={errors.college} />
                <F name="year" label="Year of study (optional)" value={v.year ?? ""} onChange={set("year")} />
                {team && (
                  <>
                    <F name="teamName" label="Team name" value={v.teamName ?? ""} onChange={set("teamName")} error={errors.teamName} />
                    <F name="teamSize" label={`Team size (${r?.teamSize?.min ?? 1}–${r?.teamSize?.max ?? 10})`} type="number" value={v.teamSize ?? ""} onChange={set("teamSize")} error={errors.teamSize} />
                  </>
                )}
                {extra.map((f) =>
                  f.type === "select" ? (
                    <div key={f.name}>
                      <p className="mb-2 text-sm font-semibold">{f.label}</p>
                      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={f.label}>
                        {f.options?.map((o) => (
                          <button
                            type="button"
                            role="radio"
                            aria-checked={v[f.name] === o}
                            key={o}
                            onClick={() => setV((s) => ({ ...s, [f.name]: o }))}
                            className={cn(
                              "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                              v[f.name] === o ? "border-gold bg-gold text-ink-950" : "border-white/15 text-ink-300 hover:border-white/35",
                            )}
                          >
                            {o}
                          </button>
                        ))}
                      </div>
                      {errors[f.name] && <p className="mt-1.5 text-sm text-[#ff9b8b]">{errors[f.name]}</p>}
                    </div>
                  ) : (
                    <F key={f.name} name={f.name} label={f.label} value={v[f.name] ?? ""} onChange={set(f.name)} error={errors[f.name]} />
                  ),
                )}
              </>
            )}
            {step === 2 && (
              <dl className="divide-y divide-white/8 rounded-2xl border border-white/10 text-sm">
                {[
                  ["Event", e.title],
                  ["When", dateStrip(e)],
                  ["Name", v.name],
                  ["Email", v.email],
                  ["Mobile", v.phone],
                  ["College", v.college],
                  v.year && ["Year", v.year],
                  team && ["Team", `${v.teamName} (${v.teamSize})`],
                  ...extra.map((f) => v[f.name] && [f.label, v[f.name]]),
                  ["Entry", r?.price],
                ]
                  .filter((x): x is [string, string] => Array.isArray(x))
                  .map(([k, val]) => (
                    <div key={k} className="flex justify-between gap-4 px-4 py-3">
                      <dt className="text-ink-400">{k}</dt>
                      <dd className="text-right font-semibold">{val}</dd>
                    </div>
                  ))}
              </dl>
            )}
          </motion.div>
        </AnimatePresence>

        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
        {msg && <p role="alert" className="mt-4 rounded-xl bg-alert/15 px-4 py-3 text-sm text-[#ff9b8b]">{msg}</p>}

        {step < 2 ? (
          <div className="mt-6 flex gap-3">
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 font-semibold">
                <ArrowLeft size={16} className="nudge nudge-back" /> <T>Back</T>
              </button>
            )}
            <button type="submit" disabled={sending} className={btn}>
              <T>Continue</T> <ArrowRight size={18} className="nudge" />
            </button>
          </div>
        ) : (
          <div className="mt-6 flex gap-3">
            <button type="button" onClick={() => setStep(1)} className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 font-semibold">
              <ArrowLeft size={16} className="nudge nudge-back" /> <T>Back</T>
            </button>
            <button type="submit" disabled={sending} className={btn}>
              {sending ? <Loader2 size={18} className="animate-spin" /> : <Ticket size={18} />} <T>Confirm registration</T>
            </button>
          </div>
        )}
        <p className="mt-3 text-center text-xs text-ink-400"><T>Your details are used only for this event.</T></p>
      </form>
    </div>
  );
}

function TicketView({ event: e, code, name, onClose }: { event: ClubEvent; code: string; name?: string; onClose: () => void }) {
  return (
    <div className="text-center">
      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18 }} className="mx-auto grid size-14 place-items-center rounded-full bg-ok text-ink-950">
        <Check size={28} strokeWidth={3} />
      </motion.span>
      <h2 className="type-wide mt-5 text-2xl font-black"><T>You’re registered.</T></h2>
      <p className="mt-1 text-sm text-ink-400"><T>Screenshot this ticket and keep the code. We can’t show it again.</T></p>
      <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 }} className="relative mx-auto mt-6 overflow-hidden rounded-2xl bg-paper text-left text-ink-950">
        <div className="flex items-center justify-between border-b border-dashed border-ink-950/25 px-5 py-4">
          <p className="eyebrow text-gold-ink"><T>Admit one</T></p>
          <p className="font-mono text-sm font-bold">{code}</p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xl font-black">{e.title}</p>
          <p className="mt-1 text-sm text-ink-600">
            {dateStrip(e)}
            {e.venue ? ` · ${e.venue}` : ""}
          </p>
          {name && <p className="mt-3 text-sm font-semibold">{name}</p>}
        </div>
        <span className="absolute -left-3 top-[52px] size-6 rounded-full bg-ink-850" />
        <span className="absolute -right-3 top-[52px] size-6 rounded-full bg-ink-850" />
      </motion.div>
      <button onClick={onClose} className="mt-6 text-sm font-semibold text-gold">
        <T>Done</T>
      </button>
    </div>
  );
}

/* ---------- Notify me (events without open registration yet) ---------- */

function NotifyForm({ event: e, onClose }: { event: ClubEvent; onClose: () => void }) {
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const fd = new FormData(ev.currentTarget);
    setSending(true);
    setMsg("");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(fd.entries()), source: `notify:${e.slug}` }),
      });
      const data = await res.json();
      if (res.ok && data.ok) setDone(true);
      else setMsg(data.message ?? "Check your name and email.");
    } catch {
      setMsg("You seem to be offline. Try again when you're connected.");
    } finally {
      setSending(false);
    }
  }

  if (done)
    return (
      <div className="text-center">
        <h2 className="type-wide text-2xl font-black"><T>We’ll let you know.</T></h2>
        <p className="mt-2 text-ink-300"><T>You’re on the list for</T> {e.title}.</p>
        <button onClick={onClose} className="mt-6 text-sm font-semibold text-gold">
          <T>Done</T>
        </button>
      </div>
    );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-xl font-black"><T>Get notified:</T> {e.title}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-9 shrink-0 place-items-center rounded-full bg-white/8">
          <X size={18} />
        </button>
      </div>
      <F name="name" label="Full name" autoComplete="name" />
      <F name="email" label="Email" type="email" autoComplete="email" />
      {msg && <p role="alert" className="rounded-xl bg-alert/15 px-4 py-3 text-sm text-[#ff9b8b]">{msg}</p>}
      <button disabled={sending} className={btn}>
        {sending && <Loader2 size={18} className="animate-spin" />} <T>Notify me</T>
      </button>
    </form>
  );
}

function F({ name, label, error, ...rest }: { name: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={`reg-${name}`} className="mb-1.5 block text-sm font-semibold">
        <T>{label}</T>
      </label>
      <input
        id={`reg-${name}`}
        name={name}
        maxLength={MAX_TEXT}
        aria-invalid={!!error}
        className={cn("w-full rounded-xl border bg-ink-900 px-4 py-3 text-paper focus:outline-none", error ? "border-alert" : "border-white/10 focus:border-gold/60")}
        {...rest}
      />
      {error && <p className="mt-1 text-sm text-[#ff9b8b]">{error}</p>}
    </div>
  );
}
