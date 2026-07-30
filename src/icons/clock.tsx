/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **Clock** glyph — a ring with hour/minute hands, the `Timeline` `default`
 * (pending/in-progress) row's status indicator (the DS "Vertical wizard" `Mod=Default`
 * chip).
 *
 * A NEW registration (cx ships no `clock` glyph), so this REGISTERS rather than
 * overrides — scoped to callers that ask for it by name; not used internally by any cx
 * widget, so no app-wide side effect.
 *
 * Source: Telco DS "Icons" page (`41:68`), "Clock" (node `43:2907`, 16×16 Feather),
 * exported via `download_assets` (read-only) as a tight-crop 14.933² box. Re-based onto
 * cx's 16-grid with a `<g translate>`: the glyph bbox is (1.3333, 1.3333) size 13.333²,
 * so the stroke-bbox origin is (0.5333, 0.5333) (minus the 0.8 stroke half-width) — path
 * kept VERBATIM (designer vector; §6 grid-snap excludes icons), merely translated.
 * `stroke` → `currentColor` (follows the chip's mod text colour + light/dark);
 * `stroke-width: 1.6` matches the DS Feather set.
 */
Icon.register("clock", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <g transform="translate(0.5333 0.5333)">
            <path
                d="M7.46667 3.46667V7.46667L10.1333 8.8M14.1333 7.46667C14.1333 11.1486 11.1486 14.1333 7.46667 14.1333C3.78477 14.1333 0.8 11.1486 0.8 7.46667C0.8 3.78477 3.78477 0.8 7.46667 0.8C11.1486 0.8 14.1333 3.78477 14.1333 7.46667Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </g>
    </svg>
));
