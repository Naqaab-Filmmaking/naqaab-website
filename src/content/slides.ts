/**
 * Hero carousel slides ("Home banners" in the Studio). The originals: Studio edits show on top of these.
 * Keep 3–5 live slides. Copy must be factual.
 */
export type HeroSlide = {
  id: string;
  audience: "guest" | "member" | "all";
  eyebrow: string; // e.g. "NAQAAB ORIGINAL"
  title: string;
  meta?: string; // the "Tamil | Hindi | …" line
  status?: { text: string; tone: "green" | "gold" };
  synopsis: string;
  /** Wide background art. */
  art?: string;
  /** Portrait poster shown as key art on the right (for film slides). */
  poster?: string;
  /** Typographic key art for films without a poster yet (rendered as a designed card). */
  keyArt?: { kicker: string; title: string; line?: string };
  /** Plays once over the art (first slide only). */
  video?: { webm: string; mp4: string };
  cta: { label: string; href: string; icon: "play" | "arrow" };
  infoHref?: string;
  trust?: string;
  badge?: string; // bottom-right chip, like Prime's rating chip
};

export const slides: HeroSlide[] = [
  {
    id: "welcome",
    audience: "all",
    eyebrow: "Naqaab Filmmaking · MIT Manipal",
    title: "We make films.",
    meta: "Short films | 10 Day Filmmaking Challenge | Screenings",
    status: { text: "Every 10DFC 2026 film, in one place", tone: "green" },
    synopsis:
      "The filmmaking club of MIT Manipal. Writers, shooters, editors and actors making cinema together every semester.",
    art: "/media/brand/keyart-gold-mask.jpg",
    video: { webm: "/media/video/sting-720p.webm", mp4: "/media/video/sting-720p.mp4" },
    cta: { label: "Watch our films", href: "/movies", icon: "play" },
    infoHref: "/#collective",
    trust: "Free to watch",
  },
  {
    id: "mannpasand",
    audience: "all",
    eyebrow: "Naqaab Original · Our most-watched film",
    title: "Mannpasand",
    meta: "Hindi | Romance | Drama | Written & directed by Sarthak VP",
    status: { text: "Naqaab's most-watched release on YouTube", tone: "green" },
    synopsis: "A school love story. A boy's wish to be obeyed comes true, and he learns the difference between being obeyed and being chosen.",
    keyArt: { kicker: "Naqaab Original", title: "Mannpasand", line: "Being obeyed is not the same as being chosen." },
    cta: { label: "Watch now", href: "/movies/mannpasand", icon: "play" },
    infoHref: "/movies/mannpasand",
    trust: "Free to watch",
    badge: "Naqaab Original",
  },
  {
    id: "10dfc-2026",
    audience: "all",
    eyebrow: "10DFC 2026",
    title: "Ten days. Seven films.",
    meta: "Countdown | Blur | Stay | Punched In | Con Artist | Fareb E Ishq | Maal Practice",
    status: { text: "Premiered 5 Nov 2026 · MV Seminar Hall", tone: "gold" },
    synopsis: "One secret theme, ten days to write, shoot and cut. Here is everything the 2026 challenge produced.",
    art: "/media/photos/screening-8.jpg",
    cta: { label: "Watch the films", href: "/movies", icon: "play" },
    infoHref: "/events",
    badge: "10DFC",
  },
  {
    id: "blur",
    audience: "all",
    eyebrow: "10DFC 2026 · Minion Standard Time",
    title: "Blur",
    meta: "Directed by Aaryan Iyer",
    status: { text: "From the 10 Day Filmmaking Challenge", tone: "green" },
    synopsis: "Story by Aaryan Iyer, Srujathi C and Virupaksha. Shot by Sokka Madhav and Abinav S T, mentored by Smyan Pola.",
    poster: "/media/posters/blur.jpg",
    cta: { label: "Watch now", href: "/movies/blur", icon: "play" },
    infoHref: "/movies/blur",
    badge: "Short film",
  },
  {
    id: "recruitments",
    audience: "guest",
    eyebrow: "Join Naqaab",
    title: "Recruitments are coming.",
    meta: "Writing | Direction | Cinematography | Editing | Sound | Acting | Design",
    status: { text: "Waitlist open", tone: "green" },
    synopsis: "The only way into Naqaab is through recruitment. Get on the waitlist and hear first when applications open.",
    art: "/media/photos/screening-4.jpg",
    cta: { label: "Join the waitlist", href: "/join", icon: "arrow" },
    infoHref: "/join",
  },
  {
    id: "picks",
    audience: "member",
    eyebrow: "NQ Picks · Members only",
    title: "The club's film room.",
    meta: "Rate in masks | Weekly Pick | Spoiler-safe talk",
    status: { text: "Coming soon", tone: "gold" },
    synopsis: "Ratings, reviews and the Weekly Pick, for Naqaab members first.",
    art: "/media/photos/screening-5.jpg",
    cta: { label: "See what's coming", href: "/picks", icon: "arrow" },
    infoHref: "/picks",
  },
];

export const slidesFor = (role: "guest" | "member", list: HeroSlide[] = slides) => list.filter((s) => s.audience === "all" || s.audience === role);
