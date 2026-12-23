import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemList } from "@/components/studio/ItemList";
import { VersionButton } from "@/components/studio/VersionButton";
import { requireStudio } from "@/lib/studio/auth";
import { original, readItems } from "@/lib/studio/content";
import { KINDS } from "@/lib/studio/fields";
import { entries } from "@/lib/studio/log";

export const instant = false;

export default async function ListPage({ searchParams }: PageProps<"/studio/list">) {
  await requireStudio();
  const type = String((await searchParams).type);
  if (!Object.hasOwn(KINDS, type) || KINDS[type].single) notFound();
  const kind = KINDS[type];
  const { items, drafts, removed } = await readItems(type);
  // The last published version of each removed item, to bring it back.
  const gone = await Promise.all(removed.map(async (id) => ({ id, version: (await entries("studio_log", { type, item: id })).find((e) => e.data)?.id ?? (original(type, id) ? 0 : null) })));
  return (
    <main>
      <header>
        <h1>{kind.plural}</h1>
        {type !== "text" && <Link className="studio-main" href={`/studio/edit?type=${type}`}>Add {/^[aeiou]/.test(kind.name) ? "an" : "a"} {kind.name}</Link>}
      </header>
      <p>{kind.about}</p>
      <ItemList
        key={items.map((i) => i.id).join()}
        type={type}
        ordered={!!kind.ordered}
        items={items.map((i) => ({ id: i.id, title: String(i.data[kind.title!] ?? i.id), note: type === "text" ? `Was: ${i.id}` : "", draft: drafts.has(i.id), image: [i.data.poster, i.data.photo, i.data.src, i.data.art, i.data.image].find((v) => typeof v === "string") as string | undefined }))}
      />
      {gone.length > 0 && type !== "text" && (
        <details>
          <summary>Removed ({gone.length})</summary>
          <ul className="studio-list">
            {gone.map((g) => (
              <li key={g.id}>
                <span>{g.id}</span>
                {g.version !== null && <VersionButton type={type} item={g.id} version={g.version} />}
              </li>
            ))}
          </ul>
        </details>
      )}
    </main>
  );
}
