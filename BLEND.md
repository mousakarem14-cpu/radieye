# 3D → X-ray blend (v99x, side branch)

An experimental copy of RadiEye v99 with one added idea: on the Imaging tab, with a projection
applied, one slider fades the picture between the 3D model and the thickness estimate of the same
region.

This directory is a copy. Nothing here is pushed anywhere, and the main working tree is not touched.

## What was added

Only `index.html` changed. Three pieces:

1. **Markup** — a `#blend-block` inside `#tab-img`, directly under the projection block: a range
   input `#blend-r` (0 = 3D model, 100 = X-ray), a readout, a plain statement that the two sides are
   not the same kind of image, and a state line that says why the slider is unavailable when it is.
2. **Render** — `renderXR()` now takes an options object: the accumulation signature (so the
   expensive passes are skipped when nothing moved), the weight the composite is drawn at
   (`uAlpha`), and whether the picture under the plate must be kept. `drawFrame()` routes to
   `drawBlend()` while the slider is between the ends. `XR_OUT_FS` gained `uAlpha`, and the composite
   quad is now `transparent: true` so it is blended at that weight instead of written over the
   canvas. At `uAlpha = 1` the shader output is the v99 plate exactly.
3. **Panel wiring** — the slider, its readout, `aria-valuetext`, the two end labels as tap targets,
   and `syncBlendUI()`, which enables the slider only when the viewer reports `blendState() === "ok"`
   (a plate exists, the modality is X-ray, the device can compute the estimate).

New viewer API: `setBlend(v, instant)`, `getBlend()`, `blendState()`.

## Why the two sides stay in register

There is one camera and one plate. The model is drawn through `camera` in the plate's viewport and
aspect; the estimate is drawn through `xr.outScene` in that same viewport from that same camera. The
crossfade therefore does not align two pictures — it draws both where they already are and weights
them. What lands on the canvas is `(1 - t) * model + t * film`, measured to be the arithmetic mean of
the two ends (mean channel difference under 0.2 of 255, max 2, against a two-run v99 baseline whose
own run-to-run difference is larger).

## Density probe

A second idea, in the same copy. A chip on the Imaging tab arms a tap on the plate. The tap is
hit-tested against the plate rect in canvas pixels first, so a tap beside the plate is refused with a
sentence rather than turned into a ray. The ray is cast through the same camera the estimate is drawn
from, and the structures it actually crosses are listed nearest first with their thickness (model
units, front-to-back spans from the same pass the thickness estimate integrates), their mu from the
same four density groups the accumulation uses, and their share of the total attenuation. The shares
are rounded with a largest-remainder pass so the column adds to 100.0 exactly. A structure with no
entry in `STRUCTURES` keeps its mesh name and is marked "(no category in the model)" instead of being
dropped. The panel also reports the film value at that point, computed with the same window the
composite shader uses.

Each thickness carries a small bar against the thickest structure on that same ray, so a bare 0.044
reads as a third of 0.107 instead of as a number with no scale. The panel scrolls to a block boundary
when the probe is used, so the honesty line above it is never left half cut at the panel's top edge.

## Effects and motion

The slider is never disabled by reduced motion or by the Effects & motion switch. Those only remove
the ease: a jump of more than an eighth of the track (a tap on the track, an end label, a key press)
glides for about a quarter of a second when effects are on, and lands instantly when they are off or
the device asks for reduced motion. A drag always sets the picture directly. The mid-point crossing
gives a light haptic tick, through the same switch.

## What was deliberately not changed

- `DATA.EX`, `PROJECTIONS`, `EX_BEAM`, `EX_POSE`, `PROJ_PLATE`, `PROJ_WINDOW`: untouched.
- The plate geometry (`plateRect`), the thickness accumulation (`XR_GROUPS`, `xrDepth`, `XR_ACC_FS`)
  and the display window: untouched.
- The 3D path: the blend's 3D end is the same `renderer.render(scene, camera)` call the 3D view uses.
- The slider starts at the X-ray end, so picking a projection draws what v99 draws.

## Known limits

- The 3D end is the model in the palette of the current modality (X-ray palette when a projection is
  applied: white bone, dim soft tissue). It is a shaded model, not a colour one.
- The mix is arithmetic in display space, not a linear-light composite.
- The patella reads as a dark disc in the AP knee film. That is the thickness pass as v99 computes it,
  not the blend: it is there with the slider at the X-ray end.
- The probe's tap-outside-the-plate message and its uncategorised row are implemented but were not
  produced by the two points that were checked, so they are unverified on screen. Only the English
  rendering of the names was checked.
- `sw.js` still says `CACHE = "radieye-v99"`. This is a copy, not a release, so the version strings
  were left alone and `tools/audit_app.py` still passes.

## Verifying

`python3 tools/audit_app.py` passes (script syntax, data parity, CORE files, version match).

Screenshots in the report were taken with headless Chrome (SwiftShader), 1440 × 1150, after the
camera had settled: the audit's distance and aim were constant and two consecutive captures were
byte-identical. The frame rate in that environment is about 27 fps.

## Closing note

Built in this copy, both on the Imaging tab and both working on screen:

- **Blend slider.** One control, 0 = the shaded model drawn in the plate's viewport, 1 = the thickness
  estimate, anything between is the arithmetic mean of the two renders at the same framing. The 3D
  and X-ray ends are the v99 paths untouched. Behind the Effects & motion switch for the ease only;
  reduced motion never disables the slider. Checked on the chest and on the knee.
- **Density probe.** A tap on the plate lists what the beam crossed, nearest first, with thickness,
  mu, share of attenuation (adding to 100.0), and the film value at that point. Checked on the chest
  (bright point: sternum + aorta + ribs, 90% of white; dark point: lung + one rib, 18% of white) and
  on the knee (femur only, 100% of white).
- **Plate gap.** 10 px at the bottom of the plate rect, aspect unchanged, both ends. A divergence from
  v99 worth porting back: the flush edge reads as a broken picture.
- **Selection chips** move out of the plate while a projection is active and hide at the film end.

Not built, or not verified:

- The probe's "that point is beside the plate" message and its "no category in the model" row are
  implemented but were not produced by any of the points checked, so they are unverified on screen.
- Only the English rendering of the structure names was checked; the Arabic name is wired through the
  same `STRUCTURES` table the rest of the app uses.
- Nothing was changed in the main working tree, and nothing was pushed anywhere.
