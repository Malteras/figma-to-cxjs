import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { Section } from "../../components/section";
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
 *
 * The page also carries a **design-review section** ("Open question for design"):
 * the DS Neutral button's whole resting outline is drawn OUTSIDE its box
 * (`elevation/30` is a drop shadow, not a border), so its visual footprint exceeds
 * its layout footprint and every clipped/scrolling ancestor slices it — and CxJS
 * ships ~10 of those. The section puts the current button and a bordered
 * alternative inside identical clipping containers so the two can be compared
 * live. The alternative is an ILLUSTRATION ONLY (`.clipdemo_proposed`, styled in
 * `src/showcase/index.scss`), deliberately not a DS mod and not in `theme/maps/` —
 * the shipped button stays faithful to the Figma node until design rules on it.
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

        <Section title="Mods">
            <div class="flex flex-wrap items-center gap-3">
                <Button text="Neutral" />
                <Button mod="subtle" text="Subtle" />
                <Button mod="primary" text="Primary" />
                <Button mod="danger" text="Danger" />
                <Button mod="link" text="Link Button" />
            </div>
        </Section>

        <Section title="With icon">
            <div class="flex flex-wrap items-center gap-3">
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
        </Section>

        <Section title="Disabled">
            <div class="flex flex-wrap items-center gap-3">
                <Button disabled text="Neutral" />
                <Button mod="subtle" disabled text="Subtle" />
                <Button mod="primary" disabled text="Primary" />
                <Button mod="danger" disabled text="Danger" />
                <Button mod="link" disabled text="Link Button" />
            </div>
        </Section>

        <Section title="⚠️ Open question for design — the button has no edge of its own">
            <div class="flex flex-col gap-4">
                <p class="text-sm text-global-text-subtle">
                    The DS Neutral button draws its whole resting outline{" "}
                    <strong class="font-semibold text-global-text">outside</strong>{" "}
                    its own box — <code class="font-mono">elevation/30</code> is a
                    drop shadow, not a border. So the button takes up more room on
                    screen than it does in the layout, and anything that scrolls or
                    clips cuts the outline off. CxJS clips in about ten places
                    (section bodies, lists, grid bodies and cells, calendars,
                    dropdowns, overlays, scrollers), so a button sitting at the edge
                    of any of them renders half-drawn. It is not just the resting
                    edge: the hover lift (<code class="font-mono">elevation/40</code>)
                    and the focus ring stick out too, and a focus ring that vanishes
                    at a container edge is an accessibility problem.
                </p>
                <p class="text-sm text-global-text-subtle">
                    Both boxes below are the same clipping container — the dashed line
                    is where it cuts. Same button, same fill, same radius. Hover them,
                    and tab into them to compare the focus ring.
                </p>
                <div class="flex flex-wrap gap-6">
                    <div class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-global-text-subtle">
                            TODAY — elevation/30 shadow
                        </span>
                        <div class="clipdemo_box flex flex-wrap items-center gap-3">
                            <Button text="Neutral" />
                            <Button icon="search" text="Save" />
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <span class="text-xs font-semibold text-global-text-subtle">
                            PROPOSED — 1px global/border
                        </span>
                        <div class="clipdemo_box flex flex-wrap items-center gap-3">
                            <Button className="clipdemo_proposed" text="Neutral" />
                            <Button
                                className="clipdemo_proposed"
                                icon="search"
                                text="Save"
                            />
                        </div>
                    </div>
                </div>
                <p class="text-sm text-global-text-subtle">
                    The proposal moves the edge inside the box: the{" "}
                    <code class="font-mono">global/border</code> the token layer
                    already ships, hover swapping the fill to{" "}
                    <code class="font-mono">strong/background-hover</code> instead of
                    lifting, and the focus ring drawn inside. Nothing paints outside
                    the border box, so no container can cut it — anywhere. The cost is
                    a slightly crisper edge and the loss of the hover lift. The
                    alternative is that every scrolling container in the app reserves
                    empty space around its contents, forever.
                </p>
                <p class="text-sm text-global-text-subtle">
                    Same question applies one level up to anything whose look{" "}
                    <em>is</em> a shadow — the Split Button card below and the
                    Breadcrumb floating back button both get clipped the same way.
                    Worth noting the DS node defines no focus state at all (there is a
                    comment on it asking whether one is missing), so we are inventing
                    that either way.
                </p>
            </div>
        </Section>

        <Section title="Split button">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    Composed catalog component → floating card + two{" "}
                    <code class="font-mono">mod="subtle"</code> Buttons + a CxJS{" "}
                    <code class="font-mono">Dropdown</code> with an open content slot.
                    Hover the halves; click the chevron to open.
                </p>
                <div class="flex flex-wrap items-start gap-3">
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
            </div>
        </Section>
    </div>
));
