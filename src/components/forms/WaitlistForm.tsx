"use client";

import { Check, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { MAX_TEXT } from "@/lib/limits";
import { T } from "@/components/T";

const CRAFTS = ["Writing", "Direction", "Cinematography", "Editing", "Sound", "Acting", "Production design", "Publicity & design"];
const YEARS = ["1st year", "2nd year", "3rd year", "4th year", "Postgraduate"];

type Errors = Partial<Record<string, string>>;

export function WaitlistForm() {
  const [crafts, setCrafts] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = {
      name: fd.get("name"),
      email: fd.get("email"),
      phone: fd.get("phone"),
      college: fd.get("college"),
      year: fd.get("year"),
      crafts,
      heardFrom: fd.get("heardFrom"),
      consent: fd.get("consent") === "on",
      website: fd.get("website"),
    };
    setState("sending");
    setErrors({});
    setMessage("");
    try {
      const res = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (res.ok && data.ok) return setState("done");
      setErrors(data.errors ?? {});
      setMessage(data.message ?? "Check the highlighted fields.");
    } catch {
      setMessage("You seem to be offline. Try again when you're connected.");
    }
    setState("idle");
  }

  return (
    <AnimatePresence mode="wait">
      {state === "done" ? (
        <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl border border-gold/40 bg-ink-850 p-10 text-center">
          <span className="mx-auto mb-6 grid size-16 place-items-center rounded-full bg-gold text-ink-950">
            <Check size={30} strokeWidth={3} />
          </span>
          <h2 className="type-wide text-3xl font-black"><T>You’re on the list.</T></h2>
          <p className="mx-auto mt-3 max-w-md text-ink-300"><T>We’ll email you when Naqaab recruitments open. Until then, go watch our films.</T></p>
        </motion.div>
      ) : (
        <motion.form key="form" onSubmit={submit} noValidate className="space-y-6 rounded-3xl border border-white/8 bg-ink-850 p-6 md:p-10" exit={{ opacity: 0 }}>
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="name" label="Full name" error={errors.name} required autoComplete="name" />
            <Field id="email" label="Email" type="email" error={errors.email} required autoComplete="email" />
            <Field id="phone" label="Phone (optional)" type="tel" error={errors.phone} autoComplete="tel" />
            <Field id="college" label="College & branch" error={errors.college} required placeholder="e.g. MIT, Computer Science" />
            <div>
              <label htmlFor="year" className="mb-2 block text-sm font-semibold"><T>Year of study</T></label>
              <select id="year" name="year" defaultValue="" className={inputCls(!!errors.year)}>
                <option value="" disabled>Choose your year</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
              <ErrorText msg={errors.year} />
            </div>
            <Field id="heardFrom" label="How did you hear about us? (optional)" error={errors.heardFrom} />
          </div>

          <fieldset>
            <legend className="mb-3 text-sm font-semibold"><T>What do you want to do? Pick any.</T></legend>
            <div className="flex flex-wrap gap-2">
              {CRAFTS.map((c) => {
                const on = crafts.includes(c);
                return (
                  <button
                    type="button"
                    key={c}
                    aria-pressed={on}
                    onClick={() => setCrafts((cs) => (on ? cs.filter((x) => x !== c) : [...cs, c]))}
                    className={cn("rounded-full px-4 py-2 text-sm font-semibold transition", on ? "bg-gold text-ink-950" : "border border-white/12 text-ink-300 hover:border-white/30")}
                  >
                    <T>{c}</T>
                  </button>
                );
              })}
            </div>
            <ErrorText msg={errors.crafts} />
          </fieldset>

          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

          <label className="flex items-start gap-3 text-sm text-ink-300">
            <input id="consent" name="consent" type="checkbox" className="mt-0.5 size-5 accent-[var(--color-gold)]" />
            <span><T>Naqaab can contact me about recruitments. My details are used only for this and deleted after the recruitment cycle.</T></span>
          </label>
          <ErrorText msg={errors.consent} />

          {message && <p className="rounded-xl bg-alert/15 px-4 py-3 text-sm text-[#ff9b8b]" role="alert">{message}</p>}

          <button
            disabled={state === "sending"}
            className="press sheen inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-4 text-lg font-bold text-ink-950 transition hover:bg-gold-soft disabled:opacity-60 md:w-auto md:px-10"
          >
            {state === "sending" && <Loader2 size={18} className="animate-spin" />}
            <T>Join the waitlist</T>
          </button>
        </motion.form>
      )}
    </AnimatePresence>
  );
}

const inputCls = (err: boolean) =>
  cn(
    "w-full rounded-xl border bg-ink-900 px-4 py-3.5 text-paper placeholder:text-ink-500 focus:outline-none",
    err ? "border-alert" : "border-white/10 focus:border-gold/60",
  );

function Field({ id, label, error, ...rest }: { id: string; label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold"><T>{label}</T></label>
      <input id={id} name={id} maxLength={MAX_TEXT} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} className={inputCls(!!error)} {...rest} />
      <ErrorText msg={error} id={`${id}-error`} />
    </div>
  );
}

const ErrorText = ({ msg, id }: { msg?: string; id?: string }) =>
  msg ? <p id={id} className="mt-1.5 text-sm text-[#ff9b8b]">{msg}</p> : null;
