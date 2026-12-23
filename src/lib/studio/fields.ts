/**
 * Everything the Studio can edit. The forms, the checks and the saved data all come from this list.
 * Field names match the types in src/content. To make something new editable: add its field here,
 * then read it in the component. STUDIO.md explains the rule.
 */
export type Field = {
  name: string;
  label: string;
  kind: "text" | "long" | "number" | "date" | "link" | "youtube" | "image" | "colour" | "choice" | "yesno" | "lines" | "list" | "group" | "order";
  help?: string;
  required?: boolean;
  max?: number; // letters, or entries in a list
  options?: [value: string, label: string][]; // choice and order
  fields?: Field[]; // list and group
};

export type Kind = {
  name: string;
  plural: string;
  about: string;
  fields: Field[];
  title?: string; // the field that names an item
  single?: boolean; // one form instead of a list
  ordered?: boolean; // can be moved up and down
  page?: string; // where to see it; {id} is the item
};

const AUDIENCE: Field = { name: "audience", label: "Who sees it", kind: "choice", required: true, options: [["all", "Everyone"], ["guest", "Guests only"], ["member", "Members only"]] };
const SECTIONS: [string, string][] = [
  ["productions", "Our films"],
  ["collective", "About the club"],
  ["events", "Events"],
  ["picks", "NQ Picks"],
  ["gallery", "Gallery"],
  ["team", "Team"],
  ["join", "Join Naqaab"],
];

