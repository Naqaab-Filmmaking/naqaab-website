/** The sections of Home. */
export type SectionId = "hero" | "productions" | "collective" | "events" | "picks" | "gallery" | "team" | "join";

export type Role = "guest" | "member";

/** The order until someone changes it in the Studio. The banners ("hero") always come first. The left rail follows it too. */
export const homeDefaults: Record<Role, SectionId[]> = {
  guest: ["productions", "collective", "events", "picks", "gallery", "team", "join"],
  member: ["productions", "collective", "events", "gallery", "team"],
};

/**
 * Left rail = the sections of Home only (PRD Changes v1.2). NQ Picks lives in the top toggle,
 * Explore Movies in the top bar, and Join / Member login in the profile menu.
 */
export type RailItem = {
  id: SectionId;
  label: string;
  /** Where the item goes when you are not on Home. */
  href: string;
  /** Section it scrolls to on Home. */
  section: SectionId;
};

export const railItems: RailItem[] = [
  { id: "hero", label: "Home", href: "/", section: "hero" },
  { id: "productions", label: "Our films", href: "/#productions", section: "productions" },
  { id: "collective", label: "Collective", href: "/#collective", section: "collective" },
  { id: "events", label: "Events", href: "/#events", section: "events" },
  { id: "gallery", label: "Gallery", href: "/#gallery", section: "gallery" },
  { id: "team", label: "Team", href: "/#team", section: "team" },
];
