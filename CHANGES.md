# RadiEye — Release History (Consolidated)

## v400 — 2027-01-01 (20 Expanded Cases + Timed Physics Exam & Print Sheet)
- Expanded `content/cases-expansion.json` from 12 to **20** bilingual cases (added SAH, Hydropneumothorax, Monteggia, Galeazzi, Pyloric Stenosis, Neonatal RDS, Acute DVT, and Ruptured AAA), all with interactive MCQs.
- Added **5-minute Timed Exam Mode** (`05:00` countdown), **Print Cheat Sheet** (`@media print` button), and corrected Physics tab count label (`33`) in `content-hub.html`.

## v399 — 2027-01-01 (Physics Section Deep Upgrade + Case MCQs)
- Expanded `content/physics-bank.json` (v2): **6 modalities** (added Nuclear Medicine & Mammography), **32 concepts/formulas**, **25 bilingual MCQs**, **CT Hounsfield Units scale**, and **MRI tissue signal cheat sheet**.
- Upgraded `content-hub.html`: **6 live interactive calculators** (Inverse Square + mAs compensation, CT WW/WL with clinical presets, MRI Larmor with Tesla presets, US Doppler angle, HVL attenuation, and CT Effective Dose from DLP), HU scale bar, MRI signal matrix, filterable Physics Quiz with Reset, and **interactive MCQs inside all 12 expanded cases**.

## v398 — 2027-01-01 (Bilingual Content Expansion: Physics, Cases & Artifacts)
- Added `content/physics-bank.json`: 5 modalities (X-ray, CT, MRI, US, Radiation Protection), 19 structured concepts/formulas (EN + AR), and 10 interactive MCQs with explanations.
- Added `content/cases-expansion.json`: 12 new high-yield bilingual cases (Cardiovascular, Trauma/C-Spine, Pediatric, OB/GYN, Urology, GI, Chest) marked `draft-for-review`.
- Added `content/artifacts-bank.json`: 16 bilingual imaging artifact/film-fault cards across X-ray, CT, MRI, and US.
- Added standalone interactive `content-hub.html` (4 live physics calculators, graded Physics Quiz, filterable Cases & Artifacts, EN/AR RTL toggle) linked cleanly from `#menu` in `index.html` and precached in `sw.js`.

## v397 — 2027-01-01 (Design System Migration Steps 2–4)
- Linked canonical `css/00-tokens.css` (inside `@layer tokens`, non-breaking) in `index.html`, `app.html`, `dicom-viewer.html`, and `pro-lab.html`.
- Migrated **153** exact hex colours to `--c-*` tokens, snapped **100** half-pixel font sizes (`10.5/11.5/12.5px`) to `--fs-xs/sm/md`, and snapped **111** odd spacing values (`3/5/7px`) to the approved 2px grid (`4/6/8px`).
- Added `docs/DESIGN-SYSTEM-MIGRATION-LOG.md` documenting per-file counts and holding Steps 5–6 (breakpoints & panel widths) until fresh unique Playwright baselines are captured.

## v396 — 2027-01-01 (Visual capture fixes & merged design tokens)
- Fixed `tools/visual_capture.py`: replaced stale `app.html` selectors with real `index.html` routes, added `app.html#tool=poses` & `dicom-viewer.html` & `pro-lab.html`, added `820x1180` and `1024x768` viewports (48 total frames), failed loudly on missing selectors, and added a **SHA-256 uniqueness guard** to catch duplicate screenshots.
- Merged `css/tokens.css` (approved v1 tokens) and `css/00-tokens.css` (legacy v185 `--obs-*`) into a single source of truth in `css/00-tokens.css` (keeping `css/tokens.css` as a thin `@import` forwarder) and fixed the `#ffffff (18) and #ffffff (52)` comment typo.
- Recorded all 6 approved design decisions in `docs/DESIGN-SYSTEM-PROPOSAL.md`, fixed the stale `visual-regression.mjs` reference, and documented the duplicate-baseline finding in `docs/VISUAL-BASELINE.md`.

