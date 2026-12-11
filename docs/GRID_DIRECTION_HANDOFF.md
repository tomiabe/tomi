# Grid Direction handoff

Updated 11 December 2026. Read this with `AGENTS.md` and the current Doop canvas before changing the site.

## Current state

- Repository: `https://github.com/tomiabe/tomi`. `main` is the production source for `https://tomiabe.com/`.
- Canvas: `https://doop.design/c/8JIRaOUSOZ`. The Website page contains desktop, tablet, and mobile frames. All frames are still marked draft in Doop. Canvas changes do not sync to Git.
- Earlier designs are frozen under `/archive/v1/` to `/archive/v4/`. `archive/v1` also exists as a source branch. The former `v9` preview branch and `/previews/v9/` are retired. Do not use either as a development target.
- Use a feature branch and pull request for code changes. Keep production on `main` until the change has been reviewed.

## Design direction

The site is an editorial grid exploration based on Grid Study 01. It uses a near-black ground, paper text, fine plum rules, a restrained mint accent, Switzer Variable for body text, and Cabinet Grotesk at weight 500 for display headings. The live CSS is in `css/grid.css` and `css/grid/`; Doop tokens and frames are the visual reference.

The established frame widths are 1440 px desktop, 834 px tablet, and 390 px mobile. The corresponding side margins are 64, 40, and 24 px. Mobile is composed for its width rather than a scaled desktop layout. The real logo is 25 by 26 px in the desktop header.

Use Tomi's real content and assets where available. Do not restore old site CSS. Avoid em dashes, en dashes, italics, arrows on buttons or links, and eyebrow labels above headings. Keep visible hover and keyboard focus states, reduced-motion behavior, and meaningful labels.

## Pages and canvas frames

| Page | Desktop frame | Production route |
| --- | --- | --- |
| Home | `P5Q42-5wtP` | `/` |
| Me | `CrWOjw1rqx` | `/me/` |
| Career | `WQvD7mmPwb` | `/career/` |
| Work | `VhM0CcRVNp` | `/work/` |
| FFCC | `dFJ8O48_5j` | `/work/ffcc/` |
| Studio | `e4C16gnWbC` | `/studio/` |
| Journal | `vm_3z3e39N` | `/journal/` |
| Tracing my logo | `NVK-9t76-B` | `/journal/tracing-my-logo/` |
| Photos | `WMUChQNrki` | `/photos/` |
| Connect | `G9fvoMwFu7` | `/connect/` |
| Ask | `OzhIRATOOo` | `/ask/` |

Each has tablet and mobile frames. Photos also has nine viewer states for each width. Home has a mobile menu-open frame. Inspect the current canvas inventory for responsive frame IDs; do not rely on an old exported mapping.

FFCC's images must stay in narrative order, with the same groupings and full proportions as the current project page. Work lists its engagements on `/work/`; Journal lists entries on `/journal/`. Detail routes are separate only when there is a full story to read.

## Code and content

The site is static HTML, CSS, and vanilla JavaScript. `npm run build` runs `tools/site.mjs`. The build reads `content/`, regenerates CMS-managed sections and pages, and updates the sitemap. `npm run dev` serves the repository locally. The build workflow in `.github/workflows/deploy.yml` runs on `main` pushes and publishes to GitHub Pages.

Pages CMS is configured in `.pages.yml`. It currently edits site contact details, recent updates, Journal Markdown entries, legacy Journal list entries, Photos, and Work. The repo proves the configuration and build path exist; it does not prove that the external Pages CMS account has been connected or that a publish has been completed through its UI. Verify that separately before promising an editor workflow.

The site carries Google Analytics `G-6QTT45PS4S`, canonical links, descriptions, Open Graph and Twitter metadata, structured data where appropriate, a sitemap, Lenis smooth scrolling, and page transitions. Preserve them when changing templates.

## Ask and Search

The canvas now has Ask initial and answered frames at all three widths, plus Search initial and result overlays. The desktop Ask frames are `OzhIRATOOo` and `OlDQUFJyRy`; tablet uses `5rG7ysrNeD` and `-6fzQt_NzC`; mobile uses `3Q44eUPzI1` and `WY087YejYv`. Search overlays are `zYlRjez3A-`, `cwkcLp7hoN`, and `9AxVAY2kIM`; their result states are `XheoMVVg0k`, `WT9rwyg_KB`, and `WkSfYKgez5`. All remain Doop drafts.

The feature branch adds `/ask/` and a sitewide Search overlay to the current grid templates. `content/ask.json` holds four public Q&A entries and their source links. Pages CMS can edit them through `.pages.yml`. The build validates local content targets, writes `assets/ask-data.json` and `assets/search-index.json`, and updates the sitemap. Search ranks published pages as someone types. Ask matches a question to those four entries and shows an honest fallback when no answer is available. There is no AI service or private knowledge base yet, and the interface must not suggest otherwise.

The shared header appears on the current grid pages and generated Journal entries. The old `/work/all/` and `/journal/all/` routes remain available for existing links, but point canonically to their current parent pages, have `noindex`, and are excluded from Search and the sitemap. Older legacy article and project pages still use the former styling. See `docs/DESIGN_AUDIT.md` for the exact coverage and findings.

## Review process

1. Read the relevant Doop desktop, tablet, and mobile frames and the current production page.
2. Explore substantial design changes in Doop first. Edit an existing frame unless Tomi asks for a duplicate. Review its screenshot. Do not mark a frame ready for development without Tomi's sign-off.
3. Implement on a feature branch. Run `npm run build`, inspect the generated diff, and test representative routes in a real browser at all three widths.
4. Check internal links, images, metadata, keyboard access, focus, and reduced motion. Record actual findings in `docs/DESIGN_AUDIT.md`.
5. Open a pull request. State what remains a design draft or requires Tomi's content and approval.

## Working with Tomi

Show concrete pages and flows, explain design choices plainly, and handle corrections on the existing frame unless he asks for a new direction. Keep the current site's content where useful, but arrange it for the new system. Tomi is especially particular about mobile behavior, interaction detail, and fidelity between Doop and the deployed site.
