"use client";

import { useState, useTransition } from "react";
import { bringBack } from "@/app/studio/actions";

/** Publishes an older version again. */
export function VersionButton({ type, item, version }: { type: string; item: string; version: number }) {
  const [busy, start] = useTransition();
  const [error, setError] = useState("");
  return (
    <>
      {error && <span role="alert" className="studio-error">{error}</span>}
      <button
        disabled={busy}
        onClick={() =>
          start(async () => {
            const problem = await bringBack(type, item, version);
            if (problem) setError(problem);
            else location.reload(); // so an open form shows that version too
          })
        }
      >
        Bring back
      </button>
    </>
  );
}