## v395 — 2027-01-01 (Handoff package for non-code release items)
- Added `review/R11-clinical-review-sheet.csv` & `review/R11-clinical-review-sheet.md` containing all 31 verbatim proposed clinical tier entries blocking `content_gate.py --publish` (R11).
- Added `review/MEDICAL-REVIEW-SIGNOFF.md` clinical review & sign-off checklist (unsigned template — awaiting real clinical reviewer).
- Added `review/ANDROID-FEMALE-TEST-CHECKLIST.md` step-by-step real-device Android validation checklist for the female body (`rig=1`).
- Added `tools/export_public_repo.py` to export a clean public-safe deployment folder containing `data.public.json` with `data.json` and dev/review files stripped.

## v394 — 2027-01-01 (Real-browser audit fixes)
- Fixed critical TDZ crash in `index.html`: moved `let sv=0,st=0,from=0,k=1,sig="";` above `applyQ()` so `window.RadiEye3D` initializes cleanly instead of throwing `Cannot access 'sig' before initialization`.
- Removed floating `#re-pro-dock` (in `js/share-state.js`), `#re-pro-static-link` (`index.html`), and fixed-position overlay link (`app.html`) so `"Enter the body"` on the welcome screen and the pose joystick readout are completely unobstructed. Moved `Pro Lab` cleanly inside `#menu` (`index.html`) and footer (`app.html`).
- Updated `window.RadiEyePoseOpen` in `index.html` to close any open tool drawer / organ sheet (`#card`) before opening the pose joystick.
- Routed `"poses"` in `open_(k)` (`index.html`) directly to `window.RadiEyePoseOpen()` so `"Positions and poses"` in the menu opens the new joystick on the main model.
- Updated `js/modules/learning-quiz.js` so the three option buttons display `Choose A`, `Choose B`, `Choose C` with full option text in `aria-label`.
- Added `<link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png">` and `apple-touch-icon` to `index.html` and `pro-lab.html` to eliminate `favicon.ico` 404s.
- Hardened `tools/check_tools_scope.py` so `REG` must be declared with `var` (cannot pass from the `catch` block fallback) and added regression guards for all v394 fixes.

## v393 (Current)
- **Unified Arabic terminology directly inside `js/ar-dicts.js`** (7 real replacements via JSON AST parsing; remaining direct label conflicts: **0**).
- **Updated `content/glossary-ar.json`** and stamped **`v393`** across all 4 HTML pages, `sw.js`, `manifest.webmanifest`, and `README.md`.

## v392
- **Bundled Open Arabic Glossary into repo:** Added `GLOSSARY-AR.md` and `content/glossary-ar.json` (854 entries, WHO UMD reference) and precached `content/glossary-ar.json` in `sw.js`.
- **Resolved Arabic terminology conflicts in `js/ar-dicts.js`:** Unified `skeleton`, `learn`, `positions`, and `Modality ladders` labels across `AR_UI`, `AR_UI2`, and `AR_EXTRA`.
- **Unified build stamp to `v392`** across all 4 HTML pages, `sw.js`, `manifest.webmanifest`, and `README.md`.

## v391
- **Keyboard shortcuts in `pro-lab.html`:** Press `1–8` to jump directly between the 8 Pro Lab tabs and `L` to toggle Arabic/English (RTL/LTR) live.
- **Added `tools/check_pro_lab.py` CI guard** wired into `package.json` (`check:static`): verifies all DOM IDs, local image refs in `CMP_PAIRS`, all 8 tab panels, and inline JS syntax.
- **Unified build stamp to `v391`** across all 4 HTML pages, `sw.js`, `manifest.webmanifest`, and `README.md`.

## v390
- **Fixed mobile overflow on `#re-pro-dock` (`js/share-state.js`):** Added `flex-wrap: wrap` and `max-width: calc(100vw - 24px)` so all 5 pills (`Pro Lab`, `Share Link`, `Streak`, `FPS`, `Teeth 28`) wrap cleanly on 390px phone screens.
- **Deduplicated overlapping static link:** Automatically hides `#re-pro-static-link` once JS mounts `#re-pro-dock` (keeps static `<a href="./pro-lab.html">` in HTML for crawlers & no-JS).
- **Verified DOM ID integrity in `pro-lab.html`:** 105 defined IDs, 92 referenced via `$()`, **0 missing**.
- **Unified build stamp to `v390`** across all 4 HTML pages, `sw.js`, `manifest.webmanifest`, and `README.md`.

