# Soft Materials and Interfaces Lab website

Website for the lab of Dr. Preetika Karnal, Assistant Professor, Department of Chemical Engineering, IIT Indore. It replaces https://sites.google.com/view/preetika-karnal/home. The bar is the best research-lab sites in the world, not other department pages.

Who it is for, in order:
1. Students deciding whether to join: B.Tech projects, summer research, PhD.
2. Faculty, collaborators and reviewers judging the work.
3. Industry partners in adhesives and polymers.

## The design reference: port it, do not redesign it

`reference/homepage/index.html` (with `reference/homepage/assets/`) is the home page design, and the source of truth for the whole site's look. Rebuild it as Astro components faithfully: same tokens, type, spacing, copy, images and behaviour. Every other page uses the same system. Change the design only where this file asks.

## Ground rules

- All content lives in `/content` as YAML and loads through Astro content collections. Never hard-code people, papers, news or contact details in components.
- Never invent facts: no made-up people, dates, numbers, grants, awards, quotes or testimonials. If a field is empty, the UI hides it. Lines marked `CONFIRM` in /content are drafts: keep them, and list them in chat as questions for Prof. Karnal.
- Copy: plain and specific, sentence case, "we" for the lab, no em dashes, no hype words (cutting-edge, world-class, revolutionary, unlock).
- Every image has alt text that says what it shows. Figures from her papers carry their citation in the caption (for example "From Karnal et al., Phys. Rev. Lett. 131, 138201 (2023), Fig. 3.").
- Her research figures are scientific figures: never crop, recolour or upscale them. The old site's copies are 605 px wide, so show them at 605 px or less until she sends originals.
- Mobile is first-class: every page must work at 360 px wide.

## Design system

### Colour

| Token | Hex | Use |
|---|---|---|
| paper | #F6F3EE | page background |
| paper-2 | #EFE9E0 | quiet wells and chips |
| card | #FFFFFF | cards, the highlight band |
| ink | #15232B | headings, primary buttons (14.5:1 on paper) |
| ink-2 | #2E3D45 | body copy |
| muted | #626E75 | metadata and captions (4.7:1 on paper) |
| rule | #E2DBD0 | hairlines |
| lagoon | #163A43 | deep panels: top bar, research visuals, paper-card heads, join band |
| lagoon-text | #B9C9C9 | small text on lagoon |
| sand | #F4E8D6 | cards on lagoon, the career path card |
| sand-2 | #EADBC3 | fills inside diagrams |
| film | #E6C7A1 | the adhesive film in diagrams, accents on lagoon |
| copper | #C08552 | mosaic squares, polymer chains in diagrams (decoration only, not text) |
| ember | #C4432F | the one accent: logo, hero underline, label squares, best result; as text use #B83A27 (5.2:1) |

No gradients and no second accent. One soft shadow under floating cards only.

### Type

- Newsreader (variable with optical size): headlines, card titles, publication titles, news items. H1 clamp(52px, 6.4vw, 94px), line height 0.98, tracking -0.03em. H2 clamp(36px, 4.3vw, 60px), line height 1.03.
- Inter: body and interface, 17 to 19 px, line height 1.6.
- IBM Plex Mono 500: small uppercase labels (`.label`: 12 px, tracking 0.09em, a 7 px square bullet in currentColor), metadata, volumes and pages.
- Self-host all three with Fontsource: `@fontsource-variable/newsreader`, `@fontsource-variable/inter`, `@fontsource/ibm-plex-mono` (400, 500).

### Signature pieces (all in the reference)

- **Interface underline:** under "interfaces" in the hero, an ember stroke that draws in as a fingered, wavy line and settles into a smooth curve, a nod to interface stabilisation.
- **Data mosaic:** on lagoon panels, a faint dotted grid with small square cells in copper, sand and teal, densest toward one corner; a few cells twinkle slowly. Canvas, seeded per panel, paused off screen, static under reduced motion.
- **Specimen cards:** sand cards floating on mosaic panels, with a mono header row, each holding one diagram.
- **Thread diagrams (SVG, animated only while visible):** high-throughput loop (wells fill, bars grow, the model lights up); mechanical recycling (blade cuts, pieces remold, "Strength kept?"); debonding (probe lifts, force curve traced, the bottom-view micrograph fingers).
- **Highlight player:** real frames from Karnal et al., PRL 2023, Fig. 3, rigid probe beside soft probe, six frames each with their times, autoplay while visible, step buttons, pause.
- **Paper cards:** a lagoon "plate" head holding real figure panels from the paper, each with a sand chip naming what it shows (PRL: rigid probe vs soft probe; Langmuir 2026: SEM of the pillar array; ACS AMI 2017: debonding in air vs under water), then journal label, title, authors with Karnal in bold, volume and link. Panels are cropped only to drop the figure's frame-number badges, and a credit line under the row cites every figure. Static: no illustrations, no entrance animation, only a 3 px lift on hover. Never draw cartoon versions of her experiments.
- **Icons:** Lucide (lucide.dev, ISC licence), stroke 1.6 in lagoon, ember for the recycle icon at the centre of the approach wheel. Use the same set everywhere (the `lucide-static` npm package or `@lucide/astro`); never hand-draw icons.

