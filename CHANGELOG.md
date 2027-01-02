## v377 — Phase 9 legacy gender-state integration
- The legacy `app.html` viewer now publishes its selected body to `window.RADIEYE_SEX` and `RadiEyeShared.gender` both at startup and after a male/female switch. This closes a state divergence between the older standalone viewer and the shared scene record used by the rest of the platform.
- Added `tools/check_legacy_sex_integration.py` and wired it into `npm run check:static`; all 10 legacy integration checks pass. The main sex integration suite remains 24/24 and the switch suite 3/3.
- Corrected the stale v242 comment: the female baked weights are present now. The original legacy topbar chip remains hidden pending runtime/performance validation; the generated Model card still exposes both male and female choices and triggers the same source control.
- Full static suite passed with `npm run check:static`; the 17-part tools bundle is current; the service-worker cache stamp is content-fresh; all ten primary body GLBs passed `check_model.mjs`.
- Browser runtime tests remain blocked by the execution environment: Chromium/Playwright are installed in the Python environment, but navigation to both local HTTP and `file://` URLs returns `ERR_BLOCKED_BY_ADMINISTRATOR`. This is not recorded as a product failure or a runtime pass. Real Android timing is still required before removing the female-rig safety gate.

## v376 — Phase 9 integration validation
- Corrected the service-worker cache stamp from the stale hand-written v375 label to the content-derived cache key.
- Added an executable switch-helper regression test for female, male, and Body Lab transitions, including query-parameter preservation.
- Kept the external female-link `rig=1` performance gate unchanged; real Android rig timing remains unverified.

## v375 - 2026-12-31
- **One body identity across the active viewer and tools.** The resolved male/female model is seeded into `RadiEyeShared.gender`; the 3D rig, pose panel and Body Lab read the same resolved identity.
- **One internal switch path.** Main tools navigation, the sex tool and Body Lab now use `RADIEYE_SWITCH_SEX`. Switching to the female model explicitly carries `rig=1`, while plain external `?sex=female` links keep the conservative fallback for devices that may stall during rig construction. Returning from Body Lab keeps `lab=1`.
- **Regression gate.** Added `tools/check_sex_integration.py` to verify the switch path, shared-state seed, rig-weight routing and the presence of both sets of five body layers and their baked weights. The generated `js/tools.js` was rebuilt from the 17 ordered source fragments.
- **Scope note.** The older standalone `app.html` still keeps its Female chip hidden; it uses a separate legacy viewer path. It was not enabled without a browser runtime check. The primary `index.html` app is the path covered by this integration change.
- **Validation.** Static syntax, app, content, source, module and sex-integration checks pass. The ten primary GLBs pass `check_model.mjs`. Browser runtime smoke testing remains unverified in this environment because Playwright is not installed and the local HTTP server cannot bind a port.

## v221 - 2026-12-26
- **Merge with the v228 branch.** v220 is the base and four behaviours are ported from the branch that left the main line after v217; nothing else is taken from it, and the single `css/app.css` of that branch is not adopted. The twenty-one stylesheets stay, with one new `css/22-v221.css` for the two rules the merge needed.
- **Idle prefetch (from v228).** The 3D library is fetched once the page is idle, unless the reader is on data saver or a slow connection. The models are not prefetched.
- **Starting and leaving the estimate (v227, v228).** With no projection picked, the Chest X-Ray button in the blend control starts the chest projection itself and the reason line under it says so. While the estimate is showing, the body labels step aside instead of pointing at a body that is no longer there. Returning to 3D Anatomy puts the whole standing body back: the pose, the orientation, the isolation, the camera and the layers as they were.
- **Reasons for switched-off controls (v226).** A control that is switched off carries a line saying what unlocks it: the blend control on a view that cannot show the estimate, and in the dissection screen "Put back a layer" at the first step, "Peel deeper" at the last step, and a layer's opacity slider while that layer is off.
- **Content is the union of the two trees.** 50 organs with their teaching text and 100 organ questions, 16 cases, 6 error cases, 15 projections, 88 images, 10 topics, 8 physiology joints, 80 articles, 50 organ lessons, 8 ladders, 19 pending region captions and 213 permission rows. Both trees carried the same content, so nothing had to be chosen between them; the one field that differed, the shape of the coronary arteries on the body map, keeps v220's value.
- **One rights page: `rights.html`.** The credits sheet and the "Sources & review" sheet were two half-answers behind one icon. They are now one page, reachable from the same icon on every top bar, from the menu entry "Rights, sources and review", from the model credit line and from the share sheet footer. Nothing about licences is drawn inside the app any more, so there is one place to read and one place to correct.
- **What the page carries.** The ownership statement in English and Arabic; the four open questions first, before any credit; her own 58 channel items grouped into YouTube and Telegram, each linking to the original; the 3D body with the BodyParts3D and MakeHuman licence wording, the attribution the licence asks for and what is not established about the release; the pictures (88 organ pictures grouped by organ, 15 inside articles, 15 case pictures, 8 ladders) each with author, licence, licence link and file page; the written articles with their reference lists; three.js; corrections. A search box filters all of it, `?q=` deep-links a search and `?theme=light|night` sets the palette.
- **Honest about the gaps, in the page itself.** Organ mesh provenance (no lung and no spleen in BodyParts3D, so the set is not purely BodyParts3D); the nine unchecked pictures, named, with the four where the audit's credit line names a different author than its licence row; no clinical or physiotherapy review; and the fact that the audit file covers 54 of the 88 organ pictures, the rest being listed from `data.json`, while the two fonts and the rest of `vendor/` have no licence recorded anywhere in the project. No licence, author or source was invented for any of them.
- **Generated in the browser** from `data.json`, `content/permissions.json`, `content/feed.json` and `content/ladders.json`, so the page cannot drift from the audit. `rights.html` is in the service worker precache; `sitemap.xml` lists it; `tools/e2e_smoke.mjs` now checks that the menu opens it and that it renders.
- Removed with the two sheets: `openSources()`, `openCredits()`, `loadCredits()` and their markup. The two menu entries became one.
- The page title, `APP_VERSION`, the service worker cache (`radieye-v221`), the manifest and the README all report v221.

## v220 - 2026-12-26
- Body map: the coronary arteries shape is smaller, so tapping the middle of the heart opens the heart.
- Smoke test updated for the current menu, map, blend easing, density probe and channel credit.

## v219 - 2026-12-26
- One welcome step: the card shown after the gate is removed.
- Imaging lab: an image that fails to load shows a message instead of a broken picture.

## v218 - 2026-12-26
- Offline cache: added 9 linked scripts and stylesheets that `sw.js` did not precache; `tools/audit_app.py` now checks this.
- Imaging lab: back button, tabs, contrast bar, clinical note and thumbnails follow the theme instead of fixed white.

## v217 - 2026-12-25
- **Dissection screen.** Opens from "Dissect the model" under the 3D block and from "Dissection & layers". The model stays in view (above the controls on a phone, beside them on a wide screen). Controls are in three parts: depth steps (Surface, Muscles, Organs, Skeleton) with peel and put back; per-layer switch, opacity and "Only"; structure search. Code: `js/v217-dissect.js`, `css/21-dissect-v217.css`.
- **Whole-body framing.** The Explore model block now lays the canvas over its own box and fits the whole body. Before, the chest framing was applied to it, which zoomed in on a phone and drew the model outside its column on a desktop.
- A stray literal `\n` before `</body>` is gone.
- The dashed connector from the organ label to the imaging block is gone; the label and its dot stay inside the model block.
- Offline cache: `sw.js` listed `js/v203-find.js`, which does not exist, so the service worker could not install. It now lists `js/v202-find.js`.

## v202 - 2026-12-24
- **Find the organ.** A chip at the corner of the body map opens a short tap exercise: the panel names an organ, the reader taps it on a plain outline of the body, and the answer is marked in green. Eight organs a round, no organ asked twice, the ones missed in an earlier round come up first, and the score is kept for the round. Misses are stored in `radieye_find_missed`. Escape or Close ends it and returns focus to the chip. The map behind it is untouched: the panel draws its own copy of the outline, so the reader's colouring, layer and selection stay as they were.
- **Clean-up.** `css/10-obsidian.css` was linked by nothing and is gone, with the comment in `css/00-tokens.css` that pointed at it. The repeated "Not for diagnosis" line in `README.md` is stated once. The page title, `APP_VERSION`, the service worker cache (`radieye-v202`), the manifest and the README all report v202; the v201 single file that circulated reported v201 in the title while the code still said v199.
- **Carried from v199 and unchanged:** the two held documents stay out of the tree and the review queue lives outside it, the 51 channel-content licence rows read "Zahraa Jamal's own channel content", the Arabic layer, the spine, the ladders, the three 3D performance fixes, the map tap rule and the single-file variant.
- **Not changed:** design, layout, colours, Arabic typography, the 3D model and the wording of the content.

## v190 - 2026-12-23
- **3D screen controls.** The view toolbar is grouped (view and motion, poses, tools) with dividers; every control is 40px or taller and no label is clipped. Positions and Injury sit on the same row; EN + AR is shown inline.
- **Phone layout.** The tool row floats above the viewer's tab strip, away from the title bar. Zoom, Front, Side, Back and Reset view are available on the phone too; poses stay in the Positions sheet.
- **Welcome card.** On a desktop it sits to the right so it does not cover the body. The four steps match the features in the app (one organ question per organ).
- **Gate.** Arabic bullets when the Arabic interface is on.
- **Returning readers** are recognised by their own key (radieye_entered). Before, the key was shared with the organ-history list, so a returning reader could see the gate again after opening an organ.
- The map heading reads "Body map" instead of the instruction "Tap a glowing point"; the hint line still gives the instruction.

## v189 - 2026-12-23
- **First visit.** The gate opens in English by default and offers "Start with the heart". Language follows the stored choice; switching language reloads the app.
- **Welcome card**, shown once after the gate. Skip, Escape or the heart button stores the choice.

## v184 - 2026-12-23
- **Structure only, no behaviour change.** CSS moves out of index.html into css/ as ten files (00-tokens, 01-base through 09-late), the Arabic dictionaries move to js/ar-dicts.js, the static lookup tables to js/tables.js, and a store foundation lands in js/store.js. Every new file is precached in sw.js under radieye-v184.
- The split was done against the v183 tree, so the Arabic interface completion, the articles fix, the DICOM header fix, the Appearance selected-state fix and the licence lead-in are all carried.
- js/store.js is a foundation only: it exposes get/set/subscribe/snapshot and mirrors the existing window hooks so the e2e tests keep working. Nothing reads from it yet.

## v183 - 2026-12-23

- The Arabic interface is complete. v180 shipped one slice (the 3D view and the organ layer); every
  other screen was still English. This release translates the rest: the body map, the menu, the organ
  card's chrome, the viewer's three tabs, the cases, ladders, positioning, physiology and topics
  screens, the progress screen, the sheets, the local DICOM viewer, the error and empty states, the
  status line and the accessibility text. 293 entries in one dictionary keyed by the English the app
  renders, plus 37 shape rules for strings the app composes (counts, levels, organ names), so the
  mechanism is the one v180 established and there is no second i18n path.
- **What stays Latin, on purpose.** The 15 positioning projections and the 9 radiography pose presets
  (Chest PA, Knee Lateral 25) stay as they are: they are the names students are examined on and the
  names printed on the radiographs. Modality abbreviations, DICOM/ROI/WW/WL/FPS, Latin structure
  names, source and author names, licence codes and the licence prose stay in the original too. No
  content was translated: case findings, organ teaching text, quiz text and article text are a
  separate pass and are untouched.
- **The Articles section was broken on every cold load, and this fixes it.** loadLiveFeed read the
  organ-lesson map with ORGANS, which is declared inside an earlier script and is not in scope in that
  one. The call threw a ReferenceError, the surrounding catch swallowed it silently, and because the
  articles are set after that loop they were never set at all: approved() stayed 0 for the whole
  session, so the section rendered nothing. A one-shot retry guard then locked it out for the rest of
  the visit, which is why it looked intermittent. The loop now reads window.RADIEYE_ORGANS and has its
  own guard, the outer catch reports the fault instead of swallowing it, and the retry is a bounded
  counter gated on the feed not being loaded. Proof: fresh context, cache disabled, Articles opened
  from the menu 1.3 s after first paint, 80 approved articles rendered.
- Two layout fixes that only showed in Arabic: the DICOM viewer's title broke into three lines and its
  codec chip ran off the panel, and the selected card on the Appearance screen painted pale teal on
  bright teal so its description was unreadable. Both fixed at the rule, not at the string.
- Nothing else changed: no content, no model, no data. The tree is v182 plus this patch.

## v182 - 2026-12-23

- The spine is rebuilt from the Human Reference Atlas vertebrae. Geometry only: the rig, the poses,
  the layers, the projections and every other mesh are untouched. 124,220 triangles in 48 parts
  becomes 144,044 in 48 parts, and the file gets smaller, 817 KB to 587 KB (gzip 720 KB to 430 KB),
  because the new meshes are properly welded. The spine screen loads faster with more detail on it:
  measured in the app, spine attached at 2,377 ms on v180 and 2,324 ms here, and on a 6x CPU
  throttle, 7,998 ms against 7,476 ms, with the model ready at 5,575 ms against 4,858 ms.
