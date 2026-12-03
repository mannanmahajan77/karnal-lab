# Karnal Lab website

The site of the Soft Materials and Interfaces Lab (Dr. Preetika Karnal, Department of Chemical Engineering, IIT Indore), at https://karnal-lab.netlify.app. Built with Astro as a static site; CLAUDE.md is the full brief and design system.

## Run it

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check, then build into dist/
npm run preview    # serve dist/ locally
```

Node 22.23.4 or newer.

## Change the content

Everything on the site comes from the YAML files in `content/`. Edit them, run `npm run build` to check, then commit.

| File | What it holds |
|---|---|
| content/site.yaml | Lab name, hero line, summary, contact, links, navigation, join text |
| content/research.yaml | The approach and the three research threads |
| content/highlight.yaml | The PRL 2023 highlight and its player frames |
| content/publications.yaml | Every paper |
| content/people.yaml | PI profile, current members, past researchers, group photo |
| content/news.yaml | Dated news, newest first |

Photos go in `assets/photos/` and figures in `assets/figures/`; the YAML points at them. Lines marked `CONFIRM` are drafts waiting for Prof. Karnal.

## Other scripts

- `npm run pubs:check` compares publications.yaml with OpenAlex and prints any paper that is missing or differs. It never edits the YAML.
- `npm run og` renders the Open Graph images into `public/og/` (start `npm run dev` first). Run it after changing page titles.
- `npm run shots` takes screenshots of the pages into `screenshots/` (not committed).
- `bash scripts/fetch-legacy-figures.sh` downloads her four figures from the old Google Site.

## Branches and deploys

- `dev` is where work happens. Pushing it does not deploy.
- `main` is production: Netlify builds every push to it (see `netlify.toml`). Each production deploy costs Netlify credits, so merge `dev` into `main` only at milestones.

```bash
git checkout main && git merge --ff-only dev && git push && git checkout dev
```

## Reference

`reference/homepage/index.html` is the original home page design; the Astro components port it faithfully.
