/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Search** glyph — OVERRIDES cx's bundled `search` icon.
 *
 * cx ships a `search` glyph, but it is a FILLED magnifier drawn on a 32 grid
 * (`cx/src/widgets/icons/search.tsx`), while the DS draws the Feather STROKED outline
 * (DS "Icons" page `41:68`, "Search"). Different glyph → per §6 we re-register it. A
 * **non-default** `Icon.register` wins over cx's default regardless of load order
 * (registry `unregisteredDefaultIcons` guard).
 *
 * No cx widget renders `search` internally (the only in-package reference is a JSX spec
 * fixture), so this override is app-wide but reaches only call sites that ask for it by
 * name — the Spotlight search button and the Button showcase's icon examples, both of
 * which should be DS-faithful anyway.
 *
 * Source: the glyph exported from the DS Spotlight node (`2452:12650` → icon
 * `I2452:12645;48:138`), read-only. The export is a tight-crop 13.6×13.6 box (the
 * stroke-expanded icon frame, which the node insets by 12.5% on every side); re-based
 * onto cx's 16-grid by offsetting +1.2 on both axes — §6 icon rule: offset re-plots a
 * designer vector without distorting it. `stroke` → `currentColor` (follows the button's
 * text colour + light/dark); `stroke-width: 1.6` kept VERBATIM, matching the DS Feather
 * set.
 */
Icon.register("search", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M14 14L11.1 11.1M12.6667 7.3333C12.6667 10.2789 10.2789 12.6667 7.3333 12.6667C4.3878 12.6667 2 10.2789 2 7.3333C2 4.3878 4.3878 2 7.3333 2C10.2789 2 12.6667 4.3878 12.6667 7.3333Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