## v389
- **Unified `RADIEYE_BUILD` & `meta[name="radieye-build"]` to `v389`** across all 4 HTML pages (`index.html`, `app.html`, `dicom-viewer.html`, `rights.html`), `sw.js`, `manifest.webmanifest`, and `README.md`.
- **Surfaced buried features in `index.html` dock (`js/share-state.js`):** Study **Streak** counter pill (`localStorage`), **FPS** live overlay toggle (`?perf=1` / `perf.js`), and **Teeth 28** lazy-loader button (`RadiEye3D.dental()`).
- **Cleaned debug hooks & legacy `?share=`:** Disabled production `?teststall=` / `?testparse=` flags in `index.html` and added a compatibility bridge redirecting legacy `?share=` params to `pro-lab.html#re=...`.

## v388
- **Ported 3-tier Graphics Quality Switcher (`window.RADIEYE_QUALITY`) to `index.html`**: Upgraded `#perf` button from 2-state Lite toggle into **Quality: Low / Mid / High** persisted in `localStorage["radieye_quality"]` (adjusts `pixelRatio` 1 / 1.5 / 2, toggles shadows on Low, and auto-steps down to Low on `webglcontextlost`).
- **Added Tab 8 in `pro-lab.html`**: **Normal vs. Pathology Split Slider**, **On-Image Caliper** (Cardiothoracic Ratio % & Angle/Cobb °), and **Print / Save PDF Study Sheet** (`@media print`).
- **OSCE → Spaced Repetition Link**: OSCE stations scoring `< 50%` now auto-insert into the existing `radieye-review` IndexedDB queue.
- **Developer Quality**: Added `jsconfig.json` and `.github/workflows/e2e-smoke.yml` Playwright workflow.

## v387
- Removed 3 confirmed unreferenced legacy tool files: `tools/poll-answer-key.csv`, `tools/poll-answer-key.html`, `tools/weights-probe.html` (which also referenced removed uncompressed weight JSONs).
- Consolidated 6 fragmented `CHANGES-v*.md` files into this single `CHANGES.md`.
- Added **Case Search & Modality Filter** (`All` / `CT` / `MRI` / `X-ray` / `US` + live keyword box) inside `pro-lab.html` Tab 3 (Structured Report Trainer).
- Updated `sw.js`, `index.html`, `manifest.webmanifest`, and `README.md` to `v387`.

## v386
- Linked verified pancreatitis CT image (`img/organs/82_Akute_exsudative_Pankreatitis_-_CT_axial.webp`, Hellerhoff, CC BY-SA 3.0) to `Acute Pancreatitis` case (`cases with no image yet: 0`).
- Wired `BroadcastChannel('radieye-dicom-sync')` to real Three.js clipping plane (`RadiEye3D.sliceOn(true)` + `sliceDepth(ratio)`).
- Renamed package root folder to match active version.

## v385
- Scanned `js/tools.js` for remaining undeclared calls (`0` found).
- Added permanent CI guard `tools/check_tools_scope.py` wired into `package.json` (`check:static`).

## v384
- Fixed all 6 strict-mode undefined references in `js/tools.js` (`REG`, `images`, `organName`, `topics`, `reviewBadge`, `TOPIC_REGION`).
- Exported `window.RadiEyeOrganHelpers` and `window.RadiEyeTopicsHelpers` from their modules and rebuilt `js/tools.js` via `tools/build_tools.py`.
- Removed dead `.json` fallback fetch in `js/rig.js` (now explicitly requires `.json.gz` + `DecompressionStream`).
- Added static `<a href="./pro-lab.html">` links in `index.html` and `app.html`.

## v379–v383
- Added `pro-lab.html` (7 interactive tabs: Positioning & Beam Sim, Appropriateness Sim, SoS & Report Trainer, Zero-Server Shareable State, DICOM-to-3D Sync Receiver, Specialty Tracks, Timed OSCE/Viva with JSON Export/Import backup).
- Added `js/share-state.js` and `js/dicom-sync.js`, PWA shortcuts in `manifest.webmanifest`, offline precaching for `ladders.json`, `radiation.json`, and `radiology-specialties.json`, and updated `sitemap.xml`.
- Removed ~10.1 MB duplicate uncompressed `weights-v172-*.json` files and 31 archived files (`docs/archive/`, `tools/archive/`).
- Added `FEATURES-INVENTORY.md`.

## v378
- Clinical tiering (`tools/tiering.py`), `data.public.json`, `tools/content_gate.py`, `LICENSES.md`, `ATTRIBUTION.md` (98 images), and `review/REVIEW-FORM.md` / `tools/record_review.py`.
