"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [path, query = ""] = href.split("?");
  const type = useSearchParams().get("type") ?? "";
  const here = usePathname();
  const current = query ? query === `type=${type}` : here === path;
  return (
    <Link href={href} aria-current={current ? "page" : undefined}>
      {children}
    </Link>
  );
}
