/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **External link** glyph — a NEW icon name (cx ships none), so this REGISTERS
 * rather than overrides. No cx widget renders `icon="external-link"` internally, so
 * adding it has no app-wide side effect.
 *
 * Source: Telco DS "External link" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `43:2990`,
 * 16×16 — the trailing glyph on the DS `Link` component `1789:7253`), exported via
 * `download_assets` (read-only). The exporter emits the glyph in its own 13.6-unit
 * ink box; the DS draws it centred in a 16px frame (12.5% inset + stroke bleed), so
 * the `viewBox` origin carries the 1.2 offset instead of the path being rewritten —
 * the path and `stroke-width: 1.6` stay VERBATIM (designer vector; the §6 grid-snap
 * rule targets author-computed geometry, not icons). `stroke` → `currentColor` so the
 * glyph follows the link colour and light/dark mode.
 */
Icon.register("external-link", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="-1.2 -1.2 16 16" fill="none">
        <path
            d="M10.8 7.46667V11.4667C10.8 11.8203 10.6595 12.1594 10.4095 12.4095C10.1594 12.6595 9.82029 12.8 9.46667 12.8H2.13333C1.77971 12.8 1.44057 12.6595 1.19052 12.4095C0.940476 12.1594 0.8 11.8203 0.8 11.4667V4.13333C0.8 3.77971 0.940476 3.44057 1.19052 3.19052C1.44057 2.94048 1.77971 2.8 2.13333 2.8H6.13333M12.8 4.8V0.8H8.8M12.8 0.8L5.46667 8.13333"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
