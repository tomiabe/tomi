# Portfolio design system

The portfolio uses a quiet, email-inspired workspace. Navigation and lists make the site easy to explore while individual pages retain a comfortable reading width.

## Color and type

The shared semantic colors live in `css/portfolio-shell.css`. Light mode uses `#f8f9fa` for the page, `#e9ecef` for the navigation, and `#212529` for primary text. Dark mode uses `#343a40` for the page, `#212529` for navigation, and `#f8f9fa` for primary text. Use the semantic properties rather than hard-coding these colors in new components.

Switzer is the body font and Cabinet Grotesk is used for headings. Icons come from the locally hosted Phosphor filled family. Text and links are never italic. Use the existing neutral button, text-link, focus and selected states.

## Layout and interaction

The desktop sidebar is 240px wide, with a 340px Work or Journal list next to the reader. On intermediate screens those columns narrow to 200px and 260px. At 700px and below, the sidebar becomes the bottom navigation and the list and reader appear as separate views with a back control. Lists scroll independently on larger screens.

Page headings and toolbar labels share the same content edge. Me uses a two-column section pattern, while Work and Journal use the same reader width. Photos and project cards expand with their available space.

Search and the photo viewer are dialogs. More opens above the mobile navigation. Controls use the same light, dark and system preference across pages. Motion is brief and disabled for reduced-motion preferences. Keep focus visible and all controls keyboard accessible.

## Content

Home updates are read from `content/recent.json`, which accepts a room, title, URL and ISO date for each entry. The current HTML provides a fallback if that file cannot load. Work and Journal content remain in their HTML pages; a CMS has not yet been connected. After editing pages, run `npm run build` to regenerate the search index.

Ask currently searches public site excerpts and links to a source. It is not an AI model or a trained assistant. The more detailed Ask experience can be connected separately.
