/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Chevrons** (double chevron) glyph — OVERRIDES cx's bundled `forward` icon.
 *
 * cx uses `forward` as a RIGHT-pointing double chevron and rotates it in place: the
 * Calendar header's prev-year cell rotates it 180° (→ «) and next-year uses it as-is
 * (→ »); Pagination reuses it for prev/next page. cx's stock `forward` is a FILLED
 * solid glyph, but the DS ships a Feather STROKED outline (DS "Icons" page `41:68`),
 * so per the icon-comparison rule (`.claude/figma-to-cxjs-mapping.md` §6) we
 * re-register it. GLOBAL by design — the user chose to adopt the DS Feather set
 * everywhere `forward` appears (Calendar + Pagination). A **non-default**
 * `Icon.register` wins over cx's default registration regardless of load order (the
 * registry `unregisteredDefaultIcons` guard, `cx/src/widgets/icons/registry.ts`);
 * `forward`/`drop-down` are render-time registry lookups (`registerIcon` returns
 * `props => renderIcon(name, props)`), so overriding by name reaches the calendar even
 * though `Calendar.tsx` imports the glyph directly.
 *
 * Source: Telco DS "Chevrons right" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `43:2897`,
 * 16×16), exported via `download_assets` (read-only). Base points RIGHT to match cx's
 * `forward` orientation (cx supplies the left variant by rotating 180°). `stroke` →
 * `currentColor` so the glyph follows the text colour + light/dark mode; the path and
 * `stroke-width: 1.6` are kept VERBATIM (designer-authored vector — the §6 grid-snap
 * rule targets author-COMPUTED geometry, not a faithful icon path).
 */
Icon.register("forward", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M8.66667 11.3333L12 8L8.66667 4.66667M4 11.3333L7.33333 8L4 4.66667"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
