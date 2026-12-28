# Tomi Abe website

`main` is the published site and production serves four groups of URLs: `index.html` at the root, `updates/` with its article entries (`updates/tracing-my-logo/`, `updates/a-place-to-begin/`, `updates/building-nairawatch/`, `updates/24-12-20/`, `updates/ati-lo-ati-de/`, `updates/bristol-interiors/`, `updates/hacking-for-artists/`, `updates/how-did-i-get-here/`), `logo/`, and `404.html`. Every page comes from the approved Doop frames and is built on `site.css` and `site.js`. Keep their analytics, canonical and social metadata, structured data, light and dark themes, Lenis scrolling, and existing interactions when changing production pages.

One theme contract covers the site: pages set `data-doop-theme` and `site.css` keys every dark rule on `html[data-doop-theme="dark"]`. The inline boot script still reads the retired `tomi-home-theme` storage key as a fallback so returning visitors keep their choice. Article pages write the same markup: the shared rail, `main.journal-main`, `article` with `.art-meta`, and prose inside `.bodycopy`.

Earlier designs are not served from tomiabe.com. They live in git branches only: `archive/v1` (the responsive Grid Direction site with Ask and Search, Doop canvas https://doop.design/c/8JIRaOUSOZ), `v3`, `v5` and `v6`. Do not reintroduce `/archive/` or `/pr-preview/` output, and keep `/archive/` out of `sitemap.xml`.

Make substantial site changes on a feature branch and review them before publishing. `.github/workflows/deploy.yml` copies an explicit allowlist into `_site` and runs a scope check that fails when a published file points at a retired route or a missing file, so add new production files to both. The deploy cleans `gh-pages`, which means a path deleted on `main` also stops resolving on the domain.

Use Tomi's real content and assets. Avoid em dashes, en dashes, italics, arrows on buttons or links, and eyebrow labels. Check responsive behavior, keyboard access, links, assets, and metadata before deploying.
