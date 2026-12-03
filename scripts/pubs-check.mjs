// npm run pubs:check
// Compares content/publications.yaml with Prof. Karnal's works on OpenAlex (author A5062773422,
// ORCID 0000-0003-3778-1464) and prints what is missing or different. It never edits the YAML:
// add or fix entries by hand after checking them.
//
// Exit code: 0 when nothing is missing, 1 when OpenAlex lists works the YAML lacks, 2 on a network error.

import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const AUTHOR = 'A5062773422';
const ORCID = '0000-0003-3778-1464';
const API = `https://api.openalex.org/works?filter=author.id:${AUTHOR}&per-page=200&select=id,doi,title,publication_year,type,biblio,primary_location,authorships`;

const ours = parse(readFileSync(new URL('../content/publications.yaml', import.meta.url), 'utf8'));

const fold = (s = '') => s.normalize('NFD').replace(/<[^>]+>/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().toLowerCase();
const doiOf = (d) => (d ? String(d).replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').toLowerCase() : '');
const pagesOf = (b) => (b?.first_page ? (b.last_page && b.last_page !== b.first_page ? `${b.first_page}-${b.last_page}` : b.first_page) : '');

let works;
try {
  const res = await fetch(API, { headers: { 'User-Agent': 'karnal-lab-pubs-check' } });
  if (!res.ok) throw new Error(`OpenAlex answered ${res.status}`);
  works = (await res.json()).results;
} catch (e) {
  console.error(`Could not reach OpenAlex: ${e.message}`);
  process.exit(2);
}

// OpenAlex sometimes lists one work twice (preprint and journal version). Keep one per DOI or title.
const seen = new Set();
const theirs = works.filter((w) => {
  const k = doiOf(w.doi) || fold(w.title);
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

const byDoi = new Map(ours.filter((p) => p.doi).map((p) => [doiOf(p.doi), p]));
const byTitle = new Map(ours.map((p) => [fold(p.title), p]));
const matched = new Set();
const missing = [];
const diffs = [];

for (const w of theirs) {
  const p = byDoi.get(doiOf(w.doi)) ?? byTitle.get(fold(w.title));
  if (!p) { missing.push(w); continue; }
  matched.add(p.id);
  const b = w.biblio ?? {};
  const check = (field, mine, theirsValue) => {
    if (theirsValue && mine !== undefined && String(mine) !== String(theirsValue)) diffs.push(`${p.id}: ${field} is "${mine}" here, "${theirsValue}" on OpenAlex`);
    if (theirsValue && mine === undefined && p.type !== 'thesis') diffs.push(`${p.id}: no ${field} here; OpenAlex has "${theirsValue}"`);
  };
  check('year', p.year, w.publication_year);
  check('volume', p.volume, b.volume);
  check('issue', p.issue, b.issue);
  check('pages', p.pages, pagesOf(b));
  if (w.doi && !p.doi) diffs.push(`${p.id}: no DOI here; OpenAlex has ${doiOf(w.doi)}`);
}
const notOnOpenAlex = ours.filter((p) => !matched.has(p.id));

console.log(`OpenAlex: ${theirs.length} works for ORCID ${ORCID}. publications.yaml: ${ours.length} entries.\n`);

if (missing.length) {
  console.log(`Missing from publications.yaml (${missing.length}):`);
  for (const w of missing.sort((a, b) => b.publication_year - a.publication_year)) {
    const venue = w.primary_location?.source?.display_name ?? 'no venue';
    const authors = (w.authorships ?? []).map((a) => a.author?.display_name).filter(Boolean).join(', ');
    console.log(`  - ${w.publication_year}  ${w.title}`);
    console.log(`    ${venue}; ${w.type}${w.doi ? `; https://doi.org/${doiOf(w.doi)}` : ''}`);
    if (authors) console.log(`    ${authors}`);
    console.log(`    ${w.id}`);
  }
  console.log('');
} else {
  console.log('Nothing missing: every OpenAlex work is in publications.yaml.\n');
}

if (diffs.length) {
  console.log(`Details that differ (${diffs.length}); check against the publisher before changing anything:`);
  diffs.forEach((d) => console.log(`  - ${d}`));
  console.log('');
}

if (notOnOpenAlex.length) {
  console.log(`In publications.yaml but not found on OpenAlex (${notOnOpenAlex.length}):`);
  notOnOpenAlex.forEach((p) => console.log(`  - ${p.id}: ${p.title}`));
  console.log('');
}

console.log('This check never edits publications.yaml.');
process.exit(missing.length ? 1 : 0);
