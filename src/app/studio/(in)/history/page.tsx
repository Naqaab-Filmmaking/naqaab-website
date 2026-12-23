import Link from "next/link";
import { VersionButton } from "@/components/studio/VersionButton";
import { requireStudio } from "@/lib/studio/auth";
import { KINDS } from "@/lib/studio/fields";
import { brokenEntry, entries, spaceUsed } from "@/lib/studio/log";
import { when } from "@/lib/studio/when";

const PAGE = 100;

export const instant = false;

export default async function HistoryPage({ searchParams }: PageProps<"/studio/history">) {
  await requireStudio();
  const before = Number((await searchParams).before) || undefined;
  const [log, broken, bytes] = await Promise.all([entries("studio_log", { before, limit: PAGE }), brokenEntry(), spaceUsed()]);
  const space = Math.round((bytes / 1024 ** 3) * 100);
  return (
    <main>
      <header>
        <h1>History</h1>
        <a href="/studio/download?table=log" download>Download the log</a>
      </header>
      <p>Everything done in the Studio. Entries can’t be changed or removed, by anyone here.</p>
      {broken === null && <p className="studio-good">Checked just now: no entry has been tampered with.</p>}
      {broken != null && <p role="alert" className="studio-error">Entry {broken} was changed outside the Studio. Tell the dev team now.</p>}
      {broken === undefined && <p>This is a test log on this computer. The real one is in the database.</p>}
      <p className={space >= 70 ? "studio-error" : undefined}>Photos use {space}% of the free storage.</p>
      <ul className="studio-list">
        {log.map((e) => (
          <li key={e.id}>
            <span>
              {e.actor}: {e.action} {e.type && Object.hasOwn(KINDS, e.type) ? `${KINDS[e.type].name}, ` : ""}
              {e.item?.slice(0, 80)}
              <small>{e.id} · {when(e.at)}</small>
            </span>
            {e.type && Object.hasOwn(KINDS, e.type) && e.data != null && <VersionButton type={e.type} item={e.item!} version={e.id} />}
          </li>
        ))}
      </ul>
      {log.length === PAGE && <Link href={`/studio/history?before=${log.at(-1)!.id}`}>Older</Link>}
    </main>
  );
}
