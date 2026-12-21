# RadiEye for developers

## Layout
- `index.html`: the app (CSS, markup and scripts). The organ data is inlined from `data.json`.
- `data.json`: the single source for organs, quizzes, projections, cases, images, topics, physiology and the review record. After editing it run `python3 tools/build.py`.
- `dicom-viewer.html`: a standalone local DICOM viewer.
- `sw.js`: offline cache. Bump `CACHE` after any change to a file in `CORE`.
- `vendor/`: Three.js r160 and its loaders. `models/`: the two GLB models.
- `content/feed.json`: optional approved updates (cases and organ lesson links).

## Adding content
- **Organ question**: `ORGANS[i].q` (`text`, `opts`, `ans`, `exp`), plus an optional bonus question in `q2`.
- **Lesson link**: `ORGANS[i].yt` or `ORGANS[i].tg` (https only). `tools/organ_links_template.json` is the list to fill in; `tools/import_lessons.py` checks it and merges it.
- **Image**: an entry in `IMAGES` with `organ`, `modality`, `caption`, `src` (https), `source`, and the licence wording in the source text. Run `python3 tools/make_attribution.py` afterwards.
- **Clinical case**: an entry in `CASES` with `organ`, `title`, `modality`, `finding`, `src`, `page`, `source`.
- **Projection**: an entry in `EX` plus its angle in `EX_BEAM` (PA and AP are opposite; see the comment next to the table).

## Checks before publishing
1. `python3 tools/audit_app.py` (data parity, script syntax, service-worker files, versions).
2. Serve the folder and run `node tools/e2e_smoke.mjs http://localhost:8000/ --offline`.
3. `python3 tools/make_attribution.py` and read the licence flags.
4. Bump `CACHE` in `sw.js`, the page title, and the README heading to the same version.

## Coding rules
- Escape everything written into HTML (`esc()`).
- Keep the 3D rig and the pose keys (`POSE`, `SIDE_KEYS`) in sync with the sliders (`POSE_UI`).
- Overlays inside the 3D host must stop pointer events, or taps on their buttons are lost (see the `Array.from($("viewer-host").children)` block).
