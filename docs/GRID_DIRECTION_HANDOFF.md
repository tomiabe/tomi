# Tomi Abe website: Grid Direction handoff

Verified on 9 December 2026, Australia/Sydney.

## Read this first

Tomi is exploring a new personal website that feels editorial, deliberate, and pleasant to revisit. This current direction began with Grid Study 01, an exploration inspired by a grid design video. It was developed on Doop after earlier work on Wonder. The new direction is a separate exploration from the email and dashboard style website on v8. Do not combine those systems without discussing a specific reason with Tomi.

The Grid Direction design was promoted to production on 9 December 2026. Earlier versions are frozen snapshots under https://tomiabe.com/archive/, with source on the `archive/v1` branch. The Doop frames remain the design reference. This document records the work up to promotion; paths written here as `/previews/v9/` moved to `/archive/v1/` at promotion, and the descriptions remain accurate for that snapshot.

## Links and locations

| Item | Location |
| --- | --- |
| Production site | https://tomiabe.com/ |
| Repository | https://github.com/tomiabe/tomi |
| Archive source branch | https://github.com/tomiabe/tomi/tree/archive/v1 |
| Archive snapshots | https://tomiabe.com/archive/ |
| Doop canvas | https://doop.design/c/8JIRaOUSOZ |
| Clickable Doop prototype | https://doop.design/c/8JIRaOUSOZ/proto |
| Full current-site content and link snapshot | docs/current-site-content-2026-12-07.md |
| Local v9 worktree used for this handoff | /Users/tomiabe/Documents/Codex/tomi-v9 |
| Local main worktree used for this handoff | /Users/tomiabe/Documents/Codex/tomi-redesign |

If these local worktrees are unavailable, clone the repository and check out v9. The repository and Doop URLs are the portable references.

## How the direction evolved

1. The production site on main contains Tomi's current content, analytics, metadata, and older visual styling.
2. An email inspired information architecture and interface were explored on Wonder and implemented in the v8 preview. Tomi later chose to explore a different visual direction.
3. Grid Study 01 was adapted into a new homepage using Tomi's fonts, logo, image, and content. The exploration moved to the Doop canvas.
4. Home, Me, Career, Work, FFCC project detail, Studio, Journal, one article, Photos, photo viewer states, and Connect were designed as desktop frames.
5. The shared Doop header logo was changed to 25 by 26 px to match the current website. Those frames were exported into previews/v9 and deployed.
6. Tablet frames (834 px, 40 px margins) and mobile frames (390 px, 24 px margins, with a Menu open state) were designed for every page and exported on 9 December 2026 as static per-device previews. They are separate compositions, not responsive breakpoints of one codebase.

The current Grid Direction has a horizontal top navigation and a portrait-led Home hero. These are intentional features of this new exploration. Do not reintroduce the v8 sidebar or email controls merely because they were discussed earlier.

## Design source of truth

Use the Doop canvas and its grid-direction guideline. The preview HTML is a snapshot of the canvas. Major design decisions should be made on the canvas, reviewed at the intended viewport, and then carried into code. Canvas edits do not automatically update the repository or preview.

If the next agent cannot access Doop, use the live v9 preview as a reference for the current desktop state and ask Tomi for canvas access or specific screenshots before making a substantial visual change.

The canvas has shared tokens and components, including Site Header, Nav Link, Email Link, Social Link, Site Footer, Room Item, Update Row, Underline Link, and Contact Channel. Update a shared component when a change should apply across pages. Keep feedback and prototype links attached to their existing elements.

| Token | Current value | Use |
| --- | --- | --- |
| --ta-ground | #0B0B0D | Main ground |
| --ta-paper | #F2EDEB | Main text |
| --ta-quiet | #B6B0B3 | Secondary text |
| --ta-rule | #412A38 | Fine dividers |
| --ta-accent | #82D7C4 | Links, selected navigation, small details |
| --font-body | Switzer Variable | Body and navigation |
| --font-display | Cabinet Grotesk, weight 500 | Display headings |

