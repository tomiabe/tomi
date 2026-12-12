# Tomi Abe

This is the personal website of Tomi Abe at https://tomiabe.com/.

The root site uses the earlier light and dark design restored from commit `10d71e94`. It includes Tomi's story, career, work, studio, journal, photos, and living logo. Its original analytics, search metadata, structured data, Lenis scrolling, and interactions are part of the restored source.

## Archives

The four public snapshots are served at `/archive/v1/` through `/archive/v4/`. They are excluded from the sitemap and every archived HTML page has a `noindex` robots tag. See [archive/README.md](archive/README.md) for the version map.

`archive/v1` contains the responsive Grid Direction site with Ask and Search. Its source is also preserved on the `archive/v1` branch. The Doop design canvas is https://doop.design/c/8JIRaOUSOZ.

## Local preview

Run `npm ci` and `npm run dev`. A push to `main` publishes the root site and the four archive snapshots through GitHub Pages.
