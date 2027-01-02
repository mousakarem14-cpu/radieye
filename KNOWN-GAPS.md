# RadiEye known gaps

Written against the code state at commit eae7b8f; this sheet is the commit immediately after it.
Every line below is checkable against that state, and the command or file that proves the claim
follows it. Anything this sheet could not check is named as unverified instead of being softened.

Re-check the whole sheet with:

    python3 tools/content_gate.py --data data.json --app app.html          # rules R1 to R10
    python3 tools/content_gate.py --data data.json --app app.html --publish # adds R11
    python3 tools/visual_capture.py http://127.0.0.1:8000/                  # 20 screens, 4 widths
                                                                            # baselines exist at 390x844 and 1440x900
    python3 tools/visual-diff.py                                            # against the local baselines

## 1. Verified working

- The preview serves the site. `https://mousakarem14-cpu.github.io/radieye-preview/` is built from
  `mousakarem14-cpu/radieye-preview` main, which carries the code state this sheet describes
  (commit eae7b8f) plus this sheet itself.
- All twenty captured screens pass a per-screen contract at 390x844 and at 1440x900: each one
  declares the page it must end on, a string its visible text must contain, and whether it is an
  app screen or a landing screen. App screens fail if the landing splash `#wenter` is visible or
  the app shell is down; landing screens fail if the shell is up. `tools/visual_capture.py`.
  05-poses passes that contract like the rest; its pixel diff is the thing excluded, as section 4
  explains.
- The content gate passes rules R1 to R10: `GATE PASSED`.
- 153 `alt` attributes exist in the DATA blob and in both JSON sources, and the gate's R5 rule
  proves the three copies agree. They are written from each image's public caption, so no hidden
  text can reach them. `python3 tools/content_gate.py --data data.json --app app.html`.
- `app.html#tool=poses` lands on the viewer with the Poses tab open, and the tools list still has
  seven rows with no Poses row in it. Checked in a headless browser: `window.__tool` is "poses",
  `data-poses` is "1", the pressed tab is "Poses".
- The report panel sends nothing. `js/backend-config.js` has `url: ""` and `key: ""`, so the panel
  offers "open as a GitHub issue" and "copy" only.
- Day and night both render, and capture frames are reproducible because the theme is pinned in
  the harness rather than taken from the clock (`tools/visual_capture.py`, `settle()` and the
  `radieye_theme` init script).

## 2. Blockers

