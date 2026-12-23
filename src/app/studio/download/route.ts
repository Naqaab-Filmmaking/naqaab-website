import { requireStudio } from "@/lib/studio/auth";
import { entries, record, type Entry } from "@/lib/studio/log";
import { readPeople, TABLES, toCsv, type TableName } from "@/lib/studio/people";

/** A spreadsheet of one table, or of the whole log to keep somewhere safe. */
export async function GET(request: Request) {
  const me = await requireStudio();
  const table = new URL(request.url).searchParams.get("table") ?? "";
  if (table !== "log" && !Object.hasOwn(TABLES, table)) return new Response("Not found", { status: 404 });
  await record({ actor: me.id, action: "downloaded", type: "list", item: table });
  let rows: Record<string, unknown>[];
  if (table === "log") {
    const all: Entry[] = [];
    for (let page = await entries("studio_log"); page.length; page = await entries("studio_log", { before: page.at(-1)!.id })) all.push(...page);
    rows = all;
  } else rows = await readPeople(table as TableName);
  return new Response(toCsv(rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="naqaab-${table}.csv"`, "Cache-Control": "no-store" },
  });
}
