/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Filter** glyph — the funnel on the table action bar's filter button.
 *
 * A NEW registration (cx ships no `filter` glyph), so this REGISTERS rather than
 * overrides — it reaches only call sites that ask for it by name. No cx widget renders
 * `filter` internally, so registering it has no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Filter" (node `43:3013`, 16×16 Feather),
 * read off the Table Actions node `318:2219` where the filter button instantiates it.
 * The export already sits on the 16 grid (1.33 … 14.67), so nothing is re-based here —
 * unlike the earlier per-node exports, which came out tight-cropped. `stroke` →
 * `currentColor` (follows the button's text colour + light/dark); `stroke-width: 1.6`
 * kept verbatim, matching the DS Feather set.
 */
Icon.register("filter", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M14.6667 2H1.33333L6.66667 8.30667V12.6667L9.33333 14V8.30667L14.6667 2Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
