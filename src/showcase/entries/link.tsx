import { createFunctionalComponent } from "cx/ui";
import { Icon, Link } from "cx/widgets";

/**
 * Showcase entry for the DS **Link** — mapped 1:1 onto the CxJS `Link` widget (kind:
 * leaf; confirmed with the user). Source of truth: the DS "Navigation" page (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, node `2:103`) → section "Link" (`187:801`) → set
 * `1789:7253`, `State = Idle | Hover`.
 *
 *   • Idle  → `.cxb-link` — `global/text-accent`, font/size/md 13 / regular 400 /
 *     line-height md 18, no underline (theme/overrides/link.scss; cx `Link` has no
 *     `default` map slot).
 *   • Hover → the `hover` key of `$cx-link-state-style-map` — underline only, same
 *     colour and weight (theme/maps/link.scss).
 *
 * §6 audit: cx's only unsanctioned visual is `active: (font-weight: bold)` on a
 * current-route link — the DS defines no such state and specs regular 400 throughout,
 * so it is nulled to the DS weight in the map.
 *
 * This is a **different DS component** from "Link Button", which maps to the app-added
 * Button `mod="link"` — they stay on distinct selectors, as they are distinct nodes.
 *
 * The trailing "External link" glyph is optional in the DS (`icon`, a §7
 * layer-visibility toggle, not a prop) — here it is simply a child that a consumer
 * includes or omits. It is the DS vector, registered as `external-link`
 * (`src/icons/external-link.tsx`), and inherits the link colour via `currentColor`.
 *
 * 🛑 **The DS defines no Focus state for Link** (Idle and Hover only). A link is
 * interactive, so per the mandatory-states rule the cx theme focus ring is applied as
 * the a11y default and the gap is flagged to the designer — it is the one
 * un-reconciled value in this component. Tab to the links below to see it.
 */
export const LinkShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Link</h1>
            <p class="text-sm text-global-text-subtle">
                CxJS <code>Link</code> widget reconciled to the DS. Accent-coloured
                body text that underlines on hover; an optional trailing{" "}
                <code>external-link</code> glyph inherits the link colour. Hover and Tab
                to the links to see both states — the focus ring is an accessibility
                default, not a DS-specified value.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Idle and hover
            </h2>
            <div class="flex flex-col items-start gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Link href="#/link-demo" text="Link" />
                <Link href="#/link-demo">
                    Documentation
                    <Icon name="external-link" />
                </Link>
                <p class="text-sm text-global-text">
                    Inline in a sentence, a{" "}
                    <Link href="#/link-demo" text="link" /> sits on the text baseline
                    and picks up the DS accent colour.
                </p>
            </div>
        </section>
    </div>
));
