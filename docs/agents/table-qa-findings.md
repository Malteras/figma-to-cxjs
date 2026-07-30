# Table (DS → cx `Grid`) — QA findings

QA pass on the core flat-grid slice committed as `5bd3e2b`. Source of truth: the
Telco DS "Table" (file `YNlF4oqlgUjnRPRW7AWVZg`) — Header Cell `1670:3642`, Row
`139:444`, Cell `1932:3761`, composed Example `833:2473`. **Node/render is truth,
not token names.** Scope stayed on the core flat grid (toolbar / footer / scrollbar
/ tree mode / filter forms remain deliberately out).

## Fixed this pass

1. **Sort icon glyph** — cx renders a FILLED vertical arrow (`sort-asc`) on the
   sorted column only. The DS uses a Feather STROKED chevron ("Chevron up",
   confirmed as a DS component on Icons page `41:68`). Swapped via
   `src/icons/sort-asc.tsx` (`Icon.register("sort-asc", …)`, path `M4 10L8 6L12 10`,
   stroke-width 1.6 — vertical mirror of the adopted DS `drop-down` chevron), wired
   in `src/icons/index.ts`. Same render-time registry-override mechanism as
   `drop-down`; cx rotates it 180° for descending (→ chevron down), matching the DS
   "Active" state. Verified: build 375 modules (+1), no TS errors added.

2. **Header vertical separator** — DS header cell (`2423:10706`) draws a 1px × 26px
   `global/border` (#e4e4e7) rule inset `space/15` (6px) top+bottom of the 38px cell.
   Added as an absolutely-positioned `::after` on
   `.cxb-grid .cxe-grid-col-header:not(:last-child)` in
   `theme/overrides/grid.scss` (raw pseudo-element → overrides, per the maps-vs-
   overrides rule). Verified in compiled CSS: `top:6px;bottom:6px;right:0;width:1px`.
   - **Decision made:** DS models the sliver on each cell's LEFT edge (incl. before
     col 1). Per the QA request it is drawn on the RIGHT of every header cell EXCEPT
     the last — between-column dividers only, no leading line before col 1 and no
     trailing line after the last column.

3. **Data row height** — the decisive QA finding (a node contradiction, see below).
   Target set to **DS 36px** (render truth). `theme/maps/grid.scss` data default
   line box → `leading-lg` (24px); with `space/15` (6px) vertical padding → 6+24+6 =
   **36px**. Compact (`theme/overrides/grid.scss`) pulls the line box back to the DS
   20px slot (`space/50`) with `space/05` (2px) padding → 2+20+2 = **24px**. Verified
   in compiled CSS (default `padding:6px 12px` + `line-height:24px`; compact
   `padding 2/2` + `line-height:20px`).

## Problems / contradictions encountered

- **Row-height contradiction (32 vs 36 vs 30).** The standalone flat Table Cell
  component (`138:347`) is **32px** (6px pad + 20px slot + 6px pad). But a Table Cell
  **composed into the real table** (`0:101` in Example `833:2473`) renders **36px**
  (Figma reports the selected cell as `173.5 × 36`), and cx was rendering **~30px**
  (line-height 18 + 6/6 pad). The component default and the composed render disagree
  by 4px. Resolved by taking the **render as truth → 36px** (user-confirmed against
  Figma). Root cause of the earlier miss: sizing by `leading-md` (18) instead of the
  DS cell's taller line slot.
- **`space` scale has no 20px "slot" leading token.** The DS cell slot is 20px, but
  the leading tokens jump `md:18 → lg:24`. Used `$space-50` (20px) as the line-height
  for the DS 20px slot (Compact), and `leading-lg` (24px) for the 36px default. Both
  are tokens (no raw px), but line-height is being driven by a spacing token where no
  20px leading token exists — flag for the token layer (issue #5/#15) if a
  `leading`/`line-height` 20 token is later added.
- **Compact would have silently inflated.** Raising the default line box to 24
  (for 36px) meant Compact — which only overrode padding — would have inherited 24
  and rendered 28px. Fixed by also overriding Compact's line-height to the 20px slot.
- **Sort indicator behavioural gap (NOT fixed — needs a decision).** The DS shows a
  DIMMED up/down chevron PAIR on EVERY sortable column when unsorted, collapsing to a
  single chevron when sorted. cx renders NO icon on unsorted columns and only one on
  the sorted column. The glyph swap restyles the sorted indicator only; the
  always-visible unsorted pair is not delivered by an icon swap (needs extra DOM /
  CSS cx doesn't emit). **Open: keep cx's on-demand single chevron vs. build the DS
  always-visible pair.**
- **Header tint shape (approximated).** DS hover/sorted tint is an inset rounded pill
  (`radius/xs`, inset by the outer `space/10`); reconciled as a full-cell `th` fill.
  Still approximated — flagged.

## Also fixed after the in-context review

4. **Header tint shape** — the DS hover/sorted tint is an INSET ROUNDED PILL
   (`radius/xs` 8px, inset `space/10` 4px), NOT the full-cell fill the first pass
   used (the isolated node hid this; the in-context render is truth). cx renders the
   header text straight in the `<th>`, so the pill is a `::before` (`isolation:
   isolate` on the th + `z-index: -1` → pill above the transparent cell bg, below
   text/icon); `theme/maps/grid.scss` nulls cx's stock full-cell tints and
   `theme/overrides/grid.scss` paints the pill per state. Verified in compiled CSS.

5. **Sort indicator — full DS behaviour.** Three sub-fixes:
   - **Unsorted pair** — every sortable, currently-unsorted column now shows the DS
     dimmed up/down chevron PAIR (`global/text-subtle`). cx renders no icon until a
     column is sorted, so it's a masked `::after` (mode-reactive: the token is the
     colour, the SVG is only the mask). It collapses to cx's single chevron the moment
     the column sorts (DS pair→single behaviour). The separator was moved off `::after`
     onto the `<th>` background gradient to free the pseudo-element.
   - **Geometry / right padding** — DS anchors the 16px icon `space/30` (12px) from the
     cell's right edge; cx's `right:2px` overridden to 12px with a matching reserved
     right padding.
   - **Three-state** — `clearableSort` on both showcase grids → click cycles
     unsorted → ASC → DESC → unsorted.

## Still open / routed to the designer (Marko Sikirica, Slack D1NJF4TS6)

- **Header FOCUS ring** (DS `5001:2478`) — it is the **active fill
  `strong/background-active`** UNDER a 2px `global/text-accent` (#0c7279) ring with a
  1px surface gap (not just a ring). cx grid headers are not keyboard-focusable, so no
  state carries it. Un-reconciled (same open focus class as Button / Accordion / List).
  Per the mandatory-states rule this gap must be surfaced to the user + routed to the
  designer.

## Explicitly out of scope (later passes, unchanged)

Actions toolbar (search / filter / refresh / config), footer (Pagination + page-size
Select), custom 8px scrollbar, **tree mode** (the Example `833:2473` is a tree grid —
its 36px rows come from a 30px tree-node wrapper + 3/3; our flat grid matches the 36px
via the flat cell), Filter Form variants, Filter Tags row, and **Status/Tags cells as
`Tag` instances** (currently plain bound text; embedding `Tag` needs `TagProps.text`
widened from `string` for a per-row bind).
