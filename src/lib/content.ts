// Typed accessors for the content collections, shared by every page.
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

export type Publication = CollectionEntry<'publications'>['data'] & { id: string };
export type Thread = CollectionEntry<'research'>['data']['threads'][number];
export type NewsItem = CollectionEntry<'news'>['data'] & { id: string };

async function one<C extends 'site' | 'people' | 'research' | 'highlight'>(c: C, id: string) {
  const entry = await getEntry(c, id);
  if (!entry) throw new Error(`Missing content: ${c}/${id}`);
  return entry.data as CollectionEntry<C>['data'];
}

export const getSite = () => one('site', 'site');
export const getPeople = () => one('people', 'people');
export const getResearch = () => one('research', 'research');
export const getHighlight = () => one('highlight', 'highlight');

/** All publications, newest first; within a year, the order in the YAML. */
export async function getPublications(): Promise<Publication[]> {
  const all = await getCollection('publications');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => b.year - a.year || a.order - b.order);
}

/** The journal as a card label: the full name when it is short, else the abbreviation (as in the reference). */
export const cardVenue = (p: Publication) => (p.venue.length <= 24 || !p.venue_short ? p.venue : p.venue_short);

/** Featured papers in their set order. */
export const featuredOf = (pubs: Publication[]) =>
  pubs.filter((p) => p.featured !== false).sort((a, b) => Number(a.featured) - Number(b.featured));

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
/** Fills {count} (as a word up to twenty, at the start of a sentence) and {first_year}. */
export function fillCounts(text: string, pubs: Publication[]): string {
  const n = pubs.length;
  return text.replace('{count}', WORDS[n] ?? String(n)).replace('{first_year}', String(Math.min(...pubs.map((p) => p.year))));
}

/** ACS-style surname-first name: "Chung-Yuen Hui" -> "Hui, C.-Y."; "Daniel B. Knorr Jr." -> "Knorr, D. B., Jr." */
export function citeName(full: string): string {
  const s = shortName(full); // "C.-Y. Hui", "D. B. Knorr Jr.", "C. D. van Engers"
  const parts = s.split(' ');
  const suffix = /^(Jr\.?|Sr\.?|II|III)$/.test(parts.at(-1) ?? '') ? parts.pop() : undefined;
  const firstSurname = parts.findIndex((p) => !p.endsWith('.'));
  const initials = parts.slice(0, firstSurname).join(' ');
  const surname = parts.slice(firstSurname).join(' ');
  return `${surname}, ${initials}${suffix ? `, ${suffix}` : ''}`;
}

/** A citation in ACS style, as the reference's Cite button copies it. */
export function citation(p: Publication): string {
  const au = p.authors.map(citeName).join('; ');
  const end = (s: string) => (/[.?!]$/.test(s) ? s : `${s}.`);
  if (p.type === 'thesis') return `${end(au)} ${end(p.title)} ${p.venue.replace(/^PhD thesis/, 'PhD Thesis')}, ${p.year}.`;
  const vol = p.volume ? `, ${p.volume}${p.issue ? ` (${p.issue})` : ''}` : '';
  const pages = p.pages ? `, ${p.pages.replace(/-/g, '–')}` : '';
  return `${end(au)} ${end(p.title)} ${p.venue_short || p.venue} ${p.year}${vol}${pages}.${p.doi ? ` https://doi.org/${p.doi}` : ''}`;
}

