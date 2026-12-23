import Link from "next/link";
import { PeopleTable } from "@/components/studio/PeopleTable";
import { requireStudio } from "@/lib/studio/auth";
import { readPeople, TABLES, type TableName } from "@/lib/studio/people";

export const instant = false;

export default async function PeoplePage({ searchParams }: PageProps<"/studio/people">) {
  await requireStudio();
  const asked = String((await searchParams).table);
  const table = (Object.hasOwn(TABLES, asked) ? asked : "members") as TableName;
  const rows = await readPeople(table);
  return (
    <main>
      <header>
        <h1>People</h1>
        <a href={`/studio/download?table=${table}`} download>Download as a spreadsheet</a>
      </header>
      <p className="studio-tabs">
        {Object.entries(TABLES).map(([name, label]) => (
          <Link key={name} href={`/studio/people?table=${name}`} aria-current={name === table ? "page" : undefined}>{label}</Link>
        ))}
      </p>
      {table === "members" && <p>Names, emails and roles come from the club’s spreadsheet. Ask the dev team to import a new one.</p>}
      <PeopleTable key={table} rows={rows} members={table === "members"} />
    </main>
  );
}
