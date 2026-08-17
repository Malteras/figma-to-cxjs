/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Compass** glyph — the leading icon the product navigation puts on Resource
 * modeling, Executions, Service Inventory and Service Orders alike. That repetition is
 * what the design draws (four destinations, one glyph); it reads as the Nav Item's
 * default left in place rather than a deliberate choice, and is flagged to the designer
 * rather than invented around. See `.claude/components-in-context.md`.
 *
 * A NEW registration (cx ships no `compass` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Compass" (node `43:2933`, 16×16 Feather),
 * exported read-only. The export already sits on the canonical 16-grid (coordinates run
 * 1.33→14.67), so it is transcribed as drawn — no inset re-basing. Its clip path is a
 * full-bleed 16×16 rect, i.e. a no-op, and is dropped. `stroke` → `currentColor` (follows
 * the nav row's text colour, so it inverts with light/dark); `stroke-width: 1.6` matches
 * the DS Feather set.
 */
Icon.register("compass", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8.00004 14.6667C11.6819 14.6667 14.6667 11.6819 14.6667 7.99999C14.6667 4.3181 11.6819 1.33333 8.00004 1.33333C4.31814 1.33333 1.33337 4.3181 1.33337 7.99999C1.33337 11.6819 4.31814 14.6667 8.00004 14.6667Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M10.8267 5.17333L9.41337 9.41333L5.17337 10.8267L6.58671 6.58666L10.8267 5.17333Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
