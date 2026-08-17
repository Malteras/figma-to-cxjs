/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Table** glyph — the leading icon on the product navigation's Devices row.
 *
 * A NEW registration (cx ships no `table` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect. In particular it is NOT the
 * Grid's own furniture: cx's grid reads `sort-asc`, never `table`.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Table" (node `43:3261`, 16×16 Feather),
 * exported read-only. The export already sits on the canonical 16-grid (coordinates run
 * 2→14), so it is transcribed as drawn — no inset re-basing. `stroke` → `currentColor`
 * (follows the nav row's text colour, so it inverts with light/dark); `stroke-width: 1.6`
 * matches the DS Feather set.
 */
Icon.register("table", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M6 2H3.33333C2.97971 2 2.64057 2.14048 2.39052 2.39052C2.14048 2.64057 2 2.97971 2 3.33333V6M6 2H12.6667C13.0203 2 13.3594 2.14048 13.6095 2.39052C13.8595 2.64057 14 2.97971 14 3.33333V6M6 2V14M2 6V12.6667C2 13.0203 2.14048 13.3594 2.39052 13.6095C2.64057 13.8595 2.97971 14 3.33333 14H6M2 6H14M14 6V12.6667C14 13.0203 13.8595 13.3594 13.6095 13.6095C13.3594 13.8595 13.0203 14 12.6667 14H6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
