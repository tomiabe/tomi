# Tomi Abe

This is the personal website of Tomi Abe at https://tomiabe.com/.

The root site runs the v6 internet home, promoted on 2026-12-29. Its home, updates, living logo and the tracing-my-logo entry come from the approved Doop frames, while the pages carried over from the earlier design (me, career, work, studio, journal and photos) still use `css/` and `js/`. Analytics, search metadata, structured data, Lenis scrolling and interactions are part of the source.

## Archives

The public snapshots are served at `/archive/v1/` through `/archive/v6/`. They are excluded from the sitemap and every archived HTML page has a `noindex` robots tag. See [archive/README.md](archive/README.md) for the version map.

`archive/v1` contains the responsive Grid Direction site with Ask and Search. Its source is also preserved on the `archive/v1` branch. The Doop design canvas is https://doop.design/c/8JIRaOUSOZ.

## Local preview

Run `npm ci` and `npm run dev`. A push to `main` publishes the root site and the four archive snapshots through GitHub Pages.
