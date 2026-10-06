/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **calendar** glyph — OVERRIDES cx's bundled `calendar` icon.
 *
 * cx's `DateField` renders a left calendar icon by default
 * (`DateTimeField.prototype.icon = "calendar"`). cx's stock `calendar` glyph is a
 * denser 32-grid drawing that does NOT match the DS's clean single-stroke outline,
 * so per the icon-comparison rule (`.claude/figma-to-cxjs-mapping.md` §6) we
 * re-register `"calendar"` with the DS vector. A **non-default** `Icon.register`
 * wins over cx's default registration regardless of load order (the registry's
 * `unregisteredDefaultIcons` guard, `cx/src/widgets/icons/registry.tsx`).
 *
 * Source of truth: the Telco DS "Calendar" icon (file `YNlF4oqlgUjnRPRW7AWVZg`,
 * node `43:2871`, 16×16), exported via `download_assets` (read-only). Reconciled:
 *  - `stroke` swapped from the DS's raw `#050505` to `currentColor`, so the glyph
 *    follows the field text colour + light/dark mode (icons-inherit-currentColor,
 *    GLOSSARY.md Q10) — never bake a colour per icon.
 *  - The path is kept VERBATIM from the export. It is a designer-authored vector;
 *    the §6 grid-snap rule targets author-COMPUTED geometry, not a faithful icon
 *    path — snapping its bézier control points by hand would distort the glyph.
 *    `stroke-width: 1.6` is the DS's authored value.
 */
Icon.register("calendar", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M10.6667 1.33333V3.99999M5.33333 1.33333V3.99999M2 6.66666H14M3.33333 2.66666H12.6667C13.403 2.66666 14 3.26362 14 3.99999V13.3333C14 14.0697 13.403 14.6667 12.6667 14.6667H3.33333C2.59695 14.6667 2 14.0697 2 13.3333V3.99999C2 3.26362 2.59695 2.66666 3.33333 2.66666Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
