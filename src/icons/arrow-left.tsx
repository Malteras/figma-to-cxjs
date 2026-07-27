/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Arrow left** glyph — a NEW registry name (cx ships no `arrow-left`), used by
 * the Breadcrumbs back button. A new registration (not an override), so it is scoped
 * to callers that ask for `arrow-left` — currently only Breadcrumbs.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Arrow left" (node `43:2827`, 16×16
 * Feather), exported via `download_assets` (read-only). The export was a tight-crop
 * 10.9333 box; re-based onto cx's 16-grid by adding its Figma inset offset (2.5333),
 * which yields the canonical Feather arrow-left — a horizontal line + a left
 * arrowhead, centred in the 16×16 box (a straight polyline, so re-plotting is
 * geometrically identical, not a distortion; §6 icon rule). `stroke` →
 * `currentColor` (follows text colour + light/dark); `stroke-width: 1.6` matches the
 * DS Feather set.
 */
Icon.register("arrow-left", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M12.6667 8H3.33333M8 12.6667L3.33333 8L8 3.33333"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
