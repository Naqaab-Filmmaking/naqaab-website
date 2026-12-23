"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { changePassword, type FormState } from "@/app/actions";
import { T } from "@/components/T";

/** The first time, people have just typed their temporary password, so it isn't asked for again. */
export function PasswordForm({ first }: { first: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, {});
  return (
    <form action={action} className="space-y-5">
      {!first && <Field name="current" label="Current password" autoComplete="current-password" />}
      <Field name="next" label="New password (at least 10 characters)" autoComplete="new-password" />
      <Field name="confirm" label="New password again" autoComplete="new-password" />
      {state.error && <p role="alert" className="rounded-xl bg-alert/15 px-4 py-3 text-sm text-alert-soft">{state.error}</p>}
      {state.done && <p role="status" className="rounded-xl bg-ok/15 px-4 py-3 text-sm text-ok">{state.done}</p>}
      <button disabled={pending} className="press inline-flex w-full items-center justify-center gap-2 rounded-xl bg-paper py-4 font-bold text-ink-950 hover:bg-white disabled:opacity-60">
        {pending && <Loader2 size={18} className="animate-spin" />} <T>Save password</T>
      </button>
    </form>
  );
}

function Field({ name, label, autoComplete }: { name: string; label: string; autoComplete: string }) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-sm font-semibold">
        <T>{label}</T>
      </label>
      <input id={name} name={name} type="password" autoComplete={autoComplete} required className="w-full rounded-xl border border-white/20 bg-ink-950/60 px-4 py-3.5 focus:border-gold/60 focus:outline-none" />
    </div>
  );
}
