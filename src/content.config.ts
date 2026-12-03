// Content collections over the YAML files in /content.
// site, people and research are single documents (one entry each); publications and news are lists.
import { existsSync } from 'node:fs';
import { defineCollection, reference } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

/** A whole YAML document as one entry with a fixed id. */
const single = (id: string) => (text: string) => [{ id, ...(parse(text) as Record<string, unknown>) }];

/** Empty strings are allowed and mean "not known yet": the UI hides them. */
const text = z.string().default('');
const url = z.url();
/** Path to an image from the project root. It must exist, so a typo fails the build. */
const imagePath = z.string().refine((p) => existsSync(p), { error: (i) => `Image not found: ${String(i.input)}` });
/** Like imagePath, but may be empty (no photo yet). */
const optionalImagePath = z.union([z.literal(''), imagePath]).default('');
/** Numbers in YAML (volume: 42) and strings ("138201") both become strings. */
const numish = z.union([z.number(), z.string()]).transform(String);

const site = defineCollection({
  loader: file('content/site.yaml', { parser: single('site') }),
  schema: z.object({
    name: z.string(),
    short_name: z.string(),
    pi_name: z.string(),
    institute: z.string(),
    institute_short: z.string(),
    department: z.string(),
    hero_line: z.string(),
    summary: z.string(),
    recruiting: text,
    recruiting_short: text,
    contact: z.object({
      email: z.email(),
      office: text,
      lab: text,
      address: z.array(z.string()),
      map_query: text,
    }),
    links: z.record(z.string(), url),
    nav: z.array(z.object({ label: z.string(), href: z.string(), anchor: z.string() })),
    nav_cta: z.object({ label: z.string(), href: z.string(), anchor: z.string() }),
    join: z.object({
      intro: text,
      positions: z.array(z.object({ title: z.string(), heading: z.string(), text: z.string() })),
      how_to_apply: text,
      mail_subject: text,
    }),
    old_site: url.optional(),
  }),
});

const figure = z.object({
  // Her figures from the old site live in assets/figures (scripts/fetch-legacy-figures.sh);
  // they may not be downloaded yet, so the path is not checked here and the UI hides a missing file.
  src: z.string(),
  alt: z.string(),
  caption: text,
});

const research = defineCollection({
  loader: file('content/research.yaml', { parser: single('research') }),
  schema: z.object({
    umbrella: z.object({
      title: z.string(),
      summary: z.string(),
      figure: figure.optional(),
      link: z.object({ label: z.string(), href: url }).optional(),
    }),
    threads: z.array(
      z.object({
        slug: z.string().regex(/^[a-z0-9-]+$/),
        title: z.string(),
        label: z.string(),
        question: z.string(),
        short: z.string(),
        summary: z.string(),
        figure: figure.optional(),
        related: z.array(reference('publications')).default([]),
      }),
    ),
  }),
});

const publications = defineCollection({
  loader: file('content/publications.yaml'),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    co_first: z.array(z.string()).default([]),
    venue: z.string(),
    year: z.number().int(),
    volume: numish.optional(),
    issue: numish.optional(),
    pages: numish.optional(),
    doi: z.string().optional(),
    preprint: url.optional(),
    type: z.enum(['article', 'review', 'thesis']),
    topics: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    note: z.string().optional(), // internal, never shown
    figure: z
      .object({
        images: z.array(imagePath).min(1),
        // One chip label per image; a single image may carry several ("Pillar array, SEM").
        labels: z.array(z.string()),
        credit: z.string(),
      })
      .refine((f) => f.labels.length >= f.images.length, { error: 'figure needs a label for every image' })
      .optional(),
  }),
});

const person = {
  name: z.string(),
  role: text,
  years: text,
  project: text,
};

const people = defineCollection({
  loader: file('content/people.yaml', { parser: single('people') }),
  schema: z.object({
    pi: z.object({
      name: z.string(),
      honorific: text,
      title: z.string(),
      department: z.string(),
      photo: imagePath,
      photo_alt: z.string(),
      bio: z.string(),
      career: z.array(
        z.object({
          role: z.string(),
          place: z.string(),
          with: text,
          with_link: url.optional(),
          years: text,
        }),
      ),
      links: z.array(z.string()).default([]), // keys into site.links
      cv: text,
    }),
    members: z.array(
      z.object({
        ...person,
        group: text,
        photo: optionalImagePath,
        links: z.record(z.string(), url).default({}),
      }),
    ),
    past: z.array(z.object(person)).default([]),
    group_photo: z.object({ src: imagePath, alt: z.string(), caption: text }).optional(),
  }),
});

/** News dates keep only the precision given: YYYY, YYYY-MM or YYYY-MM-DD. */
const newsDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, { error: 'date must be YYYY, YYYY-MM or YYYY-MM-DD' });
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

const news = defineCollection({
  loader: file('content/news.yaml', {
    parser: (raw) =>
      (parse(raw) as Array<Record<string, unknown>>).map((n) => ({ id: `${String(n.date)}-${slugify(String(n.title))}`, ...n })),
  }),
  schema: z.object({
    date: newsDate,
    type: z.enum(['paper', 'project', 'talk', 'award', 'people', 'event']),
    title: z.string(),
    text: text,
    publication: reference('publications').optional(),
    note: z.string().optional(), // internal, never shown
  }),
});

export const collections = { site, research, publications, people, news };
