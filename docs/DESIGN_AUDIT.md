# Grid Direction archive implementation audit

Checked 11 December 2026 before Grid Direction moved to `/archive/v1/`. Routes in the table are relative to that archive prefix. The Doop canvas is the visual reference. This report distinguishes measured checks from visual judgement.

## Archived Grid pages

| Page | Desktop, tablet, mobile route check | Canvas coverage |
| --- | --- | --- |
| Home `/` | Passed | Three frames |
| Me `/me/` | Passed | Three frames |
| Career `/career/` | Passed | Three frames |
| Work `/work/` | Passed | Three frames |
| FFCC `/work/ffcc/` | Passed | Three frames |
| Studio `/studio/` | Passed | Three frames |
| Journal `/journal/` | Passed | Three frames |
| Tracing my logo `/journal/tracing-my-logo/` | Passed | Three frames |
| Photos `/photos/` | Passed | Three frames and viewer states |
| Connect `/connect/` | Passed | Three frames |
| Ask `/ask/` | Passed | Initial and answer states at three widths |

For every route above, a real browser at 1440, 834, and 390 px found zero horizontal overflow, a main heading, and the shared Ask and Search controls. Doop inspection found no clipping or overlap in the 30 original core frames. The Ask and Search frames were screenshot reviewed. Home desktop and mobile, Connect tablet, Ask at all three widths, Search mobile, and the mobile menu received visual spot checks. This is broad structural coverage plus representative visual comparison, not a pixel comparison of every page and every scroll position.

## Functional checks

- Search opens from the desktop header, mobile header, and mobile menu. Its field receives focus and displays typeahead results from the generated index. A query for `logo` returns the Tracing my logo article. Escape and Close dismiss it and return focus.
- Ask displays the selected public answer with Work and Career source links. It accepts typed questions and has a fallback when no answer matches. The current answer set is four entries in `content/ask.json`.
- The mobile menu shows all eight destinations at 390 by 844 px. Search from that menu closes the menu before opening Search.
- The build passed with one CMS Journal entry, nine photo viewer pages, and seven Work rows. It validates local CMS assets and links. The generated Search index excludes the duplicate legacy all pages.
- The build was repeated with identical hashes for representative generated pages, data files, and the sitemap. Across 33 site HTML files, 838 local references resolved to existing targets. The Pages CMS YAML parsed with six content groups.
- All 11 current pages retained description, canonical, Open Graph, Twitter, analytics, Lenis, and site script references.
- The existing analytics ID, canonical and social metadata, sitemap, structured data, Lenis, and page transition scripts remain in place on generated and updated pages.

## Remaining limits

- The Doop frames remain drafts. Review them before changing the archived direction.
- Legacy Journal article pages and older Work detail routes retain their former design. They are not part of the current grid page set and need individual canvas designs if they are to be restyled.
- Pages CMS configuration is preserved on the `archive/v1` source branch. Connection to the external Pages CMS account and a publish through its UI have not been verified.
- Ask is a public Q&A matcher. A true conversational service needs a knowledge base, content boundaries, and a service choice from Tomi before it can be designed and built responsibly.
