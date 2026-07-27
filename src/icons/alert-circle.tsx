/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Alert circle** glyph — the info/status icon on every Toast variant.
 *
 * A NEW registration (cx ships no `alert-circle` glyph), so this REGISTERS rather
 * than overrides — scoped to the Toast (and any future consumer that asks for it by
 * name). The DS Toast renders the SAME alert-circle on all four mods
 * (Default/Positive/Warning/Danger) — the render is truth, so the icon does not vary
 * per mod.
 *
 * Source: Telco DS "Alert circle" (file `YNlF4oqlgUjnRPRW7AWVZg`, the icon vector
 * `43:2798`, 16×16), exported via `download_assets` (read-only) with the Figma canvas
 * bg rect + frame path stripped. `stroke` → `currentColor` (follows the toast text
 * colour + light/dark); the path and `stroke-width: 1.6` are kept VERBATIM (designer
 * vector — the §6 grid-snap rule excludes icons).
 */
Icon.register("alert-circle", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8.00001 5.33334V8M8.00001 10.6667H8.00668M14.6667 8C14.6667 11.6819 11.6819 14.6667 8.00001 14.6667C4.31811 14.6667 1.33334 11.6819 1.33334 8C1.33334 4.3181 4.31811 1.33334 8.00001 1.33334C11.6819 1.33334 14.6667 4.3181 14.6667 8Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
