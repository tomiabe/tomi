# Grid Direction archive handoff

Updated 12 December 2026. This document describes `/archive/v1/` and the `archive/v1` source branch. The root production site uses the restored v3 design from commit `10d71e94`.

## Design and source

The Grid Direction is an editorial grid exploration based on Grid Study 01. Its Doop canvas is https://doop.design/c/8JIRaOUSOZ. The Website page contains desktop, tablet, and mobile frames. The frames remain drafts, and canvas changes do not sync to Git.

The archived build uses a near-black ground, paper text, fine plum rules, a mint accent, Switzer Variable for body text, and Cabinet Grotesk for display headings. The source is static HTML, CSS, and vanilla JavaScript on the `archive/v1` branch. Its Pages CMS files and `tools/site.mjs` can regenerate content there, but publishing those source files does not automatically update the frozen `/archive/v1/` copy on `main`.

Desktop frames use 1440 px width with 64 px side margins; tablet uses 834 px and 40 px; mobile uses 390 px and 24 px. The logo is 25 by 26 px in the desktop header. Keep Tomi's real content and assets, visible hover and focus states, reduced motion, and meaningful labels. Avoid em dashes, en dashes, italics, arrows on buttons or links, and eyebrow labels.

## Pages and canvas frames

| Page | Desktop frame | Archive route |
| --- | --- | --- |
| Home | `P5Q42-5wtP` | `/archive/v1/` |
| Me | `CrWOjw1rqx` | `/archive/v1/me/` |
| Career | `WQvD7mmPwb` | `/archive/v1/career/` |
| Work | `VhM0CcRVNp` | `/archive/v1/work/` |
| FFCC | `dFJ8O48_5j` | `/archive/v1/work/ffcc/` |
| Studio | `e4C16gnWbC` | `/archive/v1/studio/` |
| Journal | `vm_3z3e39N` | `/archive/v1/journal/` |
| Tracing my logo | `NVK-9t76-B` | `/archive/v1/journal/tracing-my-logo/` |
| Photos | `WMUChQNrki` | `/archive/v1/photos/` |
| Connect | `G9fvoMwFu7` | `/archive/v1/connect/` |
| Ask | `OzhIRATOOo` | `/archive/v1/ask/` |

Each main page has tablet and mobile frames. Photos has nine viewer states at each width. Home has a mobile menu state. FFCC's images stay in narrative order, in their original groupings and proportions.

Ask has initial and answered states at all three widths. Search has initial and result overlays. The desktop Ask frames are `OzhIRATOOo` and `OlDQUFJyRy`; tablet uses `5rG7ysrNeD` and `-6fzQt_NzC`; mobile uses `3Q44eUPzI1` and `WY087YejYv`. Search overlays are `zYlRjez3A-`, `cwkcLp7hoN`, and `9AxVAY2kIM`; their result states are `XheoMVVg0k`, `WT9rwyg_KB`, and `WkSfYKgez5`.

## Content and behavior

The archived Ask answers come from four public Q&A entries with source links. Search ranks pages as someone types. Ask matches a question to those entries and shows a fallback when there is no answer. There is no private knowledge base or AI service.

The source branch carries the Grid analytics, canonical and social metadata, sitemap, structured data, Lenis scrolling, and page transitions. The published archive is prefixed under `/archive/v1/`, is excluded from the production sitemap, and every HTML page has `noindex, nofollow, noarchive`. See `docs/DESIGN_AUDIT.md` for the checks performed before the archive move.

## Working on this direction again

Inspect the relevant Doop frame and the `archive/v1` branch. Explore substantial layout changes in Doop first and edit existing frames unless Tomi asks for a duplicate. Review desktop, tablet, and mobile screenshots. Implement changes on a branch, test them at all three widths, then regenerate the static archive on `main` only when Tomi requests publication. Keep the root production v3 site separate.
