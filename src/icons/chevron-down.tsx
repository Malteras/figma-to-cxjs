/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevron down** (single chevron, ⌄) glyph — a NEW registry name, so this
 * REGISTERS rather than overrides. cx ships the same drawing under its own generic
 * name `drop-down` (see `./drop-down`), which every cx dropdown / select / tree /
 * menu caret reads; registering the DS glyph a second time under its own DS name
 * gives call sites that mean "a chevron pointing down" — the Panel Header's expand
 * button — a name that says so, without touching cx's caret.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Chevron down" (node `43:2885`, 16×16
 * Feather). Same vector as `drop-down`, kept in sync by hand: `stroke` →
 * `currentColor` (follows text colour + light/dark) and `stroke-width: 1.6` from the
 * DS Feather set. A two-segment polyline, so it is plotted on cx's 16-grid rather
 * than carrying the tight-crop export's fractional coordinates — a polyline re-plot
 * is geometrically identical, not a distortion (§6 icon rule).
 */
Icon.register("chevron-down", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
