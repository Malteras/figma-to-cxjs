/** @jsxImportSource react */
import { Icon } from "cx/widgets";

/**
 * DS **X (close)** glyph — OVERRIDES cx's bundled `close` icon.
 *
 * cx renders `close` on every dismiss affordance: the Window header ✕, Toast close,
 * and any `Button icon="close"` / `dismiss` control. cx's stock `close` is a dense
 * FILLED 32-grid X; the DS ships a Feather STROKED X (DS "Icons" page `41:68`), so per
 * §6 we re-register it. GLOBAL by design — the user chose to adopt the DS Feather set,
 * so this changes EVERY cx close/dismiss ✕ app-wide (like `drop-down` / `forward`).
 * A **non-default** `Icon.register` wins over cx's default regardless of load order
 * (registry `unregisteredDefaultIcons` guard); `close` is a render-time registry
 * lookup, so the override reaches widgets that import the glyph directly.
 *
 * Source: Telco DS "X" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `43:3355`, 16×16),
 * exported via `download_assets` (read-only) with the Figma canvas bg rect + frame
 * path stripped. `stroke` → `currentColor` (follows text colour + light/dark); the
 * path and `stroke-width: 1.6` are kept VERBATIM (designer vector — §6 snap rule
 * excludes icons).
 */
Icon.register("close", ({ key, ...props }: Record<string, any>) => (
    <svg key={key} {...props} viewBox="0 0 16 16" fill="none">
        <path
            d="M12 4L4 12M4 4L12 12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
));