The established desktop frame is 1440 px wide with 64 px side margins, an eight-column rhythm, generous section spacing, and fine rules. The mood is dark, sparse, and editorial. Mint should be used with restraint. Avoid cards, thick borders, and decorative effects.

Writing and controls: no em dashes, en dashes, italics, arrows on buttons or links, or eyebrow labels above headings. Use clear labels, fine underlines for text actions, visible hover and focus states, and strong contrast. Keep the real logo at 25 by 26 px in the desktop header.

## Designed page map

All canvas frames below are drafts. Routes refer to the live v9 preview; the same logical routes exist under /previews/v9/tablet/ and /previews/v9/mobile/ in a per-device export.

| Page | Doop frame | Preview route | Current design |
| --- | --- | --- | --- |
| Home | P5Q42-5wtP | /previews/v9/ | Portrait-led hero, recent updates, selected work, room links, contact |
| Me | CrWOjw1rqx | /previews/v9/me/ | Moderate portrait, origin, faith and family, curiosity, becoming |
| Career | WQvD7mmPwb | /previews/v9/career/ | Career narrative and roles |
| Work | VhM0CcRVNp | /previews/v9/work/ | Current focus and selected engagements in one page |
| FFCC detail | dFJ8O48_5j | /previews/v9/work/ffcc/ | Full narrative with images in story order |
| Studio | e4C16gnWbC | /previews/v9/studio/ | Practice and projects |
| Journal | vm_3z3e39N | /previews/v9/journal/ | All listed entries on the Journal page |
| Tracing my logo | NVK-9t76-B | /previews/v9/journal/tracing-my-logo/ | One representative article design |
| Photos | WMUChQNrki | /previews/v9/photos/ | Nine original photos at natural proportions |
| Connect | G9fvoMwFu7 | /previews/v9/connect/ | Primary email action and six social destinations |

The Photos sequence has nine additional viewer frames per device. The gallery opens an unboxed dark viewing state with image count, caption, Close, Previous, and Next. Every page and viewer frame ID for all three devices is mapped in previews/v9/assets/preview.js. The gallery preserves the source photo order and natural proportions.

FFCC is especially important: Tomi asked for all of the existing images, in exactly the narrative order and groupings used by the current project page, with their full image proportions visible. Do not arbitrarily select, crop, or regroup them.

Work should show its selected engagements on the Work page rather than linking to a redundant All Work page. Journal likewise lists its entries on the Journal page. One detail page for each content type has been designed so far. Other project and article detail links in the preview can still lead to the production site. This is unfinished coverage, not a final navigation decision.

## Repository and preview implementation

The repository is a static HTML, CSS, and JavaScript site. package.json has a small sirv development server, but no real build or lint process. The current production site lives at the repository root on main.

The v9 preview lives entirely under previews/v9. Desktop pages sit at the root; tablet and mobile pages are separate static exports under previews/v9/tablet/ and previews/v9/mobile/ (19, 19, and 20 pages, with mobile adding menu/). Each page was exported from an expanded Doop frame, so it currently contains its own canvas CSS and data-doop attributes. Shared preview assets are in previews/v9/assets/doop. The script at previews/v9/assets/preview.js maps every device's canvas frame IDs to logical routes, detects the device prefix from the URL so internal navigation stays on the current device, allows the menu route only on mobile, handles photo viewing controls and arrow/Escape keys, initialises Lenis smooth scrolling from unpkg (same 1.3.26 version as main), fades pages out and in over 170 to 300 ms during internal navigation, and reveals lower sections on scroll. previews/v9/assets/preview.css holds the shared motion and reveal styles, lets the 1440 px desktop layouts fit somewhat narrower desktop windows, and centres the fixed 390 px and 834 px device exports without stretching them. All motion is skipped when prefers-reduced-motion is set, and normal browser navigation remains as a fallback if Lenis fails to load. This is a set of static per-device previews, not a responsive implementation.

