# RadiEye — Code Feature Inventory & Cleanup Map (v381)

Generated directly by scanning the live codebase (zero orphaned image assets found in `img/organs` [88], `assets/cases` [20], or `assets/ladders` [18]).

## 1. Entry Pages (5 Live HTML Pages)
| Page | Role | Key Dependencies |
|---|---|---|
| `index.html` | Main 3D human body screen (search, X-ray sweep, sex switch, Pro Lab dock, live DICOM sync HUD) | `vendor/three/`, `models/v86/*.glb`, `js/rig.js`, `js/share-state.js`, `data.public.json` |
| `app.html` | Modular tool screens overlay & legacy viewer | `js/tools.js`, `js/modules/*`, `css/app.css`, inline `DATA` |
| `pro-lab.html` | **RadiEye Pro Lab** (Positioning & Beam Sim, Appropriateness Sim, SoS & Report Trainer, Zero-Server Share, DICOM-to-3D Sync Receiver) | `data.public.json`, `content/ladders.json`, `content/radiation.json`, `js/share-state.js` |
| `dicom-viewer.html` | Standalone local DICOM viewer (anonymized by default, MPR/Cine/WW-WL, BroadcastChannel sync) | `js/dicom.js`, `js/dicom-sync.js`, `vendor/dicom/` |
| `rights.html` | Licences, attribution & source audit screen | `ATTRIBUTION.md`, `LICENSES.md`, `content/permissions.json` |

## 2. Feature Modules (`js/modules/` — 8 Active)
- `anatomy-layers-dissection.js` — Layer toggles (skin/muscles/skeleton/organs/vessels/nerves) & dissection peeling.
- `imaging-3d.js` — 3D imaging modality overlays & slice depth control.
- `imaging-lab.js` — Licensed reference-image library viewer (`IMAGES`: 98 images).
- `learning-quiz.js` — Difficulty-tiered quizzes & progress tracking.
- `modality-ladders.js` — Step-by-step pathology ladders across modalities (`content/ladders.json`: 8 ladders).
- `review-scheduler.js` — Local IndexedDB Spaced Repetition queue (`radieye-review`).
- `spotter.js` — Interactive 3D organ spotter quiz.
- `topics-articles.js` — Topics & editorially checked articles feed (`content/feed.json`, `articles.js`).

## 3. Core Runtime Helpers (`js/` — Key Active Files)
- `rig.js` / `pose-panel.js` / `joints.js` — Male/Female bone rigging, pose sliders, joint limits (`joint-limits.json`), gzipped weights (`.json.gz`).
- `share-state.js` — Zero-server `#re=` URL hash share encoder/decoder, quick dock, & live DICOM Sync HUD pill.
- `dicom-sync.js` — Anonymized `BroadcastChannel('radieye-dicom-sync')` slice broadcaster.
- `tools.js` (compiled from `js/tools-src/00..16`) — Includes Body Lab, Muscle Atlas, Teeth, Measurements, Organ Sheet, Radiation Dose & kVp/mAs Simulator (`16-radiation-dose-per-study-and-kvp-mas.js`).
- `ar-dicts.js` / `ar-alias.js` — Arabic/English medical terminology & search aliases.
- `search-worker.js` / `search-answer.js` / `find.js` — Offline search engine.
- `tracks.js` / `modes.js` / `dissect.js` / `ladders.js` / `misses.js` / `feedback.js` / `store.js` / `shared-state.js` / `tables.js` — Shared state, learning tracks, feedback issue builder, and tables.

## 4. Datasets & Content (`data.public.json` & `content/`)
- `data.public.json` (runtime public copy built from `data.json` via `tools/build.py`):
  - **50** organs, **21** clinical cases, **98** attributed images, **15** projections (`EX`), **6** error cases (`ERR_CASES`), **28** physiology joints, **8** regions, **10** topics.
- `content/ladders.json` — 8 Modality Ladders (precached offline in `sw.js`).
- `content/radiation.json` — Reference radiation study doses & background equivalents (precached offline in `sw.js`).
- `content/feed.json` — Editorially checked updates feed.
- **Pending / Reserved for Upcoming Features** (kept intentionally):
  - `content/radiology-specialties.json` (7.1 KB) — Ready to power a Specialty Tracks / Residency Filter feature.
  - `content/region-captions-pending.json` (4.4 KB) — Pending expert caption review.

## 5. Removed Dead / Archived Clutter (v381)
- Removed `docs/archive/` (25 archived files)
- Removed `tools/archive/` (6 archived files)
- Removed `HANDOVER-2026-12-21.md`
- Removed `CHANGES-v379-pro.md`
- Removed `CHANGES-v380.md`
- Removed `docs/` (empty folder after archiving cleanup)
- Previously removed in v380: `models/v86/weights-v172-male.json` & `models/v86/weights-v172-female.json` (~10.1 MB duplicate uncompressed weights; `.json.gz` is active).

## 6. Safe Future Refactor Targets (Not Deleted Yet)
- `app.html` (~1 MB monolith): Legacy inline markup/styles; split only after full Playwright click-through (`npm run test:browser` + `npm run test:transitions`).
- `vendor/three/three.module.js` (~1.27 MB): Tree-shake via Vite/esbuild when adding a JS bundler step.
- Duplicate CSS rules (~246): Deduplicate only alongside visual regression diffing.
- Standalone dev utilities not wired into CI (`tools/weights-probe.html`, `tools/poll-answer-key.*`, `tools/build_nerves.mjs`, `tools/extract_strings.py`, `tools/sync_data.py`, `tools/sync_phys.py`): Kept in `tools/` for manual developer workflows.
