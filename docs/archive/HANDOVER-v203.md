# RadiEye v203 shell: state of the build

Written while the visual direction is paused (waiting on the next design).
No deploy, no push, no zip.

## Where the build lives

- Sources: `/workspace/build/`
  - `base-index.html`  pristine v202 index.html (829,626 bytes), never edited by hand
  - `shell.css`        the whole visual system for the shell (tokens + component rules)
  - `shell.js`         the shell behaviour (nav, dock, callouts, organ lift, map, blend, quiz hooks)
  - `build.py`         assembles `index.html` from the three files above, and carries the v203 bump
- Output: `/workspace/build/index.html`, copied to `/downloads/rx/index.html`
- Rebuild: `cd /workspace/build && python3 build.py && cp index.html /downloads/rx/index.html`
- Screenshots: `/workspace/shots/shoot.mjs` driven by `jobs*.json`, needs a static server on
  127.0.0.1:8099 serving `/downloads/rx` (`python3 -m http.server 8099 --bind 127.0.0.1`).

`build.py` inserts four things and nothing else: the stylesheet into `<head>` after
`08-v156.css`; three navigation handles (`RADIEYE_GO/BACK/MENU`) pointing at the app's own
functions; two material functions (`RADIEYE_SET_CAT_OPACITY` / `RADIEYE_RESET_CAT_OPACITY`)
inside the viewer closure; and the shell script at the end of `<body>`. The v203 bump (page
title, `APP_VERSION`) lives in `build.py` so a rebuild cannot silently drop back to v202.
No app CSS, data, licence text, image or model geometry is modified.

## Where the visual system lives (this is the part that makes a new design cheap)

Everything the shell draws takes its colour, type size, radius and spacing from custom
properties defined in **one place**: the token blocks at the end of `shell.css`.

- `body.sh { ... }` is the dark set (the second set).
- `html[data-theme="light"] body.sh { ... }` is the light set (the primary one).
- Both define the same names, so a new direction means editing those two blocks, not the rules.
- Colour: `--sh-bg`, `--sh-bg-2`, `--sh-panel`, `--sh-panel-2`, `--sh-line`, `--sh-line-soft`,
  `--sh-teal`, `--sh-teal-2`, `--sh-teal-wash`, `--sh-teal-line`, `--sh-ink`, `--sh-ink-2`,
  `--sh-ink-3`, `--sh-ink-4`, `--sh-mut`, `--sh-mut-2`, `--sh-mut-3`, `--sh-dim`, `--sh-dim-2`,
  `--sh-amber`, `--sh-glass`, `--sh-shadow`, `--sh-shadow-soft`, `--sh-card-shadow`.
- Type: `--sh-fs-wordmark`, `--sh-fs-eyebrow`, `--sh-fs-title`, `--sh-fs-body`, `--sh-fs-small`,
  `--sh-fs-micro`.
- Shape and rhythm: `--sh-r-card`, `--sh-r-btn`, `--sh-r-chip`, `--sh-r-sheet`, `--sh-gap`,
  `--sh-pad`, `--sh-dock-h`, `--sh-ease`.

What is still literal, and where, if a full sweep is wanted:
- The map's silhouette shades (`#e2eaf1`, `#dfe3e8`, `#e3e9f2`, `#eceff2`) are per-modality
  drawing values, kept as they are because they belong to the map's own picture.
- A handful of one-off rgba shadows and glass fills inside light rules.
- `shell.js` sets two colours inline for the search result icon and the pressed chip.

## Done and verified in screenshots at 390

- Phone shell: top bar (wordmark, uppercase eyebrow line, search, menu; no version chip),
  context pill row, one bottom bar of four slots (Explore / Study / Compare / Quiz) with the
  matching slot lit, sheet surfaces, cards, chips, buttons, icons from one family at 17px/1.7.
- 3D screen: translucent body with live callouts and tap-to-open-organ; the organ lift drives
  the three.js materials directly (skin 0.20, muscles 0.12), clones each material before
  mutating, restores every original on exit, and retries until the meshes exist. The app's DOM
  opacity sliders are not used at all.