- **The live site is a different, older build.** `https://mousakarem14-cpu.github.io/radieye/` is
  served from `mousakarem14-cpu/radieye` at commit c51cd76, version v371, last modified
  2026-12-31 16:05 GMT. This sheet describes the preview instead, and the two have not been the
  same since 31 December. What a visitor on live does not get: the Arabic interface work (the
  app's own short strings and controls, `js/ar-dicts.js`; live's app.html carries 1,275 characters
  against 26,233 here, and section 5 says what stays English in both builds), the clinical case
  set (21 cases and 98 images on live against 45 and 108 here), the design-system work in this
  sheet, and the alt text (0 alt fields in live's DATA against 153 here). Nothing has been pushed
  to live since 31 December, and the gap widens with every preview commit.
- **The publish gate refuses 31 clinical tiers.** With `--publish`, R11 lists 31 fields whose
  clinical tier is still "proposed" with no expert decision: 13 in ORGANS, 11 in CASES, 3 in EX,
  3 in TOPICS, 1 in ERR_CASES. Nothing can be published as clinically reviewed until those are
  decided. Re-check with the `--publish` command above.
- **Low impact, open: two night palettes disagree, and this repo cannot date them.** `css/00-tokens.css` carries the
  `--c-*` names with night values `#0b1016` background, `#131c26` surface, `#7fc9dc` accent.
  `css/02-theme.css` paints the app with `#04080a`, `#070e12`, `#3fae9f`. Four of the `--c-*`
  names are in use (background 51 places, accent 52, accent-deep 31, surface 19). The token file
  calls its block "Approved v1 Design System Tokens"; the theme file says "v107". That is the
  only dating evidence in this repo, and this repo cannot settle it: its first commit (a27a437)
  imported both files whole on 2026-01-01. Pointing the tokens at the theme would move the app
  away from the values labelled approved; pointing the theme at the tokens would change
  `--bg` (27 uses), `--acc` (164), `--mut` (169) and `--line` (186). Direction undecided, code
  left as it is.
- **The rig's own timings are unverified here.** The draft's numbers for 820, 1024 and 1440 and
  its 1.3% squat variance cannot be checked from this tree. What was measured on this machine is
  only time until the loading status hides, one run per width: 0.72s at 820x1180, 0.38s at
  1024x768, 0.41s at 1440x900. That is not a model load time and should not be quoted as one.

## 3. Operations and backend

- The report path is inert by design until configured: `js/backend-config.js` holds empty `url`
  and `key`, and its own comment says the site runs exactly as it does today while they are empty.
- `supabase/migrations/0001_backend.sql`: the `reports` table has RLS enabled, no policy, and
  `revoke all ... from anon, authenticated`, so nothing but the service role can read or write it.
  `progress` has four policies, all `to authenticated`, all scoped `user_id = (select auth.uid())`.
  `ping()` is granted to anon.
- No mail key is present anywhere in the tree. The inbox address and the Resend key belong to the
  edge function and are not in this repo.
- The deploy token cannot carry workflows: `.github/` exists in the working tree but has zero
  tracked files, and every preview push holds it out.
- Service worker caches: `radieye-home-0f21b46f3a`, `radieye-models-v2`, `radieye-img-v1`. A
  content change that does not touch those strings can be served stale to a returning visitor.

## 4. Design and rig

- **The default theme changed, and a visitor will notice.** The live build lands in day mode. This
  build picks the theme from the clock when the reader has not chosen one, day between 07:00 and
  19:00 and night otherwise, so a student opening the site in the evening gets a dark site where
  they got a light one before. That is a change to what visitors see, not only a harness
  behaviour, and it went out with the 2027-01-02 deploy.

- The type scale is applied where it was decided, and stops there. 13.5px went to 14, 9.5px to 10,
  15.5px to 16, 17px to 16, 26px to 24. Three values are named exceptions rather than snapped:
  `--fs-micro` 9px for badges, credit lines, disclaimers and icon captions; `--fs-reading` 15px for
  the app's base reading size, deliberately outside the scale until the base is decided;
  `--fs-display` 30px for the logo mark and the intro headline, because the scale has no step above
  24. The scale's own `--fs-base: 14px` step has no consumers.
- **Half pixels are not all gone.** The half-pixel values that were snapped were the three named
  for the job (13.5, 9.5, 15.5); 17px and 26px were whole numbers that were snapped too. The tree still carries 48 more: 10.5px in 12 places, 11.5px in 16, 12.5px in
  15, 14.5px in 2, 12.8px in 2 and 7.5px in 1. They are the same kind of drift as the ones that
  were fixed, mostly inline styles inside app.html, index.html and content-hub.html, and they were
  left alone because the snapping stopped there by decision rather than by finishing the file.
- Off-grid spacing is named, not chased. These stay as they are, with the reason each one is
  honest rather than drift:
    1px (9 declarations), 3px (17), 5px (12), 7px (20): sub-grid optical adjustments, mostly a
      hairline or a nudge under a border, where 2px steps cannot land.
    55px (1 declaration, two values): the focus ring's negative margin in `#re-focus-ring`, derived
      from the ring's own size.
    7px type (`.olabel`, 2): the organ label drawn on the 3D model, smaller than `--fs-micro` on
      purpose.
    34px and 58px (`#hero h1` at two breakpoints), 38px (`.intro-copy h1`), 28px (`.tp-title`,
      `#sheet3 h2`), 22px and 25px (`.bs-name`, panel title): display and heading sizes above the
      scale's 24px ceiling, drawn that way.
  These are drift and are named as such rather than fixed: 13px spacing (14 declarations, between
  the 12 and 14 steps), 17px spacing (2), 19px and 23px (the hero blend margins), and the type
  sizes 18px (6), 19px (4) and 21px (1), each one pixel off a step.
- The track chooser's card padding is `css/tracks.css`, two lines: `.tp-panel` `padding: 24px` (was
  22px) and `.tp-card` `padding: 20px` (was 18px), both all sides, which is why the modal reflowed
  at 390 on 02-home, 19-day-mode and 20-arabic.
