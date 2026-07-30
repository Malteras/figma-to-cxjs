/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevron up** glyph — OVERRIDES cx's bundled `sort-asc` icon (the grid
 * column sort indicator).
 *
 * cx's `Grid` renders ONE `sort-asc` icon on the sorted column only, pointing UP
 * for ascending and rotated 180° (→ down) for descending (`Grid.scss`
 * `.cxs-sorted-desc` transform). cx's stock `sort-asc` is a FILLED vertical arrow,
 * but the DS Table Header Cell (`2423:10700`) shows a Feather STROKED chevron
 * (DS "Icons" page `41:68`, component "Chevron up"), so per §6 we re-register it.
 * A **non-default** `Icon.register` wins over cx's default regardless of load order
 * (registry `unregisteredDefaultIcons` guard); cx's `import … from "../icons/sort-asc"`
 * is a render-time registry lookup (`registerIcon` returns `props => renderIcon(name, props)`),
 * so the override reaches the grid header even though it imports the glyph directly.
 *
 * Base points UP to match cx's `sort-asc` orientation — cx supplies the descending
 * variant by rotating this 180° (→ chevron down), matching the DS "Active" state.
 * Path is the vertical mirror of the DS "Chevron down" adopted in `drop-down.tsx`
 * (node `43:2885`, `M4 6L8 10L12 6`); `stroke` → `currentColor` (follows text colour
 * + light/dark), `stroke-width: 1.6` kept VERBATIM (designer vector — §6 snap rule
 * excludes icons).
 *
 * NOTE (behavioural gap, still flagged to the designer): the DS shows a DIMMED
 * up/down chevron PAIR on EVERY sortable column when unsorted, collapsing to this
 * single chevron when sorted. cx renders NO icon on unsorted columns, so this
 * override only restyles the sorted-column indicator — the always-visible unsorted
 * pair is not delivered by an icon swap (see the mapping doc §8 OPEN flag).
 */
Icon.register("sort-asc", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M4 10L8 6L12 10"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
