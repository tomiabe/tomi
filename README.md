# Tomi Abe

This is the personal website of Tomi Abe at https://tomiabe.com/.

Production is one scope: the home page, `updates/` with its eight articles, `logo/`, and `404.html`. All of it runs on `site.css` and `site.js` from the approved Doop frames, with analytics, search metadata, structured data, light and dark themes, Lenis scrolling and the living logo mark.

## Branches

Earlier designs stay in the repository but off the domain.

- `main` the published site.
- `v3` the design that served tomiabe.com until 2026-12-29, with `me/`, `career/`, `work/`, `studio/`, `journal/` and `photos/`.
- `v5` an intermediate revision of the current direction.
- `v6` the branch the promoted pages were built on, including the frozen preview snapshots under `archive/`.
- `archive/v1` the responsive Grid Direction site with Ask and Search. Its Doop canvas is https://doop.design/c/8JIRaOUSOZ.

## Local preview

Run `npm ci` and `npm run dev`, then open http://localhost:3000. A push to `main` publishes the site through GitHub Pages and removes anything no longer on the branch from the domain.
