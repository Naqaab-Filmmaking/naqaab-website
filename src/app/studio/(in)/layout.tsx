import Link from "next/link";
import { signOutOfStudio } from "@/app/studio/actions";
import { NavLink } from "@/components/studio/NavLink";
import { requireStudio } from "@/lib/studio/auth";
import { KINDS } from "@/lib/studio/fields";

export default async function StudioShell({ children }: { children: React.ReactNode }) {
  const me = await requireStudio();
  return (
    <div className="studio-shell">
      <nav aria-label="Studio">
        <Link href="/studio" className="studio-name">Naqaab Studio</Link>
        <NavLink href="/studio">Edit on the page</NavLink>
        <p>Content</p>
        {Object.entries(KINDS).map(([type, kind]) => (
          <NavLink key={type} href={`/studio/${kind.single ? "edit" : "list"}?type=${type}`}>{kind.plural}</NavLink>
        ))}
        <p>Club</p>
        <NavLink href="/studio/people">People</NavLink>
        <NavLink href="/studio/history">History</NavLink>
        <form action={signOutOfStudio}>
          <button>Leave the Studio</button>
          <small>{me.name}</small>
        </form>
      </nav>
      {children}
    </div>
  );
}
