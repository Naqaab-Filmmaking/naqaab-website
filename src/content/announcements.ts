export type Audience = "guest" | "member" | "all";

export type Announcement = {
  id: string;
  message: string;
  linkLabel?: string;
  href?: string;
  audience: Audience;
  priority: number; // higher wins
  startsAt?: string; // ISO date
  endsAt?: string;
};

export const announcements: Announcement[] = [
  {
    id: "recruitment-waitlist-2026",
    message: "Naqaab recruitments are coming.",
    linkLabel: "Join the waitlist",
    href: "/join",
    audience: "guest",
    priority: 10,
  },
  {
    id: "picks-coming-soon",
    message: "NQ Picks, the members' film club, is coming soon.",
    linkLabel: "See what's coming",
    href: "/picks",
    audience: "member",
    priority: 5,
  },
];

/** Highest-priority announcement for an audience, ignoring dates (used in the static shell). */
export function staticAnnouncement(role: "guest" | "member", list: Announcement[] = announcements) {
  return list
    .filter((a) => !a.startsAt && !a.endsAt)
    .filter((a) => a.audience === "all" || a.audience === role)
    .sort((a, b) => b.priority - a.priority)[0];
}

/** The single highest-priority announcement that is live for this audience today. */
export function activeAnnouncement(role: "guest" | "member", now = new Date(), list: Announcement[] = announcements) {
  const today = now.toISOString().slice(0, 10);
  return list
    .filter((a) => a.audience === "all" || a.audience === role)
    .filter((a) => (!a.startsAt || a.startsAt <= today) && (!a.endsAt || a.endsAt >= today))
    .sort((a, b) => b.priority - a.priority)[0];
}
