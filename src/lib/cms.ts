import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Announcement } from "@/content/announcements";
import type { ClubEvent } from "@/content/events";
import type { Film } from "@/content/films";
import type { Photo } from "@/content/gallery";
import type { MemberNotice } from "@/content/member";
import type { Person } from "@/content/people";
import type { collective, site } from "@/content/site";
import type { HeroSlide } from "@/content/slides";
import type { Role, SectionId } from "@/lib/sections";
import { applyEntries, type Item } from "@/lib/studio/content";
import { entries } from "@/lib/studio/log";

/**
 * The content layer. Every page reads content through these functions, never from `src/content` directly:
 * they return the originals in `src/content` with everything published in the Studio applied on top.
 * Publishing refreshes the "studio" tag, so changes show at once. If the database can't be reached,
 * the site shows the originals for a minute and tries again.
 */
async function load(type: string): Promise<Item[]> {
  "use cache";
  cacheTag("studio");
  try {
    const rows = await entries("studio_live", { type });
    cacheLife("hours");
    return applyEntries(type, rows);
  } catch (e) {
    console.error("[cms] Using src/content for a minute:", e);
    cacheLife("minutes");
    return applyEntries(type, []);
  }
}

const list = async <T>(type: string, key: "slug" | "id") => (await load(type)).map(({ id, data }) => ({ ...data, [key]: id }) as T);
const single = async <T>(type: string) => (await load(type))[0].data as T;

export const getFilms = () => list<Film>("film", "slug");
export const getEvents = () => list<ClubEvent>("event", "slug");
export const getSlides = () => list<HeroSlide>("slide", "id");
export const getAnnouncements = () => list<Announcement>("announcement", "id");
export const getTeam = () => list<Person>("person", "id");
export const getGallery = () => list<Photo>("photo", "id");
export const getFilm = async (slug: string) => (await getFilms()).find((f) => f.slug === slug);
export const getEvent = async (slug: string) => (await getEvents()).find((e) => e.slug === slug);

export async function getMemberNotices() {
  const all = await list<MemberNotice>("notice", "id");
  return { notices: all.filter((n) => !n.isNext), next: all.find((n) => n.isNext) };
}

/** A page built in the Studio from blocks. */
export type CustomPage = {
  slug: string;
  title: string;
  intro?: string;
  footer?: boolean;
  blocks?: { heading?: string; text?: string; image?: string; alt?: string; youtubeId?: string; button?: string; href?: string }[];
};
export const getPages = () => list<CustomPage>("page", "slug");

export type SiteSettings = Pick<typeof site, "description" | "email" | "instagramUrl" | "youtubeUrl"> & { joinPhoto: string; profileBanner?: string; collective: typeof collective };
export const getSiteSettings = () => single<SiteSettings>("site");

/** The order of Home's sections. The banners always come first. */
export const getHomeSections = async (role: Role): Promise<SectionId[]> => ["hero", ...(await single<Record<Role, SectionId[]>>("home"))[role]];

export const getLook = () => single<{ gold: string; background: string }>("look");

/** Wording changed in the Studio: the original words → the new ones. */
export const getTexts = async () => Object.fromEntries((await load("text")).map((t) => [t.id, (t.data as { to: string }).to]));
