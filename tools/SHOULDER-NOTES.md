# The shoulder tear: what has been measured

Written 2026-12-23, after a night of experiments. Read this before touching skin weights.

## The symptom

With the arm raised, a sheet of skin hangs from the armpit down to the flank. It is not a muscle: with
Muscles hidden the sheet is still there (pale, skin-coloured), and with Skin hidden what remains at the
armpit is a thin red sliver. The sheet is the body skin.

## What it is not

- It is not the deltoid's binding. Moving the deltoid from 13.14 to 62.21 percent arm-dominant changed the
  picture not at all, and the deltoid band is already 46.28 percent blended.
- It is not the segment radii. Four experiments - arm_upper radius floored at 0.11, floored at 0.22,
  girdle radius at 0.6x, and a 6x weight bias on the upper arm inside the band - left the deltoid's
  arm-dominant share at exactly 13.14 with the shipped region test.
- It is not the region test as a whole. Narrowing the lateral bound near shoulder height moves muscle
  vertices (deltoid 13.14 -> 62.21, shoulder_muscles 1.30 -> 10.88, rotator_cuff 16.10 -> 25.63) and leaves
  the sheet untouched, because that test only decides which region a MUSCLE vertex belongs to.

## What it is

The skin's own binding in the armpit band is binary. Measured over the band |y - shoulder height| < 0.30,
per mesh: vertices in band, share arm-dominant, share MIXED (arm weight fraction between 0.3 and 0.7):

| mesh | in band | arm-dominant | mixed |
| --- | --- | --- | --- |
| skin_1 | 3,617 | 25.52% | 7.22% |
| deltoid_r | 2,580 | 61.98% | 46.28% |
| shoulder_muscles_r | 9,172 | 11.66% | 3.21% |
| rotator_cuff_r | 2,813 | 25.63% | 7.57% |

92.8 percent of the skin's band vertices are binary: neighbours disagree completely, and the mesh stretches
between them. The weight formula is 1/(max(0, D - seg.r) + 0.006)^6, and the sixth power is what makes the
transition binary.

## The open problem

Softening that exponent inside the band is the obvious fix and it does not yet work: the live build comes
back partial (938,134 bytes instead of 5,177,426, with shoulder_muscles 36.97 and rotator_cuff 0.18 as the
signature) while the same change builds all 62 meshes cleanly when the rig reads the bake. The failure is in
the live path only, and it is deterministic. Until that is understood, no skin-weight change can be trusted.

The generator refuses to write a partial bake: it writes to a temp path, validates 62 meshes by name and
vertex count and a 4 MB floor there, and only then renames into models/.
