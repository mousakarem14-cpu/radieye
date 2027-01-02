# Visual baseline (v395)

## What it is
24 frames: 12 screens at 390x844 (dpr 2) and 1440x900 (dpr 1), in `tools/visual-baselines/<viewport>/`.
Made by `tools/visual_capture.py` (Playwright, Python). Compared by `tools/visual-diff.py`, which reports the share of pixels that changed per frame and fails any frame over the threshold (0.5%).

Commands:
- `npm run visual:update`: write the baselines (run against a local server on port 8000).
- `npm run test:visual`: capture into `current/` and diff.

## What was wrong with the old harness (tools/visual-regression.mjs)
- It needed `/usr/bin/google-chrome`, which is not installed here, and drove Chrome raw.
- Its 1440 baselines were **entirely white**, and the comparison reported 0.000% difference between blank frames. A blank capture compared with a blank baseline looks green.
- Six pose frames were saved with "chip not found": they captured the wrong state. The pose chips are in `#presets` in `app.html`, which the harness never opens.
- Its quiz frame changed between runs (the quiz shuffles with Math.random).

The new capture fixes each of these:
- it refuses any frame more than 90% white (none was written);
- it seeds Math.random, so the quiz frame is the same each run;
- it does not save a frame it cannot reach (the pose frames are removed until their route is set);
- it uses the Playwright browser that is already installed.

## Checks on the new harness
- Two captures, compared with the baselines: 24/24 frames within 0.5%. Frame `07-learn` at 390 measured 0.49% on one run, close to the threshold: the learn screen has some motion. Watch it.
- A deliberate change (a red block painted on one frame): that frame measured 16.7% and the diff exited with status 1.

## Not covered yet
- Pose frames (the `#presets` route in `app.html`; needs the route opened, not the index page).
- Tablet and small desktop widths (820x1180, 1024x768). Needed before the breakpoint step of the design proposal.
- Motion: the 3D plate rotates on its own; frames are taken while it is still.
- Arabic layout and the day theme (only the default night/EN look is captured).
- Real devices (Android, iOS).

## Design steps that use this baseline
Each design step must keep these 24 frames within 0.5%, or show the change and get it approved (see `docs/DESIGN-SYSTEM-PROPOSAL.md`). Step 1 (merge identical colour spellings, 41 replacements) changed nothing.

## v396 audit fix (2027-01-01)
- A SHA-256 check of the v395 baselines found only **5 unique PNGs out of 12** per viewport (7 identical frames at 1440×900, 6 identical frames at 390×844) because the old `index.html` script used stale `app.html` selectors (`#vdock`, `#tabbar`, `#open-menu`).
- `tools/visual_capture.py` now uses real `index.html` routes (`#mb`, `window.open_(k)`, `app.html#tool=poses`, `dicom-viewer.html`, `pro-lab.html`), fails loudly on missing selectors, enforces **SHA-256 uniqueness** per viewport, and covers **4 viewports** (`390x844`, `820x1180`, `1024x768`, `1440x900`).
- Re-run `npm run visual:update` in an environment with Playwright installed to regenerate all 48 unique baseline frames before executing design migration steps 2–6.
