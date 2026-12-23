import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemForm } from "@/components/studio/ItemForm";
import { VersionButton } from "@/components/studio/VersionButton";
import { requireStudio } from "@/lib/studio/auth";
import { original, readItem } from "@/lib/studio/content";
import { KINDS } from "@/lib/studio/fields";
import { entries } from "@/lib/studio/log";
import { when } from "@/lib/studio/when";

export const instant = false;

export default async function EditPage({ searchParams }: PageProps<"/studio/edit">) {
  await requireStudio();
  const query = await searchParams;
  const type = String(query.type);
  if (!Object.hasOwn(KINDS, type)) notFound();
  const kind = KINDS[type];
  const id = kind.single ? "main" : typeof query.item === "string" ? query.item : null;
  const item = id === null ? null : await readItem(type, id);
  if (id !== null && !item) notFound();
  const versions = id === null ? [] : await entries("studio_log", { type, item: id, limit: 50 });
  const first = id !== null && original(type, id);
  return (
    <main>
      <header>
        <h1>{item ? (kind.single ? kind.plural : String(item.data[kind.title!] ?? id)) : `New ${kind.name}`}</h1>
        {item && kind.page && <Link href={kind.page.replace("{id}", item.id)} target="_blank">See it on the site</Link>}
      </header>
      <p>{kind.about}</p>
      <ItemForm key={`${type}/${id}`} type={type} item={item} done={item ? String(query.done) : undefined} />
      {(versions.length > 0 || first) && (
        <details>
          <summary>Earlier versions</summary>
          <ul className="studio-list">
            {versions.map((v, i) => (
              <li key={v.id}>
                <span>
                  {when(v.at)} <small>{v.actor}, {v.action}</small>
                </span>
                {i > 0 && v.data != null && <VersionButton type={type} item={id!} version={v.id} />}
              </li>
            ))}
            {first && (
              <li>
                <span>The original</span>
                {versions.length > 0 && <VersionButton type={type} item={id!} version={0} />}
              </li>
            )}
          </ul>
        </details>
      )}
    </main>
  );
}
