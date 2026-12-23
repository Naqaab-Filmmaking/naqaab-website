/**
 * Events — BookMyShow-style browse → open → register (PRD Changes v1.6).
 * The original events. Studio edits show on top of these. Keep facts real.
 *
 * To open a new event for registration: set `status: "upcoming"`, `date`, and
 * `registration: { status: "open", kind, price }`. Mark finished events `status: "past"`.
 */

export type EventCategory = "Competition" | "Screening" | "Recruitment" | "Workshop";

export type ExtraField = { name: string; label: string; type: "text" | "select"; options?: string[]; required?: boolean };

export type Registration =
  | {
      status: "open";
      kind: "individual" | "team";
      teamSize?: { min: number; max: number };
      price: string; // "Free" or "₹ 100"
      closesAt?: string;
      capacity?: number;
      extraFields?: ExtraField[];
    }
  | { status: "notify"; note: string }
  | { status: "closed"; note?: string };

export type ClubEvent = {
  slug: string;
  title: string;
  category: EventCategory;
  status: "upcoming" | "tba" | "past";
  date?: string; // ISO start date
  endDate?: string; // ISO end date
  dateNote?: string; // shown when there is no date, e.g. "Dates announced soon"
  time?: string;
  duration?: string;
  venue?: string;
  language?: string;
  eligibility?: string;
  summary: string;
  about: string[];
  highlights?: { title: string; detail: string }[];
  thingsToKnow?: string[];
  image: string; // landscape banner
  poster?: string; // portrait card art
  registration: Registration;
  films?: string[];
  faq?: { q: string; a: string }[];
};

export const events: ClubEvent[] = [
  {
    slug: "recruitments",
    title: "Naqaab Recruitments",
    category: "Recruitment",
    status: "tba",
    dateNote: "Dates announced soon",
    venue: "MIT Manipal",
    language: "English, Hindi",
    eligibility: "MIT Manipal students",
    summary: "Register your interest now and be first in line when Naqaab opens applications.",
    about: [
      "Naqaab recruits once a cycle across every craft: writing, direction, cinematography, editing, sound, acting and design.",
      "Register now. When applications open you'll get an email with the dates and the rounds for your craft. Registering doesn't make you a member; selection happens through the recruitment rounds.",
    ],
    highlights: [
      { title: "Every craft", detail: "Writing to sound to production design" },
      { title: "Hear first", detail: "Email the day applications open" },
      { title: "Free", detail: "No fee to register" },
    ],
    thingsToKnow: [
      "Open to MIT Manipal students.",
      "Registering is an expression of interest, not an application.",
      "You can update your details by registering again with the same email.",
    ],
    image: "/media/photos/screening-4.jpg",
    poster: "/media/photos/screening-6.jpg",
    registration: {
      status: "open",
      kind: "individual",
      price: "Free",
      extraFields: [
        {
          name: "craft",
          label: "Craft you're most interested in",
          type: "select",
          required: true,
          options: ["Writing", "Direction", "Cinematography", "Editing", "Sound", "Acting", "Production design", "Publicity & design"],
        },
      ],
    },
  },
  {
    slug: "10dfc-2026",
    title: "10 Day Filmmaking Challenge 2026",
    category: "Competition",
    status: "past",
    endDate: "2026-11-05",
    venue: "MAHE, Manipal",
    language: "Any (English subtitles)",
    duration: "10 days",
    eligibility: "Students of MAHE-affiliated colleges",
    summary: "A secret theme, ten days, one short film. Seven films made it to the premiere.",
    about: [
      "Naqaab's flagship. Participants were grouped into teams by craft, each team got a mentor, and the theme was revealed at the opening.",
      "Everything from writing to editing happened inside ten days. The challenge closed with a premiere screening of every film and the awards on 5 November 2026.",
    ],
    highlights: [
      { title: "7 films", detail: "Premiered on 5 Nov 2026" },
      { title: "6–10 minutes", detail: "Runtime, excluding end credits" },
      { title: "A mentor per team", detail: "Guidance from Naqaab members" },
    ],
    thingsToKnow: [
      "Open to students of colleges affiliated with MAHE.",
      "Runtime 6 to 10 minutes, excluding end credits.",
      "All footage shot during the challenge.",
      "Any language, with English subtitles.",
      "Minimum 720p, horizontal only.",
    ],
    image: "/media/photos/screening-8.jpg",
    poster: "/media/photos/screening-8.jpg",
    registration: { status: "closed", note: "The 2026 challenge is over. Watch the films it produced." },
    films: ["countdown", "blur", "stay", "punched-in", "con-artist", "fareb-e-ishq", "maal-practice"],
  },
  {
    slug: "10dfc-2026-premiere",
    title: "A Night at the Premiere",
    category: "Screening",
    status: "past",
    date: "2026-11-05",
    time: "5:30 PM",
    duration: "3 hours",
    venue: "MV Seminar Hall",
    summary: "Every 10DFC 2026 film on the big screen, followed by the award ceremony.",
    about: ["The closing night of the 10 Day Filmmaking Challenge 2026: seven films, a packed hall and the awards."],
    image: "/media/photos/screening-9.jpg",
    poster: "/media/photos/premiere-invite.jpg",
    registration: { status: "closed", note: "This screening has ended." },
    films: ["countdown", "blur", "stay", "punched-in", "con-artist", "fareb-e-ishq", "maal-practice"],
  },
];

export const getEvent = (slug: string, list: ClubEvent[] = events) => list.find((e) => e.slug === slug);
export const isExpired = (e: ClubEvent) => e.status === "past";

const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso + "T00:00:00").toLocaleDateString("en-IN", opts);

export const formatEventDate = (iso?: string) => (iso ? fmt(iso, { day: "numeric", month: "short", year: "numeric" }) : "Date to be announced");

/** The BookMyShow-style date strip text on cards. */
export function dateStrip(e: ClubEvent) {
  if (isExpired(e)) return `Ended ${fmt(e.endDate ?? e.date!, { day: "numeric", month: "short" })}`;
  if (e.date) return `${fmt(e.date, { weekday: "short", day: "numeric", month: "short" })}${e.endDate ? " onwards" : ""}`;
  return e.dateNote ?? "Dates soon";
}

export const priceLabel = (e: ClubEvent) => (e.registration.status === "open" ? e.registration.price : isExpired(e) ? "Expired" : "Free");

export const ctaLabel = (e: ClubEvent) =>
  isExpired(e) ? "Event over" : e.registration.status === "open" ? "Register" : e.registration.status === "notify" ? "Notify me" : "Closed";
