// What each page's Open Graph card says. Cards are rendered by src/pages/og/[slug].astro (dev only)
// and captured into public/og/<slug>.png by `npm run og`. BaseLayout picks the card for each URL.
import { fillCounts, getPeople, getPublications, getResearch, getSite } from './content';

export interface OgCard { slug: string; kicker: string; title: string; sub?: string; image?: string; imageAlt?: string }

/** The card name for a URL path: "/" -> "home", "/research/x" -> "research-x". */
export const ogSlug = (pathname: string) => pathname.replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'home';

export async function ogCards(): Promise<OgCard[]> {
  const site = await getSite();
  const { pi, group_photo } = await getPeople();
  const research = await getResearch();
  const pubs = await getPublications();
  return [
    { slug: 'home', kicker: site.name, title: site.hero_line, sub: `${site.department}, ${site.institute}`, image: pi.photo_square, imageAlt: pi.photo_square_alt },
    { slug: 'research', kicker: 'Research', title: research.umbrella.title, sub: research.threads.map((t) => t.label).join(' · '), image: research.umbrella.figure?.src, imageAlt: research.umbrella.figure?.alt },
    ...research.threads.map((t) => ({ slug: `research-${t.slug}`, kicker: t.label, title: t.question, sub: t.short, image: t.figure?.src, imageAlt: t.figure?.alt })),
    { slug: 'people', kicker: 'People', title: site.home.people.heading, sub: `${pi.honorific} ${pi.name}, ${pi.title}`, image: group_photo?.src, imageAlt: group_photo?.alt },
    { slug: 'publications', kicker: 'Publications', title: 'Publications', sub: site.home.publications.intro ? fillCounts(site.home.publications.intro, pubs) : undefined },
    { slug: 'news', kicker: 'News', title: site.home.news.heading, sub: site.name },
    { slug: 'join', kicker: 'Join the lab', title: site.join.heading, sub: site.join.intro || undefined },
    { slug: 'contact', kicker: 'Contact', title: 'Get in touch', sub: `${site.department}, ${site.institute}` },
  ];
}
