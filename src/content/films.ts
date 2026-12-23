/**
 * Film catalogue. The original films. Studio edits show on top of these.
 * Facts come from the club's posters and records. Do not invent loglines:
 * leave `tagline`/`synopsis` undefined until the team provides them.
 *
 * To make a film playable, add its YouTube video ID (the part after `v=`).
 */

import { archive } from "./archive";

export type Credit = { role: string; names: string[] };

export type Film = {
  slug: string;
  title: string;
  /** Title in its original script, when the poster uses one. */
  titleNative?: string;
  year: number;
  format?: string; // Short Film, Music Video, …
  published?: string; // YouTube release date, YYYY-MM-DD
  origin: string; // the collection it belongs to, such as "Naqaab Original"
  language?: string;
  genres?: string[];
  tagline?: string;
  synopsis?: string;
  /** Path under /public, portrait poster. */
  poster?: string;
  youtubeId?: string;
  runtimeMin?: number;
  production?: string;
  credits: Credit[];
  /** Manually curated rows (board decision 25 Nov 2026). */
  bestOf?: number; // order within "Best of Naqaab"; undefined = not in the row
  latest?: number; // order within "Latest"
  note?: string;
};

const originals: Film[] = [
  {
    slug: "mannpasand",
    title: "Mannpasand",
    year: 2026,
    origin: "Naqaab Original",
    format: "Short Film",
    published: "2026-10-08",
    youtubeId: "yF3ATSiuEF8",
    runtimeMin: 27,
    titleNative: "मनपसंद",
    language: "Hindi",
    genres: ["Romance", "Drama"],
    tagline: "Being obeyed is not the same as being chosen.",
    synopsis:
      "A school love story. A boy's wish to be obeyed comes true, and he learns the difference between being obeyed and being chosen.",
    note: "Naqaab's most-watched release on YouTube.",
    credits: [
      { role: "Written, directed and edited by", names: ["Sarthak VP"] },
      { role: "AD & additional story", names: ["Kumar Abhishek"] },
      { role: "Director of photography", names: ["Koushik Muvva"] },
      { role: "Colourist", names: ["Ashutosh Kumar Verma"] },
      { role: "Production manager", names: ["Parth Niraj Kumar"] },
      { role: "Production designer", names: ["Kiah D'souza"] },
      { role: "Make-up & costume", names: ["Vyshnavi Raghunath"] },
      {
        role: "Cast",
        names: [
          "Siddharth Pareek",
          "Simran Dhingra",
          "Sahil Pore",
          "Niharika Prasad",
          "Aarush Srivastava",
          "Anwesha Neog",
          "Ashesh Verma",
          "Shravani Bhor",
        ],
      },
    ],
    bestOf: 1,
  },
  {
    slug: "countdown",
    title: "Countdown",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/countdown.jpg",
    production: "PPEP Productions",
    credits: [
      { role: "Directed by", names: ["Hemanth B."] },
      { role: "Crew", names: ["Labib", "Saachi", "Siya", "Pranjal", "Aalok"] },
      { role: "Starring", names: ["Abhay", "Rudr", "Snehal", "Nandana", "Himanshu"] },
      { role: "Mentors", names: ["Kanav", "Vamini"] },
    ],
    bestOf: 2,
    latest: 3,
  },
  {
    slug: "blur",
    title: "Blur",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/blur.jpg",
    production: "Minion Standard Time",
    credits: [
      { role: "Directed by", names: ["Aaryan Iyer"] },
      { role: "Story", names: ["Aaryan Iyer", "Srujathi C", "Virupaksha"] },
      { role: "Editing", names: ["Abinav S T"] },
      { role: "Dialogue", names: ["Asrita Maurya", "Aamir Jazeer"] },
      { role: "Cinematography", names: ["Sokka Madhav", "Abinav S T"] },
      { role: "Sound design", names: ["Sokka Madhav", "Aaryan Iyer"] },
      { role: "Set design", names: ["Kartikeya", "Srujathi C"] },
      { role: "Starring", names: ["Asrita Maurya", "Aamir Jazeer", "Srujathi C"] },
      { role: "Mentor", names: ["Smyan Pola"] },
    ],
    bestOf: 3,
    latest: 4,
  },
  {
    slug: "stay",
    title: "Stay",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/stay.jpg",
    production: "Why Do I Love A Serial Killer Productions",
    credits: [],
    bestOf: 4,
    latest: 1,
  },
  {
    slug: "punched-in",
    title: "Punched In",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/punched-in.jpg",
    production: "दिल दो Productions",
    credits: [
      { role: "Directed by", names: ["Aryan Dube", "Shriyani Shenoy"] },
      { role: "Written by", names: ["Aryan Dube", "Suryansh Singh Dev", "Nathan Samuel J", "Shriyani Shenoy"] },
      { role: "Editors", names: ["Nathan Samuel J", "Aryan Dube"] },
      { role: "Cinematography", names: ["Nathan Samuel J", "Aditi R Athreyas", "Shriyani Shenoy", "Aryan Dube"] },
      { role: "Cast", names: ["Suryansh Singh Dev", "Shriyani Shenoy"] },
      { role: "Mentor", names: ["Jaswanth Kumar Bolla"] },
    ],
    bestOf: 5,
    latest: 5,
  },
  {
    slug: "con-artist",
    title: "Con Artist",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/con-artist.jpg",
    production: "Lore Studios",
    credits: [
      {
        role: "The team",
        names: [
          "Eklavya Singhal",
          "Manish R",
          "Vania Saxena",
          "Edison Shyju",
          "Madhuryasiri S",
          "Chethan A T",
          "Saharsh Bansal",
          "Ronak Panda",
        ],
      },
      { role: "Mentors", names: ["Jahnavi", "Aditi"] },
    ],
    bestOf: 6,
    latest: 6,
  },
  {
    slug: "fareb-e-ishq",
    title: "Fareb E Ishq",
    titleNative: "फ़रेब ए इश्क़",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/fareb-ishq.jpg",
    production: "Love Day Studios",
    tagline: "Some love stories are lived once, but remembered forever.",
    credits: [
      { role: "A film by", names: ["V S Tharunpranav"] },
      {
        role: "Team",
        names: [
          "Himesh Navadeep",
          "Vrinda Grover",
          "Amal Reddy",
          "Rohit Smyam",
          "S. Kanvar Pranav Kumar",
          "Aadiththya Srinivasan",
          "Prisha Dalsania",
          "Manasvini J Vasisht",
          "Erica Rebecca Moras",
          "Saanvi Nagpal",
          "Dhruvam Wason",
        ],
      },
    ],
    latest: 2,
  },
  {
    slug: "maal-practice",
    title: "Maal Practice",
    titleNative: "माल Practice",
    year: 2026,
    origin: "10DFC 2026",
    poster: "/media/posters/maal-practice.jpg",
    production: "भंड सूअर Production",
    credits: [
      {
        role: "Team",
        names: ["Harshit", "Neha", "Skanda", "Nileena", "Darshil", "Hareesh", "Parv", "Chitresh", "Mohit", "Vaishnavi", "Karni"],
      },
    ],
    bestOf: 7,
    latest: 7,
  },
];

