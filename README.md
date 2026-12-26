# RadiEye v221: Anatomy & Medical Imaging

Educational anatomy and radiology website. Not for diagnosis.

## What this build is (v202)

The final build of the v199 line: everything that was verified in v195 to v199, plus one addition and a
clean-up pass.

- **Find the organ** (new). A chip on the body map opens a short tap exercise: the panel names an organ and
  the reader taps it on a plain outline of the body. Eight organs a round, the ones missed before come up
  first, answers are marked in green, and the score is kept for the round. Works in both languages.
- **Removed:** `css/10-obsidian.css`, an unused stylesheet that no page linked, and the comment that
  pointed at it in `css/00-tokens.css`.
- **Version strings** now agree everywhere: page title, `APP_VERSION`, the service worker cache
  (`radieye-v202`), the manifest and this README. The v200 and v201 files that circulated as single files
  said v201 in the title while the code still reported v199.
- **Not changed:** design, layout, colours, Arabic typography, the model, the content, the licence wording.

History for each earlier version is in `CHANGELOG.md`.

## What changed in v154

A pose pressed while the pose rig is still building is now queued and applied when the rig lands, and the
canvas is marked dirty afterwards so the posed model is actually drawn. Before this, a press inside that
window could leave the model looking unposed. Details in `CHANGELOG.md`.


## What changed in v153

The first pose used to compute every vertex's skin weights on the device. Those weights are now baked at
build time and loaded, which took the rig build from 9,326 ms to 1,622 ms on the test harness. If the baked
file is missing the old path still runs. Details in `CHANGELOG.md`.


## What changed in v152

**v152 renames one menu item and corrects one line of copy.** No functional change.


**v151 is content and CI.** The channel items link to the owner's posts instead of reproducing them,
the publishing workflows are manual, and the source gate is at 213 clean and 2 open. No rig, layout
or performance change.


Skin weights now take a vertex's body region from the joint centres instead of from its nearest bone, so a
buttock vertex no longer follows the raised arm: 806 and 791 arm-dominant gluteal vertices became 0, and the
same correction removed 33,730 and 33,175 from the two ribcage meshes. The arm meshes keep their weights.
Known limitation: the deltoid follows the arm at 11.9 percent. Details in `CHANGELOG.md`.


## What changed in v147

The four primary controls (Layers, Poses, Imaging, DICOM) are back inside the 3D plate, the remaining
controls are a muted row under it, and every panel opens as a strip below the plate instead of a sheet over
the model. The plate measures 1138 device px at rest and 778 device px with a strip open at 380x844. The
scan slider moved from a floating panel to a strip under the body diagram. Details in `CHANGELOG.md`.


## What changed in v146

Sourced from the build's own code comments; this entry records what shipped, not a claim that each item was independently measured.

- The closed sheet now stays closed: the v138 flex rule outranked `.vpanel.collapsed`, so a collapsed tool panel could still display. Fixed for widths under 900px.
- The map dock clears the fixed tab bar at every width, not only where the old media query applied.
- The hint pill moves to the left edge under 440px instead of sitting over the model.
- Learn becomes a full screen, the menu sheet runs full height, and every control answers a press.
- A new "Positions and movement" sheet for imaging positions and joint movement.
- Adds a lesion note, an angle tag, a tool grid, a low-power mode, and a "Guess the diagnosis" quiz.
- Carries forward everything in v138.

The two defects this build arrived with were corrected before deploy: the version strings disagreed (title and README said 138 while sw.js said 146) and `content/feed.json` held 80 articles against 82 live, missing `tg-doc-1260` and `yt-IN2GAuI9egQ`. Both were restored from the live tree before publishing.

## What changed in v138

The Layers sheet has a fixed header band that does not scroll, with Close centred in it, and its content in a separate scroll body below the band, so no control in the scroll area can overlap the Close pill. Everything in v137 is included, including the plate floor. Not for live. Details in `CHANGELOG.md`.

## What changed in v137

The Layers sheet may no longer eat the 3D plate. Its top edge stops at least 34% of the viewport below the top of the plate, so the plate keeps a usable floor at every scroll position, and the sheet never exceeds 60% of the viewport. Measured at 380x844: plate 287 CSS px (573 device px, 34%), sheet 332 CSS px, 8 px clear of the tab bar, unchanged when the sheet is scrolled to its end or the structures list is expanded. Everything in v136 is included. Not for live. Details in `CHANGELOG.md`.

## What changed in v136

