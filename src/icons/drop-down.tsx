/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevron** (single chevron) glyph — OVERRIDES cx's bundled `drop-down` icon.
 *
 * cx uses `drop-down` as a DOWN-pointing caret: dropdown / select / lookup fields,
 * Menu overflow, TreeNode arrow, Wheel and Scroller all render it as-is (▾), and the
 * Calendar header's month cells rotate it 90° / -90° (→ ‹ / ›). cx's stock `drop-down`
 * is a FILLED caret, but the DS ships a Feather STROKED chevron (DS "Icons" page
 * `41:68`), so per §6 we re-register it. GLOBAL by design — the user chose to adopt
 * the DS Feather set, so this changes EVERY cx dropdown / select / tree / menu caret.
 * A **non-default** `Icon.register` wins over cx's default regardless of load order
 * (registry `unregisteredDefaultIcons` guard); `drop-down` is a render-time registry
 * lookup, so the override reaches widgets that import the glyph directly.
 *
 * Source: Telco DS "Chevron down" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `43:2885`,
 * 16×16), exported via `download_assets` (read-only). Base points DOWN to match cx's
 * `drop-down` orientation (cx supplies the calendar's left/right variants by rotating
 * ±90°). `stroke` → `currentColor` (follows text colour + light/dark); the path and
 * `stroke-width: 1.6` are kept VERBATIM (designer vector — §6 snap rule excludes icons).
 */
Icon.register("drop-down", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
