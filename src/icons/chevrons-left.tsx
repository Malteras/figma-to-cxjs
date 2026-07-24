/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevrons left** (`«`, double chevron) glyph — a NEW registry name (cx ships
 * no `chevrons-left`), used by the Section collapse button.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Chevrons left" (node `43:2896`, 16×16
 * Feather), exported via `download_assets` (read-only). The export is a straight
 * two-segment polyline (no béziers), so — unlike a curved designer vector — it is
 * re-expressed cleanly on cx's 16-grid (two nested left chevrons centered in the
 * 16×16 box) rather than carrying the tight-crop export's fractional coordinates;
 * a polyline re-plot is geometrically identical, not a distortion (§6 icon rule).
 * `stroke` → `currentColor` (follows text colour + light/dark); `stroke-width: 1.6`
 * matches the DS Feather set.
 */
Icon.register("chevrons-left", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8 4L4 8L8 12M12 4L8 8L12 12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
