"use client";

import { Camera, Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { T } from "@/components/T";
import { shrink } from "@/lib/shrink";

/** The member's photo or initials. `canChange` once they have a profile. */
export function ProfilePhoto({ initials, photo, canChange }: { initials: string; photo: string | null; canChange: boolean }) {
  const [src, setSrc] = useState(photo);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const send = async (method: "POST" | "DELETE", file?: File) => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/photo", { method, body: file && (await shrink(file, 512, 150 * 1024)) });
      const result = await res.json();
      if (res.ok) setSrc(result.src ?? null);
      else setError(result.error);
    } catch {
      setError("That photo didn't upload. Try another one.");
    }
    setBusy(false);
  };

  return (
    <div className="shrink-0">
      <label className="group relative block size-32 cursor-pointer rounded-full ring-8 ring-ink-950 has-focus-visible:outline-2 has-focus-visible:outline-gold md:size-44">
        <span className="type-wide relative grid size-full place-items-center overflow-hidden rounded-full bg-gradient-to-br from-gold-soft to-gold-deep text-4xl font-black text-ink-950 md:text-6xl">
          {src ? <Image src={src} alt="" fill unoptimized className="object-cover" /> : initials}
        </span>
        {canChange && (
          <>
            <span aria-hidden className="absolute bottom-1 right-1 grid size-10 place-items-center rounded-full bg-paper text-ink-950 transition-transform duration-500 ease-[var(--ease-soft)] group-hover:scale-110">
              {busy ? <Loader2 size={18} className="animate-spin" /> : <Camera size={18} />}
            </span>
            <input type="file" accept="image/*" disabled={busy} aria-label={src ? "Change your photo" : "Add your photo"} className="sr-only" onChange={(e) => e.target.files?.[0] && send("POST", e.target.files[0])} />
          </>
        )}
      </label>
      {canChange && (
        <p className="mt-3 text-sm text-ink-300 md:text-center">
          <T>Members see this photo</T>
          {src && !busy && (
            <button onClick={() => send("DELETE")} className="mt-1 block underline md:mx-auto">
              <T>Remove photo</T>
            </button>
          )}
        </p>
      )}
      {error && <p role="alert" className="mt-3 max-w-44 text-sm text-alert-soft">{error}</p>}
    </div>
  );
}
