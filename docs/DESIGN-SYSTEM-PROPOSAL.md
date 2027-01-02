# RadiEye design system, v1 (proposal)

**Status:** decisions approved (v396). Tokens merged into `css/00-tokens.css` (single source of truth; `css/tokens.css` imports it). No breaking screen changes applied yet until fresh unique Playwright baselines are captured.
**Baseline:** `tools/visual-baselines/` holds 24 frames (12 screens at 390x844 and 1440x900). Every step below must keep the frames unchanged, or the change is shown and approved.

## 1. What the stylesheets use today (measured)

| Area | Today | Problem |
|---|---|---|
| Colour | 323 distinct hex values (845 uses) | `#fff` and `#ffffff` are the same colour written two ways; near-duplicates are everywhere |
| Type | 42 distinct font sizes | half pixels (10.5, 11.5, 12.5) sit between whole sizes; 95 declarations use them |
| Spacing | 6px (133 uses), 8px (131), 10px (93), 4px (53), 12px (39), 2px (34), 14px (32), 5px (30), 3px (29), 7px (24) | no scale; 5, 3 and 7 are odd steps |
| Radius | 999px (67), 12px (47), 14px (28), 10px (25), 8px (21), 50% (19), 16px (19), 18px (15) | 8 values where 4 or 5 would do |
| Breakpoints | 43 distinct widths in media queries | pairs like 759/760, 820/821, 899/900 and 1199/1200 split one decision in two |
| Panel widths | the same kind of panel is 360px (`.mpanel`, `min(360px,100%)`), 580px (`.sheet`), 640px (`.mpanel` in `.msheet`) | three widths for one component |

## 2. Proposed tokens (in `css/tokens.css`)

- **Colour:** a night set (the default look: `#0b1016` background, `#131c26` surface, `#7fc9dc` accent) and a day set built from the light values already in use. `#fff` and `#ffffff` merge into one token; the colour does not change.
- **Type:** 10, 11, 12, 13, 14, 16, 20, 24 px.
- **Spacing:** a 2px grid from 2 to 24 px. Every value in use fits it.
- **Radius:** 8, 12, 16, pill (999), round (50%).
- **Panel widths:** 360 (small), 580 (medium), 760 (large). Every sheet, drawer and modal picks one of the three.

## 3. Proposed breakpoints

Four widths, with `max-width: N-1px` on the smaller side of each split:

| Breakpoint | Covers today's values |
|---|---|
| 480px (phone) | 360, 380, 420, 440, 459, 460, 480, 481 |
| 760px (small tablet) | 520, 560, 580, 600, 640, 720, 759, 760, 768 |
| 900px (tablet and small desktop) | 820, 821, 859, 861, 899, 900 |
| 1200px (desktop) | 1100, 1199, 1200, 1399, 1439 |

The baseline covers 390 and 1440 only. Before the breakpoint step, add 820x1180 (tablet) and 1024x768 (small desktop) to `tools/visual_capture.py`, capture them, and then compare.

## 4. Migration order

1. **Zero change:** merge `#fff` into `#ffffff` and `#000` into `#000000`. Baseline must match.
2. **Tokens in use, exact values:** replace literal colours, radii and spacing that already equal a token. Baseline must match.
3. **Type scale (needs approval):** snap 10.5, 11.5 and 12.5 to 11, 12 and 13. This is a visible change of half a pixel; it is shown in the baseline diff.
4. **Spacing (needs approval):** map 3, 5 and 7 to the grid (2, 4/6, 6/8). Visible changes are shown in the diff.
5. **Breakpoints (needs approval):** add the two new viewports first, then collapse the 43 widths to 4.
6. **Panels (needs approval):** move the three sheet widths to the three panel tokens.

Each step is one pull request with its own baseline diff.

## 5. Decisions approved (v396 — 2027-01-01)

1. **Day roles:** `#f4f6f8` (bg), `#ffffff` (surface), `#0b1016` (ink), `#5b6b78` (secondary ink), `#d6e3e8` (line).
2. **Type scale:** `10 / 11 / 12 / 13 / 14 / 16 / 20 / 24 px` (half pixels retired).
3. **Spacing grid:** `2px` grid (keeps 390×844 layout stable while snapping 3/5/7).
4. **Breakpoints:** `480 / 760 / 900 / 1200 px` (capture `820x1180` and `1024x768` in `tools/visual_capture.py` first).
5. **Panel widths:** `360 / 580 / 760 px` (`small / medium / large`).
6. **Red:** stays in muscle/anatomy imagery only (no general UI red accent; reserve `--obs-bad` for clinical/error states if needed).

## 6. Not in this proposal

- Motion and animation values (a separate pass after the baseline covers the 3D plate).
- Arabic layout (logical properties; part of the roadmap, step 3).
- Icons and the logo (kept as they are, per the brief).
