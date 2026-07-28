/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **List** glyph — a node/entity-type indicator, the default left-hand type glyph of
 * the DS "Status Icon" component; demoed by the `StatusIcon` chip.
 *
 * A NEW registration (cx ships no `list` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "List/Default" (node `43:3083`, 16×16
 * Feather), exported via `download_assets` (read-only). The export was a tight-crop
 * 13.6×9.6 box (list is wider than tall); re-based onto cx's 16-grid with per-axis Figma
 * inset offsets (x +1.2, y +3.2) so the three rules + bullets land on the canonical
 * Feather list grid (rules x 5.33→14, bullets x 2, at y 4/8/12) — §6 icon rule: offset
 * re-plots a designer vector without distorting it. `stroke` → `currentColor` (follows
 * the chip's mod text colour + light/dark); `stroke-width: 1.6` matches the DS Feather
 * set.
 */
Icon.register("list", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M5.33333 4H14M5.33333 8H14M5.33333 12H14M2 4H2.00667M2 8H2.00667M2 12H2.00667"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
