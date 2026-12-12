# Tomi Abe website

`main` serves the design restored from commit `10d71e94`. Keep its analytics, canonical and social metadata, structured data, light and dark themes, Lenis scrolling, and existing interactions when changing production pages.

The Grid Direction site, including Ask and Search, is archived at `/archive/v1/` and preserved on the `archive/v1` branch. Its Doop canvas is https://doop.design/c/8JIRaOUSOZ. The other snapshots are `/archive/v2/`, `/archive/v3/`, and `/archive/v4/`. Do not confuse their source files with the root production site.

Make substantial site changes on a feature branch and review them before publishing. Update archive snapshots only when Tomi specifically asks. Every archived HTML page must retain `noindex, nofollow, noarchive`, and archive routes must stay out of `sitemap.xml`. Do not block `/archive/` in `robots.txt`, since crawlers need to read the page's `noindex` tag.

Use Tomi's real content and assets. Avoid em dashes, en dashes, italics, arrows on buttons or links, and eyebrow labels. Check responsive behavior, keyboard access, links, assets, and metadata before deploying.