export const KINDS: Record<string, Kind> = {
  film: {
    name: "film",
    plural: "Films",
    about: "Every film on the site. Paste a YouTube link to make one playable.",
    title: "title",
    page: "/movies/{id}",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "titleNative", label: "Title in its own script", kind: "text" },
      { name: "year", label: "Year", kind: "number", required: true },
      { name: "origin", label: "Collection", kind: "text", required: true, help: "Films with the same collection appear together, such as Naqaab Original." },
      { name: "format", label: "Type", kind: "text", help: "Such as Short Film or Music Video." },
      { name: "published", label: "Released on", kind: "date" },
      { name: "youtubeId", label: "YouTube link", kind: "youtube" },
      { name: "poster", label: "Poster", kind: "image", help: "Shown beside the title on film cards. Portrait works best. Without one, the YouTube thumbnail fills the card." },
      { name: "tagline", label: "Tagline", kind: "text" },
      { name: "synopsis", label: "Story", kind: "long" },
      { name: "language", label: "Language", kind: "text" },
      { name: "genres", label: "Genres", kind: "lines" },
      { name: "runtimeMin", label: "Length in minutes", kind: "number" },
      { name: "production", label: "Production", kind: "text" },
      { name: "credits", label: "Credits", kind: "list", max: 40, help: "Spell names as in the member records, so they show on members' profiles.", fields: [{ name: "role", label: "Role", kind: "text", required: true }, { name: "names", label: "Names", kind: "lines" }] },
      { name: "bestOf", label: "Place in Best of Naqaab", kind: "number", help: "1 is first. Empty keeps it out of that row. Only films with a YouTube link and no portrait poster show there; the newest Naqaab Originals fill the rest." },
      { name: "latest", label: "Place in Latest", kind: "number" },
      { name: "note", label: "Note", kind: "text" },
    ],
  },
  event: {
    name: "event",
    plural: "Events",
    about: "Events, registration and the questions people answer.",
    title: "title",
    page: "/events/{id}",
    fields: [
      { name: "title", label: "Name", kind: "text", required: true },
      { name: "category", label: "Type", kind: "choice", required: true, options: ["Competition", "Screening", "Recruitment", "Workshop"].map((c) => [c, c]) },
      { name: "status", label: "Stage", kind: "choice", required: true, options: [["upcoming", "Coming up"], ["tba", "Dates not set"], ["past", "Finished"]] },
      { name: "summary", label: "One-line summary", kind: "text", required: true, max: 300 },
      { name: "date", label: "Starts", kind: "date" },
      { name: "endDate", label: "Ends", kind: "date" },
      { name: "dateNote", label: "Shown when there is no date", kind: "text" },
      { name: "time", label: "Time", kind: "text" },
      { name: "duration", label: "Duration", kind: "text" },
      { name: "venue", label: "Place", kind: "text" },
      { name: "language", label: "Language", kind: "text" },
      { name: "eligibility", label: "Who can come", kind: "text" },
      { name: "image", label: "Wide picture", kind: "image", required: true },
      { name: "poster", label: "Poster", kind: "image" },
      { name: "about", label: "About, one paragraph per line", kind: "lines", max: 20 },
      {
        name: "registration",
        label: "Registration",
        kind: "group",
        fields: [
          { name: "status", label: "Registration is", kind: "choice", required: true, options: [["open", "Open"], ["notify", "Not open: collect emails"], ["closed", "Closed"]] },
          { name: "note", label: "Message when not open", kind: "text", max: 300 },
          { name: "kind", label: "Who registers", kind: "choice", options: [["individual", "One person"], ["team", "A team"]] },
          { name: "teamSize", label: "Team size", kind: "group", fields: [{ name: "min", label: "Smallest", kind: "number" }, { name: "max", label: "Largest", kind: "number" }] },
          { name: "price", label: "Price", kind: "text", help: "Such as Free or ₹ 100." },
          { name: "closesAt", label: "Last day to register", kind: "date" },
          { name: "capacity", label: "Seats", kind: "number" },
          {
            name: "extraFields",
            label: "Extra questions",
            kind: "list",
            max: 15,
            fields: [
              { name: "label", label: "Question", kind: "text", required: true },
              { name: "name", label: "Short name", kind: "text", required: true, help: "One word, such as laptop. Don't change it after people register." },
              { name: "type", label: "Answer", kind: "choice", required: true, options: [["text", "They type it"], ["select", "They choose from a list"]] },
              { name: "options", label: "Choices", kind: "lines" },
              { name: "required", label: "Must be answered", kind: "yesno" },
            ],
          },
        ],
      },
      { name: "highlights", label: "Highlights", kind: "list", max: 12, fields: [{ name: "title", label: "Title", kind: "text", required: true }, { name: "detail", label: "Detail", kind: "text", max: 300 }] },
      { name: "thingsToKnow", label: "Things to know", kind: "lines" },
      { name: "films", label: "Related films", kind: "lines", help: "The last part of each film's address, such as countdown." },
      { name: "faq", label: "Questions and answers", kind: "list", max: 20, fields: [{ name: "q", label: "Question", kind: "text", required: true }, { name: "a", label: "Answer", kind: "long", required: true }] },
    ],
  },
  slide: {
    name: "banner",
    plural: "Home banners",
    about: "The big sliding banners at the top of Home. Three to five work best.",
    title: "title",
    ordered: true,
    page: "/",
    fields: [
      { name: "title", label: "Headline", kind: "text", required: true },
      AUDIENCE,
      { name: "eyebrow", label: "Small line above", kind: "text", required: true },
      { name: "synopsis", label: "Text", kind: "long", required: true, max: 400 },
      { name: "meta", label: "Details line", kind: "text" },
      { name: "art", label: "Wide background picture", kind: "image" },
      { name: "poster", label: "Poster on the right", kind: "image" },
      { name: "cta", label: "Button", kind: "group", fields: [{ name: "label", label: "Words", kind: "text", required: true }, { name: "href", label: "Goes to", kind: "link", required: true }, { name: "icon", label: "Icon", kind: "choice", required: true, options: [["play", "Play"], ["arrow", "Arrow"]] }] },
      { name: "infoHref", label: "Info button goes to", kind: "link" },
      { name: "status", label: "Highlighted line", kind: "group", fields: [{ name: "text", label: "Words", kind: "text", required: true }, { name: "tone", label: "Colour", kind: "choice", required: true, options: [["green", "Green"], ["gold", "Gold"]] }] },
      { name: "keyArt", label: "Title card, when there is no poster", kind: "group", fields: [{ name: "kicker", label: "Small line", kind: "text", required: true }, { name: "title", label: "Title", kind: "text", required: true }, { name: "line", label: "Line below", kind: "text" }] },
      { name: "video", label: "Background video files", kind: "group", fields: [{ name: "webm", label: "WebM file", kind: "link", required: true }, { name: "mp4", label: "MP4 file", kind: "link", required: true }] },
      { name: "trust", label: "Small print", kind: "text" },
      { name: "badge", label: "Corner label", kind: "text" },
    ],
  },
  announcement: {
    name: "announcement",
    plural: "Gold bar",
    about: "The gold bar at the top of every page. The one with the highest priority shows.",
    title: "message",
    page: "/",
    fields: [
      { name: "message", label: "Message", kind: "text", required: true },
      AUDIENCE,
      { name: "priority", label: "Priority", kind: "number", required: true, help: "The highest number wins." },
      { name: "href", label: "Goes to", kind: "link" },
      { name: "linkLabel", label: "Link words", kind: "text" },
      { name: "startsAt", label: "First day", kind: "date" },
      { name: "endsAt", label: "Last day", kind: "date" },
    ],
  },
  notice: {
    name: "notice",
    plural: "Member notices",
    about: "Shown on Home to signed-in members only.",
    title: "title",
    page: "/",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "detail", label: "Details", kind: "long", required: true, max: 400 },
      { name: "when", label: "When", kind: "text" },
      { name: "href", label: "Goes to", kind: "link" },
      { name: "isNext", label: "This is the club's next activity", kind: "yesno" },
    ],
  },
  person: {
    name: "person",
    plural: "Board",
    about: "The board cards on Home. Portraits also show on the Members page.",
    title: "name",
    ordered: true,
    page: "/#team",
    fields: [
      { name: "name", label: "Name", kind: "text", required: true },
      { name: "role", label: "Position", kind: "text", required: true },
      { name: "photo", label: "Portrait", kind: "image" },
    ],
  },
  photo: {
    name: "photo",
    plural: "Gallery",
    about: "Photos in the gallery on Home.",
    title: "alt",
    ordered: true,
    page: "/#gallery",
    fields: [
      { name: "src", label: "Photo", kind: "image", required: true },
      { name: "alt", label: "What it shows", kind: "text", required: true, help: "Read aloud to people who can't see it." },
      { name: "wide", label: "Show it wide", kind: "yesno" },
    ],
  },
  page: {
    name: "page",
    plural: "Extra pages",
    about: "New pages you build from blocks, such as a privacy page.",
    title: "title",
    page: "/p/{id}",
    fields: [
      { name: "title", label: "Title", kind: "text", required: true },
      { name: "intro", label: "Opening line", kind: "long", max: 400 },
      { name: "footer", label: "Link to it at the bottom of the site", kind: "yesno" },
      {
        name: "blocks",
        label: "Blocks",
        kind: "list",
        max: 60,
        help: "Fill only what a block needs. It shows in this order: heading, text, picture, video, button.",
        fields: [
          { name: "heading", label: "Heading", kind: "text" },
          { name: "text", label: "Text", kind: "long", max: 5000 },
          { name: "image", label: "Picture", kind: "image" },
          { name: "alt", label: "What the picture shows", kind: "text" },
          { name: "youtubeId", label: "YouTube link", kind: "youtube" },
          { name: "button", label: "Button words", kind: "text" },
          { name: "href", label: "Button goes to", kind: "link" },
        ],
      },
    ],
  },
  home: {
    name: "Home layout",
    plural: "Home layout",
    about: "Which sections Home shows, and in what order. The banners always come first.",
    single: true,
    page: "/",
    fields: [
      { name: "guest", label: "For guests", kind: "order", required: true, options: SECTIONS },
      { name: "member", label: "For members", kind: "order", required: true, options: SECTIONS },
    ],
  },
  site: {
    name: "Club details",
    plural: "Club details",
    about: "Facts about the club, numbers, contact details and fixed pictures.",
    single: true,
    page: "/#collective",
    fields: [
      { name: "description", label: "Short description", kind: "long", required: true, max: 300, help: "Shown at the bottom of the site and in search results." },
      { name: "email", label: "Contact email", kind: "text", required: true },
      { name: "instagramUrl", label: "Instagram", kind: "link" },
      { name: "youtubeUrl", label: "YouTube channel", kind: "link" },
      { name: "joinPhoto", label: "Picture on the Join page", kind: "image", required: true },
      { name: "profileBanner", label: "Banner on members' profiles", kind: "image", help: "A wide picture. Empty shows our film posters." },
      {
        name: "collective",
        label: "About the club",
        kind: "group",
        fields: [
          { name: "brief", label: "Text", kind: "long", required: true, max: 600 },
          { name: "photos", label: "Three pictures", kind: "list", max: 3, fields: [{ name: "src", label: "Picture", kind: "image", required: true }, { name: "alt", label: "What it shows", kind: "text", required: true }] },
          { name: "crafts", label: "Crafts, in the moving band", kind: "lines" },
          { name: "stats", label: "Numbers", kind: "list", max: 5, fields: [{ name: "label", label: "What it counts", kind: "text", required: true }, { name: "value", label: "Number", kind: "number", required: true }, { name: "suffix", label: "After it, such as + or K+", kind: "text", max: 5 }, { name: "verified", label: "Checked by the board (hidden until ticked)", kind: "yesno" }] },
          { name: "statsSource", label: "Where the numbers come from", kind: "text" },
        ],
      },
    ],
  },
  look: {
    name: "Colours",
    plural: "Colours",
    about: "The site's main colours. Combinations that are hard to read are refused.",
    single: true,
    page: "/",
    fields: [
      { name: "gold", label: "Accent", kind: "colour", required: true },
      { name: "background", label: "Background", kind: "colour", required: true, help: "Must be very dark." },
    ],
  },
  text: {
    name: "wording",
    plural: "Changed wording",
    about: "Headings, buttons and other words you changed on the page. Remove one to bring back the original.",
    title: "to",
    fields: [{ name: "to", label: "New words", kind: "long", required: true, max: 1000 }],
  },
};

