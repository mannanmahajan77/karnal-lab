# Build prompts, one per phase

Start each phase in plan mode, approve the plan, let it build, and review the screenshots it shows you before moving on. You can paste a prompt below or just say "Do phase 3 from PROMPTS.md".

## Phase 0: set up once, in Terminal

Needs Node, Claude Code and the GitHub CLI (`brew install gh`, then `gh auth login`).

```bash
mkdir -p ~/Projects && cd ~/Projects
unzip ~/Downloads/karnal-lab-starter.zip   # creates ./karnal-lab with CLAUDE.md inside
cd karnal-lab
bash scripts/fetch-legacy-figures.sh
claude mcp add --transport stdio playwright -- npx @playwright/mcp@latest
claude
```

Then inside Claude Code:

```text
/plugin install frontend-design@claude-plugins-official
/reload-plugins
```

## Phase 1: scaffold

Read CLAUDE.md, everything in /content, and reference/homepage/index.html. Scaffold an Astro project in this folder without moving those files: static output, TypeScript strict. Define content collections with Zod schemas that load the YAML in /content. Self-host Newsreader, Inter and IBM Plex Mono with Fontsource and set up the CLAUDE.md tokens. Copy the images from reference/homepage/assets/img into src/assets. Build the base layout (top bar, header, footer, skip link, SEO head) and a route for every page in the site map. Run the dev server, screenshot / at 1440 and 390 px with Playwright, show me, then git init and commit.

## Phase 2: port the home page

Rebuild reference/homepage/index.html as Astro components driven by /content: Hero (with the interface underline), Credentials, Journals, Approach wheel, Thread with its three diagrams, Mosaic, Highlight player, PaperCard, PublicationList, PI, People, News, Join, Footer. Match the reference: screenshot both at 1440 and 390 px and compare them side by side until the only differences are ones CLAUDE.md asks for. Keep every animation, its pause-when-hidden behaviour and its reduced-motion still state.

## Phase 3: research and people pages

Build /research and a page per thread from research.yaml in the same system: the question as the headline, the narrative, the thread's diagram, her original figure from assets/figures as a captioned figure, and related papers from publications.yaml. Build /people: PI profile with portrait, bio, career path and profile links; members by role; past researchers; the group photo. Hide empty fields, and list in chat anything I should confirm with her.

## Phase 4: publications page

Build /publications from the home page's list: year groups with a sticky year gutter, type and topic filters, instant search, Cite and BibTeX buttons, featured papers on top. Filters keep their state in the URL, work from the keyboard and never shift the layout. Add npm run pubs:check, which compares publications.yaml with OpenAlex for her ORCID and lists anything missing.

## Phase 5: news, join, contact

Build /news (dated, filterable by type), /join (positions, what to send, the email with a copy button) and /contact (department address, map embed, email, profiles, link to Join), plus a 404 in the same system. Every fact comes from /content; flag anything missing as a question for Prof. Karnal.

## Phase 6: polish and QA

Add view transitions between pages with the logo as a shared element, and check every animation pauses off screen and has a still state under reduced motion. Then QA every page at 1440, 1024, 768 and 390 px: keyboard focus, alt text, contrast, no console errors, Lighthouse 95+ in all four scores, sitemap, Open Graph images and JSON-LD. Fix what you find and give me a short report.

## Phase 7: ship V1

Create a private GitHub repo called karnal-lab with the gh CLI, push main plus a dev branch, and add a netlify.toml (build command npm run build, publish directory dist). Then walk me through importing it in Netlify and renaming the project to karnal-lab so it lives at karnal-lab.netlify.app.

## Phase 8: fold in her material

When Prof. Karnal sends her content, put it into /content and the assets folders only: member photos (Prince Kumar's and Vedika Butle's), a larger portrait, original figures, lab photos, confirmed dates and room numbers. Resolve every CONFIRM line she has answered, rebuild, screenshot the changed pages, and merge to main in one deploy.