export const films: Film[] = [...originals, ...archive];

// Helpers are pure: pass the list from `@/lib/cms` (getFilms). The default is this file.
export const getFilm = (slug: string, list: Film[] = films) => list.find((f) => f.slug === slug);

/** The films someone is credited on, with what they did. Matches full names only: "Aditi" could be anyone. */
export const creditsOf = (name: string, list: Film[] = films) =>
  list
    .map((film) => ({
      film,
      roles: film.credits.filter((c) => name.trim().includes(" ") && c.names.some((n) => n.toLowerCase() === name.trim().toLowerCase())).map((c) => c.role.replace(/ by$/, "")),
    }))
    .filter((w) => w.roles.length);

/** Wide art: the film plays on YouTube and has no portrait poster, so its tile shows the 16:9 thumbnail. */
export const isLandscape = (f: Film) => !!f.youtubeId && !f.poster;

/**
 * The big top row. Wide thumbnails only, because portrait posters look small in its large tiles:
 * the board's picks that have one, in their order, then the newest Naqaab Originals to fill it.
 * A picked film with only a poster joins as soon as it gets a YouTube link and its poster is removed.
 */
export const bestOfNaqaab = (list: Film[] = films, fill = 10) => {
  const picked = list.filter((f) => f.bestOf != null && isLandscape(f)).sort((a, b) => a.bestOf! - b.bestOf!);
  const newest = list
    .filter((f) => f.bestOf == null && isLandscape(f) && f.origin === "Naqaab Original")
    .sort((a, b) => (b.published ?? "").localeCompare(a.published ?? ""));
  return [...picked, ...newest].slice(0, Math.max(fill, picked.length));
};

export const latestFilms = (list: Film[] = films) =>
  list.filter((f) => f.latest != null).sort((a, b) => a.latest! - b.latest!);

export const filmsByOrigin = (origin: Film["origin"], list: Film[] = films) => list.filter((f) => f.origin === origin);

export const directorsOf = (f: Film) =>
  f.credits.find((c) => /direct|a film by/i.test(c.role))?.names ?? [];

/** One or two lines about a film. Without a synopsis it states who made it, from the credits. */
export function briefOf(f: Film) {
  if (f.synopsis ?? f.tagline) return (f.synopsis ?? f.tagline)!;
  const by = directorsOf(f).join(" & ") || f.production;
  const cast = f.credits.find((c) => /^(cast|starring)$/i.test(c.role))?.names;
  return `A ${f.origin} film${by ? ` by ${by}` : ""}${cast ? `, starring ${cast.join(", ")}` : ""}`.replace(/\.?$/, ".");
}
