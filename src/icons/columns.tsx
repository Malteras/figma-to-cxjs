/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Columns** glyph — a rounded panel outline split down the middle, on the table
 * action bar's rightmost button (the one that opens the side panel).
 *
 * A NEW registration (cx ships no `columns` glyph), so this REGISTERS rather than
 * overrides — it reaches only call sites that ask for it by name. No cx widget renders
 * `columns` internally, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Columns" (node `43:2929`, 16×16 Feather),
 * read off the Table Actions node `318:2219` where the DS names that button "config
 * button". It is NOT the already-registered `sidebar` glyph (`43:3231`), which the app
 * frame's navigation toggle uses: that one has its divider a third of the way in, this
 * one splits the panel in half. The export already sits on the 16 grid (2 … 14), so
 * nothing is re-based here. `stroke` → `currentColor` (follows the button's text colour +
 * light/dark); `stroke-width: 1.6` kept verbatim, matching the DS Feather set.
 */
Icon.register("columns", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8 2H12.6667C13.0203 2 13.3594 2.14048 13.6095 2.39052C13.8595 2.64057 14 2.97971 14 3.33333V12.6667C14 13.0203 13.8595 13.3594 13.6095 13.6095C13.3594 13.8595 13.0203 14 12.6667 14H8M8 2H3.33333C2.97971 2 2.64057 2.14048 2.39052 2.39052C2.14048 2.64057 2 2.97971 2 3.33333V12.6667C2 13.0203 2.14048 13.3594 2.39052 13.6095C2.64057 13.8595 2.97971 14 3.33333 14H8M8 2V14"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
