import "server-only";
import type { Favourite } from "@/lib/profile";

/**
 * Film search. The Movie Database (TMDB) when TMDB_TOKEN is set: it has posters. Otherwise, or if it is down,
 * Wikidata: no key needed, no posters. Both are called from our server because some Indian networks block TMDB.
 */
const TMDB = "https://api.tmdb.org/3"; // TMDB's other address: the main one is the one that gets blocked
const options = (headers: HeadersInit): RequestInit => ({ headers, signal: AbortSignal.timeout(6000), next: { revalidate: 86400 } });

async function json(url: string, init: RequestInit) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error(`${new URL(url).hostname} answered ${res.status}`);
  return res.json();
}

async function tmdb(query: string, token: string): Promise<Favourite[]> {
  type Hit = { id: number; title: string; release_date?: string; poster_path: string | null };
  const data: { results: Hit[] } = await json(`${TMDB}/search/movie?include_adult=false&query=${encodeURIComponent(query)}`, options({ Authorization: `Bearer ${token}` }));
  return data.results.map((f) => ({ id: `tmdb:${f.id}`, title: f.title, year: Number(f.release_date?.slice(0, 4)) || null, poster: f.poster_path }));
}

const NOT_A_FILM = /\b(director|actor|actress|writer|screenwriter|producer|designer|editor|composer|critic|character|series|festival|award|soundtrack|company|studio|location|song|album)\b/i;

async function wikidata(query: string): Promise<Favourite[]> {
  type Hit = { id: string; label?: string; description?: string };
  const search = new URLSearchParams({ action: "wbsearchentities", format: "json", language: "en", uselang: "en", type: "item", limit: "50", search: query });
  const data: { search: Hit[] } = await json(`https://www.wikidata.org/w/api.php?${search}`, options({ "User-Agent": "film-search/1.0" }));
  return data.search
    .filter((f) => f.label && /\bfilm\b/i.test(f.description ?? "") && !NOT_A_FILM.test(f.description!))
    .map((f) => ({ id: `wd:${f.id}`, title: f.label!, year: Number(f.description!.match(/\b(18|19|20)\d\d\b/)?.[0]) || null, poster: null }));
}

export async function searchFilms(query: string): Promise<Favourite[]> {
  const token = process.env.TMDB_TOKEN;
  const found = token ? await tmdb(query, token).catch((e) => (console.error("[films]", e), null)) : null;
  return (found ?? (await wikidata(query))).slice(0, 12);
}