- **Why the vertebrae changed.** The old spine was 2,588 triangles a vertebra, decimated from
  BodyParts3D, and it read as a smooth block on the one screen the teaching hangs on. The HRA male
  vertebrae are 320,442 triangles over 24 bones (C1 16,080, L5 4,046), modelled from the Visible
  Human, with the foramina, the articular facets and the spinous and transverse processes actually
  present. They are CC BY 4.0 (the repository's own LICENSE file), which is inside the model-asset
  rule; Z-Anatomy and RSU stay excluded for share-alike and non-commercial.
- **Per-bone allocation, not one ratio.** A flat 4x cut would have taken L3 from 3,272 triangles to
  about 1,000, because the HRA lumbar bones are already low-poly at source (about 4.1k each). That is
  exactly backwards: the lumbar column is where the disc cases teach. So the budget is allocated per
  bone - the five lumbar vertebrae keep 85 to 98 percent of their source (3,566 to 4,078 triangles
  each), the cervical and thoracic take about 20 percent (2,986 to 3,602 each) - and every one of the
  24 bones ends up above the triangle count it has today. Total 79,988 triangles over the 24 bones.
- **Fit.** One global similarity from the 24 matching bone centroids (scale 0.948, a 165 degree yaw
  and a 2 degree tilt: the HRA model faces the other way), then each bone placed on today's bone
  centroid with its own uniform scale so its envelope matches today's bone. Worst bounding-box centre
  shift 6.6 mm on a 30 mm tall bone, most 1 to 3 mm, so the ribs, the cord and the discs keep their
  articulation. Node names are unchanged (C1..C7, T1..T12, L1..L5), so selection, search, the case
  highlights, seatSpine()'s +0.02 z shift and the three region groups all work as before.
- **The sacrum and the 23 discs are untouched.** They carry the same geometry as v180: same vertex
  and triangle counts in all 24 parts, and every point within 0.008 mm of where v180 has it. The
  residue is re-quantization, because the file is recompressed and meshopt reorders the vertex buffer,
  so a byte match is not available; measured as nearest-point distance, not assumed. They are still
  BodyParts3D, and the disc herniation cases depend on them. The spine carries positions only, as before, so attachSpine() still computes the normals and
  fixWinding() still checks the winding by signed volume.
- No weight bake is involved: the spine is cat "Skeleton", which is not in SKINNED_CATS, so it never
  enters buildBodySkin and never reads models/v86/weights-v172-*.json. Under a pose each vertebra is
  moved rigidly by its region group, so this change cannot touch the shoulder.

## v180 - 2026-12-23

- Arabic interface, slice 1: the 3D view, the organ card and the organ sheet are Arabic, and
  RADIEYE_CONFIG.arabicUI is on for the first time since v131. Cases, ladders and the article chrome
  are still English and sit outside the containers this release touches, so they keep their own
  direction; the boundary is the slice, not an accident.
  - Direction and font are set on the containers the slice owns (#viewer, #tabbar, #organ), not on
    <html>. Arabic font stack, line-height 1.8, letter-spacing 0, no text-transform on those
    containers.
  - Strings come from the v127 Arabic layer (Unified Medical Dictionary 2009 via arabterm, CC BY 4.0):
    330 UI strings, the owner's 50 organ names, and the layer's organ aliases as search-only strings.
    One sweep per container plus a MutationObserver keeps rebuilt panels, the name bar and the dock in
    Arabic; a click also re-sweeps, because opening a panel is a class toggle and mutates nothing.
  - The organ card carries his term as the label and the vocalised dictionary term beneath it with its
    source named. 30 of 50 organs have a dictionary term; the other 20 say the dictionary has no single
    entry rather than inventing one. The Latin name stays, as the medical term.
  - The panel header "Controls" is a CSS pseudo-element, so it is translated by its own rule; no text
    sweep can reach it.
  - English teaching content is not translated: the organ summary, the case titles, findings, pearls,
    captions, credits and quiz options stay English, are set as their own LTR blocks and carry an EN
    tag, so the boundary between Arabic chrome and English content is visible rather than looking
    unfinished. The card's credit line uses the layer's Arabic credit instead, with no EN tag.
  - The organ sheet's prev/next chips and related-organ chips use the Arabic organ names, and the
    counter reads "1 من 2" rather than a slash pair whose order bidi can flip.
  - Search: the structure field matches Arabic organ names, the dictionary term and the aliases as
    well as English.
  - Still English inside the slice, by decision: modality names (X-ray, CT, MRI, Ultrasound, Contrast -
    the layer's convention keeps modality names LTR), the Latin organ names, DICOM, and the sr-only
    scene description.
## v179 - 2026-12-23

- Camera fit on an isolated structure: the case-to-model jump now lands on the organ instead of a
  whole-body view with the organ as a speck on it. Two defects in the viewer's own fit path, both
  in code that does not know about the selection:
  - `fitPosed()` fits the whole body: it takes the scene's box without asking what is visible, and it
    is scheduled from three places that ignore the selection - the load-complete refit, the sheet
    toggle and every pose change. Landing after the jump, it pulled the camera back to body distance
    (measured: 7.793 world units where the isolate fit had just solved 3.302) and left the lungs at
    12% of the plate height. It now hands over to the isolated fit while something is isolated.
  - `fitPosed()` also centres a posed body by moving the frustum with `camera.setViewOffset`, and
    nothing ever cleared that offset. An isolate framed after it was measured and placed against a
    shifted frustum and sat below the plate's centre. The isolate fit now clears a leftover offset
    before it measures.
  Measured after the fix at 390x844 (plate 388x816 CSS px): lungs 177x246 at the plate centre,
  appendix 256x66, forearm 255x112 - each within 2% of the centre, each whole extent inside the
  plate, the largest dimension at about 65% of the plate's short side, which is what the isolate
  fit solves for. All 16 cases re-run from a cold start: 16/16 land on their organ with the same
  framing, zero console errors. The organ-sheet isolate path is unchanged.
## v178 - 2026-12-23

- Case-to-model link: one control in the case view, "Show the <organ> in the 3D model", directly under the
  finding it belongs to. It opens the 3D view on that organ, isolated, using the app's own selection (isolate
  plus the name bar and status line) rather than a second highlight style. All 16 cases checked; each lands on
  its own organ: lungs (x2) lung_l+lung_r+bronchi, brain (x3) brain+brainstem+cerebellum+pituitary, bowel
  colon+small_intestine, pulmonary vessels pulmonary_vessels, stomach, appendix, gallbladder, hand bones
  hand_l+hand_r, knee/leg patella_l/r+lower_leg_l/r, pancreas, kidneys kidney_l/r+ureter_l/r, scapula
  scapula_l+scapula_r, forearm forearm_l+forearm_r. No case is left without a target.
- Back path: the viewer's back button returns to the case the reader came from, reopened and scrolled to the
  control, instead of the top of the cases list. A stale status line from an earlier jump can no longer
  overwrite a newer one.
## v177 - 2026-12-23

- Modality ladders: a new section under Learn > Read, "Modality ladders - one case, several modalities".
  Eight ladders, 19 images, each step named with its own modality and carrying what it shows, what it cannot
  show, what students wrongly expect from it, and the author, licence (linked) and source on the card itself.
  - Lumbar disc herniation, L5-S1 - X-ray, CT myelography, MRI. Step 2 is captioned CT myelography, not CT.
  - Right spontaneous pneumothorax with apical blebs - X-ray, CT (CC BY 4.0).
  - Right spontaneous pneumothorax with bilateral apical bullae - X-ray, CT.
  - Pulmonary embolism with peripheral infarct (Hampton's hump) - X-ray, CT (lung window), CT pulmonary
    angiography; the third step is a different patient and says "comparable case".
  - Acute appendicitis - ultrasound, CT; both steps are a different patient and say "comparable case".
  - Acute ischaemic stroke, left MCA - CT at presentation, CT follow-up, MRI (DWI and ADC); the third step is
    a different patient and says "comparable case".
  - Pneumoperitoneum from a perforated viscus - the app's existing Commons film as step 1 (not a second copy),
    CT as step 2.
  - Small bowel obstruction - X-ray, CT.
  Caption rules applied: the modality is named on every step; ladders cropped out of a multi-panel source say
  "cropped from a multi-panel source" and are never described as unedited; where the patient differs between
  steps the card says "comparable case"; the licence on each step links to its licence_url.
- Small bowel obstruction radiograph is served at 1000 px wide (149,793 bytes) instead of the 2,285 px original
  (2,272,579 bytes).
- Arabic menu label for the new entry, for the Arabic layer that follows.

## v176 - 2026-12-23
- Articles: 80 approved, 2 pending. validate-feed.mjs OK.
- Version bump to v176, service worker cache to radieye-v176.

## v175 - 2026-12-23

- Content: the 55 channel articles are the owner's own work, so they render. The article list goes from 27 to 82.
  scripts/validate-feed.mjs passes.
- Content: organLessons carries a lesson link for all 50 organs, taken from the delivered sources CSV. All 50 ids
  match the app's own ORGANS ids and all 50 URLs are https. A served fetch of content/feed.json returns 82 articles
  and 50 organLessons.
- Known limit: the feed schema holds one lesson URL per organ and nothing else, so the Radiopaedia reference for each
  organ and each of the 16 cases has nowhere to render. 13 of the 50 lesson links are the nearest complete lesson
  rather than an exact match, and their Arabic caveats need a place on the card before the links can be called exact.
- Version bump to v175, service worker cache to radieye-v175, so browsers holding v174 pick this up.

## v174 - 2026-12-23

- Weights: the skin over the anterior chest can no longer be arm-driven. Measured before the change, on the
  female body at Arms up: of 772 skin vertices over the chest (y 0.90-1.30, z > 0.05), 462 carried arm
  influence and 248 were arm-dominant, with mid-chest vertices sitting 72-80 percent on arm_upper. That is
  what pulled the chest skin behind the ribcage, and the four white chest patches were the ribs showing
  through it. The rule stops a shoulder-width below the shoulder line so the shoulder band still blends.
- After, with the regenerated female bake: 2 of those 772 carry any arm influence (0.3 percent), 1 is
  arm-dominant, mean arm share 26.01 -> 0.12 percent. Rib vertices in front of the skin at Arms up:
  ribs_r_05 72 -> 4, ribs_r_06 78 -> 4, sternum 11 -> 1, every other plate 0.
- The white chest patches are gone from the Arms up frame.
- tools/bake-weights.mjs: the coverage assertion now runs on the baked pass only, where a bake is actually
  loaded; in the live pass "no entry" is expected and is not a failure.
- models/v86/weights-v172-female.json regenerated with the new rule.

## v173 - 2026-12-23

- Weights: hand and foot soft tissue (hand_muscles_l/r, foot_muscles_l/r) was being reported as a bake miss on
  every load. It is weighted to two bone groups per vertex, not to the four segments a bake stores, so it has
  no bake entry and never reads one. It is now registered as its own path instead of a fallback, and the
  console is quiet again.
- Weights: new `viewer.weightCoverage()` and a gate assertion built on it. Every deformable mesh in the scene
  must be either in that body's bake or on the hand/foot group path; a scene mesh with no entry, or any mesh
  on the runtime fallback, fails the bake. Measured on the female body with the bake in place: 38 baked,
  4 on the group path, 0 missing, 0 on the fallback.

## v172 - 2026-12-23

- Weights: the loader now reads one baked file per body, `models/v86/weights-v172-<gender>.json`, and
  rejects any entry whose vertex count does not match the live mesh. Before this, the female body matched
  none of the entries and every one of her meshes silently ran on the runtime fallback - which is why the
  male fix did nothing for her.
- Weights: a miss is loud. A mesh with no baked entry logs a console error naming the mesh, the live count
  and the bake's count, and increments `window.__weightFallback`.
- Weights: a mesh whose own vertices are mostly leg or torso can no longer take arm influence, by distance
  or by skin transfer. This is the female muscle curtain: gluteal_l took arm_lower and hand weights on 248
  of 4,279 vertices, because with the arms hanging the outer hip sits inside the forearm's reach. The skin
  is exempt (it is one mesh that covers the arms).
- Female body at Arms up: gluteal_l/r, quadriceps_l/r and hamstrings_l/r arm-dominant share 5.80/4.75/2.33/
  2.80/0.65/0.38 percent -> 0.00 on all six.
- tools/bake-weights.mjs: per-gender output, `window.__WEIGHTS_LIVE` for the live pass, the zero-check names
  taken from the meshes the rig reports (a missing name is a hard error), and the `--tolerance` NaN fixed -
  it had silently disabled the fidelity comparison.
- sw.js: models live in their own cache (`radieye-models-v1`) that survives a version bump, so a release no
  longer throws away 22 MB of GLBs. Precache list and offline behaviour unchanged.
- Removed `models/v86/weights-v148.json` and `weights-v171.json`, which the app no longer fetched.

# v171 (not published; checked by an offline skinning simulation, not in a browser)

- models/v86/weights-v171.json: arm weights of skin_1 only, smoothed over the shoulder and removed from the flank.
  Other meshes are byte-identical to v148. The female skin is not covered. tools/bake-weights.mjs still writes
  the v148 file and does not reproduce this change.
- Layer chips refit the camera (the organ / top-button overlap is not verified as fixed).

# v170 (not published, not tested in a browser)

- Control centre: the active fill covers the whole tile, and the Poses group now appears.
- A layer that is not loaded yet no longer shows as on, and its first tap loads it.

# v169 (not published, not tested in a browser)

- v169-panel.js: control centre (button on the 3D view, or K). Search, pinned controls, large targets. It only presses existing buttons.

# v168 (not published, not tested in a browser)

- viewer.refresh() no longer builds the pose rig while every joint is at rest, so models/v86/weights-v148.json
  (5,177,426 bytes uncompressed) is not requested by a redraw alone. The rest preset no longer leaves the
  "Preparing the pose tools" line up.
- Not proven to be the cause of the ~35 s first load on Fast 3G. Measure before publishing.

# v165

Rollback of the v163 weights. The v163 re-bake narrowed the region lateral bound for the shoulder band,
which relabelled the chest wall as arm: intercostals_l/r 37.69% / 35.55% arm-dominant and chest_muscles_l/r
24.80% / 24.57%, against 0.00 / 0.00 and 11.73% in the shipped bake. The chest wall moves with the ribs, not
the arm, so the re-bake was anatomically wrong.

v165 restores the shipped bake (sha256 ee4aad6d8025dfe3a3c6595d833df9277748a8885a957631b90389edd8a24e79,
5,177,426 bytes, 62 meshes) and the v162 viewer. The panel, presets, slider, Arabic labels and camera fit are
unchanged from v162. The shoulder tear is still open and is the skin, not the deltoid.

## v161 (refit on the sheet toggle; the shoulder-band experiments, measured and rejected)

- The camera fit now runs when the Controls sheet opens or closes, not only when the pose changes. Measured
  from the rendered pixels at 390x844 dpr 2, sheet closed, band 92-636: rest 104-628, Shoulder flexion at 90
  degrees 116-610, at 180 degrees 110-627, and back at 0 degrees 104-628 - the return-to-zero frame is the rest
  frame, so nothing drifts when the arm comes back down.
- tools/bake-weights.mjs is in the tree: deterministic (two live runs give byte-identical payloads,
  sha256 535a0907...), reproduces the shipped bake within 0.26 points on skin_1 and 0.00 everywhere else.
- Shoulder-band experiments, all measured, none shipped. Per-mesh arm-dominance of the right deltoid:
  shipped 13.14 (arm_upper 339, girdle 1424, thorax 817); with the girdle radius at 0.6x, 13.14
  (arm 339, girdle 1005, thorax 1236 - the vertices moved to thorax, not to the arm); with the arm_upper
  radius floored at 0.22, 13.14 (arm 339, girdle 1439, thorax 802 - no movement). Conclusion: the deltoid does
  not take its weights from the segment radii at all. It takes them from the nearest skin vertex in its own
  region (the v148 transfer), so the lever is the skin's binding in the deltoid band, and the region test that
  labels those skin vertices torso is where the next attempt has to work.
- models/v86/weights-v148.json is the shipped file, byte for byte: sha256 ee4aad6d... verified from inside the zip.

## v160 (the bake generator, and the first shoulder attempt)

- tools/bake-weights.mjs: the bake is reproducible from the repo alone. Self-contained (own static server and
  headless Chrome over CDP), two passes - one reading the shipped bake, one blocking the fetch so the rig
  computes its own weights - and it writes models/v86/weights-v148.json only when both agree within tolerance.
  Verified: 62 meshes, worst difference 0.26 points on skin_1, everything else 0.00, gluteals/intercostals/chest
  0.00 in both passes; two live runs produce byte-identical payloads (sha256 535a0907...).
- First shoulder attempt: an arm_upper segment radius floor of 0.11 units. It changed the bake but did NOT move
  the deltoid: deltoid_r 13.14 arm-dominant before and after, shoulder_muscles_r 1.30, rotator_cuff_r 16.10,
  all identical. The floor is below the segment's median radius, so it is not a binding constraint on this rig.
  The shipped weights are unchanged; the attempt is not in this build.

## v159 (the camera fit, closed form)

- fitPosed is closed form now: posed bounding box from the geometry after the pose, distance =
  1.06 * max((h/2)/tan(fov/2), (w/2)/(tan(fov/2)*aspect)) * (canvasH/bandH), aim at the bbox centre, and the
  band centred with camera.setViewOffset so the frustum moves and the camera does not. No ceiling, no
  calibration nudges, and the projected-bbox instrument is no longer used to decide anything.
- The band is measured from the chrome: top is the bottom of the status pill and the floating row, bottom is
  the open sheet's top edge, or the dock's top edge less 48 px so the round sheet button and its shadow are
  clear of the feet.
- Measured from the rendered pixels at 390x844 dpr 2 (skin threshold r>95, r>b+22, g>b, g>55, r<245, bbox
  divided by 2): sheet closed silhouette CSS y 104 to 632 (height 528) against a band of 92 to 640; sheet
  open with Shoulder flexion at 90 degrees, CSS y 100.5 to 336 (height 235.5) against a band of 92 to 346.

## v157 (the four panel defects, fixed against the live v156 build)

- Selecting a joint that is still at zero applies a teaching angle - flexion 90, extension -30, abduction 45,
  adduction 20, rotation 30, pronation -45, supination 45, deviation 15 - so a movement picked by name moves
  the body and the slider shows the value. A joint that already has a value keeps it.
- The angle slider is sticky at the bottom of the sheet and the adjusted-joint chip sits inside the same block,
  so neither can be covered by the dock or the round sheet button. Joint list and chips carry 56 px right padding.
- The camera refits on every pose change, slider drags included, into the band that is actually visible: below
  the status pill and the secondary row, above the open sheet or the dock. The placement is calibrated by
  measurement (draw, nudge the aim 0.05 world units, draw, take the gain and its sign) instead of assuming
  pixels per world unit. Measured with the sheet open at 390x844: body top 90 / bottom 315 at 90 degrees and
  top 96 / bottom 314 at 180 degrees, inside the band 92-346.
- The camera aim is panY + framePanY; the previous build set both to the target, which doubled the offset and
  is why the body sat off the plate. panY is now zeroed and framePanY carries the target.
- The fit's distance ceiling is 30 instead of 12: fitting a body into the 254 px band above an open sheet
  needs more than 12.

## v156 (the Poses tab is a pose editor: presets first, one large joint slider)

- The Poses tab opens on a grid of all 40 presets (2 columns, 42 CSS px tall each) instead of a strip of
  chips above 104 sliders. The sliders still exist and still drive the pose; they are hidden, and the new
  editor writes through them, so there is one code path.
- The joint editor is one level in: pick a region (10), pick a joint, and one large slider (340 x 52 CSS px,
  44 px thumb) drives it, with the joint's name in English and Arabic. Joints you have adjusted collect as
  chips above the slider; each chip re-selects its joint and carries an x to remove it. Reset to anatomical
  position is in both views.
- The sheet scrolls (348 CSS px visible, 1071 CSS px of content) so all 40 presets are reachable.
- The status line is one compact pill at the top left (188 CSS px wide at 390) and no longer runs under the
  floating secondary row.
- The camera fit now recomputes every mesh's bounding box before framing and returns true (it returned false
  in the previous build). It also pans the body into the part of the plate the open sheet leaves visible
  instead of moving the camera.
- Known, not fixed: colour-only selection of the selected joint. The body skin is a single mesh bound to
  every region, so the material tint hit all 62 matched meshes and turned the whole body teal. The call is
  disabled until it is done per vertex.

# RadiEye Changelog

## v154 (a pose pressed while the rig is building now lands, and is painted)

Base: v153.

- **The pose is queued, not dropped.** Pressing a preset or moving a slider while the pose rig is still being
  built stores the pose, says "Preparing the pose tools… your pose will apply when they are ready" in the
  status line, and applies it when the rig lands.
- **And it is painted.** The pose was written into the geometry but the canvas is only redrawn when the loop
  is told it is dirty. With the baked weights the build finishes while the loop is idle, so a pose queued
  during the build was applied to the mesh and never drawn: the model looked unposed while the bounding
  boxes said otherwise. `markDirty()` now runs once the rig is ready.
- Measured at 390x844: press "Arms up" at 200 ms with no rig (status reads "Preparing the pose tools… 15
  percent"), settle, and the frame shows both arms raised with the muscle meshes following: skin_1 y extent
  1.6 to 2.34, upper_arm_muscles_r 0.33-1.04 to 0.94-1.72. Rig build 1,486 ms.
- Nothing else changed from v153.

## v153 (the first pose loads its weights instead of computing them)

Base: v152.

- **The pose rig no longer computes skin weights on the phone.** Every vertex's four bone influences were
  recomputed at runtime: a distance to all 18 bone segments, a sort, and a skin transfer, for the skin, 41
  muscle meshes, 22 vessels, 2 nerves and the organs. They are now baked at build time into
  `models/v86/weights-v148.json` (62 meshes, joint indices and quantised weights) and read instead.
- **Measured on the same harness, same page, one variable: the rig build went from 9,326 ms to 1,622 ms**
  (1,408 ms on a second run). The remaining cost is the rest-space position and normal transform per vertex,
  which still has to run because the rig needs those to deform anything.
- **Fallback kept**: if the file is missing or fails to load, the old computation runs unchanged, which is
  why the 9,326 ms control still exists in the same build.
- The debug-only arm-influence pass that walked every vertex of every skinned mesh has been removed; it
  existed to answer the gluteal question, which v149 answered.
- Geometry unchanged: the 90-degree right arm, skin off, flank band 616 red pixels against v149's 658, and
  the shoulder band with skin on 0 against 0.
- Known limitation carried forward: the deltoid follows the arm at 11.9 percent, and the first pose still
  costs about 1.6 seconds rather than nothing.

## v152 (Two labels that read as the same thing)

Base: v151.

- **"Quick review (10 Qs)" is now "10-question quiz"**, and the Arabic with it. It sat next to
  "Review due" in the same menu and the two read as the same feature: one is spaced repetition, the
  other is a random ten questions from the bank. The name now says which.
- **"Guess the diagnosis" says "Needs a connection for new pictures"** instead of "for pictures".
  Pictures already opened are cached and work offline, so the old line was wrong about the cases the
  reader is most likely to have seen.
- No other change.

## v151 (Channel items link only, and the feed jobs go manual)

Base: v150.

- **The 32 Telegram items carry no reproduced text.** Each keeps its own title, a neutral summary,
  and the owner's post by embed and link, with the author and the link under the title. Their
  permission state is clean and `author permission` is now allowed as a licence **when the author is
  named and the grant is recorded**, which it is for all 51 channel items. Restoring the excerpts
  stays possible if the owner confirms in writing.
- **The three publishing workflows are off their schedules.** `channels-sync`, `update_feed` and
  `weekly-feed` all commit straight to `main` and publish, so a scheduled run could put content live
  ahead of the source gate. All three keep `workflow_dispatch`. `validate-feed.yml` still runs on
  pull requests and pushes.
- **`back_muscles` stays without its MRI** and the card carries an intentional note instead of a
  broken frame. The organ keeps its CT picture. The gap is listed in `content/IMAGE-INVENTORY.md`,
  which `tools/image_inventory.py` writes.
- **The gate is now 213 clean and 2 in the baseline.** The two remaining are the Practical Anatomy
  PDF and the case file. The case file needs a specialist review, page by page, before publication.
- **Still open:** the shoulder wing (week 3), the knee saturation (a lighting day), the first-pose
  cost (bake or GPU skinning), and the visual harness baseline. None of them are in this build.
- **Known, not changed:** `scripts/validate-feed.mjs` rejects items licensed `author permission`, 55
  in total, and did so before these changes. The policy above is the decision; the validator has not
  been taught it yet.

## v149 decisions (test copy 4, not deployed)

Version stays v149; `index.html` changed only by the empty-state note, so the service worker cache name is unchanged.

- **Channel items now link only.** The 32 Telegram items no longer carry the reproduced Arabic excerpt. Their summary is a neutral line, and the site shows the owner's own post by embed and link, with author and link under the title. Their status is clean. Restoring the excerpts is possible if the owner's written confirmation arrives.
- **back_muscles MRI.** The wrong MRI picture stays removed. The organ card shows an intentional note, and the gap is listed in `content/IMAGE-INVENTORY.md`. The organ still has one CT picture (axial abdomen, CC0, Mikael Häggström) that shows the paraspinal muscles in context; it was not touched. Say if you want that one removed too.
- **Feed jobs are manual.** The schedules on `channels-sync.yml`, `update_feed.yml` and `weekly-feed.yml` are removed; `workflow_dispatch` stays. `validate-feed.yml` still runs on pull requests and pushes.
- **Still blocked.** The two documents: the Practical Anatomy PDF (linked, not hosted) and the case file. The case file needs a specialist review, page by page, before any publication.
- **Known, not changed.** `scripts/validate-feed.mjs` rejects every item whose licence reads "author permission", 55 in total, and it already did so before these changes. Allowing the owner's written licence needs a policy decision.
- **Shoulder wing** is the week 3 rig task. The knee saturation is a lighting task on its own day.
- **Image inventory:** `tools/image_inventory.py` writes `content/IMAGE-INVENTORY.md`.

## v149 + source gate (test copy, not deployed)

No change to the app: index.html, the service worker cache name and the models are unchanged.

- **Source gate.** `tools/check_sources.py` reads `content/permissions.json` and fails CI on any entry whose status is `permission unverified`, `attribution missing` or `must come out`. The 43 entries already blocking when the gate was added are listed in `content/permissions-baseline.json`, so only new ones fail. Clearing an entry means removing its id from the baseline; the gate names ids that are now clean.
- **CI.** New step after `audit_app.py`: `python3 tools/check_sources.py . --strict --baseline content/permissions-baseline.json`.
- **Tested here.** Report mode, strict with baseline (pass), strict without baseline (fail, 43), a new blocking entry in a copy (fail), a cleared entry (pass with the cleanup note), and `tools/audit_app.py` (exit 0).
- **Not tested here.** The browser suites (`e2e_smoke`, `e2e_transitions`) and the GLB check need Chromium and the network, neither of which was available when this copy was made.
- **Image credits checked against the code.** The credit line for each image is rendered from `data.json` (author, licence name and deed link), so six of the nine image entries are now clean: liver, kidneys, lumbar_spine, aorta, stomach and trapezius. The author names are the ones in `data.json` and were not re-checked on Commons.
- **back_muscles image removed.** That record pointed at the lower trapezius MRI file, whose caption and title describe paraspinal and latissimus muscles. The record and its permission entry are gone, so the organ shows no picture until a correct one is chosen.
- **Two items cleared earlier.** disc-case-2 and disc-case-4: the case panel renders the author, the article and a CC BY 4.0 link, so the old 'CC BY 3.0' note was stale.
- **Service worker cache** left at `radieye-v149`. `tools/audit_app.py` requires the CACHE name to carry the same number as the title and README, so the cache name can only change together with a version bump, which is the maintainer's call. The worker's network-first handling of `index.html` means the new data is still fetched when online.
- **Known tool risk.** `tools/make_attribution.py` overwrites ATTRIBUTION.md and drops the hand-written 3D model sections (BodyParts3D provenance, MakeHuman licence). Do not run it until it keeps those sections.
- **Still open.** The 32 channel items and two documents, pending the owner's written confirmation. The gate is at 34 baseline ids.
- **Open, not in this copy.** The shoulder wing rig, the pose speed (bake or GPU skinning), the visual harness baseline, and the case-file PDF review. All need a browser or a person.

## v149 (skin weights: a vertex's region comes from where it is)

Base: v147 code, version strings moved to v149.

- **A hip vertex no longer follows the arm.** Muscles, vessels and nerves take their weights from the skin
  over them, and the skin vertex they were allowed to copy was chosen by body region. That region came from
  the vertex's nearest bone, and in anatomical position the hanging hand passes closer to a buttock than the
  medial leg line does, so buttock vertices were labelled "arm" and then faithfully kept on the arm. When the
  arm went up they stretched into a sheet down the flank.
- **The region now comes from the joint centres**: head above the neck point, arm outside a lateral bound
  above the hip line, leg below the hip line, torso the rest. Measured, arm-dominant vertices before and
  after: gluteal_r 806 to 0, gluteal_l 791 to 0, intercostals_l 33,730 to 0, intercostals_r 33,175 to 0,
  iliopsoas, diaphragm and the thoracic and abdominal vessels to 0.
- **The arm meshes keep their weights**: forearm 100 percent arm-dominant, upper arm 83.4, arm arteries 95.2,
  arm veins 89.8, deltoid 11.9. The deltoid under-following the arm is a known limitation of this build.
- Same 90-degree pose, same camera, a band over the shoulder and armpit: 314 red pixels in v147, 0 in this
  build with the skin on; 1,041 against 784 with the skin off; and 269 pixels of body present in v147 are
  absent here, against 1 the other way.
- Nothing else changed: same dock, same strips, same plate heights, same rig, and the first pose still costs
  about nine seconds.

## v147 (dock inside the plate, panels as strips)

Base: v146.

- **The dock is back inside the plate with four primary items**: Layers, Poses, Imaging, DICOM, at 80x61 px
  with 22 px icons and 12.5 px labels (v146 had six items at 9.5 px). Views and X-Ray left the dock because
  their handlers already exist elsewhere: view presets are the Front / Side / Back chips and Reset view in
  the tool row, and X-Ray is the Imaging tab's own mode. Positions and Injury moved from the dock to the
  secondary row, so both v146 tools are still one tap away.
- **The remaining controls are a muted secondary row under the dock**, 36 px tall, chips at 11 px. Four loud
  primary items and one quiet row, instead of eleven chips at the same weight.
- **Panels are strips in the viewer's own flow, not sheets over the model.** A strip sits under the plate,
  capped at 180 CSS px, with a 30 px "Controls" band and the sheet body as the only scroller. The 34 percent
  plate floor and the sheet are retired: nothing covers the model any more, so the floor is not needed.
  Measured at 380x844, device pixel ratio 2: plate 1138 device px (67.4 percent) with nothing open, and
  778 device px (46.1 percent) with a strip open. The strip cap is 180 and not 200 because 200 leaves the
  plate at 44.0 percent, under the 45 percent floor.
- **Pose controls stay in the strip**: the region chips, the joint groups and the presets are v146's own
  controls, unchanged. Opening a joint group does not move the plate: 778 device px before and after.
- **The scan slider is a strip under the body diagram, not a panel over it.** The diagram ends at 498 CSS px
  and the strip starts at 532, so nothing is covered while the slider is dragged. It was a floating panel
  whose top edge sat at 479 against a stage running to 686.
- **Two map-screen fixes after the first review.** The two map pills were stacked on the same point (both
  measured at top 84, left 26, so "Each point opens one organ" was drawn over "Colour by system"); the tag
  keeps the top-left corner and the hint now takes its own line at top 46, left 14. The scan strip's organ
  list was sliced at the strip's bottom edge; the strip scrolls, the list is clamped to three lines with an
  ellipsis and the bottom edge fades, so no glyph is half-drawn.
- Not changed: the shell, the boot behaviour, the black-plate redraw fix, the update bar, the rig and the
  skinning, the joint matrices, and the full slider range (no clamping).

## v138 (Sheet header band)

Base: v137.

- **The sheet is a column: a fixed band, then a scroll body.** The band does not scroll, Close is
  centred in it at the right, and everything else moved into `#sheet-body` below it, so nothing in
  the scroll area can render over the Close pill or be half-cut beneath it.
- Measured at 380x844 in device pixels: sheet top 884, band bottom 975, Close pill 919 to 973 (inside
  the band), scroll body starts at 975, tab bar top 1564, plate 573 (34% of 1688) — unchanged when the
  sheet is scrolled to its end or the structures list is expanded.

## v137 (Plate floor under the Layers sheet)

Base: v136.

- **The sheet has a cap and the plate has a floor.** The sheet's top edge stops at least 34% of the
  viewport below the plate's top edge, and the sheet never exceeds 60% of the viewport. `--plate-top`
  is written by `resize()` from the plate's own rect, so the cap is measured, not guessed.
- Measured at 380x844: plate visible 287 CSS px (573 device px, 34.0%), sheet 332 CSS px (39.3%),
  sheet bottom 774 px against a tab bar top of 782 px. Identical after scrolling the sheet to its end
  and after expanding the structures list.
- 60% and 34% cannot both hold on an 844 px viewport once the 155 px above the plate and the 62 px tab
  bar are counted, so the plate floor wins, which is the order the review asked for.

## v136 (Status strip, dock readiness, menu duplication, update bar)

Base: v135 (live).

- **The status line has its own strip.** It was a floating pill across the model. It is now a bar at
  the foot of the plate, and `resize()` sizes the canvas to end above it, so nothing is drawn behind
  it. Measured: canvas height = plate height minus the strip.
- **Layers and Poses are disabled until the model is ready** (`#vdock[data-ready="false"]` at 38%
  opacity, real `disabled` and `aria-disabled`), and the pose path no longer writes "Pose tools are
  not available for this model" before the model is up; it says "Preparing the model…" instead.
- **The sections menu no longer repeats the bottom bar.** Cases, My progress and 3D anatomy were in
  both; they are gone from the menu, which now holds tools only.
- **An in-app update bar.** When the service worker has a new version waiting, a bar above the tab
  bar says so and reloads into it. `sw.js` gained a SKIP_WAITING message handler. The cache strategy
  is unchanged, so offline behaviour is unaffected.

## v134 (Black plate after the Layers sheet, blank first paint)

Base: v133.

- **The plate no longer goes black after the Layers sheet.** `resize()` called `renderer.setSize()`,
  which clears the drawing buffer, and nothing marked the frame dirty, so the on-demand loop never
  redrew. Measured on the plate's own pixels: 0.2716 non-dark before the sheet, 0.0103 after it,
  and it stayed black. With `markDirty()` in the resize path it is 0.2716 before and after. The
  canvas was never context-lost, never zero-sized and never detached, which is why nothing reported
  an error.
- **A boot shell paints while the document arrives.** The document is 735 KB; on Fast 3G with 4x CPU
  throttling the response finished at 4022 ms and first contentful paint was 4836 ms, so the screen
  was blank for about four seconds. The shell is the first element in the document, carries the app
  name and a progress line in inline CSS, and removes itself once the document has parsed.

## v133 (Legend row out of the tab order)

Base: v132.

- **#sys-legend is out of the sequential tab order** (`tabindex="-1"`). It is `aria-hidden="true"` and
  scrolls horizontally, so Chrome made it a Tab stop that announced nothing. It stays scrollable by
  pointer and by script. The map screen is now 5 Tab stops to the dock including the skip link.

## v132 (Roving tabindex on the organ group, failure status line)

Base: v131.

- **The 53 organ points are one tab stop.** Tab enters the group on the first organ, arrow keys move
  between organs, Home and End go to the first and last, and the tabindex moves with the focus so Tab
  leaves the group from wherever the reader is. Enter and Space are unchanged. Measured on the map
  screen: 5 tab stops to the dock (menu, credits, legend, organ group, dock) against 57 before.
- **The failure panel clears the status line.** It used to keep showing "Loading skin · 29% · 2 layer
  failed" behind the panel after the load had stopped. It now carries the failure message instead.

## v131 (Accessibility: skip link, main landmark, described canvas, live reduced motion)

Base: v130. **Preview, not for live.**

- **Skip link and a real main landmark.** The first focusable element is "Skip to main content"; it
  jumps to `#stage`, which now carries `role="main"` and `tabindex="-1"` so focus actually lands
  there. Styled from the app's own tokens (`--bg2`, `--txt`, `--acc`), shown only while focused.
- **An sr-only utility class** (`.sr-only`), used by the new live region.
- **The 3D canvas is described.** three.js creates the canvas inside `#viewer`, so `role="img"` and an
  `aria-label` are set where it is created, and a `#scene-live` `aria-live="polite"` element carries
  the same sentence. It updates on four meaningful changes only - organ picked or cleared, view
  changed, pose applied, layer toggled - and never on rotate, pan or zoom.
- **The 53 map organ points are a labelled group.** `#organs` is `role="group"` with an aria-label.
  `#body` changed from `role="img"` to `role="group"` because `role="img"` prunes its children from
  the accessibility tree, which would have hidden both the group and the 53 buttons inside it.
- **Reduced motion is live.** The media query was read once at module init, so changing the OS setting
  while the page was open did nothing until a reload. A `change` listener now updates the flag the
  auto-rotate check reads. The render loop is untouched, and there is no static-frame path.
- **A total model failure says so instead of leaving an empty plate.** When nothing at all was drawn
  (or the load threw), the plate is replaced by a panel with the still `screenshots/full-body-with-thyroid.png`,
  the failure message and a Try again button that re-runs the existing load path. The partial-failure
  path in `finishModelStatus` is untouched, the percentage is untouched, and no spinner was added.
- **One JSON-LD block in the head.** `@type` is `WebApplication`, not `EducationalApplication`: that
  name is a supported `applicationCategory` value, not a schema.org type, and `MedicalApplication` is
  not a supported value at all (Google's list has `HealthApplication`). `inLanguage` is `["en"]`
  because the Arabic interface is switched off in this build. `isAccessibleForFree` is true and the
  description says "for teaching and not for diagnosis", matching the rest of the app.
- **axe-core, wcag2a + wcag2aa, three screens.** The live v127 build reports 2 rules: `label` (critical,
  `#scan-r` had no label) and `nested-interactive` (serious, `#body` was `role="img"` with 53 focusable
  children). This build reports 0 on the intro, map and 3D screens. Two real findings were fixed here:
  the scan slider got an aria-label, and the inactive tab-bar labels went from #5f7681 (3.95:1) to
  #6b8492 (4.8:1) on #0a1217. The `nested-interactive` finding is what the `#body` role change fixes.
- **Keyboard measurement.** On the map screen it takes 57 Tab presses to reach the dock, 53 of them
  the organ points. Not changed in this build: a roving tabindex is the fix and it is proposed, not
  implemented.
- **Strings follow the language toggle.** They live in one `RADIEYE_A11Y` table with an `en` side and
  an `ar` side; `arabicUI` is off in this build, so the English side is what is spoken, and the `ar`
  keys are where the Arabic layer fills in. No second i18n mechanism was added.

## v130 (Isolation fit from a target, opaque organ bar)

Base: v129. **Preview, not for live.**

- **The isolated structure is sized from the target, not a constant.** The old fit multiplied a fixed
  pad (1.35) by the structure's projected span, which left the heart at 199 px in a 354 px-wide plate.
  The distance is now solved directly: `d = largestScreenSpan * plateHeight / (2 * tan(fov/2) * target)`,
  with the target at 65% of the plate's shorter side, then measured and corrected once if the
  projection disagrees by more than 3%. A hard minimum of half the box's depth plus three near planes
  keeps the camera out of the structure and no corner behind the near plane.
  Measured on a 380 x 844 phone, plate 354 x 599 px: projected bounding box **234 px** against a
  **230 px** target (65% of 354), distance 1.219, minimum 0.530, centre offset 0.000 / 0.000.
- **The organ action bar is opaque.** `#sel-bar` is `#0b1519` at z-index 9, so the dock's buttons no
  longer show through the bar that names the picked structure.
- **A resize re-fits and re-centres an isolated set.** The fit runs from `refitCurrent()`, so closing
  the sheet (plate 354 x 302 during the sheet, 354 x 599 after it) re-solves the distance instead of
  keeping the number the small plate produced.
- **The whole body keeps a wider default frame** (`padFactor` 1.85), so the dock strip covers the
  feet rather than the body filling the plate edge to edge.

## v129 (Redesign preview: organ bar, map fade, 71% sheet, tablet panel)

Base: v128. **Preview, not for live.** Steps 1, 2, 3, 5 and 6 built; step 4 partly built.

- **The plate is clean.** The credit line and the "3D model · not an image" badge moved into the Layers
  sheet as a credit row at the bottom. The badge wording follows the modality (X-ray, CT, MRI,
  ultrasound), so hiding it from the plate loses no disclaimer.
- **The old mode row is hidden on a phone** (`#viewer.active .chips .vmode`), so it cannot appear at the
  same time as the new navigation. Every control it held is reachable from the dock tabs, the sections
  menu, Cases or Progress.
- **One-row organ bar.** Picking a structure from the Layers list now shows the name, its layer, and
  Open sheet, in one row above the dock; before, the structure was isolated with nothing naming it.
- **Map fade instead of a hide.** With a system filter on, the other systems stay on the map at 15%
  opacity, and their labels at 15% too. Measured: 53 organ points, 47 at 0.15 with Cardiovascular on.
- **Sheet at 71%** of a phone screen with a grab handle, and the joint controls laid out as cells, two
  to a row, each with its own value and its slider. The slider range is unchanged at -180..180.
- **Done** closes the sheet by pressing the open dock tab. **Reset pose** is relabelled **Reset to
  standing**; the behaviour is unchanged.
- **Tablet:** above 900 px the sheet becomes a permanent right-hand panel, measured 330 px wide.
- **Review pass on the five defects.** The map labels are a policy now, not an opacity: with a
  filter on only the selected system's labels draw (5 of 50 on Cardiovascular), and any label that
  would overlap one already placed is dropped (23 of 50 draw with no filter). The legend is one row
  above the dock instead of two rows under it. The screen that is not showing no longer keeps its
  layout, so the map's chips stop peeking out under the dock on the 3D screen. The organ bar's own
  controls are drawn in full-contrast text over their own background instead of the muted grey. The
  renderer was sized once before the plate had its final height (354x302 for a 354x679 plate); it now
  follows the plate with a ResizeObserver and reframes when the aspect changes, and an isolated
  structure is framed at 2.6x rather than 1.3x, which is why the heart reads as a heart from outside
  instead of filling the plate with its inner surface. On a tablet the dock and the Map/3D switch were
  styled only inside the phone media query and rendered as bare browser buttons in the plate's
  top-left corner; both are styled at every width now, the plate stays clean of the credit and the
  modality badge at every width, and the old tab row keeps only the language toggle.
- **Last defect pass.** The band of clipped rounded shapes above the section bar was the plate and the
  map's own dock running underneath it: both now end above the bar, so nothing is cut. The organ bar is
  shown only while a structure is selected, which is why an untouched 3D screen has no bar. An isolated
  structure is centred by projecting its box into screen space and moving the aim by the difference,
  repeated until it is within 4% of the plate centre, rather than by guessing at a bias. The tablet's
  right panel scrolls to the end of its last block (scrollHeight 690 against 605, and the credit's last
  line fully inside the panel once scrolled), and the whole body is framed with the dock's strip as
  margin so the feet are not hidden behind it.
- Cache name is `radieye-v129`.

## v128 (Redesign preview: the four destinations and the 3D dock)

Base: v127. **Preview, not for live.** Steps 1 and 2 of the approved redesign only.

- **Four destinations instead of screen modes.** A 62 px bar at the bottom: Body, Cases, Learn, Progress.
  Body is the 3D screen, Cases is the existing cases section, Learn opens the sections menu, Progress is
  the progress section. Explore, Imaging and Practice are no longer screen modes; the mode row is still
  in the tree for the moment because the sheet that replaces it (step 4) is not built yet.
- **The 3D screen: Map/3D switch and one floating dock.** A segmented Map/3D control under the top bar,
  and a dock at the bottom of the plate with Layers, Poses, Views and X-Ray. The dock opens the same
  panel tabs that the old rows did, and the rows it replaces are hidden on a phone rather than removed,
  so no control has been dropped. X-Ray sets the imaging mode and opens the imaging tab.
- **The plate grew to 644 px** of the 844 px viewport (from 509) because the two control rows are gone.
  The hint line and the model credit sit above the dock.
- Every dock and switch action calls the viewer's markDirty, so the on-demand loop from v125 still
  draws: verified by opening Poses from the dock and watching the rig build and the plate update.
- **Not built yet, and the reason this is a preview:** the 46 px top bar with "Body" and "Male · 50 organs"
  (step 2's bar), the organ-selected row (step 3), the 71% sheet with the ten joint cells (step 4), the
  map's three filter chips and 0.15 fade (step 5), and the tablet panel (step 6). The old mode row and
  the old top bar are still on screen until those land.
- Cache name is `radieye-v128`.

## v127 (The lumbar spine stops showing through the back)

Base: v126. No new features.

- **The white blob on the back in Prone is gone.** A raycast at the blob showed L1, L2 and the L1-L2 disc
  as the first hit at 5.7897 against the skin at 5.7955: the fitted spine sat about six thousandths of a
  body unit proud of the skin surface at the lumbar midline. The direction and the distance were measured
  with the 4,800-ray harness rather than guessed: moving the vertebra and disc meshes +0.02 along z took
  the Prone bone-first rays from 8 to 0 (skin-first rays 766 -> 774), while -0.02 took them to 23.
- The seat runs when the spine's layer chunk arrives, not when the model record is created: the first
  two attempts applied it before the spine had streamed in and changed nothing, which the harness caught
  (8 rays before and after, twice).
- The level highlight keeps the front view. A lateral view reads better for a disc, but it is not stable
  yet: the highlight's isolation and its status line are written before the turn lands, and the reader is
  left looking at the ready hint instead of the level. Recorded here rather than shipped.
- Cache name is `radieye-v127`.

## v126 (A highlighted level fills the plate)

Base: v125. No new features.

- **The isolation frame no longer floors the camera at 0.8 body units.** That floor is right for a whole
  body and wrong for an isolated vertebra: a lumbar level is about 0.03 units tall, so the fit asked for
  a much nearer camera than the floor allowed and the level rendered as a small lump in an empty frame.
  An isolated set may now come as close as 0.12, and its frame uses a tighter pad (1.1 rather than 1.35).
  Measured on the L4-L5 case highlight at 380x844: the two vertebrae and the disc went from about a third
  of the plate width to 600 of 667 px wide and 470 of 566 px tall, centred.
- **A view turn reframes an isolated set once it lands.** A view change rotates the model, so a frame
  measured before the turn points at where the structure used to be; the case highlight showed the level
  sliding to the edge of the plate. The loop now measures again when the turn settles.
- The level highlight sets a standing front view rather than inheriting whatever view the reader left.
  A lateral view reads better anatomically but is not honest yet: the frame is measured before the turn
  lands, and until that is solved the front view is what actually fills the plate.
- Cache name is `radieye-v126`.

## v125 (The loop draws only when something changed)

Base: v124. No new features.

- **The render loop is on demand.** It redrew the whole scene every frame whether or not anything had
  changed. It now draws only when something moved (rotation, easing, zoom, pan, blend, a pending frame)
  or when a mutator asked for a frame. Measured with the draw counter: 0 draws in 2.5 s while idle, 2
  during 1.2 s of rotation, 3 on a layer toggle, 0 while the organ sheet is open over the model. Frames
  still update: the same screenshots differ by 1,673 pixels after a rotation and 11,326 after a layer
  toggle, so nothing is left stale.
- **No backdrop blur on a phone.** Six places used it, all of them over or near the WebGL canvas. Below
  768 px the blur is off and each surface has a solid background instead.
- **Sliders and scrollbars on one colour** (#2dd4bf). The chip rows keep their hidden scrollbars.
- **The header badges wrap and long titles ellipsise** above 480 px.
- The user's package named five selectors that do not exist in this tree (.glass, .sheet,
  .organ-sheet, .bottom-sheet, .anatomy-top-badges); those rules were dropped rather than pasted dead.
- Cache name is `radieye-v125`.

## v124 (Eleven region-level studies, and two empty cards that teach)

Base: v123. No new features.

- **Eleven region-level image entries added**, merged onto the live 64 rather than replacing it: 75 entries,
  11 added, 0 removed, every other top-level key byte-identical. Lungs, lumbar spine, pelvis, diaphragm,
  gluteal muscles, back muscles, pulmonary vessels, lumbar spine MRI, pelvis MRI, femur MRI and knee MRI.
  `tools/build.py` ran afterwards, so `[OK] index.html inline DATA matches data.json` still passes.
- **Three captions end with why the study was taken**, because those three show disease rather than normal
  anatomy: pulmonary_vessels/CT (a CTPA taken for a suspected clot that found a saddle embolus),
  pelvis/MRI (taken for pyomyositis, the bright collection in the left gluteus), femur/MRI (taken for
  diabetic muscle infarction, the femoral shaft normal and incidental). The other eight captions are
  unchanged.
- **Two empty cards now name the examination that does show the organ.** knee_leg/CT and esophagus/CT
  were empty for an anatomy reason, not a sourcing one, and read like missing files. They now say the
  knee is examined by X-ray and MRI and the oesophagus by barium swallow, both of which the app has.
  Verified in a browser: both cards show the new text and zero figures, and pulmonary_vessels/CT shows
  its figure.
- Cache name is `radieye-v124`.

## v123 (The finger chips are reachable, and the model provenance is settled)

Base: v122. No new features.

- **The ten pose group chips wrap instead of scrolling invisibly.** #pose-tabs was flex-wrap: nowrap with
  overflow-x: auto and no scrollbar, fade or arrow, so at 380x844 only 2 of the 10 chips were fully
  visible and "Right fingers" - the finger controls the owner went looking for - sat off screen. The row
  now wraps. Measured at 380x844: 2 of 10 chips fully visible before, 10 of 10 after, row height 42 ->
  169 px, scrollWidth 993 -> 356 (no horizontal scroll left). #presets was checked too: all 46 chips are
  already visible and it wraps, so it was left alone.
- **BodyParts3D provenance settled in ATTRIBUTION.md**, from the content agent's comparison against
  partof_BP3D_4.0_obj_99.zip: six vertebrae match the manifest's triangle and vertex counts exactly, and
  FJ3176.obj as distributed today carries "Compatibility version : 4.0" with no CC BY-SA 2.1 Japan
  string. The model is CC BY 4.0 with the LSDB attribution string, and the standing fix is recorded for
  the next GLB build: write the attribution into asset.copyright and the archive name and date into
  asset.extras. The geometry is not rebuilt.
- Cache name is `radieye-v123`.

## v122 (Two ultrasound entries, image list at 64)

Base: v121. No new features.

- **The two new ultrasound studies are in.** The content agent's data.json (64 entries) was merged onto the
  live one (62) rather than replacing it, after checking it was a strict superset: 2 entries added, 0
  removed, 0 reworded, and every other top-level key (ORGANS, CASES, EX, REVIEW, REGIONS, ...) byte-identical.
  The two added entries are `aorta / US` ("Abdominal aorta in long axis on ultrasound", Wikimedia Commons,
  CC BY-SA 4.0) and `kidneys / US` ("Kidney in long axis on ultrasound", Nevit Dilmen, CC BY-SA 3.0).
- `tools/build.py` regenerated the inline DATA from data.json, so `[OK] index.html inline DATA matches
  data.json` still passes and the audit stays clean.
- Verified in the browser: the Kidney sheet now renders the Ultrasound figure with its source and licence
  links (Nevit Dilmen · Wikimedia Commons (CC BY-SA 3.0), deed at
  https://creativecommons.org/licenses/by-sa/3.0/), and the Aorta sheet carries its MRI, CT and US figures.
- Cache name is `radieye-v122`.

## v121 (Inline data rebuilt from data.json, two article paragraphs, provenance checked)

Base: v120. No new features.

- **The inline copy of the data is regenerated from data.json** with `tools/build.py`, the tool that
  exists for exactly this and had not been run. `[OK] index.html inline DATA matches data.json` now
  passes in `tools/audit_app.py` for the first time since v108; the FAIL line is gone. Every list the
  app reads (ORGANS 50, CASES 16, IMAGES 62, EX 15) is now the one in data.json.
- **Two article paragraphs reworded**, verbatim from the owner: eq-mammography's opening sentence and
  eq-fluoroscopy's opening paragraph. Reference lists untouched. Verified by fetching content/feed.json
  in the browser: 80 articles, both new sentences present.
- **BodyParts3D provenance: checked, unresolved, credit left conservative.** No BodyParts3D OBJ files and
  no download bundle are in the tree, and there is no git history to read, so the OBJ headers that would
  settle the release are not available. The GLBs carry no licence record of their own: `asset` holds only
  `generator: glTF-Transform v4.5.1`, with no `copyright` and no `extras`.
  `models/v86/spine_manifest.json` lists each vertebra's source as a BodyParts3D part ID (C1 FJ3176,
  C2 FJ3177, C3 FJ3161, ...) with its FMA ID, which proves the parts came from BodyParts3D OBJ files and
  not an Anatomography export, but a part ID is stable across releases and does not date one.
  ATTRIBUTION.md records this. Nothing rebuilt.
- Cache name is `radieye-v121`.

## v120 (Every image shows the licence it is used under)

Base: v119. No new features.

- **The licence link.** Each image caption showed the source and its page link but not the licence the
  file is used under. The caption now ends with the licence name linked to its deed, in the same style
  as the source link, and the link is left out when an entry has no deed to point at (three entries).
  Verified on the Heart sheet: X-ray caption now reads "X-ray · Normal PA Chest Radiograph ... · Mikael
  Häggström · Wikimedia Commons (CC0) · CC0", the last CC0 linking to
  http://creativecommons.org/publicdomain/zero/1.0/deed.en; the CT caption links "CC0 1.0" to
  https://creativecommons.org/publicdomain/zero/1.0/.
- **The image list in the build is the live one.** The build's inline IMAGES list had 51 entries and no
  licence fields; the live data.json has 62 with licence and licence_url (59 with a deed). Both the
  inline list and data.json in this tree now carry the live 62, so the 11 new organ images are in and
  every one of them renders its licence.
- Still open from before: the inline DATA and data.json still disagree on CASES, which is the audit's
  FAIL line, and that is the separate single-source item.
- Cache name is `radieye-v120`.

## v119 (The panel sits beside the plate on a wide screen)

Base: v118. No new features.

- **Desktop layout.** At 1280x800 the plate was a 1256x299 band with a 256 px panel under it, and the
  model rendered 96 CSS px wide in a plate 1256 px wide: the width was there and unused. Above 900 px
  the viewer is a two-column grid, top bar across the top, plate in the left column with the control
  rows under it, tool panel in a 380 px right column. Measured at 1280x800: plate 876x531 (66.4% of the
  viewport height, was 299 px and 37.4%), panel 678 px tall beside it, model 173x444 CSS px (was
  96x249), 84% of the plate height and wholly inside it. Row boxes: top bar 0-72, plate 72-603, view
  controls 611-695, mode row 701-745, all inside the 800 px viewport.
- The phone layout is untouched: below 900 px the grid does not apply and the panel still starts
  collapsed behind "Show tools".
- Cache name is `radieye-v119`.

## v118 (The plate owns the phone screen)

Base: v117. No new features.

- **The tool panel starts collapsed on a small screen.** At 380x844 the plate had 304 px of an 844 px
  viewport (36.0%) while the panel under it took 205 px (24.3%) and the rest went to the top bar and the
  control rows. Below 560 px the panel now starts collapsed behind the existing "Show tools" chip, one
  tap away, and every control is still reachable in one tap. Measured: plate 304 -> 509 px, 36.0% ->
  60.3% of the viewport; tapping "Show tools" restores the panel exactly as before (205 px, plate 304).
- **The whole body is framed to the plate instead of a fixed camera distance.** The default frame was
  targetDist = 6.2 regardless of the plate's shape, so a tall phone plate got the same distance as a
  wide desktop one and the model sat small in the middle. The default and "Show all" frames now use the
  same fit-to-plate-aspect measurement the isolation frame uses, with a little more air (factor 1.6).
  Measured at 380x844: the model goes from 196x506 px to 332x852 px, 84% of the plate height, wholly
  inside it.
- Cache name is `radieye-v118`.

## v117 (Leaving 3D stops opening a quiz, and Show all ends the isolation)

Base: v116. No new features.

- **Entering Practice no longer opens a random organ and presses Test yourself.** `v107-modes.js` clicked
  `#sr-review` ("Review due") whenever the Practice mode was selected with a hidden panel, and that
  handler opens a random organ and clicks "Test yourself" 180 ms later. Leaving the 3D screen therefore
  landed the reader on an organ sheet they never asked for, with the question already expanded.
  Reproduced on v116: tap Practice, press back, and the app lands on the organ layer with "Pancreas"
  open. After the fix the same steps land on the map with no sheet.
- **"Show all" ends an isolation and says so.** The control turned the layers back on under an
  isolation that was still in force, which put the skin back over the muscle the reader had isolated,
  left the status line reading "Isolated: Hamstrings (left)" under a whole body, and left the camera
  where it was: the body came back cut off at the head. It now clears the isolation, restores the hint
  line, resets the isolate button to "Isolate" and refits the camera. Measured on the plate (667x566
  device px): before, the body filled 78.4% of the height with 8 px of gap at the top and 114 px at the
  bottom, i.e. cut off; after, 89.0% with 60 px at the top and 2 px at the bottom, the whole body.
- **An organ sheet opens at the top.** The sheet is one element, so opening another organ kept the
  previous scroll position and the name and description stayed off screen.
- Cache name is `radieye-v117`.

## v116 (The camera refits when the body turns)

Base: v115. No new features.

- **A position change refits the camera.** Choosing Standing, Supine, Prone, Right side, Left side, Fowler's
  or Trendelenburg rotates the model but used to leave the camera framed on where the body was standing.
  An isolated Hamstrings (left) in Prone came out as a 132x22 px sliver at the bottom edge of the
  667x566 plate, 130 px right and 240 px below the plate centre, with the credit line drawn across it.
  A position change now measures the visible set again from the top of the scene graph and puts the
  camera on it: the same structure in Prone fills 344x288 px, 51.6% of the plate width and 50.9% of its
  height, and is wholly inside the plate.
- **The isolation reframe fits the plate instead of the largest world dimension.** frameVisible() took
  the largest of the structure's three world dimensions times 2.6, which over-zooms anything whose long
  axis runs into the screen. It now fits the projected width and height to the plate's own aspect and
  sets the depth centre as well as the lateral one. Isolated Hamstrings (left), standing: 72x318 px
  (10.8% x 56.2% of the plate) before, 90x434 px (13.5% x 76.7%) after.
- **Cause, in one line:** the frame was computed from world bounds measured once, and neither the
  isolation nor the position chips recomputed it, so the camera kept pointing at the standing pose.
  frameVisible() also refreshed only cur.scene's matrices, not the pivot and orientation groups above
  it, so after a rotation it measured a stale world box.
- The residual offset that is left is the shape of the structure, not the framing: a diagonal muscle
  sheet's pixel bounding box does not sit on the projection of its 3D box centre. Its extent, not its
  symmetry, is what the camera now fits.
- Cache name is `radieye-v116`.

## v115 (Documentation only: the axilla work is parked, with its numbers)

Base: v114. No code change.

- **Parked: the shoulder/axilla "wing".** With the arm abducted the skin between the armpit and the
  elbow stretches into a sheet. Two attempts were built, measured and reverted; neither is in this
  tree. (1) Two extra segments in the body-skin weight field, clavicle-medial to shoulder and
  axilla-chest to the mid upper-arm, weighted by the same function as every other segment. At 40
  degrees abduction the sheet is unchanged from v114. (2) The same, plus one level of triangle
  subdivision over the shoulder and hip regions before weighting (skin mesh 10,566 vertices, 4,480
  triangles subdivided in that band, midpoints shared so the surface stays welded). At 40 degrees the
  result differs from v114 by 2.7% of sampled pixels (2,884 of 106,908, every second pixel, threshold
  sum > 18) with a difference bounding box over the whole figure, which is shading from the new vertex
  normals, not shape: the sheet outline is the same.
- **Why it is parked rather than tuned further.** The wing is not a weight resolution problem and not a
  missing-bone problem: it is the rest pose not containing the surface the arm needs when it lifts.
  The next step is a corrective shape driven by the abduction angle (a sculpted shoulder/axilla target
  blended in by joint angle, and the same for hip flexion). That is a new mechanism in the rig, not a
  tuning change, and it is hand-modelling against a reference. Estimate: 3 to 5 days, with a real
  chance it lands approximate.
- The defect itself is unchanged from v113 and stays recorded there: rest gate zero in all three
  views, and the 90 degree pixel table for the muscle-through-skin count is in the v113 entry.
- Cache name is `radieye-v115`.

## v114 (The organ sheet covers what it is opened over)

Base: v113.

- **The organ sheet is opaque when it opens over the 3D screen.** Every layer is an absolutely
  positioned sibling, so paint order followed the document: the layer marked "under" comes after the
  organ layer in the markup and was painted on top of it, which is why the model, the "Drag to rotate"
  hint, the mode row and the practice chips showed through the sheet and collided with its text.
  z-index now follows the stack (deep 0, under 1, active 2) instead of the document order. Verified with
  the sheet open over the 3D screen from Practice and over the map: the panel is solid in both, and the
  screen underneath is dimmed behind the scrim rather than showing through.
- Cache name is `radieye-v114`.

## v113 (The view row wraps instead of being cut)

Base: v112. No new features.

- **The view row no longer cuts its last chip.** At 380 px the row (Auto-rotate, Zoom in, Zoom out,
  Front, Side, Back, the seven orientation chips, Quality, Reset view) scrolled sideways and "Side" was
  half visible at the right edge, which reads as a broken control rather than a scrollable row. Below
  560 px both control rows now wrap onto as many lines as they need, and the fade that signalled the
  scroll is removed because nothing is hidden any more. Measured at 380x844, with the sheet closed:
  Explore .vtools scrollWidth 1364 -> 380 with clientWidth 380, height 141 px over four lines; Imaging
  .vtabs 380/380; Practice .vtabs 604 -> 380, height 75 px. Chips whose box sits outside the viewport:
  none in any of the three modes (before: "Side" in Explore, "Spotter" and "Hide tools" in Practice).
- **Penetration measurement: attempted twice, not shipped.** A nearest-skin-vertex projection and then a
  nearest-skin-triangle signed distance both reported about 80% of sampled muscle vertices outside the
  skin at rest, which cannot be true because the rest pose renders clean. A parity raycast (odd number
  of skin crossings = inside) failed its own rest gate as well: 7,298 of 10,743 sampled vertices read
  outside at rest, with the eye at zero crossings - the skin mesh does not enclose the head, so a ray
  through it never meets the surface and parity has nothing to count. No penetration numbers are quoted
  anywhere because none of the three metrics passed the gate, and the muscle and vessel penetration fix
  is not started.
- Cache name is `radieye-v113`.

## v112 (The pose rig built in chunks, with progress)

Base: v111. No new features. The defect: the first opening of the Poses panel built the whole pose rig
in one synchronous task, 11.5 s at 2 CPU on this machine.

- **The rig is now built in two stages.** The stage that needs the scene in its rest space (per-mesh
  bounds, the node list with its captured matrices, the digit pivots) still runs synchronously; everything
  that only needs captured matrices and geometry - the segment-distance table, the weight pairs, the
  nearest-skin transfer for muscles, vessels and nerves, the hand and foot muscle weights - now runs
  afterwards, outside rest space, in blocks of 3,072 vertices with a yield between blocks.
- **Measured, same page, same viewport, 2 CPU, the same script wrapping viewer.preparePose():**
  longest single long task 11,498 ms -> 206 ms. Total build 11,498 ms -> 14,537 ms: 26% longer in wall
  time, because every yield waits for a frame and in this software-rendered harness a frame of the whole
  body costs about 1.2 s (12 frames were drawn during the build). On a phone whose frames cost 20-35 ms
  that overhead is under two seconds, so the build should read as a progress bar rather than a freeze.
  This harness cannot prove that last sentence; it is arithmetic from his own 29-60 fps figures.
- **Progress is painted in two places.** The in-plate status line shows "Preparing the pose tools… N%" with
  the existing progress bar, and the Poses panel carries a line of its own. Captured during a build:
  0, 1, 8, 15, 16, 19, 20, 21, 23, 24, 25, 26% ...
- **The rig is cached on the model record**, so it is paid once per model and a second opening of the
  panel returns immediately.
- **Nothing changed in the result.** The digit test is identical to v111: import
  {"finger test":{"pose":{"rF2a":45,"rF2b":60,"rF3a":45,"rF3b":60}}}, right hand isolated, turntable off -
  index distal phalanx 0.026 -> 0.037, middle phalanx 0.038 -> 0.047, untouched little finger unchanged,
  reset exact at (0,0,0), console clean. A raised-arm pose (rsFlex 80, rElbow 90) audited on v111 and v112
  gives identical numbers to four decimals for hand, forearm and skin, and the two screenshots differ in
  0.02% of PNG bytes. No chunk boundary changes a result.
- **Still blocking, and named:** one synchronous stage remains, about 3.7 s of the build, and it is the
  rest-space pass (per-mesh bounds over every mesh plus the digit world points). That is the next thing to
  chunk.
- Cache name is `radieye-v112`.

## v111 (The pose rig: profiled, made cheaper, still blocking - chunking not done)

Base: v110. No new features.

- **The first opening of the Poses panel blocks the main thread for about 11 s at 2 CPU**, and that is a
  section entry that freezes, which fits what the owner described. Measured with the CDP CPU profiler around
  `viewer.preparePose()`: 12,514 ms before this build. The profile named the cost precisely -
  `nearestSkinVertex` 24%, the per-vertex loop that fills the segment-distance table 20%, garbage collection
  22%, `segD` 5%. So it is the body-skin weighting in buildRig, not the model parse and not the viewer.
- **Two hot spots made cheaper, same result.** `Math.hypot` in the per-vertex segment distance became
  `Math.sqrt` of the sum of squares; `Math.pow(s + e, 6)` in the weight loop became a multiplication chain;
  and `nearestSkinVertex` no longer returns a fresh object per call (that object was the largest single
  source of garbage), it leaves the distance in a module variable. Measured the same way: 11,498 ms. That is
  8% off a blocking task, which is not the fix.
- **The rig is not built on a structure pick, and never was.** I reported the opposite after the sweep; it
  was wrong. `preparePose()` still had to build the rig from scratch after a pick in both v108 and v110,
  which proves the pick never paid for it. The 1.0-3.6 s stalls the sweep recorded on the viewer screen are
  the sweep's own reveal step, which clicks the Poses tab to find hidden elements and therefore builds the
  rig. The chip under test was not the cause.
- **The digit rig is unchanged and still verified.** Same test as v109: import `{"finger test":{"pose":
  {"rF2a":45,"rF2b":60,"rF3a":45,"rF3b":60}}}`, isolate the right hand, stop the turntable. Index distal
  phalanx 0.026 -> 0.037, middle phalanx 0.038 -> 0.047, the untouched little finger identical, reset exact
  at (0,0,0), console clean.
- **Still to do, and not claimed:** buildRig needs to be split across frames so the panel paints progress
  while it builds. That means capturing the rest-space positions first, restoring the scene transform, and
  then running the weighting in chunks, which is a real refactor of the function that just proved it works.
  It did not fit in this pass.
- Cache name is `radieye-v111`.

## v110 (The map-screen stall, and five defects from the phone)

Base: v109. Driven from a phone recording on Android (Mali-G57, 380 px, dpr 2): map screen 12 fps, worst
gap since load 10,366 ms, heap 10 MB, quality already low/low, viewer 29-60 fps. Heap at 10 MB and the
quality tier having no effect both point away from memory and away from the 3D renderer.

- **The map screen was animating 53 SVG organ paths continuously.** `.organ` carried
  `animation: pulse 2.6s ease-in-out infinite` (a stroke-opacity keyframe, staggered per element), so every
  frame repainted all 53 paths, with 50 label nodes and blurred panels over them. Measured on this machine
  at 1 CPU with the same page and the same viewport, alternating the rule on and off four times:
  pulse ON 16.0 and 50.5 frames per 4 s (median 33.3 fps), pulse OFF 99.8 and 232.3 (median 166.0 fps).
  The resting state is now static; only the organ under the pointer or focus pulses, so at most one element
  animates instead of 53.
- **The boot-time layout thrash on the map is gone.** The label pass measured every organ's box with
  getBBox() and appended a node to the document between measurements, which forces a fresh layout of the
  whole SVG on each iteration - 50 forced layouts in a row. The boxes are now measured once in the sort pass
  that already needed them, the labels are built into a fragment and appended once. I could NOT reproduce a
  10 s stall here, so I cannot show a before/after for that number; what I can show is that the pattern
  capable of producing it is gone.
- **The attribution and the modality label moved off the anatomy.** Both sat at the top of the plate, over
  the head. They are now a bottom row: modality badge bottom-left, "Model: BodyParts3D (DBCLS) CC BY 4.0 -
  MakeHuman CC0 - credits" bottom-right, with the status pill and the X-ray badge moved up to clear it.
  Measured: credit box 398-428 px inside a plate that runs 106-437 px.
- **The X-ray warning no longer shows while the model loads.** applyMode() wrote the modality badge and the
  X-ray note after `if (!cur) return`, so before the model existed nothing set them and the note showed on
  Explore. It now runs first. Measured: display none 250 ms after the viewer opens, block only in X-ray.
- **The performance overlay is invisible without ?perf=1.** perf.js now refuses to build itself unless the
  flag is in the URL and removes any element left behind by an earlier visit. Measured: no #radieye-perf on a
  plain load.
- **Browser auto-translation is blocked.** translate="no" on <html> plus the notranslate metas. The Arabic he
  saw was Chrome's translation, not ours (Skin rendered as مظهر), which is also why the Poses panel looked
  crowded: translated English labels became long Arabic strings.
- **The Poses panel at 380 px.** Chips may now wrap their own text, the panel and its rows are capped at the
  panel width, and the rows follow the page direction. Measured at 380 px: no button's own text is clipped
  and the panel's scrollWidth equals its clientWidth (380). Our own Arabic is a name-beside-English toggle,
  not an RTL switch, so there is no RTL page to check; that is stated rather than implied.
- Cache name is `radieye-v110`.

## v109 (Stability pass: digits verified, loading, modalities, categories, licences, sweep keys)

Base: v108. No new features. Every change below was driven in headless Chrome at 390x844 over http.

- **The finger and toe rig was tested, and it bends.** The rig defines 39 digit keys and the interface still
  exposes none of them, so the test went through the existing Poses > Import control: a JSON pose set
  `{"finger test":{"pose":{"rF2a":45,"rF2b":60,"rF3a":45,"rF3b":60}}}`, injected into the real file input,
  then applied from its saved-pose chip. With the right hand isolated and auto-rotate stopped, the index
  distal phalanx world box goes 0.026 to 0.037 high and the middle phalanx 0.038 to 0.047; the little finger,
  which the JSON does not touch, is unchanged at 0.027/0.025. The hand's box height drops 0.295 to 0.273 and
  its centre moves 11 mm in y and 11 mm in z. Reset returns every number to the zero-pose value exactly
  (0,0,0). Screenshots: zero pose and bent pose of the same view.
- **Real loading progress, and a named failure.** Each layer file reports its own download progress, and the
  status line reads e.g. `Loading skeleton · 29%` -> `Loading organs · 43%` -> `Loading the fitted spine · 47%`
  -> `Loading muscles · 100%` (a full captured sequence is in the release notes). A layer that fails is named
  in the status line instead of the model silently missing a system.
- **CT, MRI and ultrasound look different, not just differently coloured.** CT is flat-shaded, so the density
  steps read as a slice stack, with a scan-line and vignette overlay. MRI keeps a smooth surface with bright
  soft tissue against dark bone and a soft blue wash. Ultrasound is unlit cyan with the probe's fan and echo
  speckle. The plate carries a badge naming the look and saying it is an overlay: "CT look - overlay, not an
  acquisition". The v107 "Estimated X-ray - not a radiograph" badge now appears only in the X-ray look; it
  used to stay on the plate in every modality. Fixed on the way: the skin inflate shader hook is skipped for
  the unlit ultrasound material, which had failed to compile.
- **Structures are grouped, not truncated.** The list is now Skeleton (76), Muscles (41), Organs (41),
  Vessels (22), Nerves (2), Skin (1) - 183 in 6 collapsible groups, every one reachable. "123 more: keep
  typing to narrow it" is gone. Search is unchanged and shows one flat list of the matches with a count.
- **Licence and creator at the point of use.** The plate carries "Model: BodyParts3D (DBCLS) CC BY 4.0 -
  MakeHuman CC0 - credits", with the word credits opening the credits page. The structure card states the
  geometry source and licence under the structure it describes. Images already carried their creator and
  licence in the caption at the point of use and were left as they are.
- **The credits licence filter works.** Chips built from the data: Every licence, CC BY (60), owner's own work
  (53), CC BY-SA (44), CC0 / public domain (28), CC BY-NC (27), not stated (27), other (4). Clicking CC BY
  narrows 243 items to 60; adding the search word "wikimedia" narrows to 17; clearing both returns 243. The
  search used to overwrite the filter; owner, type, licence and search now compose in one pass. The fragile
  index-based assignment of each item's licence was replaced by the value being written when the item renders.
- **Interaction sweep: key resolution fixed.** Elements are now identified by their position in the active
  layer's DOM (written on the element as data-sw) instead of a key built from tag, class and text, which two
  organ regions share. A region whose centre is covered is tapped at the first point inside its own geometry
  that hits it, so overlapping SVG organs are tested instead of reported untestable, and a genuine script
  click is recorded as one. On the map screen, elements 34-48 (Stomach, Rotator Cuff, Mandible, Thyroid,
  Pancreas, Bladder and the rest) now all come back ok; they were among the 22 untestable before.
- **CI: the model check points at the files that exist.** The "Verify 3D GLB model node names" step still ran
  `models/anatomy-male.glb`, which has not existed since the body was split into layer files in v86, so the
  step failed on every push. It now checks the six layers and the fitted spine for both genders. The
  assertion is unchanged and passes: every organ name the viewer uses is in the model.
- **Freeze work, with numbers only for what was measured.** Three long tasks on the main thread were removed:
  the per-chunk handler no longer re-dresses the whole scene (only the meshes that arrived), the thyroid
  measurement now runs after a painted frame instead of inside the organs chunk, the 48-vertebra spine fit
  yields every 6 nodes instead of computing all normals in one loop, and the layer streamer yields between
  layers. Measured on this machine with one CPU throttled, not on a phone. The reported phone freeze is NOT
  claimed as fixed: the ?perf=1 numbers from the device are still the evidence that settles it.
- Cache name is `radieye-v109`.

## v108 (Joint sliders grouped, and the credits page filtered by type)

Base: v107.

- **Joint sliders grouped by region.** The pose panel's 104 sliders are now in collapsible sections: Upper limb (24), Lower limb (40), Spine and trunk (10), Other joints (30). Counted before and after the change: 104 sliders in, 104 out, so nothing was dropped. The first section is open and the rest collapsed, so the panel opens short.
- **Credits filtered by type.** Chips built from the data: article source, channel content, code, document, image, model, other, site asset. Verified: choosing "model" narrows 243 items to 3. The licence filter was removed rather than shipped half-working.
- **MakeHuman attribution** quoted from the project's LICENSE.md: assets CC0 1.0 (section C), output unclaimed (section D), source code AGPL and stated as covering the program only.
- **"Explored" defined in the interface** on the map counter and on My progress, stating the rule the app actually honours: an organ counts once its page has been opened; answering a question does not count yet.
- Cache name is `radieye-v108`.

## v107 (Stability and the 3D screen, work in progress)

Base: v106. Scope agreed with the owner: no new features; make what exists professional and stable.

- **The 3D screen now has three modes: Explore, Imaging, Practice.** A mode bar above the tool row decides which controls are shown; every control still works and anything not named belongs to Explore, so nothing can be orphaned. The last mode is remembered (`radieye_vmode`).
- **The X-ray estimate is stated inside the plate**, not only below it: a small persistent badge reads "Estimated X-ray · not a radiograph", positioned so it cannot cover the anatomy.
- **The two counts explain themselves.** Under "Showing 50 of 50" a line states what an organ is and what a structure is, so 183 structures and 50 organs no longer look contradictory.
- **Share links follow the page they are made on.** `SITE_URL` is derived from `location`, so a preview build shares preview links instead of the live path.
- **Quality follows measured frame time.** The viewer keeps a rolling average of real frame time; when auto is on and the average stays above 42 ms for 45 frames, it steps the tier down once. It does not step back up automatically, to avoid oscillating.
- **A hidden tab stops the 3D draw loop** and resumes only if the viewer is on screen.
- **An opt-in performance overlay** behind `?perf=1` shows live fps, the worst gap in the last five seconds, the worst gap since load, heap, quality tier, core count, device memory, pixel ratio and the GPU string. It is not loaded at all without the flag.
- Cache name is `radieye-v107`.

Still open in this build: the grouped joint sliders, the defined "explored" wording, real loading progress, a stronger visual difference between the modalities, categories instead of "123 more", the BodyParts3D attribution correction, licence and creator at the point of use, credits filters by type and licence, and the remaining screens in the interaction sweep.

## v105 (The unaudited Arabic comes off the page)

Base: v104. A content decision, not a feature: the Arabic summary lines written for the site are no longer rendered, while the author's own Arabic stays.

- **The site's own Arabic is not rendered.** 27 items carried an Arabic summary written for RadiEye (the 21 original articles and the 6 equipment articles). Those lines are no longer shown on the card or in the reader. The text is still in `content/feed.json`, untouched, so it can come back after review.
- **Her Arabic stays.** 40 items carry Arabic that is hers - the Telegram lessons and the quoted posts. Those keep their Arabic excerpt, with the credit line above it, because that is her original text and stripping it would gut the lessons.
- **`summary_ar` is now optional, not required.** The renderer used to drop any item without it, so removing the text would have emptied the section; now only the title is required and an item without Arabic publishes with its English summary. `scripts/validate-feed.mjs` was relaxed to match.
- **The Arabic label switch is gone from the Articles section.** With no site Arabic left to show, the switch would have led to Arabic labels over English content, which is worse than not offering it. The Arabic layer remains a separate open item, and the app-wide `arabicUI` flag is still off.
- Cache name is `radieye-v105`.

## v104 (The equipment section finished, and the final file)

Base: v103. The three remaining equipment articles, so the section is complete as it was specified. Everything from v101, v102 and v103 is in this tree.

- **Mammography units.** Dedicated technique rather than a small radiography room: the two standard screening views (craniocaudal and mediolateral oblique), the additional diagnostic views, screening with double reading against diagnostic work with a radiologist present, and the one hardware difference the sources actually support - focal spots of 0.3 and 0.6 mm against 1.0 and 1.2 mm in general radiography.
- **Fluoroscopy units.** Real-time viewing as the design constraint: 0.5-5 mA with continuous or near-continuous exposure, the chain from generator through tube, table, image intensifier, optical distributor and camera to the display, and flat panel detectors replacing the intensifier.
- **Quality assurance and testing.** The tests in a published programme, named as it names them: detector calibration, image plate erasure for CR, image display quality, mechanical inspection, x-ray to light field and detector alignment, exposure index consistency - each with a procedure, a performance criterion and a corrective action.
- **Honest gaps, stated in the articles themselves.** Mammography's target and filter materials, AEC, grids, compression force and dose are not covered, because no source was read for them in this pass. QA tolerances and frequencies are not reproduced, because they differ by jurisdiction and modality.
- **Equipment now holds 12 items**: the six lectures from her channel and six written articles.
- Cache name is `radieye-v104`.

## v103 (An Equipment section)

Base: v102. The site now has equipment material in the Articles section, in two halves: what the author already recorded, and what was written for the site.

- **An Equipment filter.** The four ultrasound equipment lectures and the two ultrasound physics review lectures are retagged from "Lectures" to "Equipment", so the chip holds her equipment teaching as its own group, by her own series naming. Lectures keeps the other 13.
- **Three equipment articles written for RadiEye**, licence "original", still carrying the pending-clinical-review badge: the X-ray tube (cathode, anode, focal spot sizes, heel effect, and the 1% radiation / 99% heat split), generators and rectification (single-phase, three-phase, constant potential, why kVp became kV), and the CT scanner (gantry, tube energy range, detectors measuring transmission rather than imaging, the slip ring). Each one ends with a "what this does not cover" paragraph and a reference list of the sources it was written from, all linked.
- **No invented numbers.** Every figure in the three articles is one of the cited sources' own: 1% x-rays and 99% heat, focal spot sizes 0.3/0.6 mm and 1.0/1.2 mm, 20-150 keV tube energies. Nothing is quoted from a manufacturer or a standard that was not read.
- **Not written, and why.** Mammography units, fluoroscopy units, and quality assurance and testing are named in the request but not in this release: I did not have sources read and checked for them, and padding them with uncited prose would be worse than leaving them out.
- **The sync gate is unchanged and cannot publish these.** `sync-channels.mjs` only ever creates lecture, post or document items from the two channels; it never creates an "original" article, so nothing written for the site can be auto-published by a scheduled run.
- Cache name is `radieye-v103`.

## v102 (Documents, and what could not be built)

Base: v101. Small release: a Documents topic for the channel's files, and one honest stop.

- **Two documents, linked not hosted.** Her practical anatomy PDF (11 lectures, 110 MB) and her own CT stroke file are now items in the Articles section under a "Documents" filter. Both are link cards to the original Telegram post; the files stay on Telegram and nothing is re-hosted.
- **One document held.** The third file, "الأشعة 100%.pdf" (59.8 MB), is in the review queue with its reason: she posted it as "this book about radiology", which reads as a book she uploaded rather than wrote, so it is not published until the owner confirms it is hers to publish.
- **Quizzes are not in this release, deliberately.** The public Telegram preview publishes a poll's question and its options, but not which option is correct and not whether the poll is quiz-type or plain: checked on the live embed of post 227, which carries the question, four options, no percentages and no answer key. A scored quiz cannot be built from that without the answer key.
- **The answer-key sheet.** `tools/poll-answer-key.csv` and `tools/poll-answer-key.html` list all 59 polls: post id, date, the question and the options exactly as she wrote them, and an empty column for the correct option. All 59 carry a question and at least two options, so none were left out. It is the input the scored quizzes need, since the public preview publishes no answer key.
- **The repo's own e2e covers the new surfaces.** `tools/e2e_smoke.mjs` now also checks the Imaging tab's AP axial C-spine projection, the blend slider (enabled with a plate, moves the render, reads 50%), the density probe (a tap returns structures), the Articles section (cards render, the Lectures filter shows only lectures, a card carries the author and source exactly once) and that a lecture article embeds the original video.
- **The Commons links are not duplicates.** 54 `File:` page links and 54 `Special:FilePath` image links, one of each per figure: the page link is the source credit, the FilePath link is the image itself. Verified against data.json; nothing to normalise, and nothing was changed.
- Cache name is `radieye-v102`.

## v101 (The two channels come into the site: 19 lectures and 32 items from Telegram)

Base: v100. The Articles section now carries the author's own teaching from her two channels. Nothing is re-hosted: every video is an embedded player pointing at YouTube, every Telegram item is Telegram's own post embed, and every item carries a visible author and source line.

- **19 video lectures, as a "Lectures" filter.** All of Zahraa Jamal's public YouTube videos, 12:46 to 56:32, published 16 Nov to 18 Dec 2026, grouped by the series she numbered them in (ultrasound equipment 1-4, ultrasound physics review 1-2, radiation risks, special radiographic examinations, brain imaging, spine imaging 3-5, skull radiography 1-3 and 5, salivary glands). The player is `youtube-nocookie`, the caption says "Watch the lecture" and links the original video. Where the channel's own numbering has gaps (no skull lecture 4, the spine series starts at 3), the site shows the numbers she used rather than closing the gap.
- **13 lessons from the Telegram channel.** The eight lectures of her lower-limb radiographic anatomy course, built from the course index she posted (#556), each anchored on the post her own index points at, plus five topic threads she opened herself and continued in consecutive posts: knee ligaments on MRI, bipartite patella, spondylolysis and the slipped disc, talocalcaneal coalition, Gorham-Stout disease. A lesson quotes its opening posts verbatim as the Arabic excerpt, embeds the first post, and links the rest of the sequence; the posts themselves stay on Telegram.
- **19 standalone posts.** Substantial posts that belong to no run, each as one article with the post's own opening as the excerpt and its Telegram embed.
- **A visible source on every item.** `author`, `author_ar`, `author_url` and `source` are per-item fields, rendered under the title on the card and in the reader. The default wording lives in one constant (`CREDIT` in `articles.js`): "Zahraa Jamal · التقني زهراء جمال", with the YouTube and Telegram channel URLs.
- **A new licence value, "author permission".** The author's own work used with her permission. It is deliberately not "original", which means text written for RadiEye itself, and it is now on the allow-list in `articles.js` and `scripts/validate-feed.mjs`.
- **Two new block types** in the article body: `video` (YouTube embed) and `telegram` (post embed), plus `links` for the rest of a lesson's sequence. The list cap rises from 60 to 200 items.
- **A daily sync with a review gate.** `scripts/sync-channels.mjs` pulls new items from the YouTube channel RSS and the Telegram public preview, matches everything on its url (never a date), and commits only when the feed actually changed. Explicit rules decide what publishes on its own: a video from her channel, and a Telegram post with a real body and a subject. Everything else waits in `content/pending.json` with a written reason (no text, poll, voice note, under 400 characters, a question with no answer, an announcement, a bare link, or unclear). `scripts/channels-queue.mjs` prints the queue by reason. If a fetch or a parse fails, or the new feed fails validation, the job exits non-zero and leaves the data file untouched. `CHANNELS.md` documents it, including how to add a third channel.
- **Deferred to v102, deliberately:** the 59 Telegram polls as interactive quizzes (only the quiz-type polls carry a correct answer), and the review/exam section with the 3 documents. The queue already labels polls as quiz candidates.
- **What was left out, and why.** 225 posts carry no text at all, 59 are polls and 63 are voice notes: none can carry a title or a source line, and none can be embedded as text. 64 posts are one-line questions that mean nothing without their photo and answer. Seven substantial posts were dropped as ungroupable without guessing (training advice, a two-part answer with no heading of its own, and one post whose opening is a link). The index post itself (#556) is the source of the course structure, not an article.
- Cache name is `radieye-v101`.

## v100 (One tree: the 3D/X-ray blend, the density probe and the weekly feed together)

Base: the v99 handover tree (21 Dec, 22:48, the one carrying the v99a and v99b fixes) with the v99x blend feature ported onto it from the `radieye-xray-blend` branch. The weekly feed was already in the v99 trunk, so nothing from the v64 feed branch was re-applied. Geometry, data and layer files are unchanged; Arabic is kept.

- **Blend: the 3D model to the X-ray estimate, on one slider.** In the Imaging panel, above the honesty line, a slider fades between the shaded 3D surface model and the thickness estimate. Both ends are drawn through the same camera into the same plate rectangle, so the structures stay in register while the slider moves; nothing is cross-faded between two differently framed pictures. At the film end the result is the v99 plate untouched, and at the model end the 3D view untouched. The slider is disabled while there is no plate, and says why (no projection, another modality, or no WebGL2 float targets). A drag sets the picture directly; a jump eases, but only while **Effects & motion** is on. Reduced motion never disables the slider, it only removes the ease.
- **Density probe.** Arm "Probe a point on the plate" and tap the plate: the app sends one ray through the same camera the estimate is drawn from and lists the structures the beam crosses, nearest first, with each one's thickness in model units, its attenuation coefficient, its share of the total attenuation, and how much brighter the film would read if that structure were not there. Thickness comes from the same front-to-back span the thickness pass integrates, so the numbers are the numbers the film was made from.
- **The plate keeps a gap at its bottom edge.** A plate that ended flush against the controls row read as a broken picture, so the plate rect now leaves 10 CSS pixels below it. The aspect is unchanged and both ends of the blend use the same rect.
- **The selection bar moves out of the way while a plate is on.** With a projection active the chips sit in the empty canvas beside the plate instead of over the lower chest, and at the film end of the slider they are hidden, because there is nothing on a film to select. Below 760 px they stay hidden, as before.
- **Kept from the v99 trunk, not taken from the branch.** The branch was forked before the v99a and v99b fixes, so the port takes only the blend and the probe: the inside-out winding fix for the fitted vertebrae, the chord thickness (|back − front|), skin and uncategorised meshes in the soft-tissue pass, the full-target viewport reset in the depth passes, the press-shrink de-duplication, the AP axial mandible exclusion, the joint frame floor, and the verification hooks (`audit`, `probe`, `sceneDump`, `setBeam`, `xrReport`, `xrRead`, `xrBand`, `plateRect`, `snap`, `isSettled`, `catDump`, `arSamples`) all remain exactly as the trunk has them.
- **The weekly feed needed no port.** The v99 trunk already carries the feed: `sources/news.json`, `content/feed.json`, the three scripts, both workflows, the Articles section and `articles.js` with its topic filter. Every one of those files is newer in the trunk than in the v64 branch, and `WEEKLY-FEED.md` already documents the `content/feed.json` layout.
- Cache name is `radieye-v100`.

## v99 (Game feel, phase 3: a reason to come back tomorrow)

Base: v98. Small script, a few lines in the viewer and the progress screen; geometry, data and layer files are unchanged. Arabic is kept.

- **Slow turntable for an isolated structure.** Picking a structure in the Structures panel turns the body slowly (0.18 rad/s, about half the speed of the existing auto-rotate) until it is cleared. Touching the 3D canvas stops it and it resumes after 4 s of rest. It is switched off when a projection is applied, so a view that was turned to a beam direction is not spun away, and the Rotate button's own state is restored when the structure is cleared. `viewer.setAuto(on, speed)` takes an optional speed; the default stays 0.35.
- **Study streak.** A day counts when an organ sheet was opened. Opening one on the day after a counted day extends the streak, a missed day starts it again at 1, and the best streak is kept. Stored as `radieye.streak`; a small message appears from day 2.
- **System badges.** Finishing every organ of a system shows "complete" once (kept in `radieye.badges`); the progress screen lists earned badges and names the next closest one. A reset of progress clears the earned list at the next opened organ.
- **Progress bars fill** from zero when the screen opens (CSS only).
- **Effects & motion** now also covers the turntable and the badge vibration. Reduced motion still wins.
- **Privacy**: the delete button also removes the streak and the badges; the privacy text names the streak. The effects setting is a preference and is kept.
- Cache name is `radieye-v99`.

## v98 (Game feel, phase 2: the sheet follows your finger)

Base: v97. CSS, one small script and one menu entry; geometry, data, layer files and the 3D code are unchanged. Arabic is kept (the new menu entry and its messages have Arabic text for the Arabic UI).

- **Swipe the organ sheet down to close it.** Drag the handle: the sheet follows the finger, the backdrop fades with it, a short vibration marks the point of no return, and it either closes (past about 110 px, or a quick flick) or springs back. Dragging up is damped. The handle's touch area is larger than the pill itself. Closing runs through the existing scrim button, so history and the hash behave as before; if the app does not close the sheet, it is brought back rather than left off screen.
- **Quicker close**: the sheet leaves in 0.32 s with an accelerating curve; opening is unchanged.
- **Scroll shadow**: once the sheet's content is scrolled, a soft shadow appears under the handle.
- **Effects & motion** menu entry switches the tap ring and vibration on or off (stored as `radieye.fx`) and confirms with a small message; it says so when the device's reduced-motion setting keeps effects off anyway. Swiping is not an effect and always works.
- Cache name is `radieye-v98`.

## v97 (Game feel, phase 1: every tap answers)

Base: v96. CSS and one small script only; geometry, data, layer files and the 3D code are unchanged. Arabic is kept as it is.

- **Press feedback**: buttons, chips, tabs and `summary` shrink to 96% while pressed and spring back (`scale`, so any existing `transform` is untouched). Organ shapes on the map brighten and shrink slightly while pressed.
- **Tap ring**: a thin ring expands from the touch point on interactive elements. It is not drawn on the 3D canvas, so rotating the model does not spawn rings. At most six at once.
- **Light haptics**: 8 ms vibration on touch where the browser supports it (not iOS Safari).
- **Off switches**: `prefers-reduced-motion` turns the ring and the vibration off; `localStorage "radieye.fx" = "off"` does the same. A visible settings toggle is not added yet.
- **`touch-action: manipulation`** on controls, which removes the double-tap-zoom delay on taps.
- Motion tokens `--dur-fast`, `--dur-med`, `--ease-spring` added for the next phases.
- Cache name is `radieye-v97`.

## v96 (The projection is a plate: its own shape, its own structures, its own window)

Base: v95, which was built but never pushed. No new section, no redesign, geometry and layer files unchanged.

- **Plate viewport**: `plateRect()`/`applyPlate()`/`setPlate()`; renderer viewport and scissor set to a centred plate of the projection's aspect for both `drawFrame()` and `renderXR()`, camera aspect matched. `PROJ_PLATE` holds the fifteen aspects. Scoped to an active projection; `reset()` clears it. A 1px `#plate-edge` marks the plate.
- **Show list wired**: applying a projection calls `setIsolate(p.show filtered to existing structures)`. Isolation wins over the layer chips while a projection is active; `body.proj-plate` dims the chips and shows `#proj-lock-note`.
- **Imaging layout**: `body.tab-img` hides `.vtools` and sets `#viewer-host` to 62vh, with a resize dispatch so the renderer follows.
- **Per-projection window**: `XR_OUT_FS` now converts the accumulated attenuation to transmission (`exp(-a)`) and windows that. `PROJ_WINDOW` holds lo/hi/gamma per projection; `setWindow()` stores the request and `applyWindow()` applies it when the shader exists (before this, the window was dropped if it was asked for before the first x-ray frame).
- **Visibility fix**: the depth pass restores the visibility it found; `setIsolate()` bumps `sceneVer` so the cached estimate is recomputed for the isolated scene.
- **Chest show list**: liver, stomach, spleen and colon added so the diaphragm dome comes from real density; the trachea and bronchi stay in the air group and read dark.
- **`viewer.probe(keys)`**: ray-casts the camera ray through a structure and reports hit count and span, so the thickness integral can be checked as a number. Measured on the male model: heart 10 hits, span 0.194; sternum 2 hits, span 0.032; skin 4 hits, span 0.311.
- Cache name is `radieye-v96`.


## v95 (Projection framing: joints that collapsed, chest that filled the frame)

Base: v91. Framing, two case-card fixes and one stale number. No new section, no redesign, geometry and layer files unchanged.

- **Degenerate joint frames replaced by a cube.** `frameNames()` takes the two bones' overlap; when that overlap is thinner than 12% of the thinner bone it is replaced by a cube around the joint centre, side = the thinner bone's middle cross-axis x 1.6 (floor 0.06). Measured: PA Wrist 104x11 -> 228x228, Lateral Knee 144x10 -> 227x227, AP Elbow 76x84 -> 227x227.
- **Joint distance floor 0.7 -> 0.28** so a small joint can fill the canvas; region frames keep 0.7.
- **`frame.pad`** multiplies the frame distance. PA Chest 194x243 -> 153x191, Lateral Chest 185x250 -> 145x195 (pad 1.28).
- **AP Axial C-Spine frame target** was spine_cervical + skull + mandible + larynx; the skull's 0.99-unit depth made a wide flat target. Now spine_cervical only: 250x108 -> 202x122.
- **Case highlight buttons** read the case's level ("Highlight the L4-L5 level in the model"); a case with no level still names the region.
- **`setViewerStatus()`** gives the status line one owner: picking a structure replaces the case-highlight sentence, clearing the selection restores the hint.
- **Unchanged to the pixel**: AP Shoulder 250x163, AP Pelvis 220x111, AP Knee 144x109 (was 227x227 in an earlier attempt, see below), AP Ankle 128x112, AP Lumbar Spine 250x106, Lateral Lumbar Spine 106x250, AP Clavicle 227x125, Erect Abdomen 143x250. PA Oblique Hand 137x250 is unchanged and still the wrong aspect for a wide canvas; see the report.
- **A rejected attempt, kept in the record:** growing each bone's box along its long axis by a third of its length fixed nothing and regressed AP Shoulder from 250x163 to 250x48, because a flat bone's long axis is far bigger than the joint. Reverted before anything shipped.
- Cache name is `radieye-v95`.


## v91 (A real spine: 48 fitted nodes replace the three block meshes)

Base: v94. Geometry only: no new section, no content change, no redesign, and the layer files are unchanged.

- **`models/v86/spine.glb` + `spine_manifest.json`** added; `attachSpine()` runs when the skeleton layer loads and replaces the lumbar, thoracic and cervical blocks.
- **48 nodes**: C1-C7, T1-T12, L1-L5, sacrum, 23 discs. Meshes are collected first and reparented after, because moving during `traverse()` mutates the child list.
- **Groups keep the names the pose rig needs**: `spine_cervical` (7), `spine_thoracic` (12), `spine_lumbar` (5 + sacrum), `spine_discs` (23). `buildRig()` reads its pivots from those names and returns null without them.
- **One rigid fit**: the thoracic group lands within 0.0003 units of the block it replaces; no per-region scale.
- **Normals are computed at load.** The file has POSITION only, no normals and no material, so the nodes rendered black until `computeVertexNormals()` ran in `attachSpine()`.
- **`viewer.invalidate()`** bumps the scene version and re-applies the mode and the layer visibility, so a late-arriving chunk gets its material.
- **`structObjs(key)`** falls back to the object with that name and returns every mesh under it, so the three region keys still resolve now that they are groups.
- **48 new structure entries** (24 vertebrae, sacrum, 23 discs) with Arabic labels; structures 135 -> 183.
- **Per-level case highlight**: the case card resolves `["disc_L4_L5","L4","L5"]` from the case level, waits for the node, isolates exactly those, and reports the result in the status line: "Highlight: the L4-L5 disc with the L4 and L5 vertebrae." Falls back to the region with the old wording when the level is not available.
- **Measured on the real UI**: swap log "RadiEye: spine replaced with 48 fitted nodes."; node centres and heights as listed above; pose sliders present after the swap (104); no console warnings.
- Cache name is `radieye-v91`.


## v94 (Structure lookup: one key can be many meshes)

Base: v90. A defect fix. No new section, no new content, geometry and layer files unchanged.

- **`buildStructIndex()`** maps each `STRUCTURES` key to every mesh that belongs to it: exact name matches and numbered parts (`ribs_l_01` ...). It is rebuilt when the scene version changes, so layers that arrive later are included.
- **Framing unions the indexed meshes** instead of using `getObjectByName()`, which returned a single mesh and was a 2 mm leftover for the ribs.
- **Isolation matches mesh objects**, so a structure made of several same-named meshes stays whole; the name walk is kept as a fallback for grouped nodes.
- **A key with no mesh logs a line** and is not framed, rather than framing something else.
- **Verification hook:** `viewer.audit(keys)` and `viewer.structureIndex()`.
- **Measured on the real UI, fifteen of fifteen aim at the centre** (canvas units, 0,0 = centre): PA Chest (0.000, 0.001) at 1.75; Lateral Chest (0.000, 0.000) at 1.78; AP Axial C-Spine (0.000, 0.000) at 2.58; AP Shoulder (0.000, 0.000) at 0.80; PA Oblique Hand (0.000, 0.000) at 1.16; PA Wrist (0.000, 0.000) at 0.70; AP Lumbar Spine (0.000, 0.000) at 0.89; Erect Abdomen (0.000, 0.000) at 2.06; AP Pelvis (0.000, 0.000) at 1.54; AP Knee (0.000, 0.000) at 0.70; AP Ankle (0.000, 0.000) at 0.70; AP Elbow (0.000, 0.000) at 0.70; Lateral Lumbar Spine (0.000, 0.000) at 0.89; AP Clavicle (0.000, 0.000) at 1.54; Lateral Knee (0.000, 0.000) at 0.70.
- **Structure index in the male model:** 7 keys resolve to several meshes (ribs 13 each side, hand 20 each, foot 20 each, teeth 2); 6 keys resolve to nothing because they are female structures (breasts, fallopian tubes, ovaries, uterus, vagina); the other 122 resolve to one mesh.
- Cache name is `radieye-v94`.


## v90 (Disc herniation cases, and the projection framing fixed)

Base: v89. Content plus camera and navigation fixes; the geometry and the layer files are unchanged.

- **`DISC_CASES`**: five cases from the case pack, merged into `DATA.CASES`, each with image, level, type, root and its basis, expected findings with their source, what the image shows, teaching note, licence string and attribution verbatim, and `highlightRegion`.
- **Case cards** for the disc cases show the expected findings under a line that says they are the textbook expectation for the level, not the case's own findings; case-3 prints "the source does not name one" for the root; case-5's C6 is shown with its "assigned from standard exit anatomy" basis; case-2 carries its mismatch as a correlation point; case-1 carries no report text.
- **Region highlight:** the card button isolates `spine_lumbar` or `spine_cervical` and the status line says the highlight is the region, not the segment.
- **`go(id)` guard:** an id with no `[data-layer]` leaves the view alone and warns in the console instead of blanking the page. The projection panel's "Open in Cases" now calls `openCaseByTitle`.
- **Projection framing:** `frameNames(names, joint)` frames a joint as the overlap of the two bones (falling back to the smaller bone when the overlap is not joint-sized), re-measures for the first frames after a pick and after every pose application, and warns in the console when a frame target does not resolve.
- **Per-projection frame targets:** every chip now names a real mesh or a joint pair; AP Knee's case link removed.
- Cache name is `radieye-v90`.


## v89 (Projections: position, beam and region together)

Base: v88. UI and camera behaviour only; the geometry, the layer files and the load performance profile are unchanged.

- **Fifteen projection chips** in the Imaging tab, keyed to the existing `DATA.EX` entries. Choosing one applies the position, the beam direction and the region zoom, then runs the existing thickness estimate from that direction.
- **`PROJECTIONS` table** carries only what was missing: the region to frame, the tube tilt, a plain description of the position, the structures the view should show, and the case that belongs to the region. Pose comes from `EX_POSE` and beam from `EX_BEAM`, so there is one source of truth.
- **Region framing:** `frameNames()` measures the named meshes and sets `targetDist`/`framePanX/Y/Z`; the matrices are refreshed from the root of the tree so a lying body has the right world bounds. A pan on the depth axis was added because a supine body runs along z.
- **Lying positions:** a supine patient is viewed from above (the default up axis is degenerate there, so the head direction becomes the screen's up) and a side-lying position is shown upright with its joint angles so the beam stays a true lateral. The line under the chips says when the body is shown upright.
- **Transitions are time-based:** the yaw, the distance and the frame pan ease against real elapsed time, so the move completes at any frame rate instead of crawling on a slow device. The region is framed again once the turn to the beam direction has finished.
- **Honesty:** each projection prints its own thickness-estimate line, the pose line says the position is approximate, a projection without a pose preset says so, and a region with no case says there is no case for it yet.
- Cache name is `radieye-v89`.


## v88 (Every named structure, camera follows the layer)

Base: v87. UI and data only; the geometry, the layer files and the 3D performance profile are unchanged.

- **`STRUCTURES` table** (135 entries, one per named mesh): English label, Arabic label, layer, one line of function. Generated from the mesh names in the GLB so nothing is missed; a mesh with no entry would have shown up in the build check (none did).
- **Structures panel** in the existing Layers tab: search over both labels and the mesh name, results capped at 60 with a count, `pickStructure()` isolates the mesh, turns its layer on if it was off, frames it and fills the card (`#sc-en`, `#sc-ar`, `#sc-sys`, `#sc-fn`), `clearStructure()` releases it.
- **Camera follows the visible layer:** `framePanX/Y` and `targetDist` are lerped in `tick()`, `frameForLayers()` runs on every `setVisible()` and frames the last remaining layer (floor 0.8) or returns to the whole body at 6.2.
- **No more "Pose tools are not available" on layer isolation:** `onReady` only writes the interactive hint, and only for the record on screen; `rigPrereqs(st)` now takes the record it is asked about. The unavailable message comes only from `preparePose()`.
- **Preset categories:** `reconcilePresetCats()` drops names that are not presets, adds unlisted presets to Functional with a warning, and the chip count is `PRESET_CATS[cat].filter((n) => n in PRESETS).length`.
- Cache name `radieye-v88`; `APP_VERSION`, title and `articles.js` header are v88.

## v87 (Nerves layer: real spinal cord, honest name)

Base: v86. No section added, no redesign, the 3D performance work of v86 is untouched.

- **The layer is renamed "Cranial nerves & spinal cord"** (`LAYER_AR`, Arabic in `LAYER_AR_AR` via `layerLabel()`), because it never held the peripheral nerves. `CATS.Nerves` says what is and is not in it, and `showInfo()` adds the source note in both languages.
- **A real spinal cord, not a reconstruction.** `models/v86/<gender>-nerves.glb` now carries the Human Reference Atlas reference organ from NIH 3D (3DPX-021018 male, 3DPX-020988 female, Visible Human, CC BY 4.0), merged into one mesh, simplified (13,878 / 25,976 triangles), scaled to this body's C1-to-conus span and recentred on its vertebral canal, replacing the 400-triangle stub. Built with `tools/build_nerves.mjs`; the fit constants it uses were measured from the skeleton layer in the browser.
- **Cranial nerves re-simplified at ratio 0.8 / error 0.0015** instead of 0.5 / 0.004: thin filaments lose the most under simplification.
- **`sw.js` precaches the female skin and both plain skins** (334 KB) so the female body works offline on a profile that only ever opened the male one, and so a device without the decoder still gets a body.
- Cache name `radieye-v87`; `APP_VERSION`, the page title and `articles.js` header are v87. Attribution for the cord is in `ATTRIBUTION.md`.

## v86 (3D performance: layered, simplified, streaming model)

Base: v85. No feature removed, no section added, no redesign. Everything below is about how the 3D model is fetched, decoded and built.

- **The model is split into six layer files.** `models/v86/<gender>-<layer>.glb` for `skin`, `skeleton`, `organs`, `vessels`, `nerves`, `muscles`, written with the same meshopt compression and quantization as v85, node names and hierarchy preserved. `ensurePlaced()` now returns a group the layers are added to, and resolves as soon as the skin is in place; `streamModel()` loads the rest one at a time, jumping a layer to the front when `setIsolate()` needs it.
- **Simplification is error-bounded per layer** (total triangles: male 1.03 M to 0.64 M, female 1.17 M to 0.71 M) (`simplify({ ratio, error, lockBorder: true })`): skin 0.5/0.004, skeleton 0.5/0.004, organs 0.5/0.006, vessels 0.4/0.012, nerves 0.5/0.004, muscles 0.4/0.012. `hand_l`, `hand_r`, `foot_l`, `foot_r`, `teeth`, `ribs_l` and `ribs_r` are copied back from the source untouched, because `LIMB_SPLIT` matches them by vertex count.
- **Fixed placement.** `MODEL_FIT` holds the per-gender scale and offset v85 measured from the whole model, so the layers land in exactly the same place and the bounding-box pass over the whole model is no longer needed.
- **The rig is built after the last layer, in the rest frame** (`inRestSpace()`), so the joint pivots are measured with no pivot yaw, no orientation and no fit transform, exactly as v85 measured them. `addThyroid()` runs the same way.
- **Fallbacks:** plain uncompressed skin (`<gender>-skin-plain.glb`, 81 KB / 117 KB), which needs no decoder. A failed layer is skipped rather than fatal. The two v85 single-file models (`models/anatomy-male.glb`, `models/anatomy-female.glb`) are no longer shipped or used.
- `APP_VERSION` and the page title are v86; cache name is `radieye-v86`. Licences, credits and the pending-review notices are unchanged.

## v85 (Audit release: fixes only, nothing removed)

Base: v84. No new section, no new content, no redesign. Every change below fixes something that behaved wrongly; everything else in v84 is untouched.

- **Organ sheet navigation now moves the address bar and the page title.** Opening another organ from inside the sheet (the related-organ chips, the previous/next buttons in `#o-nav`, the arrow keys) re-rendered the sheet but left `#/organ/<old-id>` and the old `<title>` in place, so "Copy link" and a refresh took the reader back to the organ they arrived on. `openOrgan()` now calls `setOrganHash()` and sets the title whenever the sheet is the visible layer.
- **An unknown organ hash no longer leaves a stale sheet.** `#/organ/notreal` used to keep the previous organ on screen with the bad id in the URL. The `hashchange` handler now clears the hash and returns to the map.
- **3D viewer controls no longer hide past the right edge at desktop widths.** `.vtools` and `.vtabs` are horizontally scrollable with a hidden scrollbar, so at 1280 px "Reset view" sat off-screen with no way to reach it by mouse. Both rows wrap above 760 px; phones keep the scrolling row.
- **Layer opacity sliders no longer clip.** The browser's default margin on `input[type=range]` added 4 px to `width:100%` inside the two-column grid, pushing each slider past the panel edge. `#layer-opacity input[type=range] { margin: 0 }`.
- **The 3D viewer header no longer clips at 390 px.** It read "Explore the …" because the gender chips take half the row. Under 480 px the title wraps at 15 px, the same treatment the section header got in v84.
- **`dicom-viewer.html` has a favicon.** Without one the page requested `/favicon.ico` and logged a 404 on every visit.
- Cache name is `radieye-v85`; the network-first behaviour for the app's own files is unchanged.

## v84 (Network-first app files, topic filter, two more articles)

Base: v83. Everything v83 and earlier is kept.

- **Service worker: app files are network first.** `sw.js` now treats `index.html`, `dicom-viewer.html`, `articles.js`, `content/feed.json`, `manifest.webmanifest` and `sw.js` as network first, with the cache as the offline fallback, so a returning visitor gets the deployed build on the first load instead of the previously cached one. Navigations already were network first; the scripts and the feed JSON were not, which is how a cached `articles.js` kept the 12-item cap after the v83 deploy. Models, vendor libraries and icons remain cache first, and the Wikimedia image cache is untouched. `networkFirst()` falls back to a cached `./index.html` for a navigation when nothing else is cached. Cache name is `radieye-v84`.
- **Topic filter on the Articles list.** One chip per topic present plus an `All` chip, same chip style as the Cases filter, `aria-pressed` on each. Filtering hides cards with `.art-off`; it never removes them, so the Arabic summary, the pending badge, the organ and case chips and the article view are unchanged, and the selected topic is kept when an article is opened and closed.
- **Section title no longer clips at 390.** `.topbar .title b#s-title` wraps instead of using `nowrap` + ellipsis, at 15 px under 440 px.
- **Two articles added**, twenty-one in total: radiation dose and ALARA (895 words) and ultrasound physics and artefacts (797 words). Each has an English summary, an Arabic summary, a reading time, a topic tag and a reference list; the ultrasound article carries a CC0 figure of gallstones with posterior shadowing, added to `ATTRIBUTION.md`.
- **`scripts/validate-feed.mjs`** now accepts `licence: "original"` the way the app does (body required, external URL optional), so the validator passes on the shipped feed again. Third-party rules are unchanged.

## v83 (Second articles batch)

Base: v82. Everything v82 and earlier is kept.

- **Eleven teaching articles added** to `content/feed.json`, bringing the approved list to nineteen. The eight case-linked ones cover acute cholecystitis, scaphoid waist fracture, tibial plateau fracture and lipohaemarthrosis, acute ischaemic stroke and ASPECTS, acute pancreatitis, urolithiasis on CT KUB, anterior shoulder dislocation and the Colles fracture. The three cross-cutting ones cover Hounsfield units and windowing, lines and tubes on the chest radiograph, and contrast phases on CT. 642 to 858 words each, with references, figures where a free licence exists, and organ and case links.
- **Every case now has an article.** All 16 titles in `data.json` appear in at least one article's `cases` array.
- **`MAX_ITEMS` raised from 12 to 60** in `articles.js`, because nineteen approved articles would otherwise have been truncated at twelve. No other change to the reader or to the reviewer gate.
- **Attribution** gained an `Article images (v83)` table listing the six new figures and their licences.
- `sw.js` cache bumped to `radieye-v83`.

## v82 (First real articles)

Base: v81. Everything v81, v80 and v79 fixed is kept.

- **Eight teaching articles** in `content/feed.json`, written for RadiEye: a systematic read of the erect chest radiograph, tension pneumothorax, pulmonary embolism on CTPA, epidural versus subdural haematoma, small bowel obstruction, pneumoperitoneum, acute appendicitis and lobar pneumonia. 657 to 892 words each, with an English summary, an Arabic summary, a reading time, a topic tag, a reference list with working URLs, and links to the app's organs and cases.
- **Article reader.** `articles.js` gained a list view and an article view with headings, bullet lists, figures, references and related links. `wire()` attaches the interactions, and `index.html` calls it after the section renders. Two globals were added for the cross-links: `window.RADIEYE_OPEN_ORGAN` and `window.RADIEYE_OPEN_CASE`; the case wrapper in the Cases renderer now carries `data-case-title` so a case link can open and scroll to the right card.
- **Reviewer gate extended, not weakened.** The allow-list now also accepts `licence: "original"`, which is only for text written for RadiEye and requires a body; an original item may have no external URL. Every third-party item still needs `status: approved`, an `https` link, an Arabic summary of at least 20 characters and a licence from CC BY / CC0 / public domain. CC BY-SA, non-commercial and no-derivative items are still refused.
- **Pending review shown.** Each card carries a pending badge and each article opens with a notice that no clinician has reviewed it.
- **Menu label.** `Weekly articles` is now `Articles`, with a description that says the articles are pending clinical review. `SECTION_LABELS` gained an `articles` entry so the error panel names the section.
- `sw.js` cache bumped to `radieye-v82`.

## v81 (Weekly Articles, merged into v80)

Base: v80. Everything v80 fixed is kept (visible error state, absolute share tags, `sitemap.xml`, `robots.txt`, per-organ deep links, deferred three.js with no prefetch, the licence text, the contact and report action), together with the v79 automation (`.github/workflows/ci.yml`, `.nojekyll`, `tools/extract_strings.py` with `review_strings.csv`).

- **Articles section.** `articles.js` and a `Weekly articles` menu entry, ported from the earlier v64 build and adapted to v80's section renderer. It renders only items the owner approved in `content/feed.json`, and drops any item that is not `approved`, has no `https` link, has no Arabic summary (under 20 characters), or carries a licence outside CC BY / CC0 / public domain. Nothing approved means no menu entry and no empty section.
- **Feed shape.** `content/feed.json` gains an `articles` array next to `cases`, `organLessons` and `references`. The existing non-blocking loader now hands `feed.articles` and `updatedAt` to `RadiEyeArticles.set()`; a failed or missing feed still leaves the built-in content untouched.
- **Review pipeline.** `scripts/fetch-feed.mjs` (Europe PMC, licence allow-list, `pending` only), `scripts/validate-feed.mjs` (same rules as the app, run in CI), `scripts/pending-review.mjs` (stops the job while a review PR is open, fails closed), `sources/news.json`, `.github/workflows/weekly-feed.yml` (dated branch per run, no force push, skips when a review is open) and `.github/workflows/validate-feed.yml`. `WEEKLY-FEED.md` documents the weekly review.
- **Paths adapted to v80.** The scripts and workflows default to `content/feed.json`, where v80 keeps its feed, instead of the old root `feed.json`.
- **Section handle for the feed loader.** The live-feed loader runs in a later script block than the section renderer, so `openSection` is now exposed as `window.RADIEYE_OPEN_SECTION`. Before this, the loader's "re-open the cases section after new items arrive" call referenced a function it could not see.
- **Section state reset.** Opening any section now clears the articles' RTL class and resets the eyebrow/title direction, so the Arabic article layout cannot leak into another section.
- `sw.js` cache bumped to `radieye-v81`, with `articles.js` and `content/feed.json` added to `CORE`.

## v80 (Fixes re-applied on the v79 base)
Base: the owner's v79. Everything v79 added is kept: `.github/workflows/ci.yml`, `.nojekyll`, `tools/extract_strings.py` with `review_strings.csv`, and the v67-v79 changelog below.

- **Visible error state.** `openSection` and `openOrgan` now run their render inside a guard. If a render throws, the screen shows the section name, a plain-words reason, `Try again` and `Go back`, and the real error goes to the console. Before this, a failed render left a blank screen. (v79 had none.)
- **Share tags and crawl files.** `og:url`, `og:image`, `og:image:alt`, `twitter:image`, `twitter:image:alt` and `canonical` are now absolute on `https://mousakarem14-cpu.github.io/radieye/`; `og-image.png` is copied to the site root so the image URL resolves today; `sitemap.xml` (52 URLs: the app, the DICOM viewer and one per organ) and `robots.txt` are restored. (v79 still had `https://YOUR-SITE/`, a relative `og:image`, and no sitemap or robots.)
- **Per-organ deep links.** `#/organ/heart` opens that organ on a fresh load, the page title becomes `Heart — RadiEye`, and the address bar keeps the link. An unknown id opens the app normally. A `Copy link` button in the organ sheet copies the absolute URL. (v79 had no hash routing.)
- **Real weight fix.** The background 7.6 MB model prefetch is deleted, and three.js is imported only when the 3D view is opened (`loadThree()`). First load drops from about 1.76 MB to 439 KB (6 requests to 2), measured in Chrome at 390 and 1280. (v79 still imported three.js at startup and kept the prefetch behind a slow-network guard.)
- **Accurate model licence.** The attribution meta tag, `ATTRIBUTION.md`, the Sources panel and `README.md` now say what the LSDB pages say: the BodyParts3D licence page (last updated 2025-02-27) states CC BY 4.0, and an LSDB notice dated 2026-11-26 says some OBJ files still carry an old CC BY-SA 2.1 JP header comment while the current licence is CC BY 4.0. Which files this model came from is still unverified, and the owner has to confirm it. (v79 stated CC BY-SA 2.1 JP as the licence.)
- **Contact and problem reports.** `mousakarem14@gmail.com` is set as the contact address: a footer line in the intro, the Privacy panel and the Sources panel. `Report a problem` opens a plain `mailto:` with the section, the app version and the browser user agent already in the body, and asks the user to describe what happened. Nothing is sent automatically, there is no third-party form and no tracking. (v79 had a feedback slot but no address and no report action.)
- **Test harness timing.** `tools/e2e_transitions.mjs` waits for the organ sheet to finish opening before clicking `Show in 3D`; the fixed 700 ms wait failed on a loaded machine even on the untouched v79.
- `sw.js` cache bumped to `radieye-v80`.

## v79 (Week 1 Automation & Review Pack)
- Added `.nojekyll` for clean GitHub Pages publishing.
- Added `.github/workflows/ci.yml` running `audit_app.py`, `check_model.mjs`, syntax checks, and Playwright E2E tests (`e2e_smoke.mjs --offline` + `e2e_transitions.mjs`) on every push/PR.
- Added `tools/extract_strings.py` and generated `review_strings.csv` as a single source of truth for clinical review and Arabic translation.

## v78 (P0 Bugfix Release)
- **Fixed `Cases` crash (`ReferenceError: BY_ID is not defined`)**: defined `BY_ID` from `DATA.ORGANS` inside the `cases` renderer in `index.html`.
- **Fixed hidden DICOM error message**: moved `#err` out of `#drop` into a persistent visible `#err-bar` alert banner in `dicom-viewer.html` so unsupported files (e.g. JPEG 2000) always show an error even after another file is already loaded.
- **Removed LOD 404 console errors**: gated `pickLodUrl` behind `ENABLE_LOD_FILES = false` until `tools/make_lod_models.sh` is run locally.
- **Stopped unconditional 7.6 MB background GLB prefetch on constrained networks**: respects `navigator.connection.saveData`, `2g`/`3g`, and `deviceMemory <= 4`.
- **Corrected 3D model license notice**: updated `radieye-model-attribution` meta tag and `ATTRIBUTION.md` to warn that BodyParts3D (DBCLS) is CC BY-SA 2.1 JP (ShareAlike), not plain CC BY 4.0.
- **Added this `CHANGELOG.md`**.

## v77 (RC Stabilization)
- Horizontal mobile scroll polish for `.vtabs` (`<= 640px`).
- `try/catch` guard on `localStorage` read for `radieye_quality`.
- Extended `tools/e2e_transitions.mjs` and updated `tools/QA_CHECKLIST.md`.

## v76
- Added DICOM `Split View` toggle, visible `Spaced Repetition · Due Now` card inside `Learning Lab`, bilingual `EN + AR` organ-name toggle (using existing `o.ar` entries; note: full UI translation remains paused), and interactive `Spotter` clue quiz.

## v75
- Added `pickLodUrl` fallback hook, same-origin `postMessage` sync between docked `dicom-viewer.html` and 3D section cut, and `window.RADIEYE_SR` localStorage error tracking.

## v74
- Added isolated UI polish/FX blocks (`#radieye-fx-v74`, `#radieye-fx-controller`), `Auto-Scan` sweep, optional `X-ray beam FX`, `Heartbeat` badge, quiz pop/shake, and `prefers-reduced-motion` support.

## v73
- Added `vendor/dicom/codec-loader.js` (native browser 8-bit JPEG Baseline + WASM adapter hook), `vendor/dicom/README.md`, and offline `CORE` caching.

## v72
- Added `Learning Lab` modal with difficulty filters (`beginner`/`intermediate`/`advanced`) and `PHYS_JOINTS` quick-link to 3D poses.

## v71
- Added approximate Axial slice-to-organ chip bar (`#cut-organs`), `Sync slice to selected organ`, and docked `DICOM` iframe drawer.

## v70
- Enriched `data.json` (`SCHEMA_VERSION: 2`) with `difficulty`, `short_summary`, `license_status` (marking 9 images `needs_license_verification`), and `reviewed_on: null`.

## v69
- Added `Quality` tier (`Auto`/`Low`/`Balanced`/`High` pixel ratio), anatomic `renderOrder`/`polygonOffset` separation, and `tools/make_lod_models.sh`.

## v68
- Added `tools/e2e_transitions.mjs`, pure-JS DICOM `RLE Lossless` decoder, `Axial/Coronal/Sagittal` MPR prototype, wheel/keyboard/WW-WL drag controls, and `ImagePositionPatient (Z)` slice sorting.

## v67
- Baseline archive received.

## v373 — Modular configuration extraction
- Extracted 17 static tool configuration declarations from `js/tools.js` into `js/tool-config.js`.
- Loaded the configuration before the tools runtime and added it to the service-worker precache.
- Bumped the application cache key and build stamp.
- No feature code or model assets were deleted; browser validation remains pending because Playwright is unavailable in the build environment.

## v373 maintenance continuation — tools source sections

- Split the large `js/tools.js` source into 17 ordered, maintainable source sections under `js/tools-src/`.
- Added `tools/build_tools.py` and `npm run build:tools` to generate the existing browser runtime.
- Kept the browser entry point and its shared closure intact to avoid changing runtime behavior.
- No feature implementation or legacy file was deleted in this pass.
