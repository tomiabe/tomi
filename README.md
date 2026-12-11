# Tomi Abe

This is the personal website of Tomi Abe.

It is Tomi's home on the internet: a place for his story, notes, writing, photographs, work, and links to the other things he is building.

Visit: https://tomiabe.com

## Grid Direction

The Grid Direction design is now the production site. The design history is documented in docs/GRID_DIRECTION_HANDOFF.md, and older designs are archived under https://tomiabe.com/archive/.

## Editing content

Pages CMS edits the files in content/ according to .pages.yml; connect the repository at app.pagescms.org. Every push to main runs `npm ci && npm run build` (tools/site.mjs) before publishing to GitHub Pages, so edits go live after the deploy workflow completes.

- Journal posts: content/journal/*.md. The file name becomes the URL slug. The body is Markdown; put `[[figures]]` on its own line to place the image pair from the front matter's figures list.
- Older journal entries: content/journal-legacy.json (links to the existing article pages), shown on the Journal index after the Markdown entries.
- Photos: content/photos.json. Order is display order; viewer pages, counts and sitemap entries are generated.
- Work: content/work.json (featured project and project rows).
- Home "Recently" and Connect channels: content/recent.json and content/settings.json.
- Ask: content/ask.json. Each answer has a question, matching words, an answer, and local public source links. Search indexes the generated site pages on each build.

Build locally with `npm ci && npm run build`, then preview with `npm run dev`. The build checks local CMS links and assets. Ask currently matches a small set of published answers, and does not call an AI service.
