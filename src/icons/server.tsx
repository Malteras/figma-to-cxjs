/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Server** glyph — a node/entity-type indicator (used in the layout's tree rows on
 * device/allocation nodes); demoed by the `StatusIcon` chip.
 *
 * A NEW registration (cx ships no `server` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Server" (node `43:3213`, 16×16 Feather),
 * exported via `download_assets` (read-only). The export was a tight-crop 14.9333 box;
 * re-based onto cx's 16-grid by adding the Figma inset offset (0.53334 on both axes —
 * the icon is square), centring the canonical Feather server (two rounded racks + LED
 * dots) in the 16×16 box — §6 icon rule: offset re-plots a designer vector without
 * distorting it. `stroke` → `currentColor` (follows the chip's mod text colour +
 * light/dark); `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("server", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M4.00001 4.00001H4.00667M4.00001 12.00004H4.00667M2.66667 1.33334H13.33334C14.06974 1.33334 14.66664 1.93029 14.66664 2.66667V5.33334C14.66664 6.06972 14.06974 6.66667 13.33334 6.66667H2.66667C1.93029 6.66667 1.33334 6.06972 1.33334 5.33334V2.66667C1.33334 1.93029 1.93029 1.33334 2.66667 1.33334ZM2.66667 9.33334H13.33334C14.06974 9.33334 14.66664 9.93029 14.66664 10.66664V13.33334C14.66664 14.06974 14.06974 14.66664 13.33334 14.66664H2.66667C1.93029 14.66664 1.33334 14.06974 1.33334 13.33334V10.66664C1.33334 9.93029 1.93029 9.33334 2.66667 9.33334Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
