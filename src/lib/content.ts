// Typed accessors for the content collections, shared by every page.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Publication = CollectionEntry<'publications'>['data'] & { id: string };
export type NewsItem = CollectionEntry<'news'>['data'] & { id: string };

async function one<C extends 'site' | 'people' | 'research'>(c: C, id: string) {
  const entry = await getEntry(c, id);
  if (!entry) throw new Error(`Missing content: ${c}/${id}`);
  return entry.data as CollectionEntry<C>['data'];
}

export const getSite = () => one('site', 'site');
export const getPeople = () => one('people', 'people');
export const getResearch = () => one('research', 'research');

/** All publications, newest first; within a year, the order in the YAML. */
export async function getPublications(): Promise<Publication[]> {
  const all = await getCollection('publications');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => b.year - a.year);
}

/** News, newest first. Dates of different precision compare as strings (2025 < 2025-07). */
export async function getNews(): Promise<NewsItem[]> {
  const all = await getCollection('news');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-02-10" -> "10 Feb 2026", "2025-07" -> "Jul 2025", "2025" -> "2025". */
export function formatDate(d: string): string {
  const [y, m, day] = d.split('-');
  if (day) return `${Number(day)} ${MONTHS[Number(m) - 1]} ${y}`;
  if (m) return `${MONTHS[Number(m) - 1]} ${y}`;
  return y ?? d;
}

/** "Preetika Karnal" -> "P. Karnal"; "Chung-Yuen Hui" -> "C.-Y. Hui"; "Daniel B. Knorr Jr." -> "D. B. Knorr Jr." */
export function shortName(full: string): string {
  const parts = full.trim().split(/\s+/);
  const suffix = /^(Jr\.?|Sr\.?|II|III)$/.test(parts.at(-1) ?? '') ? parts.pop() : undefined;
  // Particles such as "van" stay with the surname.
  let i = parts.length - 1;
  while (i > 1 && /^(van|von|de|der|den|da|di|le|la)$/.test(parts[i - 1] ?? '')) i--;
  const given = parts.slice(0, i);
  const surname = parts.slice(i).join(' ');
  const initials = given.map((g) => (g.endsWith('.') && g.length <= 3 ? g : g.split('-').map((h) => `${h[0]}.`).join('-'))).join(' ');
  return [initials, surname, suffix].filter(Boolean).join(' ');
}

export const isPI = (name: string) => /\bKarnal$/.test(name.trim());

/** Volume(issue), pages, e.g. "42(7), 5440–5451" or "205, 401–413". */
export function volumeLine(p: Pick<Publication, 'volume' | 'issue' | 'pages'>): string {
  const vol = p.volume ? `${p.volume}${p.issue ? `(${p.issue})` : ''}` : '';
  const pages = p.pages ? p.pages.replace(/-/g, '–') : '';
  return [vol, pages].filter(Boolean).join(', ');
}

export const typeLabel = { article: 'Article', review: 'Review', thesis: 'Thesis' } as const;

/** Display names for the profile keys in site.links. */
export const linkLabel: Record<string, string> = {
  google_scholar: 'Google Scholar',
  orcid: 'ORCID',
  linkedin: 'LinkedIn',
  institute: 'IIT Indore',
  un_sdgs: 'UN Sustainable Development Goals',
};
