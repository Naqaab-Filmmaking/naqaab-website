/**
 * Member-only content for the member strip.
 * Keep entries real: leave a list empty rather than inventing items.
 */
export type MemberNotice = { id: string; title: string; detail: string; when?: string; href?: string; isNext?: boolean }; // isNext: the next club activity

export const memberNotices: MemberNotice[] = [
  {
    id: "picks-soon",
    title: "NQ Picks is on its way",
    detail: "Ratings, reviews and the Weekly Pick open for members soon.",
    href: "/picks",
  },
];
