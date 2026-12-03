# Karnal Lab website: starter kit

Everything Claude Code needs to build the new site for the Soft Materials and Interfaces Lab (Prof. Preetika Karnal, Chemical Engineering, IIT Indore).

## Use it

1. Unzip `karnal-lab-starter.zip` where you keep projects, for example `~/Projects`. It creates a `karnal-lab` folder with this README and CLAUDE.md at its top level.
2. Run `bash scripts/fetch-legacy-figures.sh` to pull her four research figures from the old site.
3. Open `reference/homepage/index.html` in a browser: that is the home page design Claude Code ports to Astro.
4. Start Claude Code in the folder and follow PROMPTS.md, phase 0 to phase 8.

## What is inside

| Path | What it is |
|---|---|
| CLAUDE.md | The brief Claude Code rereads every session: design direction, tokens, site map, rules |
| PROMPTS.md | One prompt per build phase |
| content/ | All site content as YAML: site, research, publications, people, news |
| assets/photos/ | PI portrait and group photo |
| assets/figures/ | Her research figures (filled by the script) |
| scripts/fetch-legacy-figures.sh | Downloads the figures from the old Google Site |
| reference/homepage/ | The home page design with its fonts and images (open index.html) |

## Before launch

Search /content for `CONFIRM`: those lines are drafts or gaps to check with Prof. Karnal (email to show, room numbers, member roles, the hero line, join process, featured papers).