- **What the model can and cannot show.** The shipped skeleton is already split one mesh per bone:
  `models/v86/male-skeleton.glb` has 29 nodes and 28 meshes, including femur_l, lower_leg_l,
  patella_l, humerus_l, forearm_l, hand_l, foot_l, pelvis, clavicle_l, scapula_l, ribs_l,
  spine_cervical, spine_thoracic, spine_lumbar, skull, mandible and teeth, with the right-hand
  twins. A knee break is femur_l against lower_leg_l and patella_l and an elbow break is humerus_l
  against forearm_l, done by node visibility or transform rather than by cutting geometry.
  The model can break a bone. It cannot tear a muscle or a tendon, because those meshes do not
  exist: the muscles are grouped by region (upper_arm_muscles_l, forearm_muscles_l, calf_l and so
  on) with no per-belly geometry, and a search of every node and mesh name in all 17 GLBs for
  tendon, aponeurosis and retinaculum returns nothing. The ported rig's split (`js/rig.js:162`,
  mirrored at `app.html:2347`) covers hands, feet and teeth only, and its API exposes those pieces
  by name and box, not per-bone movement.
- **Load cost on mobile data.** Measured on `app.html#tool=viewer` with a cold cache, emulating
  1.6 Mbps down, 750 kbps up and 150 ms round trip at 390x844 (one run, not an average): DOM load
  10.2 s, body on screen at 26.2 s, all six default layers in at 52.5 s (skin 25.5, skeleton 29.4, mandible 32.2, spine 38.7,
  teeth 43.4, muscles 52.5), 9.89 MB transferred. Opening a pose tool on that page adds 2.0 s and
  no download. This is the first hard number on that cost and it is named, not being optimised.
- **The lazy pose rig is unverified.** `js/rig.js` (67 KB) is imported only when a pose tool asks
  for it, which is the design, but it was not possible to confirm it stays unfetched for a reader
  who never poses. Three attempts to boot `index.html` in a headless browser at Fast 3G ended with
  no canvas, `window.RadieEye3D` undefined and 0.71 MB transferred after 58 s, with #wenter
  clicked and with a track card chosen. `vendor/three/` is present, so this is not a missing file.
  A headless browser failing to start a page is not evidence about the page, so the lazy load is
  recorded as unverified rather than measured around.
- Visual baselines are 20 screens at 390x844 and 20 at 1440x900, kept on disk only
  (`tools/visual-baselines/` is gitignored in full, so they are not in the repo or on Pages).
- **Every visual-regression result before commit 304f892 covered thirteen real screens and seven
  that were the landing page under seven different names** (04-layers, 06-physio, 07-topics,
  08-cases-list, 09-case-open, 10-quiz, 18-joint-strip). Green runs before that commit were
  weaker evidence than they looked.
- 05-poses screenshots a live 3D canvas and is not a stable frame: the same build read 10.088% and
  0.021% against the same baseline in two consecutive runs. It is excluded from pass or fail.

## 5. Content and licences

- DATA holds 50 organs, 45 clinical cases, 108 images, 6 error cases and 4 imaging modalities,
  schema version 2. `python3 -c` over the DATA line of `app.html`, or `data.json`, gives the same
  counts.
- `ATTRIBUTION.md` carries 146 table rows of sources, licences and use.
- Content statuses across `content/*.json`: 286 `clean`, 96 `editorially_checked`, and 6 that are
  neither (2 `educational-draft-for-review`, 2 `needs a rewrite`, 1 `draft-for-review`, 1
  `structure only`).
- Arabic covers the site's own short labels and interface strings (`js/ar-dicts.js`), not authored
  content. Article titles and bodies, case titles and narratives, organ descriptions and image
  credits stay English with their own bilingual fields where they exist.
- Open content items carried from earlier reports: `img/organs/47_Epicondylitis_in_MRI.webp`
  carries a burned-in "BAGH Lesion" label that the caption does not mention, and the deltoid organ
  card still uses two images of the wrong subject pending a replacement.

## 6. Code and tooling

- 29 npm scripts, 19 check scripts under `tools/`. `npm test` runs `check:static`, which chains the
  syntax, app, content, sources and per-module checks. `tools/content_gate.py` is the deploy gate
  and is not part of `npm test`.
- `tools/plan_check.py` does not exist in this tree.
- innerHTML: 160 occurrences in `app.html`, 41 `.innerHTML =` assignments in `js/*.js`. Escape
  helpers: 17 definitions across `js/` and the HTML pages. `$` helpers: 5 definitions. The draft's
  figures of 46, 14 and 10 could not be reproduced by any counting method tried here.
- `.gitignore` contains one line, `tools/visual-baselines/`, so the whole baseline folder is
  ignored rather than just the `current/` run.
- No `.github/workflows` file is tracked, so CI does not run from this repo.
