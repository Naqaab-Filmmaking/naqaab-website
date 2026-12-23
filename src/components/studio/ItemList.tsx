"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { reorder } from "@/app/studio/actions";

type Row = { id: string; title: string; note: string; draft: boolean; image?: string };

export function ItemList({ type, ordered, items }: { type: string; ordered: boolean; items: Row[] }) {
  const [list, setList] = useState(items);
  const [search, setSearch] = useState("");
  const [saving, start] = useTransition();
  const changed = list.some((row, i) => row.id !== items[i].id);
  const move = (i: number, by: number) => {
    const next = [...list];
    next.splice(i + by, 0, ...next.splice(i, 1));
    setList(next);
  };
  const shown = list.filter((r) => r.title.toLowerCase().includes(search.toLowerCase()));
  return (
    <>
      {items.length > 12 && <input type="search" aria-label="Search" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />}
      <ul className="studio-list">
        {shown.map((row) => {
          const i = list.indexOf(row);
          return (
            <li key={row.id}>
              {row.image && <img src={row.image} alt="" loading="lazy" />}
              <Link href={`/studio/edit?type=${type}&item=${encodeURIComponent(row.id)}`}>
                {row.title}
                {row.draft && <em> Draft, not on the site yet</em>}
                {row.note && <small>{row.note}</small>}
              </Link>
              {ordered && !search && (
                <>
                  <button aria-label={`Move ${row.title} up`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button aria-label={`Move ${row.title} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>↓</button>
                </>
              )}
            </li>
          );
        })}
      </ul>
      {!items.length && <p>Nothing here yet.</p>}
      {changed && <button className="studio-main" disabled={saving} onClick={() => start(() => reorder(type, list.map((r) => r.id)))}>Publish this order</button>}
    </>
  );
}
