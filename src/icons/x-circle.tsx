/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **X circle** glyph — a status indicator, used by the `StatusIcon` chip for the
 * `danger` / error state.
 *
 * A NEW registration (cx ships no `x-circle` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "X circle" (node `43:3349`, 16×16 Feather),
 * exported via `download_assets` (read-only). The export was a tight-crop 14.9333 box;
 * re-based onto cx's 16-grid by adding the Figma inset offset (0.53334 on both axes —
 * the icon is square), centring the canonical Feather x-circle in the 16×16 box (§6
 * icon rule: offset re-plots a designer vector without distorting it). `stroke` →
 * `currentColor` (follows the chip's mod text colour + light/dark); `stroke-width: 1.6`
 * matches the DS Feather set.
 */
Icon.register("x-circle", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M10.00001 6.00001L6.00001 10.00001M6.00001 6.00001L10.00001 10.00001M14.66664 8.00001C14.66664 11.68194 11.68194 14.66664 8.00001 14.66664C4.31811 14.66664 1.33334 11.68194 1.33334 8.00001C1.33334 4.31811 4.31811 1.33334 8.00001 1.33334C11.68194 1.33334 14.66664 4.31811 14.66664 8.00001Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
