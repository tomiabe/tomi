# Tomi Abe website

`main` serves the v6 internet home at the site root: `index.html`, `updates/`, `logo/` and `journal/tracing-my-logo/` are built on `site.css`, `site.js` and the approved Doop frames. Keep their analytics, canonical and social metadata, structured data, light and dark themes, Lenis scrolling, and existing interactions when changing production pages.

Two theme contracts live in the same site. The promoted v6 pages set `data-doop-theme` from the `tomi-theme` storage key and `site.css` keys every dark rule on `html[data-doop-theme="dark"]`. The older root pages kept from the previous design (`me/`, `work/`, `career/`, `studio/`, `journal/`, `photos/`) set `data-theme` from `tomi-home-theme` and use `css/` and `js/`. A selector or storage key written for one side does nothing in the other.

The Grid Direction site, including Ask and Search, is archived at `/archive/v1/` and preserved on the `archive/v1` branch. Its Doop canvas is https://doop.design/c/8JIRaOUSOZ. The other snapshots are `/archive/v2/` through `/archive/v6/`, where `/archive/v3/` is the design that served the root until 2026-12-29 and `/archive/v6/` is the frozen preview of the current one. Do not confuse their source files with the root production site.

Make substantial site changes on a feature branch and review them before publishing. Update archive snapshots only when Tomi specifically asks. Every archived HTML page must retain `noindex, nofollow, noarchive`, and archive routes must stay out of `sitemap.xml`. Do not block `/archive/` in `robots.txt`, since crawlers need to read the page's `noindex` tag.

Use Tomi's real content and assets. Avoid em dashes, en dashes, italics, arrows on buttons or links, and eyebrow labels. Check responsive behavior, keyboard access, links, assets, and metadata before deploying.
