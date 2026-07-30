/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Check** glyph (plain checkmark, no circle) — OVERRIDES cx's bundled `check`.
 *
 * cx's stock `check` is a dense FILLED 64-grid tick; the DS ships a Feather STROKED
 * check (DS "Icons" page `41:68`, "Check" node `43:2883`), so per §6 we re-register it.
 * **Scope is safe (no app-wide side effect):** no cx widget renders `icon="check"` — cx
 * `Checkbox` draws its own inline SVG mark and `Radio` only uses a `key="check"` (not the
 * icon registry) — so this reaches only callers that ask for it by name (the `Wizard`
 * "previous/completed" step badge + the `Timeline` `success` row). A non-default
 * `Icon.register` wins over cx's default regardless of load order.
 *
 * Source: exported via `download_assets` (read-only) as a tight-crop 12.267×8.933 box
 * (the tick is wider than tall). Re-based onto cx's 16-grid with a `<g translate>` — the
 * vector's stroke-bbox origin is (1.8667, 3.2) in the 16 frame (glyph bbox (2.6667, 4),
 * minus the 0.8 stroke half-width) — so the path is kept VERBATIM (a designer vector; the
 * §6 grid-snap rule excludes icons) and merely translated into place. `stroke` →
 * `currentColor` (follows the badge's text colour + light/dark); `stroke-width: 1.6`
 * matches the DS Feather set.
 */
Icon.register("check", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <g transform="translate(1.8667 3.2)">
            <path
                d="M11.4667 0.8L4.13333 8.13333L0.8 4.8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    </svg>
));