- Blend control: always present on the 3D screen, under the canvas: 3D Anatomy / Chest X-Ray
  pair plus slider, driving the app's own `#blend-r`. When the app reports the estimate is
  unavailable, all three are disabled and the app's own reason sentence is shown underneath.
- Body map: light ground with a faint scan grid, pale silhouette, organ colours untouched
  (they are data), legend in two rows, the map's own four tools as chips inside the screen,
  "Find the organ" clear of the figure, the once-only hint joined to the tool row.
- Progress: mastery card with an honest empty state, per-system rows from the stored sets only,
  "(0%)" dropped while nothing is counted so a zero cannot read as a score.

## Not done (paused on purpose)

Ladders, positioning, physiology, topics, articles, the quiz as an Active Quiz card, search,
DICOM views, the Arabic pass, the 768 and 834 sweep, the zip and the change list. These screens
still render in the app's own older surfaces inside the new frame.

## Rules that must survive any redesign

- Nothing invented: no panel without data. Density Probe HU readouts, Patient Imaging Series and
  the Clinical Case Timeline are dropped, not stubbed.
- Numbers come only from `radieye_seen`, `radieye_cases_done`, `radieye_quiz_stats`; a fresh
  profile shows "nothing counted yet", never a zero that reads as a score. The streak counts
  days with a completed quiz and nothing else.
- No `tg-doc-1078`, no `tg-doc-1379`, no `content/pending.json`, the 51 rewritten licence rows
  stay as they are.
- The single-file variant must keep working (the shell is inlined; no new external file).
- v203 must not regress the find game, offline, the DICOM page, the Arabic layer, or the
  held-records rules that are live on v202.
- The change list must state plainly which screens are restyled and which are still the old
  screens in the new frame, and that the organ card's modality tabs show a stored reference
  image while the blend lives on the 3D screen.

## QA suites (installed and run)

Suite one (functional), `/workspace/qa`:
- `playwright` installed; drives the system Chrome via `QA_CHROME=/usr/bin/google-chrome`.
- Run: serve the site root (`cd /downloads/rx && python3 -m http.server 8000`), then
  `QA_BASE=http://127.0.0.1:8000/ QA_DATA=/downloads/rx/data.json node suite.mjs --group boot`
  (groups: boot, map, sections, organs, images, viewer, maptap, tools, viewports, offline,
  keyboard; `quick.mjs --group pq2|art2|view2|i18n2|dicom2` supersedes the overlapping ones).

Suite two (layout / responsive / a11y), `/workspace/qa/s2` with the original file names:
- `puppeteer-core` installed. `BUILD=v203 SITE_DIR=/downloads/rx PORT=8100 node run.mjs 390x844 en P1`
  (sizes 390x844 / 768x1024 / 834x1112 / 1440x900; languages en/ar; phases P1..P5).
- Output: `/workspace/qa/shots/<build>/<viewport>/<lang>/` with a screenshot per state,
  `results-<phase>.json` and per-state audits.
- Read its README's "known false positives" before trusting a failure.

Results on the current build (390x844, English): suite one boot 9/9, map 12/12, sections 29/29,
no console errors. Suite two P1: 0 off-screen, 0 clipped-text failures (one app-side clamp),
0 covered, 0 overlaps, 0 low-contrast after the fixes below; P4 organ sheet clean; P5 viewer
0 covered, 0 under-bar, one app-side ellipsis.

Fixed because the suites found them: dock/eyebrow/pill contrast (4.21:1, 3.3:1, 3.1:1 -> pass),
the app's menu group headings at 1.48:1, the "Find the organ" button covered by map panels, the
shell's floating controls sitting behind the viewer's own panels, and the blend labels at 2.4:1.

Open, and not claimed fixed:
- DICOM state: five controls report covered by the app's own card and eight contrast findings
  inside the DICOM document. These look like the DICOM viewer's own document rather than the
  shell's stylesheet; run the same state against the v202 tree to prove whether the shell caused
  them before changing anything.
- Two clipped-text findings, both the app's own text handling (the scan output's three-line clamp
  and the "Vessels (loads on tap)" chip).
- Touch targets: the body-map's 50 hotspots cannot be 44px at 390. The shell's own controls were
  raised (top bar 40, dock 46, map chips 40).
