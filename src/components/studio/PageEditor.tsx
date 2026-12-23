"use client";

import { useEffect, useRef, useState } from "react";
import { openItem } from "@/app/studio/actions";
import { KINDS } from "@/lib/studio/fields";
import { ItemForm } from "./ItemForm";

type Open = { type: string; item: NonNullable<Awaited<ReturnType<typeof openItem>>> };

const MARK = `[data-t],[data-edit]{cursor:pointer!important}
[data-t]:hover,[data-edit]:hover:not(:has([data-t]:hover,[data-edit]:hover)){outline:3px solid #2f6bff!important;outline-offset:3px;border-radius:4px}`;

/** Shows the site itself. Clicking words or a card opens its form beside the page. */
export function PageEditor() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [editing, setEditing] = useState(true);
  const [guest, setGuest] = useState(false);
  const [loads, setLoads] = useState(0);
  const [open, setOpen] = useState<Open | null>(null);

  // While this is on, the site shows what guests see. It lasts an hour at most and only ever hides things.
  useEffect(() => {
    document.cookie = `nq_view=${guest ? "guest" : ""}; path=/; samesite=strict; max-age=${guest ? 3600 : 0}`;
    const clear = () => (document.cookie = "nq_view=; path=/; max-age=0");
    addEventListener("pagehide", clear);
    return () => {
      removeEventListener("pagehide", clear);
      clear();
    };
  }, [guest]);

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page || !editing || !loads) return;
    const style = page.createElement("style");
    style.textContent = MARK;
    page.head.append(style);
    const click = async (e: MouseEvent) => {
      const target = (e.target as Element).closest<HTMLElement>("[data-t],[data-edit]");
      if (!target) return;
      e.preventDefault();
      e.stopPropagation();
      const [type, id] = target.dataset.t !== undefined ? ["text", target.dataset.t] : target.dataset.edit!.split("/");
      const item = await openItem(type, id);
      if (item) setOpen({ type, item });
    };
    page.addEventListener("click", click, true);
    return () => {
      style.remove();
      page.removeEventListener("click", click, true);
    };
  }, [editing, loads]);

  const reload = () => frame.current?.contentWindow?.location.reload();
  return (
    <main className="studio-page">
      <header>
        <button aria-pressed={editing} onClick={() => setEditing(true)}>Edit</button>
        <button aria-pressed={!editing} onClick={() => setEditing(false)}>Browse</button>
        <span>{editing ? "Click any words, card or picture to change it." : "Use the site normally, to get to another page."}</span>
        <button aria-pressed={guest} onClick={() => { setGuest(!guest); setTimeout(reload, 50); }}>See it as a guest</button>
      </header>
      <iframe ref={frame} src="/" title="The website" onLoad={() => setLoads((n) => n + 1)} />
      {open && (
        <aside aria-label="Change this">
          <header>
            <h2>{open.type === "text" ? "Change these words" : String(open.item.data[KINDS[open.type].title ?? ""] ?? KINDS[open.type].plural)}</h2>
            <button onClick={() => setOpen(null)}>Close</button>
          </header>
          {open.type === "text" && <p>This changes these words everywhere they appear.</p>}
          <ItemForm key={open.type + open.item.id} type={open.type} item={open.item} onSaved={reload} />
        </aside>
      )}
    </main>
  );
}
