import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { SplitButton } from "../../components/split-button";

/**
 * Showcase entry for the DS **Button** — a leaf widget mapping 1:1 to the CxJS
 * `Button` (see the seed mapping table). Each instance is a vanilla, unstyled
 * widget: variants are expressed purely through CxJS `mod`/props, never CSS
 * overrides.
 *
 * Source of truth: the DS Button node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `24:19` → `28:5`). The real DS `Mod` set is **Neutral / Primary / Subtle /
 * Danger / Link Button** — there is no `Hollow` or `Outline`. Mapping:
 * - Neutral     → default (no mod)
 * - Primary     → `mod="primary"`     - Danger → `mod="danger"`
 * - Subtle      → `mod="subtle"` (= cx `hollow`, reconciled — both names work)
 * - Link Button → `mod="link"`
 *
 * `subtle` maps onto CxJS's stock `hollow` mod (same concept), exposed under both
 * names; `link` is app-added; primary/danger are reconciled to the exact DS
 * tokens — all in `src/theme/maps/button.scss`. State = Disabled → `disabled`
 * (uniform DS disabled look across every mod).
 *
 * The page also showcases the composed **Split Button** (DS "Floating Button",
 * node `818:1865`): a floating card + two `mod="subtle"` Buttons + a `Dropdown`
 * with an open content slot. No CxJS widget covers a split button, so it lives
 * as a catalog component in `src/components/split-button/`; its DS "States" are
 * interaction states (hover the halves; click the chevron), demonstrated live.
 */
export const ButtonShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Button</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code class="font-mono">Button</code>. Variants
                map to <code class="font-mono">mod</code> / props — no per-instance
                styling.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Mods
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Button text="Neutral" />
                <Button mod="subtle" text="Subtle" />
                <Button mod="primary" text="Primary" />
                <Button mod="danger" text="Danger" />
                <Button mod="link" text="Link Button" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                With icon
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Button icon="search" text="Neutral" />
                <Button mod="subtle" icon="search" text="Subtle" />
                <Button mod="primary" icon="search" text="Primary" />
                <Button mod="danger" icon="search" text="Danger" />
                <Button mod="link" icon="search" text="Link Button" />
                <Button icon="search" />
                <Button mod="subtle" icon="search" />
                <Button mod="primary" icon="search" />
                <Button mod="danger" icon="search" />
                <Button mod="link" icon="search" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Disabled
            </h2>
            <div class="flex flex-wrap items-center gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Button disabled text="Neutral" />
                <Button mod="subtle" disabled text="Subtle" />
                <Button mod="primary" disabled text="Primary" />
                <Button mod="danger" disabled text="Danger" />
                <Button mod="link" disabled text="Link Button" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Split button
            </h2>
            <p class="text-sm text-global-text-subtle">
                Composed catalog component → floating card + two{" "}
                <code class="font-mono">mod="subtle"</code> Buttons + a CxJS{" "}
                <code class="font-mono">Dropdown</code> with an open content slot.
                Hover the halves; click the chevron to open.
            </p>
            <div class="flex flex-wrap items-start gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <SplitButton
                    text="Split Button"
                    icon="search"
                    onClick={() => alert("Primary action")}
                >
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        icon="search"
                        text="First action"
                    />
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        text="Second action"
                    />
                    <Button
                        mod="hollow"
                        className="text-left w-full"
                        text="Third action"
                    />
                </SplitButton>
            </div>
        </section>
    </div>
));
