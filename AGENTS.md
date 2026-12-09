# Tomi Abe website, Grid Direction

Read docs/GRID_DIRECTION_HANDOFF.md before making changes. The handoff records the design intent, current state, page map, deployment process, and remaining work. docs/START_HERE_PROMPT.md is a short prompt Tomi can give a new coding agent.

## Scope and source of truth

- Work on the v9 branch for the new Grid Direction. The main branch is the current production site. v8 is an older email style exploration and is a separate direction.
- The Doop canvas at https://doop.design/c/8JIRaOUSOZ is the design source of truth. The frames are drafts. The HTML in previews/v9 is a desktop snapshot of those frames, not an approved production implementation.
- Keep the current production homepage intact until Tomi asks to promote a completed design.
- For substantial layout changes, explore on the canvas first, edit the existing frame unless Tomi asks for a duplicate, review its screenshot, then sync the preview code.

## Design rules

- Use the canvas tokens and uploaded Switzer Variable and Cabinet Grotesk fonts. Keep the dark ground, paper text, fine rules, sparse grid, and restrained mint accent.
- Desktop frames use 1440 px width and 64 px side margins. Mobile and tablet compositions have not been designed. Do not present a scaled desktop view as a finished mobile design.
- Keep the shared logo at 25 by 26 px on desktop, matching the current website.
- Use Tomi's real content and assets where available. New layouts are welcome, but do not restore the old site's styling or import v8 CSS into v9.
- Do not use em dashes, en dashes, italics, arrows on buttons or links, or eyebrow labels above headings.
- Keep interactions, hover and focus states, reduced motion, and keyboard access in scope. Do not claim these are complete in the current preview.

## Code and publishing

- The site is static HTML, CSS, and JavaScript. The v9 preview lives in previews/v9. The preview's small navigation script is previews/v9/assets/preview.js.
- A push to v9 that changes previews/v9 runs .github/workflows/deploy-v9.yml and publishes https://tomiabe.com/previews/v9/.
- The preview is marked noindex. Main deploys preserve the v9 preview folder. Doop canvas edits do not sync to Git automatically.
- Other work and journal detail pages that have not been designed in v9 may link to the current production site.
- Before a production release, preserve the live site's analytics, canonical and social metadata, structured data, and Lenis behavior where appropriate. Remove preview noindex only from approved production pages.

## Check before reporting completion

- Compare the code to the relevant Doop frame at its intended viewport.
- Check internal links, assets, keyboard navigation, focus visibility, and representative pages in a real browser.
- State what is still a design draft or desktop-only preview. Do not merge v9 into main without Tomi's direction.