/** News, newest first. Dates of different precision compare as strings (2025 < 2025-07). */
/** A full name split for BibTeX: particles ("van") stay with the surname, suffixes ("Jr.") go last. */
function bibName(full: string): string {
  const parts = full.trim().split(/\s+/);
  const suffix = /^(Jr\.?|Sr\.?|II|III)$/.test(parts.at(-1) ?? '') ? parts.pop() : undefined;
  let i = parts.length - 1;
  while (i > 1 && /^(van|von|de|der|den|da|di|le|la)$/.test(parts[i - 1] ?? '')) i--;
  return [parts.slice(i).join(' '), suffix, parts.slice(0, i).join(' ')].filter(Boolean).join(', ');
}
const STOP = new Set(['a', 'an', 'the', 'of', 'on', 'in', 'for', 'to', 'and', 'by', 'with']);
const ascii = (s: string) => s.normalize('NFD').replace(/[^A-Za-z0-9]/g, '').toLowerCase();
/** Google Scholar style key: first author's surname, year, first word of the title that is not a stop word. */
export function bibKey(p: Publication): string {
  const surname = bibName(p.authors[0]!).split(',')[0]!;
  const word = p.title.split(/\s+/).map(ascii).find((w) => w && !STOP.has(w)) ?? '';
  return `${ascii(surname)}${p.year}${word}`;
}
const tex = (s: string) => s.replace(/([&%$#_])/g, '\\$1');
/** One BibTeX entry. Titles are double-braced so styles keep their capitalisation. */
export function bibtex(p: Publication): string {
  const f: [string, string | undefined][] =
    p.type === 'thesis'
      ? [['author', p.authors.map(bibName).join(' and ')], ['title', `{${tex(p.title)}}`], ['school', p.venue.replace(/^PhD thesis,\s*/i, '')], ['year', String(p.year)]]
      : [
          ['author', p.authors.map(bibName).join(' and ')],
          ['title', `{${tex(p.title)}}`],
          ['journal', tex(p.venue)],
          ['year', String(p.year)],
          ['volume', p.volume],
          ['number', p.issue],
          ['pages', p.pages?.replace(/-+/g, '--')],
          ['doi', p.doi],
        ];
  const body = f.filter(([, v]) => v).map(([k, v]) => `  ${k} = {${v}}`).join(',\n');
  return `@${p.type === 'thesis' ? 'phdthesis' : 'article'}{${bibKey(p)},\n${body}\n}`;
}

/** schema.org ScholarlyArticle (or Thesis) for JSON-LD. */
export function scholarlyLd(p: Publication) {
  return {
    '@context': 'https://schema.org',
    '@type': p.type === 'thesis' ? 'Thesis' : 'ScholarlyArticle',
    headline: p.title,
    name: p.title,
    author: p.authors.map((name) => ({ '@type': 'Person', name })),
    datePublished: String(p.year),
    ...(p.type !== 'thesis' && { isPartOf: { '@type': 'Periodical', name: p.venue }, ...(p.volume && { volumeNumber: p.volume }), ...(p.pages && { pagination: p.pages }) }),
    ...(p.type === 'thesis' && { sourceOrganization: p.venue.replace(/^PhD thesis,\s*/i, '') }),
    ...(p.doi && { sameAs: `https://doi.org/${p.doi}`, identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: p.doi } }),
    ...(p.topics.length && { keywords: p.topics.join(', ') }),
  };
}

/**
 * The page's clean path, as in the sitemap: "/contact", "/research/x", "/".
 * With build.format 'file' the build sees "/contact.html" and "/index.html"; the dev server sees "/contact".
 */
export const cleanPath = (pathname: string) => pathname.replace(/(\/index)?\.html$/, '').replace(/\/$/, '') || '/';

export const newsTypeName: Record<NewsItem['type'], string> = { paper: 'Paper', project: 'Project', talk: 'Talk', award: 'Award', people: 'People', event: 'Event' };
export const newsTypePlural: Record<NewsItem['type'], string> = { paper: 'Papers', project: 'Projects', talk: 'Talks', award: 'Awards', people: 'People', event: 'Events' };

export async function getNews(): Promise<NewsItem[]> {
  const all = await getCollection('news');
  return all.map((e) => ({ id: e.id, ...e.data })).sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

/** Mosaic corner and seed for each thread panel, in thread order (as in the reference). */
export const threadMosaics = [{ corner: 'bl', seed: 3 }, { corner: 'tr', seed: 7 }, { corner: 'br', seed: 5 }];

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
