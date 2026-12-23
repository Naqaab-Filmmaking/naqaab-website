"use client";

import { useActionState } from "react";
import { signInToStudio } from "@/app/studio/actions";

/** `setup` is there the first time: they replace the temporary password and connect their phone. */
export function SignInForm({ setup }: { setup?: { secret: string; qr: string } }) {
  const [state, action, pending] = useActionState(signInToStudio, {});
  return (
    <form action={action}>
      <label>
        {setup ? "Temporary Studio password" : "Studio password"}
        <input name="password" type="password" autoComplete={setup ? "off" : "current-password"} required maxLength={128} />
      </label>
      {setup && (
        <>
          <label>
            New Studio password
            <input name="next" type="password" autoComplete="new-password" required minLength={14} maxLength={128} />
            <small>At least 14 characters, and not one you use anywhere else.</small>
          </label>
          <label>
            New password again
            <input name="confirm" type="password" autoComplete="new-password" required minLength={14} maxLength={128} />
          </label>
          <div className="studio-field">
            Scan this with an authenticator app, such as Google Authenticator
            <img className="studio-qr" alt="" src={`data:image/svg+xml,${encodeURIComponent(setup.qr)}`} />
            <small>Can’t scan it? Type this into the app: {setup.secret.match(/.{4}/g)!.join(" ")}</small>
          </div>
          <input type="hidden" name="secret" value={setup.secret} />
        </>
      )}
      <label>
        6-digit code from your authenticator app
        <input name="code" inputMode="numeric" autoComplete="one-time-code" required maxLength={7} />
      </label>
      {state.error && <p role="alert" className="studio-error">{state.error}</p>}
      <button className="studio-main" disabled={pending}>{setup ? "Finish and enter" : "Enter"}</button>
    </form>
  );
}
