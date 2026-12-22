# Merge notes: how v100 was assembled

Built 22 Dec 2026. One tree, three inputs.

| Input | What it was | What happened to it |
| --- | --- | --- |
| `RadiEye_v99-handover-2026-12-21-22409e75.zip` | v99, 22:48 on 21 Dec, the newest and most complete tree. Carries the v99a and v99b projection fixes. | **Trunk.** Every file in this build starts as this tree. |
| `radieye-xray-blend-6291393d.zip` | v99 + the v99x blend feature, but forked from a v99 that predates the v99a/v99b fixes. | **Feature source only.** The blend slider, the density probe, the plate's bottom padding and the selection-bar rules were lifted onto the trunk. Nothing else was taken. |
| `radieye-weekly-feed-branch-e4e3343e.zip` | v64-based feed branch (31 files, `radieye-v64`). | **Already in the trunk.** Nothing was re-applied; see below. |

## What merged cleanly

**The weekly feed.** The v99 trunk already contains the whole feed: `sources/news.json`, `content/feed.json`, `scripts/fetch-feed.mjs`, `scripts/validate-feed.mjs`, `scripts/pending-review.mjs`, `.github/workflows/weekly-feed.yml`, `.github/workflows/validate-feed.yml`, the Articles section in `index.html` and `articles.js`. Every one of those files in the trunk is newer than the v64 branch's copy:

- `articles.js` is 18.6 KB against the branch's 7.0 KB, and adds the reader, the topic filter, original articles and the pending-review notice.
- `content/feed.json` holds the approved items (158 KB); the branch's root `feed.json` is a 611-byte placeholder.
- The scripts moved the feed from `feed.json` to `content/feed.json` and the trunk's `validate-feed.mjs` also accepts `licence: "original"` with a body.
- The feed loader in the trunk validates organ ids against the real `ORGANS` list and routes through `RADIEYE_OPEN_SECTION`.

Checked, not assumed: every element id in the branch's `index.html` exists in the trunk's, every `.art-*` CSS rule exists, and the only functions in the branch missing from the trunk are `loadGltf` and `warmModelCache`, which the trunk replaced with the `models/v86/` loader. `sources/news.json` is byte-identical in both.

**`WEEKLY-FEED.md`.** Both trees have one. The trunk's is the reconciled version and is kept as-is: it documents `content/feed.json`, which is where the feed actually lives in this tree. The branch's older copy, which says `feed.json`, was not merged in. Nothing from it is lost: the branch's wording differs only in that path.

## What needed hand-porting

Only the blend, because its branch was forked from an older v99. The diff between the trunk and the branch shows 32 hunks, and roughly two thirds of them are the trunk's v99a/v99b work that the branch does not have. Taken from the branch:

- The `#blend-block` and `#probe-block` markup in the Imaging panel, and their CSS.
- The `body.proj-plate #sel-bar` rules that move the selection chips off the plate.
- `fxOn()` and the `PLATE_PAD_BOTTOM` plate rect.
- `uAlpha` in the composite shader and `transparent: true` on the output material.
- `renderXR(o)` with the accumulation signature, the `keep` flag and the alpha weight, plus `drawPlateModel`, `drawBlend`, the probe machinery and `syncFilmClass`.
- The `drawFrame` and `tick` branches, the six new viewer methods (`setBlend`, `getBlend`, `setProbe`, `probeClient`, `probeLast`, `blendState`, `plateBox`) and the panel wiring.

Deliberately **not** taken, because the trunk owns them and they are newer there: the winding fix for the fitted vertebrae (`fixWinding`), the chord thickness `|back - front|` in `XR_ACC_FS`, skin and uncategorised meshes in the soft-tissue group, the full-target viewport reset inside the depth passes, the press-shrink de-duplication in the v74 style block, the AP axial mandible exclusion and its note, the joint frame floor `(pad && pad < 1) ? 0.32 : 0.7`, the `beamDir`/`beamUp` beam path for the C-spine, the `p.show` isolation by mesh names, and the whole verification-hook set (`sceneDump`, `probe`, `setBeam`, `visibleByCat`, `xrReport`, `xrRead`, `xrBand`, `xrGroupProbe`, `arSamples`, `catDump`, `plateRect`, `renderNow`, `isSettled`, `snap`, `meshNamesOf`). The one function the branch rewrote wholesale, `renderXR`, was re-merged by hand so that its new signature, caching and alpha path sit on top of the trunk's viewport reset and winding fix rather than replacing them.

## What did not survive

- The branch's older copies of `index.html`, `CHANGELOG.md`, `README.md`, `WEEKLY-FEED.md`, `data.json` and `dicom-viewer.html`. The trunk's versions are newer and were kept.
- The branch's `HANDOVER-2026-12-21.md` does not exist in the blend branch (the branch was cut before it); the trunk's copy is kept.
- `BLEND.md` came across unchanged from the blend branch. Its version references still say v99x, which is what the feature was called inside the branch; in this tree it ships as part of v100.
- No feed file, workflow or script from the v64 branch: all superseded, see above.

## Version

- `APP_VERSION` is `v100`, `<title>` says v100, `sw.js` cache is `radieye-v100`.
- `CHANGELOG.md` has a v100 entry and `README.md` has a v100 section, with the Files list extended for `BLEND.md` and this file.
