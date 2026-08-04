/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Sidebar** glyph — the App Layout header's navigation toggle (a panel outline
 * with a divider down its left third).
 *
 * A NEW registration (cx ships no `sidebar` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Sidebar" (node `43:3231`, 16×16 Feather),
 * exported read-only. The export is a tight-crop 13.6×13.6 box (the stroke-expanded
 * icon frame, which the node insets by 12.5% on both axes); re-based onto cx's 16-grid
 * by offsetting both axes +1.2 — §6 icon rule: offset re-plots a designer vector
 * without distorting it. `stroke` → `currentColor` (follows the button's text colour +
 * light/dark); `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("sidebar", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M6 2V14M3.33333 2H12.6667C13.403 2 14 2.59695 14 3.33333V12.6667C14 13.403 13.403 14 12.6667 14H3.33333C2.59695 14 2 13.403 2 12.6667V3.33333C2 2.59695 2.59695 2 3.33333 2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
