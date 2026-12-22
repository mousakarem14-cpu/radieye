# RadiEye Pre-Release QA Checklist (v77 RC)

Run `python3 tools/audit_app.py` first to verify data parity, JS syntax, `sw.js` files, `content/feed.json`, quizzes (`q`/`q2`), linked `CASES`, and pose presets.

## 1. Local Build & Assets (Requires Internet)
- [ ] Run `bash tools/optimize_models.sh` to compress both GLBs (`anatomy-male.glb` 7.26 MB, `anatomy-female.glb` 7.76 MB) while preserving node names.
- [ ] Run `bash tools/make_lod_models.sh` to generate `*-lod1.glb` (35%) and `*-lod2.glb` (15%) for automatic weak-phone fallback (`Quality: Auto`).
- [ ] Run `python3 tools/download_images.py --rewrite` to cache Wikimedia Commons images locally under `images/`.
- [ ] Verify license & attribution for the 9 images flagged `needs_license_verification` in `data.json`: `liver`, `kidneys`, `knee_leg`, `femur`, `lumbar_spine`, `aorta`, `stomach`, `trapezius`, `back_muscles`.
- [ ] Replace the 5 shared Wikimedia image URLs (`lungs`/`heart`/`ribs_sternum`, `thoracic_spine`/`diaphragm`, `liver`/`kidneys`, `rotator_cuff`/`deltoid`, `trapezius`/`back_muscles`) as organ-specific images are sourced.
- [ ] Run `python3 tools/set_site_url.py https://YOUR-DOMAIN/` so `og:url` and `og:image` are absolute HTTPS URLs.
- [ ] Optional: add WASM adapters in `vendor/dicom/` for 12/16-bit JPEG Lossless / JPEG 2000 (see `vendor/dicom/README.md`). Uncompressed, RLE Lossless, and 8-bit JPEG Baseline work out of the box.

## 2. Scientific Review & Content
- [ ] Update `REVIEW.reviewed_on` and per-organ `reviewed_on` / `review_status` in `data.json` after clinical review (then run `python3 tools/build.py`).
- [ ] Add verified YouTube/Telegram/Radiopaedia links only when reviewed (never random placeholder links).

## 3. Automated & Manual Verification (v68 → v77)
- [ ] Run `node tools/e2e_smoke.mjs http://localhost:8000/ --offline`.
- [ ] Run `node tools/e2e_transitions.mjs http://localhost:8000/` (layers, opacity, imaging modes, section cuts, orientations, poses, Quality tier, EN+AR, Learning Lab, Spotter, DICOM Split View, synthetic 3-slice MPR).
- [ ] Check mobile `.vtabs` horizontal scrolling on narrow phones (390px) — Android Chrome & Safari iOS.
- [ ] Test **Split View** (`3D ↔ DICOM`) on desktop/tablet and verify slice sync via `postMessage`.
- [ ] Test **Sync slice to selected organ** and **Auto-Scan** in `Imaging` tab.
- [ ] Test **Spotter**, **EN + AR**, **Learning Lab**, and **Spaced Repetition · Due Now** queue.
- [ ] Test **Heartbeat** / **Breathe** vital badge, **X-ray beam FX**, and `prefers-reduced-motion`.
- [ ] Confirm private-browsing mode works without `localStorage` crashes.
