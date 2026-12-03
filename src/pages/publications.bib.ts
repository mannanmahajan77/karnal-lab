// Every publication as one BibTeX file, newest first: /publications.bib
import type { APIRoute } from 'astro';
import { bibtex, getPublications, getSite } from '../lib/content';

export const GET: APIRoute = async () => {
  const site = await getSite();
  const pubs = await getPublications();
  const head = `% Publications of the ${site.name}, ${site.institute_short}.\n`;
  return new Response(head + '\n' + pubs.map(bibtex).join('\n\n') + '\n', {
    headers: { 'Content-Type': 'application/x-bibtex; charset=utf-8' },
  });
};
