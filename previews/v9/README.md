# Grid direction preview

Desktop, tablet, and mobile previews exported from the Doop Grid Direction canvas (desktop on 8 December 2026, tablet and mobile on 9 December 2026).
The current production site stays on `main`. This preview is intentionally unlisted and marked noindex.

Layouts are static per-device exports, not a responsive codebase. Routes:

| Device | Root | Width |
| --- | --- | --- |
| Desktop | /previews/v9/ | 1440 px |
| Tablet | /previews/v9/tablet/ | 834 px |
| Mobile | /previews/v9/mobile/ | 390 px |

Each device has Home, Me, Career, Work, FFCC, Studio, Journal, Tracing my logo, Photos with nine viewer states, and Connect. Mobile also has a Menu open state at /previews/v9/mobile/menu/. Ask and any light theme are still being designed.

Type this locally from the repository root:

    python3 -m http.server 8765

Then open http://127.0.0.1:8765/previews/v9/, /tablet/, or /mobile/.

Shared behaviour lives in assets/preview.js and assets/preview.css: one frame-ID route map covering all three devices, device prefix detection so internal links stay on the current device, a mobile-only menu route, photo viewer controls with keyboard support, Lenis smooth scrolling, page dissolve on internal navigation, scroll reveals, and reduced-motion fallbacks. Every page carries description, canonical, Open Graph, and Twitter metadata at the preview URL and stays noindex. Analytics is intentionally absent until the design is promoted to production.

For project context, design decisions, page status, and the next steps, read ../../docs/GRID_DIRECTION_HANDOFF.md.