On top of v135 (the live build with the user's own UX patch and both P0 fixes). Four items from the user's report: the status line has its own strip at the foot of the plate instead of floating across the model; Layers and Poses are visibly disabled until the model is ready and the pose message is no longer written before then; the sections menu no longer repeats the bottom bar's destinations; and a new version now offers an in-app Update bar instead of needing a hard refresh. Not for live. Details in `CHANGELOG.md`.

## What changed in v134

The black plate after the Layers sheet is fixed: resizing the plate clears the WebGL drawing buffer, and nothing marked the frame dirty, so the on-demand loop never redrew. A boot shell now paints as the document streams instead of leaving four seconds of blank screen. Everything in v133 is included. Not for live. Details in `CHANGELOG.md`.

## What changed in v133

The map's legend row is out of the tab order. It scrolls horizontally, so Chrome made it a Tab stop while it is aria-hidden, which is a stop that announces nothing. Everything in v132 (roving tabindex on the 53 organ points, the failure panel clearing the status line) is included. Not for live. Details in `CHANGELOG.md`.

## What changed in v132

Two follow-ups on v131. The 53 organ points are one tab stop with arrow-key movement inside the group, so the map screen goes from 57 tab stops to the dock down to 5. The total-failure panel now also clears the status line, so it no longer advertises progress behind a load that has stopped. Not for live. Details in `CHANGELOG.md`.

## What changed in v131

Accessibility: a skip link to a real main landmark, an sr-only utility, a described 3D canvas with a polite live region that updates only on meaningful state changes, a labelled group for the 53 map organ points, and a reduced-motion flag that now follows the OS setting while the page is open instead of being fixed at load. A total model-load failure now replaces the empty plate with a still, a message and a Try again button. One JSON-LD block describes the app as a free WebApplication in the EducationalApplication category. The organ fit and the opaque organ bar from v130 are unchanged. Not for live. Details in `CHANGELOG.md`.

## What changed in v130

Two fixes from the 20:37 review, on top of v129. An isolated structure is now sized from a measured target instead of a constant pad: its largest dimension is solved to span 65% of the plate's shorter side, with a hard minimum distance so nothing clips, and the resulting bounding box is measured in pixels. On a 354 x 599 px phone plate the heart measures 234 px against a 230 px target, centred to 0.000 in both axes. The organ action bar is opaque (`#0b1519`, z-index 9) instead of letting the dock show through. A resize now re-fits and re-centres an isolated set. Not for live. Details in `CHANGELOG.md`.

## What changed in v129

Preview of the approved redesign: steps 1, 2, 3, 5 and 6 of the six-step plan are built, step 4 is partly built. The four-destination navigation, the 3D screen with the Map/3D switch and the floating dock, the one-row organ bar, the map's 15% fade on the systems that are not selected, and the 330 px right panel above 900 px. The Poses sheet is 71% of a phone screen and its joint controls are cells in two columns, but the mini body and the per-joint search from step 4 are not built. The model credit and the "3D model · not an image" line now live in the Layers sheet, not on the plate. Not for live. Details in `CHANGELOG.md`.

## What changed in v128

Preview of the approved redesign, first two steps only: the four-destination navigation and the 3D screen's Map/3D switch and dock. Not for live until the remaining steps are built. Details in `CHANGELOG.md`.

## What changed in v127

The lumbar vertebra no longer shows through the skin in Prone: the fitted spine is drawn 0.02 forward, measured with the ray harness (bone-first rays 8 to 0). Details in `CHANGELOG.md`.

## What changed in v126

A case's level highlight now fills the plate instead of rendering as a small lump in an empty frame. Details in `CHANGELOG.md`.

## What changed in v125

The 3D loop draws only when something changes, the heavy blur is off on phones, sliders and scrollbars are unified on the teal, and the header badges wrap. Details in `CHANGELOG.md`.

## What changed in v124

Eleven region-level studies added (75 images), the three disease studies carry a line saying why they were taken, and two empty cards now name the examination that does show the organ. Details in `CHANGELOG.md`.

## What changed in v123

The pose group chips wrap on a phone so all ten are visible, and the BodyParts3D provenance is settled in `ATTRIBUTION.md`. Details in `CHANGELOG.md`.

## What changed in v122

Two ultrasound entries added: the abdominal aorta in long axis and the kidney in long axis, bringing the image list to 64. Details in `CHANGELOG.md`.

## What changed in v121

Two article paragraphs reworded, the inline copy of the data rebuilt from `data.json` so the audit passes, and the BodyParts3D provenance question answered as far as the files allow. Details in `CHANGELOG.md`.

## What changed in v120

Every image card now carries its licence, linked to the deed, and the 11 new organ images the content agent added are in the build. Details in `CHANGELOG.md`.

## What changed in v119

On a wide screen the tool panel sits beside the plate instead of under it, so the plate takes the full height and the model is nearly twice the size it was. Details in `CHANGELOG.md`.

## What changed in v118

On a phone the 3D plate now gets most of the screen: the tool panel starts collapsed behind "Show tools" and the whole body is framed to the plate instead of at a fixed distance. The plate goes from 36.0% of the viewport to 60.3%, and the model from 196x506 px to 332x852 px. Details in `CHANGELOG.md`.

## What changed in v117

Three fixes from the phone review: leaving the 3D screen no longer drops the reader into a quiz they did not ask for, "Show all" now ends an isolation and says so (and the camera goes back to the whole body), and an organ sheet opens at the top. Details in `CHANGELOG.md`.

## What changed in v116

The camera now refits after anything that turns the body: a position chip (Standing, Supine, Prone, lateral) and an isolation both measure the visible set again and put the camera on it. A prone isolated muscle used to sit as a 132x22 px sliver at the bottom edge of the plate; it now fills 344x288 px of a 667x566 plate. Details in `CHANGELOG.md`.

## What changed in v115

Documentation only: no code changed. The axilla/shoulder work is parked here so it is not lost, with the measurements behind it and an estimate. Details in `CHANGELOG.md` and `HANDOVER-2026-12-21.md`.

## What changed in v105

Arabic written for the site is no longer rendered on article cards or in the reader; the author's own Arabic, in the Telegram lessons, stays. `summary_ar` is now optional so nothing is dropped. Details in `CHANGELOG.md`.

## What changed in v104

The equipment section is complete: six equipment articles written for RadiEye with their sources listed (X-ray tube, generators and rectification, CT scanner hardware, mammography units, fluoroscopy units, quality assurance and testing), plus the author's six equipment and physics lectures, all under one Equipment filter. Details in `CHANGELOG.md`.

## What changed in v103

An Equipment section in the Articles section: the author's six ultrasound equipment and physics lectures grouped under an Equipment filter, plus three equipment articles written for RadiEye with their sources listed (X-ray tube, generators and rectification, CT scanner hardware). Details in `CHANGELOG.md`.

## What changed in v102

A Documents topic for the channel's files: two PDFs linked to their original Telegram posts, one held in the review queue because its provenance is unclear. Details in `CHANGELOG.md`.

## What changed in v101

The Articles section now carries the author's own teaching from her two channels: 19 embedded YouTube lectures with a "Lectures" filter, 13 lessons assembled from the Telegram channel's own course index and topic threads, and 19 substantial standalone posts. Nothing is re-hosted: videos are YouTube players, Telegram items are Telegram post embeds, and every item shows its author and source. A new licence value, "author permission", marks the author's own work used with permission. Details in `CHANGELOG.md`.

## What changed in v100

One tree instead of three. The 3D-to-X-ray blend and the density probe from the `radieye-xray-blend` branch are ported onto the v99 handover tree, and the weekly feed that the v99 trunk already carried stays where it is. The blend is one slider in the Imaging panel: the model and the thickness estimate are drawn from the same camera into the same plate, so they stay in register, and the probe reports what the beam crossed at a tapped point. The v99a and v99b fixes (winding, chord thickness, soft-tissue grouping, viewport reset) are kept rather than replaced by the branch's older code. `MERGE-NOTES.md` records what came from where. Details in `CHANGELOG.md`.

## What changed in v99

- **Game feel, phase 3**: study streak, system badges, animated progress bars, and a slow turntable for an isolated structure. Details in `CHANGELOG.md`.

## What changed in v98

- **Game feel, phase 2**: swipe the organ sheet down to close it, quicker close, scroll shadow under the handle, and an **Effects & motion** switch in the menu. Details in `CHANGELOG.md`.

## What changed in v97

- **Game feel, phase 1**: press feedback on controls, a tap ring, light haptics, no double-tap delay. Reduced motion switches the ring and vibration off. Arabic kept. Details in `CHANGELOG.md`.

## What changed in v96

Built on v95 (which was never pushed). The projection view is rebuilt: it is drawn on a plate with the shape of the region, it shows the structures that projection is for, and it is displayed with a window of its own. No new section, no redesign, geometry and layer files unchanged.

- **A projection is drawn on a plate, not across the canvas.** The canvas is 3.8 times wider than it is tall, so a wrist framed correctly still had a pelvis beside it. A projection now renders into a centred plate of its own aspect (chest 0.78, lateral chest 0.80, C-spine 0.70, shoulder 0.90, oblique hand 0.80, wrist 0.80, lumbar 0.72, abdomen 0.85, pelvis 0.88, knee 0.85, ankle 0.80, elbow 0.85, lateral lumbar 0.58, clavicle 0.90, lateral knee 0.85), for both the colour view and the thickness estimate, with the camera's aspect set to the plate. The plate has a visible edge so it reads as a plate. Plain explore mode keeps the full canvas.
- **The show list reaches the scene.** "Structures this view should show" was only building chips; the render drew whatever the layers allowed. Applying a projection now shows exactly the structures it lists. The projection wins over the layer chips while it is active, and that is visible: the chips dim and a line under them says so.
- **Imaging mode gives the viewer the height.** The pose and orientation row is hidden and the viewer takes 62vh, so a plate is 430x560 instead of 256x328 in a 328 px strip.
- **Each projection has its own display window**, applied to the transmission, not the raw sum: `exp(-sum of mu x thickness)`, then a window and a gamma. One global curve either crushed the soft tissue (a chest read as a skeleton diagram) or went milky (joints).
- **Chest and abdomen are read wide, joints narrow.** A chest plate now has a white mediastinum, grey ribs, black lung fields and a dark trachea. A joint plate has white bone and dark soft tissue.
- **The diaphragm is not faked.** There is no usable diaphragm mesh, so the chest's show list includes the organs under it (liver, stomach, spleen, colon) and the dome comes from their density.
- **Two rendering defects fixed on the way.** The display window was silently ignored until the first x-ray frame had built the shader, so every window looked identical. And isolation did not invalidate the cached estimate, so a plate could be drawn from the pre-isolation scene.
- **Arabic in the status line is its own directional run**, wrapped in Unicode isolates, so a right-to-left name inside an English sentence cannot reorder the brackets and the full stop.
- **`viewer.audit()` carries a note** that its pxW is `max(sx,sz)` and that on a lying projection that axis is the body's long axis, not the width.
- Cache name is `radieye-v96`.

## What changed in v95

Built on v91. Three fixes in the projection framing, two in the case cards, and one stale number. No new section, no redesign, geometry and layer files unchanged.

- **A joint close-up can no longer collapse to a sliver.** Where two bones only touch, their overlap is a wafer, and a joint framed by that overlap came out as a strip a few pixels thick: PA Wrist was 104x11 px, Lateral Knee 144x10, AP Elbow 76x84. A degenerate overlap is now replaced by a cube around the joint, sized from the thinner bone's cross-section, so the frame holds the joint and a little of both bones. Wrist 228x228, Lateral Knee 227x227, AP Elbow 227x227 at 1254x328.
- **A joint may frame nearer than a whole region.** The 0.7 distance floor held every joint close-up at a fixed distance, which is why a 0.14-unit joint filled a sixth of the canvas. Joint frames now go down to 0.28; region frames keep the old floor.
- **A projection can ask for margin.** PA Chest and Lateral Chest were filling 74-76% of the canvas height, edge to edge. Both now carry a 1.28 pad and fill 47% and 48%, which is what a chest radiograph looks like on a plate.
- **AP Axial C-Spine framed the skull with the neck.** The frame included the skull, whose 0.99 units of depth made a wide, flat target that had nothing to do with a cervical spine. The target is the cervical spine now.
- **A joint whose overlap is already a real box is left exactly as it was.** AP Shoulder (250x163), AP Knee, AP Ankle, AP Pelvis, AP Lumbar Spine, Lateral Lumbar Spine, AP Clavicle and Erect Abdomen are unchanged to the pixel.
- **The case buttons say the level, not the region.** They read "Highlight the L4-L5 level in the model", not "Highlight the lumbar region in the model", because the case knows its level. A case with no level still says the region, which is then true.
- **The status line has one owner.** Picking a structure from the search, or from a layer list, replaces the line with what was isolated; clearing the selection restores the hint. The last case-highlight sentence can no longer sit there describing a structure the user has since picked.
- **The structure count in the README is current.** It said 135 in the v83 section; the table now holds 183.
- Cache name is `radieye-v95`.

## What changed in v91

Built on v94. One change: the spine is now a real spine. No new section, no redesign, and nothing else in the model or the layer files is touched.

- **The three block meshes are gone.** The lumbar, thoracic and cervical blocks that stood in for the spine are replaced at load by `models/v86/spine.glb`: 48 fitted nodes, C1 to C7, T1 to T12, L1 to L5, the sacrum and 23 intervertebral discs. Each vertebra is a separate mesh with its own position and size, measured in the scene: C1 centre y 1.284, C7 1.110, T1 1.080, T12 0.547, L1 0.487, L5 0.275, sacrum 0.136.
- **The three region names are kept.** The vertebrae are reparented into groups still called `spine_cervical`, `spine_thoracic` and `spine_lumbar`, and the discs into `spine_discs`. The pose rig reads its pivots from those names, so the rig, the sliders and the existing region highlights keep working; the swap is geometry only.
- **The nodes are fitted with one transform, not scaled per region.** The file is placed with the same fit the other chunks use; thoracic lands within 0.0003 units of the block it replaces, cervical and lumbar differ mainly in depth. No per-region scale is applied.
- **The file carries positions only.** `spine.glb` has no normals and no material, so the new nodes render black until normals are computed at load; `attachSpine()` now does that, and the material comes from the existing mode and layer path like every other mesh.
- **Every vertebra and disc is a structure.** 48 new entries in the structure table and the layer list, with Arabic labels: 24 vertebrae, the sacrum and 23 discs, named by level (`L4`, `L5`, `disc_L4_L5`). The structure count goes from 135 to 183.
- **The disc cases highlight the level, not the region.** A case with a level now isolates the exact disc with the two vertebrae either side of it: L4-L5 highlights the disc with L4 and L5. The status line says which structures were highlighted. If the level node is not there, the card falls back to the region and says so, as before.
- **The layer panel and the search work on the new nodes**: each vertebra can be isolated, shown and hidden, and found in English or Arabic.
- Cache name is `radieye-v91`.

## What changed in v94

Built on v90. A defect fix only: no new section, no new content, the geometry and the layer files are untouched.

- **A structure key can be several meshes.** The hand and foot are split at load into twenty pieces that keep the parent's name, teeth into two, and the ribs are `ribs_l_01` ... `ribs_l_12` beside a small leftover mesh still called `ribs_l`. Looking a key up with `getObjectByName()` returned whichever mesh came first, so the camera framed a 2 mm fragment for the ribs and one piece of the hand.
- **One index, built from the scene.** `buildStructIndex()` maps every structure key to every mesh that belongs to it, by exact name and by numbered parts, and is rebuilt whenever the scene changes. Framing unions those meshes; isolation matches mesh objects rather than names; a key with no mesh in this model logs a line instead of framing a fragment. Seven keys are affected and all seven now resolve correctly: ribs left and right (13 meshes each), hand left and right (20 each), foot left and right (20 each), teeth (2).
- **A verification hook.** `viewer.audit(keys)` returns, per structure, how many meshes it resolves to, its size and where its centre lands on the canvas (0,0 is the centre), plus the camera's aim point; `viewer.structureIndex()` lists every key with its mesh count. That is how the fifteen-chip framing table was measured, and it can be re-measured on the live page.
- **Fifteen of fifteen projections now aim at the centre of the named target** (measured; the table is in CHANGELOG.md).
- Cache name is `radieye-v94`.

## What changed in v90

Built on v89. No section added to the menu (Cases already existed), no redesign, the geometry and the layer files are untouched.

- **Five disc herniation cases** in the existing Cases section: L4-L5 left paramedian, L3-L4 central extrusion, L5-S1 extrusion that resorbed, L4-L5 intradural (hawk beak), C5-C6 intradural with Brown-Sequard. Each shows its published MRI image, the level, the type, the affected root where the source names one, the expected dermatome, myotome and reflex findings for that level (labelled as the textbook expectation, not the paper's own findings), what the image shows, the licence string and the attribution line verbatim, and a button that highlights the region of the spine in the model.
- **The text keeps the sources' limits.** The L5-S1 case has no named root, so the card says the source does not name one. The C5-C6 case's C6 root is marked as assigned from standard exit anatomy. The L3-L4 case keeps its imaging-versus-examination mismatch as a stated correlation point. The CC0 case's clinical report is not reproduced anywhere.
- **The highlight says what it is.** The model carries one block per region, so the card and the status line both say the highlight is the lumbar or cervical region, not the disc level.
- **A link to a missing section can no longer blank the app.** `go()` now checks that the section exists and leaves the current view alone with a console warning; "Open in Cases" goes through the app's own `openCaseByTitle`.
- **Projection framing fixed on the chips that were wrong.** The meshes are whole bones (femur, leg bones, forearm bones), so framing their union framed the whole limb. A joint is now framed where the two bones meet, and the camera re-measures for the first frames after a pick so a pose that lands late is included.
- **AP Knee no longer shows a lateral-beam case**; it says there is no case for that projection yet.
- Cache name is `radieye-v90`.

## What changed in v89

Built on v88. No section added, no redesign, the geometry, the layer files and the load performance profile are untouched.

- **The fifteen projections are now a set of controls in the Imaging tab.** Each chip (PA Chest, Lateral Chest, AP Axial C-Spine, AP Shoulder, PA Oblique Hand, PA Wrist, AP Lumbar Spine, Erect Abdomen, AP Pelvis, AP Knee, AP Ankle, AP Elbow, Lateral Lumbar Spine, AP Clavicle, Lateral Knee) applies the pose, the beam direction and the region zoom together, then runs the existing thickness estimate from that direction.
- **One source of truth for the position and the beam.** The pose comes from the existing `EX_POSE` table and the beam direction from `EX_BEAM`, so the projection panel and the Projection Lab can never disagree about where the body is or where the beam comes from.
- **The camera frames the region.** The structures a projection covers are measured in the model and the camera animates to their bounds, so an AP knee is a knee and not a full body with a small knee in it. A lying patient is viewed from above and a side-lying position is shown upright with its joint angles, so the beam stays a true AP or lateral; the line under the chips says when that is the case.
- **The panel says what the estimate is and is not.** Each projection prints its own line: a thickness estimate from that beam direction, not a radiograph, with no beam divergence, scatter, exposure or collimation. The existing X-ray disclaimer under it is unchanged.
- **The structures that view should show** are listed as chips from the `STRUCTURES` table; choosing one isolates it in the model.
- **The case for the region** is linked when the build has one, and says "No case for this region yet." when it does not. Eight of the fifteen projections have a matching case; the other seven say so.
- **A projection with no pose preset says so** instead of leaving the body in the wrong position (none of the fifteen is in that state today, but the guard is in place).
- Cache name is `radieye-v89`.

## What changed in v88

Built on v87. No section added, no redesign, the geometry and the 3D performance profile are untouched.

- **Every named structure is now selectable.** All 183 structures in the model (deltoid, rotator cuff, quadriceps, intercostals, iliopsoas, trapezius, kidney, liver, spleen, pancreas, adrenal, pituitary, gallbladder, coronary arteries, arteries of the head, vena cava, ureters, prostate, and the rest) are listed in the Layers panel with a search box that matches English or Arabic. Choosing one isolates it, frames the camera on it, and shows a card with its name in both languages, its layer, and one line on what it does. The six layer chips still decide what is visible; picking a structure whose layer is off turns that layer on first. Left and right stay separate.
- **The camera follows what is visible.** When one layer is left on its own, the view animates to that layer's bounds instead of leaving a full-body frame with a thin line in it; the zoom has a floor so a large layer is not over-zoomed, and turning another layer back on returns to the whole body.
- **The status line no longer claims the pose tools are missing** when a layer is isolated. That message now appears only if the pose tools are opened and the model really cannot be rigged.
- **Preset categories are reconciled against the presets themselves** at load: a name that is not a preset is dropped, a preset that no category mentions joins Functional with a console warning, and each chip's count is computed from the same list it filters. (The live grouping was already correct when checked: Radiology shows exactly its nine positions.)
- Cache name is `radieye-v88`.


## What changed in v87

Built on v86. No section added, no redesign, performance unchanged.

- **The nerves layer is named for what it actually holds.** It was "Nerves" and read as if the whole nervous system were there; it holds the cranial nerves and the spinal cord only. It is now **"Cranial nerves & spinal cord"** / **"الأعصاب القحفية والحبل الشوكي"**, and the panel says so, in both languages, with the source and licence of the cord.
- **A real spinal cord replaces the 3.5 cm stub.** The scanned body model carries only the upper cervical cord (400 triangles). The layer now also carries the Human Reference Atlas reference organ "Spinal Cord, Male/Female" from NIH 3D, built from the Visible Human data: 13,878 triangles (male) and 25,976 (female) after simplification, merged, scaled and fitted to this body's vertebral canal, from the foramen magnum to the conus at L1-L2. Licence CC BY 4.0; attribution in `ATTRIBUTION.md`. The layer grew from 57 KB to 108 KB (male) and 165 KB (female).
- **The cranial nerves are re-simplified more gently** (ratio 0.8, error 0.0015 instead of 0.5/0.004), because they are thin filaments and were the most aggressive cut in the set.
- **Offline for the female body.** The service worker now precaches `female-skin.glb` and both plain skins (334 KB in total) at install, so a profile that has only ever opened the male body still gets the female skin offline, and a device that cannot decode the compressed layers still gets a body. The rest of the female layers still load on demand.
- Cache name is `radieye-v87`. Measured time to a usable model on the v86 profile: 6.2 s against v86's 5.9 s (the difference is the precache); longest main-thread task 2.4 s, unchanged.


## What changed in v86

Built on v85. Nothing is removed, no section is added, and the viewer is not redesigned. This release makes the 3D anatomy view open on a weak phone in a few seconds instead of twenty.

- **The body ships as six layer files** in `models/v86/` (`skin`, `skeleton`, `organs`, `vessels`, `nerves`, `muscles`). The viewer opens on the skin alone, 92 KB for the male body and 133 KB for the female, and streams the rest behind it, most useful first, with the muscles last because they are the largest and sit under the skin. v85 shipped one 7.6 MB file per body.
- **The layers are simplified where it does not show** (meshoptimizer, error-bounded per layer): 1.03 M triangles to 0.64 M for the male, 1.17 M to 0.71 M for the female. Hands, feet, teeth and ribs keep their v85 geometry byte for byte, because the viewer splits those at load time and matches them by vertex count.
- **Whole-body download:** 7.61 MB to 5.55 MB (male), 8.13 MB to 5.78 MB (female). Time until the model can be rotated, on the same throttled profile the v85 audit used: 49.5 s to 6.0 s on the same machine (see the release report for the measured numbers and the profile).
- **Placement is fixed, not measured.** `MODEL_FIT` in `index.html` holds the scale and offset that v85 computed from the whole model at load time, so every layer lands exactly where the single file used to, and the full-model bounding-box pass at load is gone.
- **The pose rig is built once, after the last layer arrives,** in the rest frame, so a model that is already on screen and turned cannot skew the joint pivots.
- **Fallbacks:** a layer that fails to load is skipped and the rest carry on; if the compressed skin itself fails the viewer tries `models/v86/<gender>-skin-plain.glb`, which needs no decoder at all; and there is no third step. A device that cannot decode the compressed layers still gets a body, never a broken viewer.
- Licences and credits for both models are unchanged (`ATTRIBUTION.md`). The network-first service worker and its cache-first handling of models are unchanged; the new layer files are cached the same way. Cache name is `radieye-v86`.

## What changed in v85

Fixes only: no new section, no new article, nothing removed. The v84 build was audited section by section on desktop, on a 390 px Android profile and offline; this release fixes what the audit found.

- **Organ sheet navigation updates the URL and the title.** Related-organ chips, previous/next and the arrow keys used to change the sheet while `#/organ/<old-id>` stayed in the address bar, so a copied link or a refresh reopened the previous organ.
- **An unknown organ hash clears itself** and returns to the map instead of leaving a stale sheet on screen.
- **The 3D viewer's control rows wrap above 760 px**, so "Reset view" is reachable with a mouse instead of sitting behind a hidden horizontal scrollbar.
- **Layer opacity sliders sit inside the panel** (the range input's default margin was pushing them 4 px past the edge).
- **The viewer header wraps at 390 px** instead of clipping to "Explore the …".
- **`dicom-viewer.html` has a favicon**, so it no longer logs a 404 for `/favicon.ico`.
- Cache name is `radieye-v85`; the network-first app-file behaviour from v84 is unchanged.

## What changed in v84

Built on v83; nothing in v83 or earlier is removed. This release makes a new build reach returning visitors on the first load, adds a topic filter to the Articles list, fixes the section title at 390 px, and adds two articles.

- **The service worker no longer serves a stale build.** The app's own files (`index.html`, `dicom-viewer.html`, `articles.js`, `content/feed.json`, `manifest.webmanifest`, `sw.js`) are now network first with the cache as the offline fallback, instead of cache first. A returning visitor gets the build that is deployed now on the first load, and still gets a working page with the network off. Models, vendor libraries and icons stay cache first, and the Wikimedia image cache is unchanged. Cache name is `radieye-v84`.
- **Topic filter.** The Articles list carries one chip per topic present in the approved items plus an `All` chip, using the same chip style as the Cases filter. It hides cards rather than dropping them, so the Arabic summary, the pending badge and the article deep links are untouched, and the chosen topic survives opening an article and coming back.
- **Section title at 390 px.** The section header title used to clip with an ellipsis (`…2026-12…`); it now wraps, with a slightly smaller size under 440 px. No horizontal overflow.
- **Two new articles, twenty-one in total.** Dose, ALARA and radiation protection (895 words) and ultrasound physics and artefacts (797 words), each with an English summary, an Arabic summary, references and, for the ultrasound one, a CC0 figure.
- `scripts/validate-feed.mjs` now accepts `licence: "original"` on the same terms as the app: an original item needs a body and may have no external URL, and only third-party items need an https link and a journal.

## What changed in v83

Built on v82; nothing in v82 or earlier is removed. This release adds the second batch of articles, so that every case in the app now has an article to link to, and adds three articles on technique and physics.

- **Eleven new articles, nineteen in total.** Eight of them cover the cases that had no article yet: acute cholecystitis, scaphoid waist fracture, tibial plateau fracture and lipohaemarthrosis, acute ischaemic stroke, acute pancreatitis, urolithiasis, anterior shoulder dislocation and the Colles fracture. Three are cross-cutting: Hounsfield units and windowing, lines and tubes on the chest radiograph, and contrast phases on CT. Each is 640 to 860 words, with an English summary, an Arabic summary, a reading time, a topic tag, a reference list with working URLs, and in-app links to the organs and cases it names.
- **Every case can link to an article.** All sixteen cases in `data.json` now appear as a case link in at least one article.
- **List cap raised.** `articles.js` had `MAX_ITEMS = 12`; it is now 60, because the approved list is nineteen items. The reviewer guards, the licence allow-list and the pending-review notice are unchanged.
- **Sources.** StatPearls chapters are cited for facts only and never copied (their licence is CC BY-NC-ND). Every article also carries at least one CC BY open-access source. Figures are CC0, CC BY or public domain; where only a CC BY-SA image existed, the article has no figure and points to the app's own case image instead (tibial plateau, pancreatitis, urolithiasis, contrast phases).
- `sw.js` cache is `radieye-v83`.

## What changed in v82

Built on v81; nothing in v81 or v80 is removed. This release fills the Articles section with the first batch of real teaching articles.

- **Eight articles, written for RadiEye.** `content/feed.json` now carries eight approved articles: a systematic read of the erect chest radiograph, tension pneumothorax, pulmonary embolism on CTPA, epidural versus subdural haematoma, small bowel obstruction, pneumoperitoneum, acute appendicitis and lobar pneumonia. Each is 650 to 900 words, with a short English summary, an Arabic summary, a reading time, a topic tag, and links to the organs and cases it discusses.
- **Article view.** `articles.js` now renders a list card and a full article view with headings, lists, figures, a reference list and in-app links to organs and cases. `window.RADIEYE_OPEN_ORGAN` and `window.RADIEYE_OPEN_CASE` let an article open the matching organ sheet or jump to the matching case in the Cases section.
- **Pending review is visible.** Every card carries a `Pending clinical review` badge and every article opens with a plain notice that no clinician has signed it off and it must not be used for patient care.
- **Licences.** The reviewer allow-list still refuses CC BY-SA, non-commercial and no-derivative items from outside. It now also accepts `original` for text written for RadiEye itself, which is what these eight articles are: no third-party text or figures are reproduced. Images are CC0, CC BY or public domain, credited under each figure with a licence link.
- **Menu.** The section entry is now `Articles`, and it appears because there is approved content.
- `sw.js` cache is `radieye-v82`.

## What changed in v81

Built on v80; nothing in v80 is removed. This release adds the Articles section and its review pipeline.

- **Weekly articles.** A new `Weekly articles` entry in the menu, backed by `articles.js` and the `articles` array in `content/feed.json`. An item is rendered only when it is `approved`, has an `https` link, carries an Arabic summary of at least 20 characters, and its licence is on the free allow-list (CC BY, CC0, public domain). With nothing approved the menu entry does not appear and no empty section opens.
- **Review pipeline.** `scripts/fetch-feed.mjs` collects open-access radiology papers from Europe PMC into `content/feed.json` as `pending`, `scripts/validate-feed.mjs` enforces the same rules in CI, and `scripts/pending-review.mjs` stops the weekly job while a review pull request is open. `.github/workflows/weekly-feed.yml` opens that pull request on a dated branch and never force-pushes. `WEEKLY-FEED.md` describes the five-minute weekly review in Arabic and English.
- `sw.js` cache is `radieye-v81`, and `articles.js` and `content/feed.json` are in `CORE`.

## What changed in v80

Built on v79; the v79 automation (CI workflow, `.nojekyll`, `tools/extract_strings.py` with `review_strings.csv`) is unchanged.

- A failed section render now shows a message instead of a blank screen: section name, plain-words reason, `Try again`, `Go back`, and the real error in the console.
- Absolute `og:url`, `og:image`, `og:image:alt`, `twitter:image` and `canonical` on `https://mousakarem14-cpu.github.io/radieye/`, plus `sitemap.xml` and `robots.txt`. `og-image.png` is at the site root so the preview image resolves.
- Per-organ links: `#/organ/heart` opens the heart on a fresh load, the title follows the organ, and `Copy link` copies the absolute URL.
- three.js is loaded only when the 3D view is opened, and the background model prefetch is gone. First load is about 439 KB instead of about 1.76 MB.
- The model licence text now matches the LSDB pages (see Attribution below).
- A contact address (`mousakarem14@gmail.com`) in the intro footer, the Privacy panel and the Sources panel, with a `Report a problem` mailto that pre-fills the section, the app version and the browser. Nothing is sent automatically.

## Run locally

Serve the folder over HTTP(S). Opening `index.html` from disk will not load the 3D models or the service worker.

```bash
python3 -m http.server 8080
# open http://localhost:8080
```

## Files

- `index.html`: the whole app. Three.js r160 lives in `vendor/three/`. The organ data is inlined so the app starts instantly.
- `data.json`: the editable source for all content (organs, quizzes, exams, cases, images, physiology). Edit this file, then run the build step below.
- `tools/build.py`: copies `data.json` into `index.html`.
- `models/`: two meshopt-compressed GLB models (about 16 MB together), loaded on demand.
- `content/feed.json`: every article the site shows, including the 19 YouTube lectures and the 32 Telegram items imported in v101, each with its author, source and licence.
- `scripts/sync-channels.mjs` and `.github/workflows/channels-sync.yml`: the daily pull from the author's YouTube and Telegram channels, with the review gate. `CHANNELS.md` explains it; `scripts/channels-queue.mjs` prints what is waiting.
- The review queue: `../radieye-review-queue.json`, beside the repo and outside the deployed tree, so nothing in it is on the site.
- `articles.js`: the Weekly articles section. It renders only approved items and drops anything without an Arabic summary, an `https` link or an allow-listed licence.
- `scripts/`: the weekly feed job (`fetch-feed.mjs`, `pending-review.mjs`, `validate-feed.mjs`) and `sources/news.json` for hand-added agency news. See `WEEKLY-FEED.md`.
- `BLEND.md`: the 3D-to-X-ray blend and the density probe, how the two render paths share one camera and one plate, and what the probe's numbers mean.
- `MERGE-NOTES.md`: what the v100 build was merged from, what was hand-ported, and what did not survive the merge.
- `sw.js`: offline cache. Bump `CACHE` in this file whenever you change `index.html`, `vendor/` or `models/`.
- `firestore.rules`: security rules for cloud progress (see Firebase setup).
- `tools/check_model.mjs`: checks a GLB model against the names the viewer uses.

## What changed in v67

- **Security review**: every interpolated value in the app and the DICOM viewer was checked. The feed's lesson keys must now match a real organ id. `SECURITY.md` lists the data handling and the headers to use when hosting.
- **Developer guide**: `DEVELOPER.md` explains the layout, how to add questions, lessons, images, cases and projections, and the checks to run before publishing.
- **Arabic menu label** for "Sources & review" (applies when the Arabic switch is on; the switch stays off).
- **Breathing**: during Breathe the status line says "Inhale" or "Exhale", because the thorax movement alone is too small to see.

## What changed in v66 (offline and release tests)

- **Release smoke tests**: `tools/e2e_smoke.mjs` runs the main flows in Chromium: the map, the organ sheet, the quiz bonus question, the 3D view, Open sheet by a real tap, the projection lab (open and close), the Sources panel, and the DICOM viewer. Run it before every publish:

  ```bash
  npm i -D playwright && npx playwright install chromium
  node tools/e2e_smoke.mjs http://localhost:8000/            # online checks
  node tools/e2e_smoke.mjs http://localhost:8000/ --offline  # also cuts the network and checks the app again
  ```
  Serve the folder first (`python3 -m http.server 8000`). The script exits with an error if any check fails or the page throws an uncaught error.

- **Fixed regressions found by the tests**: taps on the 3D overlays (Open sheet, the lab's close button) did not register, because the 3D view took the pointer. The PA and AP beam angles were reversed again. Both are fixed, and the test checks the PA angle so it cannot quietly return.
- **Offline**: after one online visit, the app, the map, the DICOM viewer and the 3D model (once opened) work with the network off. Images from Wikimedia are not cached offline, so they will not show unless they were downloaded with `tools/download_images.py`.
- **Not yet covered by the tests**: Firefox, Edge, Android, phone screen sizes, and the old 3D recovery path after a graphics reset.

## What changed in v65 (trust and learning)

- **Sources & review** (menu): explains the educational status, the clinical-review record (`REVIEW` in `data.json`), the model attribution, the image and case licence counts, and links to `ATTRIBUTION.md`. By default it says that no clinical reviewer has signed off the content yet.
- **Review status on every organ**: each organ sheet shows the content status, and says who reviewed it once a reviewer is listed.
- **Feedback link**: set `window.RADIEYE_CONFIG.contactEmail` in `index.html` to show "Report an issue with this organ" on each organ. Without an address, no link is shown.
- **Needs focus**: the progress page lists up to six organs whose quiz accuracy is under 70%, with the number of answers.
- **Visible keyboard focus** on every button, link and input, and the 3D status line is announced to screen readers.

To record a clinical review, add the reviewers and the date to `REVIEW` in `data.json` (`reviewers`, `reviewed_on`), then run `python3 tools/build.py`.

## What changed in v64

- **Muscles, vessels and nerves follow the pose.** They use the same weighted skinning as the skin. Each one takes the weights of its nearest skin vertex, so it moves with the skin over it. In the forward-bend pose the back muscles and vessels now stay under the skin, and in the walk and arm-raise poses most of the clipping is gone. Hand and foot muscles keep their own path, and organs stay rigid.
- **Known remaining issue:** in the arms-up pose some thin vessel strands still show along the side of the torso. This needs more work.
- **Animations** (Poses tab, "Animate"): **Walk** (alternating legs with arm swing), **Raise arms**, and **Breathe**. Breathing is an approximation: the thorax extends by about 2 degrees about 15 times a minute, because the ribs are not separate deformable meshes. Breathe has not been checked visually yet.
- **Redraws are coalesced** to one per animation frame, so dragging a slider no longer triggers a full redraw for every input event.
- **Skin depth offset** (`polygonOffset`) removes the speckling where muscles lie just under the skin.
- **Phones**: the 3D selection bar moves to the top-left corner below 440 px, so it no longer covers the feet. A full layout pass is not done yet.
- **Licences**: `tools/make_attribution.py` writes `ATTRIBUTION.md` from `data.json`, with a flag for every image and case whose licence is not stated in its source text. Nine organs still need a licence check. The attribution is not verified against the original sources in this release.

## What changed in v63

- **Page title fixed.** `index.html` said "RadiEye v47"; it now matches the release.
- **README "Known gaps" rewritten** to match the app: the quiz bank has 100 questions (two per organ) and the ribs are already split, so those old gaps are gone.
- **New release check in `tools/audit_app.py`.** The audit now fails if the page title, the README heading and `sw.js` `CACHE` show different versions, so the title cannot go stale again.
- **Skinned body surface (experimental).** The skin shell now follows the pose instead of hiding: each vertex is blended (up to 4 influences) between the existing joint matrices, with weights from the distance to body segments. Code: `buildBodySkin` / `updateBodySkin` in `index.html`; if it fails, the console shows "Body skin disabled" and the rest of the viewer still works.
- **Bumped `sw.js` `CACHE` to `radieye-v63`.**

## What changed in v62

- **3D viewer keyboard shortcuts & tooltips**: Added `R` (Reset view), `L` (Layers), `P` (Poses), `X` (Imaging), and `H` (Hide/Show tools) shortcuts while the 3D viewer is active, with matching hover tooltips on the toolbar buttons.
- **Updated `tools/audit_app.py`**: Added `PRESET_CATS` validation confirming all **40** categorized pose presets remain intact.
- **Synced `tools/QA_CHECKLIST.md` to v62**: Updated verification items for the 100-question quiz bank, 16 linked cases, 40 pose presets, quick review modal, and keyboard shortcuts.
- **Bumped `sw.js` `CACHE` to `radieye-v62`.**

## What changed in v61

- **Complete ready-made pose library (11 → 40 presets)**: Expanded `PRESETS` inside the 3D **Poses** tab with 29 new clinically and functionally accurate presets covering **Radiology** (9), **Functional / Daily** (16), **Spine & Head** (6), **Upper limb** (3), and **Hands & feet** (6) — including *Chest PA*, *Chest Lateral*, *Shoulder AP (ext rot)*, *Elbow Lateral 90°*, *Wrist PA*, *Hand Oblique 45°*, *Pelvis AP*, *Knee Lateral 25°*, *Ankle Mortise*, *Seated 90/90*, *Lunge*, *Salute*, *Prayer / Namaste*, *Pinch grip*, *Pointing index*, *Jaw open*, *Biceps curl*, *Forearm supinated/pronated*, and *Dorsiflexed ankles*.
- **Category filter chips**: Added a compact filter bar (`All`, `Radiology`, `Functional`, `Spine & Head`, `Upper limb`, `Hands & feet`) with live preset counts right above the pose buttons.
- **Bumped `sw.js` `CACHE` to `radieye-v61`.**

## What changed in v60

- **Sequential organ navigation (`#o-nav`)**: Added **← Previous / Next →** buttons at the top of every organ sheet showing position within the same anatomical system (`X / N`), allowing uninterrupted system-by-system study.
- **Quick 10-question review mode**: Added an interactive random 10-question quiz modal drawn from all 100 organ quiz questions (`q` + `q2`), accessible from the main menu (**Quick review (10 Qs)**) and **My progress** (**Start 10-question review**), with live progress bar, instant explanations, score summary, and **Retry missed**.
- **Desktop keyboard shortcuts**: `/` opens Quick Search, `Esc` closes the quick quiz modal, and `←`/`→` moves to the previous/next organ in the same system when viewing an organ sheet.
- **Color-coded study cards**: Styled **Quick lesson** (teal), **Bonus question (2/2)** (blue), and **Related clinical cases** (amber) for instant visual scanning inside each organ sheet.
- **Bumped `sw.js` `CACHE` to `radieye-v60`.**

## What changed in v59

- **Doubled per-organ quiz bank (50 → 100 questions)**: Added a verified second question (`q2`) with options, answer, and explanation to all 50 organs in `data.json`, displayed as an interactive **Bonus question (2/2)** inside every organ sheet.
- **Cases review tracking & system filter**: Added **Mark as reviewed / Reviewed ✓** persistence (`localStorage`), a live `X/16 reviewed` header counter, and clickable **System filter chips** (`All` + per-system filters) inside **Cases**.
- **Smarter `My progress` dashboard**: Added a **Clinical cases reviewed** progress bar alongside explored organs and a **Needs review (unexplored)** quick-jump chip bar opening up to 12 remaining organs directly; **Reset progress** clears both.
- **Arabic menu labels (`AR_MENU`)**: Added Arabic navigation labels and descriptions activated automatically when `window.RADIEYE_CONFIG.arabicUI` is enabled.
- **Audit check & cache bump**: Added `q`/`q2` completeness validation in `tools/audit_app.py` and bumped `sw.js` `CACHE` to `radieye-v59`.

## What changed in v58

- **Built-in mini-lesson per organ (50/50 offline)**: Added a collapsible **Quick lesson · Modality summary** card inside every organ sheet built directly from each organ's X-ray, CT, MRI, Ultrasound, and Contrast notes.
- **Clinical cases expanded & linked (10 → 16)**: Linked all 10 existing cases to their exact organ IDs and added 6 textbook cases (*Lobar Pneumonia*, *Acute Ischemic Stroke*, *Acute Pancreatitis*, *Urolithiasis*, *Anterior Shoulder Dislocation*, *Distal Radius/Colles Fracture*). Cases now show a clickable **Open organ** button, and organ sheets display a **Related clinical cases** panel.
- **Mobile UX & image decoding**: Added `@media (pointer: coarse)` touch-target sizing (`min-height: 40px–42px`), smooth touch scrolling (`-webkit-overflow-scrolling: touch`), and `decoding="async"` on lazy-loaded radiology images.
- **Audit check & cache bump**: Added `CASES` organ-link validation in `tools/audit_app.py` and bumped `sw.js` `CACHE` to `radieye-v58`.

## What changed in v57

- **XSS hardening (`index.html` & `dicom-viewer.html`)**: Escaped dynamic `innerHTML` values across clinical case search results (`c.modality`, `c.finding`), scan-level labels (`level`), menu items, and DICOM HUD/metadata overlays (`s.meta.modality` and quoted attributes).
- **Enhanced pre-release audit (`tools/audit_app.py`)**: Added checks for `content/feed.json` validity, placeholder `og:url` / relative `og:image`, missing explicit license wording on `IMAGES`, per-organ `yt`/`tg` link coverage, and Radiopaedia reference counts.
- **Updated `tools/QA_CHECKLIST.md` to v57**: Added explicit items for the 9 image entries lacking CC/Public Domain wording, the 5 shared image URLs, and security verification.
- **Bumped `sw.js` `CACHE` to `radieye-v57`.**

## What changed in v56

- **Enhanced organ & system isolation**: Added an **Isolate `<System>`** button inside the 3D selection bar (alongside **Isolate**, **Open sheet**, and **×** clear/reset) so users can isolate either a single organ or all organs belonging to the same anatomical system.
- **Muscle details directly in 3D**: Selecting any of the 13 muscular organs on the 3D model displays a compact preview of its **Layer**, **Action**, and **Innervation** right above the selection bar (full **Origin / Insertion / Action / Innervation** stays in the organ sheet).
- **System & region linking**: Organ sheets now show **`System · Region`** at the top and a clickable **Related organs in `<System>`** chip bar to jump directly between related structures.
- **Double-click interaction**: Double-clicking on the 3D viewer isolates and frames the selected organ (or restores the full body when already isolated).

## What changed in v55

- **Live Feed refresh fix (`sw.js` + `index.html`)**: Fixed the service worker so `./content/feed.json` and `/content/*` now use **network-first** instead of stale cache-first. Added a **Refresh live feed** button inside **Cases** and auto-refresh when new approved cases arrive while viewing **Cases**.
- **Three.js memory management**: Updated `viewer.destroy()` to traverse and dispose mesh geometries, materials, material texture maps, and cached materials in `matCache` before calling `renderer.dispose()`.
- **Verified**: Both GLBs passed `node tools/check_model.mjs` (100% organ node names present); static audit found 0 broken `data-open` layer routes (`['intro', 'map', 'organ', 'section', 'viewer']`) and 100/101 `$()` IDs present (the only absent one is optional `embedded-glb-data` fallback).

## What changed in v54

- **Live approved content feed (`content/feed.json`)**: `index.html` now fetches `./content/feed.json` asynchronously (`cache: "no-store"`) without blocking startup. Only items marked `"status": "approved"` with `https://` URLs are appended to `DATA.CASES` / `ORGAN_YT`; if offline or missing, the app silently falls back to built-in `data.json`.
- **Safe draft fetcher (`tools/fetch_feed.py`)**: Stdlib-only script that pulls draft updates from official APIs (**YouTube Data API v3** for your own playlists and **PubMed E-utilities** for references) into `content/draft_feed.json` for human review before publishing.
- **Weekly workflow stub (`.github/workflows/update_feed.yml`)**: Optional GitHub Action template to refresh drafts automatically every Monday.
- Bumped `sw.js` `CACHE` to `radieye-v54`.

## What changed in v53

- **DICOM Viewer `R/L` & `Note` overlays**: Added an **R/L** orientation marker toggle (reminder: verify patient side against DICOM metadata/protocol) and click-to-place local **Note** labels (kept in memory only, cleared on reset).
- **Automated pre-release audit**: Added `tools/audit_app.py` (checks JSON/inline parity, JS syntax for `index.html` and `dicom-viewer.html`, muscle metadata completeness, and `sw.js` `CORE` file existence) and `tools/QA_CHECKLIST.md`.
- Bumped `sw.js` `CACHE` to `radieye-v53`.

## What changed in v52

- **DICOM Viewer ROI tool**: Added a rectangular **ROI** mode in `dicom-viewer.html` that calculates **Mean, SD, Min, Max (HU/value), and Area (`mm²` or `px`)** directly on loaded uncompressed `.dcm` slices.
- **Structured learning path & review metadata**: Added a **3-week starter study path** and a **Sources & last reviewed (`2026-12-20`)** card in **Topics** documenting reference standards and educational disclaimers.
- Bumped `sw.js` `CACHE` to `radieye-v52`.

## What changed in v51

- **Local DICOM Viewer (`dicom-viewer.html`)**: Added a zero-dependency, 100% browser-local DICOM Part 10 viewer linked from the main menu (**DICOM Viewer (local)**) and cached in `sw.js`.
  - Features: drag-and-drop single or multi-slice `.dcm` loading, **Anonymized mode ON by default**, live **WW/WL sliders + CT presets** (Soft tissue, Lung, Bone, Brain), live **HU / pixel value readout**, **distance measurement** (using `Pixel Spacing` when available), **Invert**, **Slice slider & Cine playback**.
  - Privacy: files are never uploaded to a server or stored in `localStorage`/Firebase.
  - Honest limitation: supports uncompressed **Explicit VR Little Endian** and **Implicit VR Little Endian** only. Compressed transfer syntaxes (JPEG, JPEG2000, RLE) show a clear message and require an external codec. Educational use only; not for clinical diagnosis.

## What changed in v50

- **Image ↔ 3D sync (`Locate in 3D`)**: Every organ image card now includes a **Locate in 3D** button that opens the 3D viewer, switches to the matching modality (`X-ray`/`CT`/`MRI`/`US`), and moves the axial section cut plane to the organ's level.
- **Interactive physiology labs**: Added three live slider simulators inside **Physiology** — **Gas exchange & ventilation** (`RR` & `FiO₂`), **Renal filtration & clearance** (serum creatinine trend), and **Thermoregulation** (core temperature responses).
- **Positioning quiz bank**: Added a dedicated **Practice all 15 projection questions** section inside **Imaging positions** with live score tracking and explanations.

## What changed in v49

- **WebGL resilience**: Added `webglcontextlost` and `webglcontextrestored` handling inside the 3D viewer (`pixelRatio` already capped at `1.5`).
- **Muscle anatomy details (13/13 muscles)**: Added structured `layer` (superficial/deep), `origin`, `insertion`, `action`, and `innervation` fields to every muscular organ in `data.json` and displayed them in the organ detail sheet.
- **Projection Lab upgrade (15/15 views)**: Added `collimation` guidance, illustrative adult `exposure` starting guidelines (with local-protocol reminder), and an interactive **Quick check** mini-quiz inside the `See X-ray` panel.
- **Privacy & upload safety**: Added a **Privacy & data** dialog in the main menu (no patient data notice, local-storage explanation, one-click delete of local data) and a `512 KB` file-size guard on pose JSON imports.

## What changed in v48

- **Projection Lab (`See X-ray`)**: Every one of the 15 positioning cards in **Imaging positions** now has a **See X-ray** button next to **Show pose in 3D**. It applies the same pose and patient orientation, switches the viewer to X-ray mode, aligns the camera to the projection's beam direction (PA, AP, lateral, or oblique), and opens a compact **Projection Lab** panel showing the projection specs and quality criteria beside the image.
- **Organ lesson links template**: Added `tools/organ_links_template.json` listing all 50 organs (`youtube` pre-filled for `brain`, `telegram` ready to fill in).
- **Honest README & clean package**: Corrected the image wording to note 51 entries across 45 unique Wikimedia Commons URLs (not visually verified here), bumped `sw.js` `CACHE` to `radieye-v48`, and removed `__pycache__` from the release zip.
- **Note on local release steps**: Run `tools/optimize_models.sh` and `tools/download_images.py --rewrite` on a machine with internet access, then bump `CACHE` in `sw.js`. Visual 3D overlap (skin/eyes/thyroid) should also be checked in a browser before publishing.

## What changed in v47.1–v47.9

- **50/50 organ image coverage (51 entries, 45 unique Wikimedia Commons URLs)**: expanded `IMAGES` from 21 to 51 entries (`X-ray`: 17, `MRI`: 14, `US`: 9, `CT`: 7, `Contrast`: 4). Live links and image licenses have not been visually verified here — review them when running `tools/download_images.py`.
- **Contrast tab enabled**: updated `MOD_OF_KEY.cn_en` from `null` to `"Contrast"` in `index.html`.
- **Bug fixes**: corrected `lumbar_spine` X-ray `yMin`/`yMax` (`0.42..0.56` -> `184..236`), fixed anatomically mislabeled limb regions in `REG` (`Upper limb` / `Lower limb`), removed the stale merged-mesh note from `hand_bones.sum_en`, and added `Space` key activation on SVG map organs.
- **PWA & security hardening**: added `./icons/icon-maskable-512.png` to `sw.js` `CORE`, enforced non-negative `resetAt`/`updatedAt` in `firestore.rules`, and updated the `og:image`/`og:url` comment in `index.html`.
- **Release scripts in `tools/`**:
  - `bash tools/optimize_models.sh` — compresses both GLBs with `gltfpack` (`-si 0.5 -cc -kn`) and verifies node names with `tools/check_model.mjs`.
  - `python3 tools/set_site_url.py https://YOUR-DOMAIN/` — sets absolute `og:url` and `og:image` in `index.html` for WhatsApp/Telegram link previews.
  - `python3 tools/download_images.py --rewrite` — downloads Wikimedia Commons images into `images/` for fully offline first loads (run on a machine with internet access, then check licences and bump `CACHE` in `sw.js`).

## What changed in v47

- **Modality tabs are honest.** In an organ sheet, X-ray, CT, MRI and Ultrasound now show only pictures of that modality. If there is none, a note says so instead of showing a different scan under the wrong name. Each picture caption starts with its modality. The Contrast tab has no pictures yet. (The images in `data.json` use the keys `yMin`/`yMax` and `modality`; the scan-level image strip read old keys and never showed anything, and now works.)
- **The map opens coloured by system** with a legend, and "Colour by system" is the first choice in the Scan level row, before X-ray, CT, MRI and Ultrasound. The two pills at the top no longer overlap on narrow phones.
- **The menu button is a real menu** listing all six sections with one line each: Imaging positions, Physiology, Topics, Cases, My progress, 3D anatomy.
- **First load is about 1.7 MB instead of 9.3 MB.** The first screen no longer loads the 3D body; the viewer fetches the model when it is opened. After "Enter workspace", on a fast connection with data saver off, the male model is fetched quietly in the background.
- **Pictures keep working offline once seen.** The service worker keeps up to 60 Wikimedia pictures the user has opened. A picture that cannot load shows a short message instead of a broken icon.
- **Home-screen icons and link previews.** `icons/` holds the PWA icons (also listed in the manifest) and `og-image.png`. For WhatsApp and Telegram previews the image address must be absolute: replace `./icons/og-image.png` in the `og:image` tag of `index.html` with the full https address of the site.

Not done: `gltfpack` (the tool was not available here, so the models are still about 16 MB together), local copies of the pictures (needs a connection to download them, and each licence should be checked), and Arabic content.

## What changed in v46

- **Finger spread**: each finger has a spread slider (index, ring and little: positive moves away from the middle finger; middle: sideways, positive toward the thumb). The thumb has **palmar abduction** (away from the palm). Preset: Spread fingers.
- **PA Oblique Hand now has its "Show pose in 3D" button** (elbow bent, forearm pronated about 40°, fingers slightly separated). All 15 positioning topics now have a 3D pose button.
- **Positioning poses use the new motions**: PA Wrist (forearm pronated, fingers slightly flexed), AP Pelvis (both legs rotated 15° inward), AP Knee (slight inward rotation).
- **Wrist movement follows the hand's own palm direction.** The female hand rests with the palm facing inward, so flexion used to move it the wrong way. Flexion and radial/ulnar deviation now use the measured palm frame, and the wrist axis is the proximal edge of the carpal bones, so the hand stays joined to the forearm when it bends. Male movement is unchanged in direction.
- **Wrist deviation slider**: the label and normal range were reversed. Positive is now radial deviation (toward the thumb), range -35 (ulnar) to +25 (radial).

Still not included: toe spread, a true thumb opposition path, and separate radius/ulna motion. Ranges for the finger and thumb sliders still need a physiotherapist's review.

## What changed in v45

- **Every finger and toe now moves.** The hand and foot meshes already hold each bone as its own piece (27 per hand, 28 to 29 per foot), so no new model was needed. Each piece is identified and split at load time (`LIMB_SPLIT` in `index.html`; a mesh whose vertex count does not match is left alone). Tapping a phalanx now names it, for example "Index finger, proximal phalanx (left)".
- **New sliders** in the Poses tab: Right fingers, Left fingers, Right toes, Left toes. Each digit has its own joints: MCP/PIP/DIP (thumb: CMC/MCP/IP), and for toes MTP/PIP/DIP (big toe: MTP/IP). Positive is flexion (toward the palm or sole). Mirror, saved poses and the pose export work with the new keys. Two new presets: Fists and Curled toes.
- **Hand and foot soft tissue** follows the bones: each vertex blends between its two nearest bone groups, so tendons bend with the digits instead of staying behind.
- **Lower teeth** now move with the jaw. Before, they stayed with the head when the jaw opened.
- Already in v43/v44 and unchanged: shoulder and hip rotation, forearm pronation/supination, wrist deviation, ankle inversion/eversion, separate thoracic spine, jaw opening.

Limits to know about: finger spread (abduction) is not included yet. The thumb flexes across the palm about one fixed axis, which is a simplification of the real saddle joint. Forearm pronation turns the whole forearm and hand together, because radius and ulna are one mesh in the model's forearm group. The joint ranges shown next to the new sliders are textbook-style approximations and should be checked by a physiotherapist before teaching use.

## What changed in v44

- **Skin no longer shows the layers under it.** The skin shell is pushed out 8 mm along its normals when it is drawn, so the thyroid, neck muscles, sternum tip and eyes stay hidden behind it.
- **Thyroid** is now true size (each lobe about 5 x 2 x 2 cm, in metres like the rest of the model) and is placed from the skin depth measured on the model, so its front face stays at least 11 mm behind the skin. It is still a schematic and needs checking against an atlas.
- **Ribs isolation fixed.** "Show in 3D" on Ribs & Sternum used to show only the sternum and cartilage stumps, because the list of parts was copied before the model finished loading and the 24 split ribs were added after. The list is now read again each time the view updates, and the camera re-frames when the model arrives.
- **Phones**: the tab row (Layers, Poses, Imaging, Review due, Search, Progress, Hide tools) can now scroll sideways, and every scrollable chip row fades at the right edge while more chips are hidden. The "Drag to rotate" hint is a small pill that fades after the first touch and hides while the selection bar is open. The body is framed with a little margin at the feet.
- **firestore.rules** now accepts only a `progress` map with the known fields, correct types and a cap on how many entries each field can hold. Test it in the Firebase Rules Playground before publishing.
- The X-ray note in the Imaging tab already says that X-ray is a projection and CT, MRI and ultrasound are symbolic. Older screenshots showed the previous wording; the screenshots in this folder were retaken.

## What changed in v43

- **X-ray view** is now a projection estimated from tissue thickness (bones bright, lungs dark). It is computed on demand, so it does not run every frame. It needs WebGL2 with float render targets; otherwise the view falls back to the old colour overlay. Cut planes are not applied in this view. CT, MRI and ultrasound are still symbolic colour overlays.
- **Tapping a structure in 3D** now names the real part (for example "Thyroid Gland" or "Lung R"). Before, every tap named the category group.
- **Ribs** are split into 24 separate labelled ribs (Rib 1 to Rib 12, left and right), grouped under "Ribs & sternum".
- **Thyroid gland** is added. The model file has no thyroid, so this is a simple two-lobe schematic placed from the trachea. Its shape and position need checking against a real atlas before you rely on it for teaching.
- **Framing**: the full body fits the frame, and an isolated part is zoomed to fill it.
- **Map**: larger shapes are drawn first, so small organs such as the heart stay tappable.
- **Phones**: the pixel ratio is capped at 1.5 to reduce GPU load.

## How the model files are built

`models/v86/` holds the body as six layer files per gender, plus a plain skin. They are produced from the original single-file models with `tools/build_layers.mjs`, which needs Node and three packages:

```bash
npm i @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions meshoptimizer
node tools/build_layers.mjs --src <folder with anatomy-male.glb and anatomy-female.glb> --out models/v86
```

For each layer it keeps that layer's node and drops the rest, welds, simplifies with `simplify({ ratio, error, lockBorder: true })` using the per-layer values at the top of the script, quantizes (14-bit positions, 10-bit normals) and re-encodes with meshopt. `hand_l`, `hand_r`, `foot_l`, `foot_r`, `teeth`, `ribs_l` and `ribs_r` are copied back from the source untouched: the viewer splits those at load time and matches them by vertex count (`LIMB_SPLIT` in `index.html`), so their geometry must not change.

After any rebuild, check two things:

1. `node tools/check_model.mjs models/v86/male-skin.glb` still reports every organ name the viewer uses (run it per layer; a name lives in exactly one layer).
2. The counts in `models/v86/build-report.json` still match `LIMB_SPLIT` for the hands, feet and teeth.

Thin structures such as vessels and nerves lose the most detail under simplification, so look at those layers before shipping a rebuild.

## Editing content

```bash
# 1. edit data.json
# 2. rebuild the inline copy
python3 tools/build.py
# 3. bump CACHE in sw.js so returning visitors get the update
```

## Settings

At the top of the data script in `index.html`, `window.RADIEYE_CONFIG` holds two switches:

- `arabicUI`: the Arabic interface is paused (`false`). The Arabic names of the organs are still in the data. Set this to `true` to bring back the EN/عربي toggle. The Arabic text for the rest of the interface is not complete yet.
- `firebase`: `null` keeps progress on each device. Paste a Firebase config object here to turn on sign-in and cloud sync (below).

## Firebase setup (optional, cloud progress)

1. Firebase console, project `radieye-anatomy`:
   - Authentication > Sign-in method > enable **Email/Password**.
   - Authentication > Settings > Authorized domains: add the domain where the site is hosted. `localhost` is already allowed.
   - Firestore Database: create the database if it does not exist.
2. Firestore > Rules: paste the contents of `firestore.rules` and publish.
3. Project settings > Your apps > Web app: copy the `firebaseConfig` object into `window.RADIEYE_CONFIG.firebase` in `index.html`, then run `python3 tools/build.py`. The config values are public identifiers, not secrets. Security comes from the rules.
4. Open **Progress** in the 3D workspace and create an account.

How sync works: progress is always saved on the device first. When you sign in, this device's progress is merged with the account. After that, changes sync about 1.5 seconds after you make them, and the app syncs again when you return to the tab. Each device pulls and merges before it writes, so progress from another device is not overwritten. A reset on one device clears visits on all devices. A deleted pose stays deleted.

Signing out keeps the progress on that device. On a shared computer, sign out and clear the site data when you are done.

## Offline

The first visit caches the app, the Three.js files and each model you open. The models are not cached before you first open them, so the 3D view needs one online visit per model. Cloud sync needs a connection and retries on the next change.

## Attribution

- 3D models: Open Anatomy 3D; adapted from BodyParts3D (DBCLS), Human Reference Atlas (HuBMAP), and MakeHuman. BodyParts3D's licence page (LSDB Archive, last updated 2025-02-27) states CC BY 4.0; an LSDB notice dated 2026-11-26 says some OBJ files still carry an old CC BY-SA 2.1 JP header comment and that the current licence is CC BY 4.0. Which BodyParts3D files this model was built from has not been verified, so the owner has to confirm it before relying on the licence. Attribution wording for CC BY 4.0: "BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International".
- Medical images: Wikimedia Commons (CC0 / Public Domain / CC BY-SA; the license and source are shown under each image). Radiopaedia links open the original cases; they are not copied.
- Three.js r160: MIT license.

## Known gaps

- Several organs still share one picture (the chest radiograph for lungs, heart and ribs; one CT for liver and kidneys; one MRI for trapezius and back muscles; one MRI for deltoid and rotator cuff). Femur uses a knee radiograph. Each should get its own image.
- 9 images have no explicit licence wording in `IMAGES` and must be checked before publishing: liver, kidneys, knee_leg, femur, lumbar_spine, aorta, stomach, trapezius, back_muscles. The aorta image credits Radiopaedia, so confirm its licence in particular.
- Only 2 of 50 organs have linked Radiopaedia cases.
- Per-organ YouTube and Telegram links are 0/50: the links still go to the channels, not to each organ's lesson (`yt` and `tg` fields in `data.json`).
- Link previews use the live URL `https://mousakarem14-cpu.github.io/radieye/`. If the site moves, run `python3 tools/set_site_url.py https://NEW-DOMAIN/` and update `sitemap.xml`, `robots.txt` and `SITE_URL` in `index.html`.
- The model licence is unverified for this particular file: confirm which BodyParts3D release the GLB came from (see Attribution).
- `tools/e2e_transitions.mjs` still fails one check on both v79 and v80: it clicks the `Section cut on · clear` pill, which the selection bar covers at 390 px, so the forced click lands on the bar. The clear action itself works.
- The two GLB models are about 16 MB together and are not compressed (`tools/optimize_models.sh` needs `gltfpack` and a connection).
- Posing is a rigid-joint preview, not a skinned rig: skin is hidden during posing.
- Only the rib cage is split into separate bones. Cervical, thoracic and lumbar vertebrae are still whole regions.
- Physiology ranges are standard reference values. Source citations are not shown yet.
- The thyroid is a schematic. It is not from an anatomical atlas.
- Arabic content is not done (organ names only).
