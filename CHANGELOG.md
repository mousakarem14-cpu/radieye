# RadiEye Changelog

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