### Logo

A soft red ball pressed onto a dark substrate (flattened contact, thin film gap), beside "Karnal Lab" in Newsreader 500; "IIT Indore" in mono after a hairline on desktop. The SVG is in the reference header; use the same mark as the favicon.

### Layout

- Content max width 1240 px, outer margin clamp(20px, 5vw, 64px), left-aligned.
- Home order: top bar (openings) > header > hero (text 7 columns, portrait 5 columns on a mosaic backdrop with the "now recruiting" card) > credentials row > journals marquee > approach (text and the five-tool wheel, then five definitions) > research (three threads, alternating sides) > PRL highlight on a white band > principal investigator with career path > selected papers and the full list > people (current members as cards with the join card last, then past researchers as ruled rows) > news > join band (how to apply with an email button and a copy-address button on the left, PhD and project cards on the right) > footer.
- Structure comes from space, hairlines and alignment. Lists are ruled rows; on the publication list the year sits in a sticky left gutter.

### Motion

- One page-load moment in the hero (text rises, portrait slides in, underline draws and settles).
- Animated only while on screen: thread diagrams, highlight player, mosaic twinkle. Journals marquee pauses on hover. Paper cards and the join band do not animate.
- Everything off under `prefers-reduced-motion`, with each animated piece showing a sensible still state.

## Site map

| Route | Job | Content |
|---|---|---|
| / | The whole story in one long page | everything in the reference |
| /research and /research/[slug] | Each thread in depth | question, narrative, diagram, related papers, figures |
| /people | The group | PI profile, members by role, past researchers, group photo |
| /publications | Every paper | year groups, type and topic filters, search, citations, BibTeX |
| /news | Activity | dated entries, filter by type |
| /join | Turn interest into emails | positions, what to send, to whom |
| /contact | Be reachable | address, map embed, email, profiles |
| /404 | Recover | one line and links home |

Navigation: Research, Highlight, Publications, People, News and Contact, plus a "Join the lab" button. On the home page the links jump to its sections; on other pages they go to the matching page (Highlight goes to /#highlight).

### Publications

- Group by year, newest first. Each row: title (Newsreader, links to the DOI), authors with P. Karnal in bold and an asterisk after co-first authors (footnote "Equal contribution"), venue in italics, volume(issue), pages, a type tag, DOI and Cite buttons.
- Filters: type (articles, review, thesis) and topic. On /publications add instant search and BibTeX. Counts update, the layout never jumps, filters work from the keyboard and live in the URL query.
- `npm run pubs:check` compares publications.yaml with OpenAlex (`https://api.openalex.org/works?filter=author.id:A5062773422`, ORCID 0000-0003-3778-1464) and prints anything missing. It never edits the YAML by itself.

## Tech

- Astro (latest), static output, TypeScript strict. Content collections with Zod schemas over /content/*.yaml.
- Tailwind CSS v4 with the tokens above as theme variables, or the reference's plain CSS moved into component styles; keep class names readable and selector specificity low.
- Islands only where needed: mosaic, diagrams, player, publication filters (vanilla TypeScript).
- Astro `<Image>`/`<Picture>` for AVIF and WebP. Pagefind for site search. `@astrojs/sitemap`. An Open Graph image per page. JSON-LD: ResearchOrganization for the lab, Person for the PI, ScholarlyArticle for each paper.
- Deploy: Netlify from GitHub (build `npm run build`, publish `dist`). Each production deploy costs Netlify credits (300 a month on the free plan, 15 per deploy): work on `dev`, merge to `main` only at milestones.

## Definition of done, every phase

- Run the dev server and use Playwright MCP to screenshot every changed page at 1440 and 390 px. For the home page, compare side by side with the reference at the same widths. Critique against this file, fix, then report.
- No console errors. Lighthouse 95+ for performance, accessibility, best practices and SEO.
- Visible keyboard focus, WCAG AA contrast, reduced motion respected, no placeholder text anywhere.
- Commit after each working step with a clear message.

## Files

- reference/homepage/: the home page design and every image and font it uses
- content/site.yaml: name, hero line, summary, contact, links, navigation, join text
- content/research.yaml: the approach and three research threads
- content/publications.yaml: 10 entries checked against OpenAlex on 3 Dec 2026
- content/people.yaml: PI profile, current members (Prince Kumar, Mannan Mahajan, Vedika Butle; Mannan's photo is in, the others show initials until their photos arrive), past researchers, group photo
- content/news.yaml: dated news, newest first
- assets/photos: original PI portrait (612 by 406; ask her for a larger one), group photo (1280 by 797) and Mannan Mahajan's portrait (800 by 800)
- scripts/fetch-legacy-figures.sh: her four figures from the old site, for the research pages
