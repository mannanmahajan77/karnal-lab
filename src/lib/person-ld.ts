// schema.org Person for Prof. Karnal, on the home page and /people.
import { getImage } from 'astro:assets';
import { getPeople, getSite } from './content';
import { requireImg } from './images';

export async function personLd(siteUrl: URL | undefined) {
  const site = await getSite();
  const { pi } = await getPeople();
  const photo = await getImage({ src: requireImg(pi.photo_square), width: 600, format: 'jpg' });
  const abs = (p: string) => (siteUrl ? new URL(p, siteUrl).href : p);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: pi.name,
    ...(pi.honorific && { honorificPrefix: pi.honorific }),
    jobTitle: pi.title,
    url: abs('/people'),
    image: abs(photo.src),
    email: `mailto:${site.contact.email}`,
    worksFor: { '@type': 'ResearchOrganization', name: site.name, url: abs('/') },
    affiliation: { '@type': 'CollegeOrUniversity', name: site.institute, ...(site.links.institute && { url: site.links.institute }) },
    alumniOf: pi.career.filter((c) => !/Professor/i.test(c.role)).map((c) => ({ '@type': 'CollegeOrUniversity', name: c.place })),
    sameAs: pi.links.flatMap((k) => (site.links[k] ? [site.links[k]] : [])),
  };
}
