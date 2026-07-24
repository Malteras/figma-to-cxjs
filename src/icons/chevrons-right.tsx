/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevrons right** (`»`, double chevron) glyph — a NEW registry name (cx ships
 * no `chevrons-right`), used by the Section collapsed-rail expand button.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Chevrons right" (node `43:2898`, 16×16
 * Feather), exported via `download_assets` (read-only). Re-plotted cleanly on cx's
 * 16-grid (two nested right chevrons centered in the 16×16 box) — a straight-segment
 * polyline, so the grid re-plot is geometrically identical, not a distortion (§6 icon
 * rule). `stroke` → `currentColor`; `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("chevrons-right", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8 4L12 8L8 12M4 4L8 8L4 12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
