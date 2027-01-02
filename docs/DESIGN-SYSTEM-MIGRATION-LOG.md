# Design System Migration Log (v397)

Completed safe CSS migration steps 2–4 (per approved decisions in `docs/DESIGN-SYSTEM-PROPOSAL.md`):
- **Total exact colour literals → CSS tokens:** 153
- **Total half-pixel font sizes (10.5/11.5/12.5px) → `--fs-xs/sm/md`:** 100
- **Total odd spacing tokens (3/5/7px in padding/margin/gap) → 4/6/8px:** 111

| File | Hex → Token | Half-px → Scale | Odd spacing → 2px |
|---|---:|---:|---:|
| `css/01-base.css` | 12 | 17 | 15 |
| `css/app.css` | 117 | 71 | 85 |
| `css/d3.css` | 8 | 8 | 6 |
| `css/feedback.css` | 5 | 3 | 3 |
| `css/identity.css` | 4 | 0 | 0 |
| `css/model-first.css` | 0 | 0 | 1 |
| `css/studio-theme.css` | 2 | 0 | 0 |
| `css/tracks.css` | 5 | 1 | 1 |

## Remaining steps (intentionally held for fresh unique Playwright baselines)
- **Step 5 (Breakpoints):** Collapse 43 media-query widths to `480 / 760 / 900 / 1200` after capturing `820x1180` and `1024x768` baselines.
- **Step 6 (Panel widths):** Consolidate `.mpanel` / `.sheet` widths to `var(--w-panel-s/m/l)` (`360/580/760`).
