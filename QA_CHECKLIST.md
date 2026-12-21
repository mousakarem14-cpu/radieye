# RadiEye Pre-Release QA Checklist (v63)

Run `python3 tools/audit_app.py` first to verify data parity, JS syntax, `sw.js` files, `content/feed.json`, quizzes (`q`/`q2`), linked `CASES`, and pose presets.

## 1. Local Build & Assets (Requires Internet)
- [ ] Run `bash tools/optimize_models.sh` to compress both GLBs (`anatomy-male.glb` 7.26 MB, `anatomy-female.glb` 7.76 MB) while preserving node names.
- [ ] Run `python3 tools/download_images.py --rewrite` to cache the 51 Wikimedia Commons images locally under `images/`.
- [ ] Verify every image license & attribution before publishing — especially the 9 entries lacking explicit CC/Public Domain wording in `data.json`: `liver`, `kidneys`, `knee_leg`, `femur`, `lumbar_spine`, `aorta`, `stomach`, `trapezius`, `back_muscles`.
- [ ] Replace the 5 shared Wikimedia image URLs (`lungs`/`heart`/`ribs_sternum`, `thoracic_spine`/`diaphragm`, `liver`/`kidneys`, `rotator_cuff`/`deltoid`, `trapezius`/`back_muscles`) as organ-specific images are sourced.
- [ ] Run `python3 tools/set_site_url.py https://YOUR-DOMAIN/` so `og:url` and `og:image` are absolute HTTPS URLs for WhatsApp/Telegram previews.
- [ ] Bump `CACHE` in `sw.js` after any asset/code change.

## 2. Content & Lesson Links
- [ ] Fill organ-specific YouTube/Telegram links inside `tools/organ_links_template.json` (currently `yt=0/50`, `tg=0/50`; built-in offline **Quick lesson** works for all 50/50 organs).
- [ ] Add Radiopaedia case links for organs/cases (currently 2/50 organs and 0/16 cases).
- [ ] Populate approved items in `content/feed.json` when publishing live updates.
- [ ] Review physiological ranges, exposure guidelines, and positioning criteria against local curriculum protocols.

## 3. Security, UX & Device Checks
- [ ] Confirm `innerHTML` escaping stays intact for live feed (`cases`), scan readout, and DICOM metadata overlays (`index.html` and `dicom-viewer.html`).
- [ ] Test **Quick review (10 Qs)** modal, **Retry missed**, and **Bonus question (2/2)** across organs (`100` total organ questions).
- [ ] Test **Cases** system filter chips, **Mark as reviewed**, and **My progress** **Needs review** quick-jump chips (`16/16` linked cases).
- [ ] Test **Poses** category filter bar and spot-check the 40 ready-made presets (`Radiology`, `Functional`, `Spine & Head`, `Upper limb`, `Hands & feet`).
- [ ] Test desktop keyboard shortcuts: `/` (search), `Esc` (close quiz), `←`/`→` (prev/next organ), `R` (reset view), `L` (layers), `P` (poses), `X` (imaging), `H` (hide tools).
- [ ] Test Chrome Desktop, Firefox, Edge, Android Chrome, and Safari iOS (portrait & landscape).
- [ ] Check 3D viewer overlap (skin, eyes, thyroid) and WebGL memory on mid/low-end phones.
- [ ] Test **Projection Lab (`See X-ray`)**, **`Locate in 3D`**, and **`dicom-viewer.html`** with a real anonymized uncompressed `.dcm` series.
- [ ] Test **Privacy & data** → **Delete all local data** and (if enabled) Firebase auth/rules/sync end-to-end.
