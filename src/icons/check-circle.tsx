/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Check circle** glyph — a status indicator, used by the `StatusIcon` chip for
 * the `positive` / neutral "done" state.
 *
 * A NEW registration (cx ships no `check-circle` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name. Not used internally by any cx
 * widget, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Check circle" (node `43:2879`, 16×16
 * Feather), exported via `download_assets` (read-only). The export was a tight-crop
 * 14.9333 box; re-based onto cx's 16-grid by adding the Figma inset offset (0.53334 on
 * both axes — the icon is square), which yields the canonical Feather check-circle
 * centred in the 16×16 box (§6 icon rule: the offset re-plots a designer vector without
 * distorting it). `stroke` → `currentColor` (follows the chip's mod text colour +
 * light/dark); `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("check-circle", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M14.66664 7.39049V8.00382C14.66584 9.44144 14.20034 10.84024 13.33954 11.99174C12.47874 13.14314 11.26884 13.98544 9.89025 14.39304C8.51163 14.80074 7.03818 14.75174 5.68965 14.25354C4.34113 13.75534 3.18978 12.83454 2.40731 11.62854C1.62485 10.42251 1.2532 8.99586 1.34779 7.56137C1.44238 6.12687 1.99815 4.76137 2.93219 3.66854C3.86624 2.5757 5.12853 1.81408 6.5308 1.49725C7.93307 1.18043 9.40019 1.32538 10.71334 1.91049M14.66664 2.67049L8.00001 9.34382L6.00001 7.34382"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
