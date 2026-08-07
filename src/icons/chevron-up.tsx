/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevron up** (single chevron, ⌃) glyph — a NEW registry name (cx ships no
 * `chevron-up`; its nearest glyph is the DOWN-pointing `drop-down` caret), so this
 * registers rather than overrides and has no app-wide side effect. Used by the Panel
 * Header's collapse button.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Chevron up" (node `43:2891`, 16×16
 * Feather), exported via `download_assets` (read-only). The export is a tight crop
 * (`M8.8 4.8L4.8 0.8L0.8 4.8` in a 9.6×5.6 box); the icon frame insets the vector to
 * x 4→12 / y 6→10 of the 16×16 box, so the same two-segment polyline is plotted on
 * cx's 16-grid instead of carrying the crop's fractional coordinates — a polyline
 * re-plot is geometrically identical, not a distortion (§6 icon rule). `stroke` →
 * `currentColor` (follows text colour + light/dark); `stroke-width: 1.6` matches the
 * DS Feather set.
 */
Icon.register("chevron-up", ({ key, ...props }: Record<string, any>) => (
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
