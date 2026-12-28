# Archive

Static snapshots of site versions, numbered newest first. Published snapshots live at `/archive/vN/` and every HTML page is marked `noindex, nofollow, noarchive`. They are public but unlisted, and the URLs are not secret or access controlled.

| Snapshot | Source |
| --- | --- |
| [V1](v1/) | Grid Direction site with the Ask and Search update. The source is preserved on the `archive/v1` branch. |
| [V2](v2/) | The neutral inbox-inspired redesign, source commit `ee2bbc98` on the retired `v8` branch |
| [V3](v3/) | The production design that served tomiabe.com until 2026-12-29, rebuilt from the site root on the day it was superseded. Source is preserved on the `v3` branch. |
| [V4](v4/) | `archive/old` from the former `v2` branch at `d5b28ec2`, with additional images retained from the equivalent V5 preview. The equivalent source is preserved in `main` history at `d671cd51`. |
| [V5](v5/) | The former `/pr-preview/v5/` site, copied from the `v5` branch and updated to work at its archive path. |
| [V6](v6/) | The responsive internet home based on the v4 layout and the approved Doop frames. It became the production design on 2026-12-29, so this snapshot is frozen at its preview state. Preview source is on the `v6` branch. |

Snapshot copies have path adjustments for their subdirectories. The React snapshots are static builds and do not include the old editing backend or environment files. Directories for their known client-side routes contain the same entry page so refreshes work on GitHub Pages.

`previous-2026-11-24` is a source snapshot of the site at commit `10d71e94024fcec2407da6072981d95fe05f4eb1`. It is preserved as source and is not published; some paths in it are root-relative, so restore it at the site root to run it as originally built.
