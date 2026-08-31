/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Maximize** glyph — four corner brackets, the "make this bigger" mark.
 *
 * A NEW name: cx ships no `maximize` (checked `cx/build/widgets/icons`, 2026-08-27), so
 * this REGISTERS rather than overrides, and no cx widget reads the name internally — there
 * is no app-wide side effect.
 *
 * Used by one control: the expand button in the table filter panel's header
 * (`1852:2729`), which turns the panel that hangs off the filter button into the
 * full-height one down the side of the table. The design file draws the other end of that
 * pair too — the side-panel variant's header carries a matching "minimize" button
 * (`1852:2715`) — but that variant is not built yet, so its glyph is not registered yet
 * either.
 *
 * Source: Telco DS "Maximize" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `43:3101`, 16×16, on
 * the "Icons" page `41:68`). `stroke` → `currentColor` so it follows the text colour and
 * light/dark; the path and `stroke-width: 1.6` are kept VERBATIM off the designer's
 * vector.
 */
Icon.register("maximize", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M5.33333 2H3.33333C2.97971 2 2.64057 2.14048 2.39052 2.39052C2.14048 2.64057 2 2.97971 2 3.33333V5.33333M14 5.33333V3.33333C14 2.97971 13.8595 2.64057 13.6095 2.39052C13.3594 2.14048 13.0203 2 12.6667 2H10.6667M10.6667 14H12.6667C13.0203 14 13.3594 13.8595 13.6095 13.6095C13.8595 13.3594 14 13.0203 14 12.6667V10.6667M2 10.6667V12.6667C2 13.0203 2.14048 13.3594 2.39052 13.6095C2.64057 13.8595 2.97971 14 3.33333 14H5.33333"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
