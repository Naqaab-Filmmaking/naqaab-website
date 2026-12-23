/**
 * Team shown publicly on Home: the 2026–27 board, from the club database.
 * Names and roles only. Optional photos go under /public/media/team.
 */
export type Person = { id?: string; name: string; role: string; photo?: string };

export const team: Person[] = [
  { name: "Tharun Adithyan", role: "President" },
  { name: "Arav Soin", role: "Vice President" },
  { name: "Vyshnavi Raghunath", role: "General Secretary" },
  { name: "Sai Harshith Reddy", role: "Treasurer" },
  { name: "Krish Gandhi", role: "Head, Screenwriting" },
  { name: "Mahitha Ratna", role: "Head, Screenwriting & Marketing" },
  { name: "Adarsh Inaganti", role: "Head, Cinematography & Editing" },
  { name: "Anupam Anand", role: "Head, Cinematography & Editing" },
  { name: "Medhavi Mehta", role: "Head, Marketing" },
  { name: "Kiah Archangela D'Souza", role: "Head, HR & Talent" },
  { name: "Aryan Prakash", role: "Head, HR & Talent" },
];

export const initials = (name: string) =>
  name
    .replace(/^(mr|ms|dr)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
