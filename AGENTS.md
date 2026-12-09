# Tomi Abe website, Grid Direction

Read docs/GRID_DIRECTION_HANDOFF.md for the design intent, page map, deployment process, and remaining work. docs/START_HERE_PROMPT.md is a short prompt for a new coding agent.

## Scope and source of truth

- `main` is the production site and the source of truth for code. Earlier versions are frozen snapshots: source on the `archive/v1` branch, static builds under `archive/v1` to `archive/v4`.
- The Doop canvas at https://doop.design/c/8JIRaOUSOZ is the design source of truth. The frames are drafts; the HTML in `archive/v1` is a snapshot of the approved design, not a place to edit.
- Make site changes on `main` through a branch and a pull request. Do not edit the archive snapshots.
- For substantial layout changes, explore on the canvas first, edit the existing frame unless Tomi asks for a duplicate, then review its screenshot before changing code.

## Design rules

- Use the canvas tokens and uploaded Switzer Variable and Cabinet Grotesk fonts. Keep the dark ground, paper text, fine rules, sparse grid, and restrained mint accent.
- Desktop uses 1440 px width and 64 px side margins; tablet 834 px with 40 px margins; mobile 390 px with 24 px margins and its own composition.
- Keep the shared logo at 25 by 26 px on desktop.
- Use Tomi's real content and assets where available. Do not restore older site styling or import CSS from the archive snapshots.
- Do not use em dashes, en dashes, italics, arrows on buttons or links, or eyebrow labels above headings.
- Keep interactions, hover and focus states, reduced motion, and keyboard access in scope.

## Code and publishing

- The site is static HTML, CSS, and JavaScript rendered at deploy time by `tools/site.mjs` from the files in `content/`. Pages CMS edits those files.
- A push to `main` runs the build and publishes production plus the `archive/v1` to `archive/v4` snapshots to gh-pages.
- Archive snapshots are marked noindex and live under https://tomiabe.com/archive/. They are not edited; production pages carry no noindex.
- Doop canvas edits do not sync to Git automatically.
- Before a production release, preserve analytics, canonical and social metadata, structured data, and Lenis behavior.

## Check before reporting completion

- Compare the code to the relevant Doop frame at its intended viewport.
- Check internal links, assets, keyboard navigation, focus visibility, and representative pages in a real browser.
- State what is still a design draft.