export type Data = Record<string, unknown>;
export type Errors = Record<string, string>;

// Photos already in the project, or uploaded to our own storage. Runs on the server only.
const isImage = (v: string) => /^\/(media|uploads)\/[\w./-]+$/.test(v) || (!!process.env.SUPABASE_URL && v.startsWith(`${process.env.SUPABASE_URL}/storage/v1/object/public/media/`));
const isLink = (v: string) => /^(\/(?![/\\])|#|https:\/\/)\S*$/.test(v); // never javascript: or another site pretending to be ours
const youtubeId = (v: string) => v.match(/(?:v=|youtu\.be\/|shorts\/|embed\/|live\/|^)([\w-]{11})(?:[?&#]|$)/)?.[1];

/** How far apart two colours are, 1 to 21. Text needs 4.5. */
export function contrast(a: string, b: string) {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [x, y] = [light(a), light(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}

/** Keeps only known fields, in the right shape and size. Errors are keyed like "credits.0.role". */
export function check(fields: Field[], raw: unknown, errors: Errors = {}, path = ""): Data {
  const from = (raw && typeof raw === "object" ? raw : {}) as Data;
  const out: Data = {};
  for (const f of fields) {
    const at = path + f.name;
    const value = checkField(f, from[f.name], errors, at);
    if (value !== undefined) out[f.name] = value;
    else if (f.required && !errors[at]) errors[at] = "Fill this in.";
  }
  return out;
}

function checkField(f: Field, v: unknown, errors: Errors, at: string): unknown {
  const fail = (message: string) => void (errors[at] = message);
  if (f.kind === "yesno") return v === true ? true : undefined;
  if (f.kind === "group") {
    const inner: Errors = {};
    const value = check(f.fields!, v, inner, `${at}.`);
    if (!Object.keys(value).length) return undefined; // an empty group is simply left out
    Object.assign(errors, inner);
    return value;
  }
  if (f.kind === "list" || f.kind === "lines" || f.kind === "order") {
    const max = f.max ?? 30;
    const list = Array.isArray(v) ? v : [];
    if (list.length > max) return fail(`At most ${max}.`);
    if (f.kind === "list") return list.length ? list.map((row, i) => check(f.fields!, row, errors, `${at}.${i}.`)) : f.name === "credits" ? [] : undefined;
    const words = list.filter((w): w is string => typeof w === "string").map((w) => w.trim().slice(0, 1000)).filter(Boolean);
    if (f.kind === "order") return [...new Set(words)].filter((w) => f.options!.some(([o]) => o === w));
    return words.length ? words : f.name === "about" || f.name === "names" ? [] : undefined;
  }
  if (f.kind === "number") {
    if (v === undefined || v === null || v === "") return undefined;
    return Number.isFinite(Number(v)) && Math.abs(Number(v)) < 1e9 ? Number(v) : fail("Type a number.");
  }
  const text = typeof v === "string" ? v.trim() : "";
  if (!text) return undefined;
  const max = f.max ?? (f.kind === "long" ? 2000 : 200);
  if (f.kind === "youtube") return youtubeId(text) ?? fail("Paste the film's YouTube link.");
  if (text.length > Math.max(max, f.kind === "image" || f.kind === "link" ? 500 : 0)) return fail(`At most ${max} characters.`);
  if (f.kind === "choice" && !f.options!.some(([o]) => o === text)) return fail("Choose one.");
  if (f.kind === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(text)) return fail("Choose a date.");
  if (f.kind === "image" && !isImage(text)) return fail("Upload a picture.");
  if (f.kind === "link" && !isLink(text)) return fail("Start with / for a page here, or https:// for another site.");
  if (f.kind === "colour" && !/^#[0-9a-f]{6}$/i.test(text)) return fail("Choose a colour.");
  return text;
}

/** Checks that need the whole form. */
export function checkKind(type: string, raw: unknown): { data: Data; errors: Errors } {
  const errors: Errors = {};
  const data = check(KINDS[type].fields, raw, errors);
  const reg = data.registration as Data | undefined;
  if (type === "event") {
    if (!reg) errors["registration.status"] = "Choose one.";
    if (reg?.status === "open" && !reg.kind) errors["registration.kind"] = "Choose one.";
    if (reg?.status === "open" && !reg.price) errors["registration.price"] = "Fill this in.";
    for (const [i, q] of ((reg?.extraFields as Data[]) ?? []).entries()) if (!/^[a-z][a-zA-Z0-9]{0,30}$/.test(String(q.name))) errors[`registration.extraFields.${i}.name`] = "One word in small letters.";
  }
  if (type === "slide" && !data.cta) errors["cta.label"] = "Fill this in.";
  if (type === "look" && !Object.keys(errors).length) {
    if (contrast(String(data.background), "#f4eee3") < 14) errors.background = "Too light. Text would be hard to read.";
    else if (contrast(String(data.gold), String(data.background)) < 6) errors.gold = "Too dark to read on that background.";
  }
  return { data, errors };
}

/** "My New Film!" → "my-new-film" */
export const slugify = (s: string) =>
  s.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