Each v9 page has a noindex meta tag. The preview should remain unlisted and unindexed. The v9 branch workflow in .github/workflows/deploy-v9.yml publishes changes under previews/v9 to the same path on gh-pages. The main branch workflow preserves that path during production deployments. The production homepage was not replaced.

To run the preview locally from the repository root:

    python3 -m http.server 8765

Then open http://127.0.0.1:8765/previews/v9/, /previews/v9/tablet/, or /previews/v9/mobile/. To publish a change to the preview, commit changes under previews/v9 on v9 and push origin v9. Verify the GitHub Actions run and the public URL. A Doop edit alone will not publish code.

The v9 deployment workflow only starts automatically for changes under previews/v9 or to its workflow file. A documentation-only commit can be pushed without changing the live preview.

The v9 export is intentionally a visual prototype. It is not yet a cleaned-up, content-driven production implementation. Reuse design tokens and components when turning it into maintainable code, while checking every page against the canvas.

## Content and existing production features

Use Tomi's current text and public links from main and the content snapshot in this folder. Rearrange content to suit the new layout, but do not replace it with generic portfolio copy. The content snapshot was captured on 7 December 2026; check main for later changes.

Tomi has discussed using Pages CMS so new or edited content can update the front end. That architecture is not in v9. The preview hardcodes its content. Before implementation, define editable content types for pages, work projects, journal entries, photo collections, navigation, social links, and Ask's knowledge base. Project detail needs ordered text and image blocks so the FFCC story can be maintained without losing its narrative image flow.

Main currently includes Google Analytics with measurement ID G-6QTT45PS4S, canonical links, descriptions, Open Graph and Twitter metadata, Person structured data, a sitemap, and Lenis. The preview now mirrors the metadata shape without analytics: every page has a description, self-referencing canonical, Open Graph and Twitter tags at the preview URL, theme colour, and Home carries the Person structured data, all alongside noindex. Analytics stays out of the preview and should be added only when the design is promoted. Replace preview URLs with production URLs and remove noindex at that point.

## Still open

1. Ask is the next page discussed with Tomi. It was envisioned as a conversational way to learn about him, with suggested questions and answers grounded in information he supplies. Its content, source boundaries, privacy choices, response behavior, and implementation are not yet settled. Design the experience before assuming a chatbot backend.
2. Mobile and tablet versions now exist as designed frames and static per-device exports (390 px with 24 px margins, 834 px with 40 px margins, plus a mobile Menu state). They are not a responsive implementation of one codebase, and the motion details on small screens still need review with Tomi. Tomi cares strongly about mobile usability, so treat these exports as a design checkpoint to refine, not a finished mobile build.
3. Search was explored in the earlier direction but has not been decided for Grid Direction. Do not add duplicate search controls or treat search as an existing page.
4. The new direction currently has a dark palette. Whether it also needs a light theme remains a design decision.
5. Continue refining motion: hover and focus detail, photo viewing transitions, loading states, and keyboard polish. The preview now has Lenis, page dissolve, section reveals, photo fade, and reduced-motion handling, but these are a baseline, not a finished interaction design.
6. Design or intentionally route the remaining work and journal detail pages. Check the links that currently leave v9 for production.
7. Create a maintainable content model and Pages CMS workflow once the page designs and editorial fields are settled.
8. Before replacing main, review every page at desktop, tablet, and mobile against the canvas, test accessibility and performance, then transfer analytics and metadata with correct production URLs.

## How to work with Tomi

Show a concrete page or flow, explain the design reasoning plainly, and invite focused corrections. When Tomi corrects a frame, edit that frame rather than accumulating duplicates unless he asks for an alternative. Keep designs and implementation aligned; do not silently retain CSS from the older site. Preserve the same content where useful, but use new layouts when they better serve this system. Keep the live preview updated only after the canvas direction is clear.

Tomi has not approved these frames for production. Continue shaping the website with him on Doop and v9. Promote to main only when he explicitly chooses to do so.
