"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { changeActive, newPassword, type PersonState } from "@/app/studio/actions";

const HEADINGS: Record<string, string> = { id: "ID", account: "Website account", active: "Active", correction: "Says is wrong in our records", created_at: "First sent", updated_at: "Last sent", team_name: "Team", team_size: "Team size", heard_from: "Heard from", code: "Ticket" };
const heading = (c: string) => HEADINGS[c] ?? c[0].toUpperCase() + c.slice(1);
const show = (v: unknown) =>
  v == null || v === "" ? "" : v === true ? "Yes" : v === false ? "No" : Array.isArray(v) ? v.join(", ") : typeof v === "object" ? Object.entries(v).map(([k, a]) => `${k}: ${a}`).join(", ") : String(v);

export function PeopleTable({ rows, members }: { rows: Record<string, unknown>[]; members: boolean }) {
  const [search, setSearch] = useState("");
  const columns = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  const found = rows.filter((r) => columns.some((c) => show(r[c]).toLowerCase().includes(search.toLowerCase())));
  if (!rows.length) return <p>Nobody here yet.</p>;
  return (
    <>
      <input type="search" aria-label="Search" placeholder={`Search ${rows.length}`} value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="studio-table">
        <table>
          <thead>
            <tr>
              {columns.map((c) => <th key={c}>{heading(c)}</th>)}
              {members && <th>Change</th>}
            </tr>
          </thead>
          <tbody>
            {found.slice(0, 300).map((r, i) => (
              <tr key={i}>
                {columns.map((c) => <td key={c}>{show(r[c])}</td>)}
                {members && <td><MemberButtons id={String(r.id)} active={r.active === true} /></td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {found.length > 300 && <p>Showing the first 300. Search to find the rest.</p>}
    </>
  );
}

function MemberButtons({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  const [state, setState] = useState<PersonState>({});
  const [sure, setSure] = useState<"password" | "active" | null>(null);
  const [busy, start] = useTransition();
  const run = (what: "password" | "active") => {
    if (sure !== what) return setSure(what);
    setSure(null);
    start(async () => {
      setState(await (what === "password" ? newPassword(id) : changeActive(id, !active)));
      router.refresh();
    });
  };
  return (
    <>
      <button disabled={busy} onClick={() => run("password")}>{sure === "password" ? "Sure? Their old one stops working" : "New password"}</button>
      <button disabled={busy} onClick={() => run("active")}>{sure === "active" ? "Sure?" : active ? "Switch off" : "Switch on"}</button>
      {state.password && <p>Temporary password: <code>{state.password}</code><br />Give it only to them. It won’t be shown again.</p>}
      {state.error && <p role="alert" className="studio-error">{state.error}</p>}
    </>
  );
}
