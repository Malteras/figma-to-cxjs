import { createFunctionalComponent } from "cx/ui";
import { Label, PrivateStore } from "cx/widgets";

import { KeyboardSlider } from "../../components/keyboard-slider";

/**
 * Showcase entry for the DS **Slider** — a leaf widget mapping 1:1 to the CxJS
 * `Slider` (kind-1, like Switch/Radio). Each instance is a vanilla widget; the DS
 * look comes from the `cx-sliders/*` token layer (`--cx-slider-*` in tailwind.css)
 * plus the §6 reconciliation in `src/theme/maps/slider.scss` — never per-instance
 * CSS. The DS recoloured the slider off the `positive/*` green: the track is
 * `canvas/background`, the fill and handle are `accent/background-active`.
 *
 * Source of truth: the DS Slider node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `4872:11286`, page "Form Elements" → "Inputs"). The real variant set is **Mod
 * (Standard / Range) × State (Default / Hover / Focus / Disabled)** — hover
 * recolours the knob to `accent/background-hover` and raises it to elevation/40;
 * focus draws the DS teal ring on the knob. **Mod is not a CSS mod:** a Standard slider binds `value`
 * (one handle, fill from the left); a Range slider binds `from`+`to` (two handles,
 * fill between). Disabled = 50% opacity.
 *
 * The sliders are bound to a `PrivateStore` with `{ bind, defaultValue }` so they
 * seed at a sensible start value AND stay draggable — a literal `value={40}` is
 * read-only. (A `data={{}}` seed on the store would NOT work: Restate re-projects
 * `data` on every change and reverts the drag.)
 *
 * Labels: the DS Slider node (4872:11286) specs NO label — but each slider carries
 * a DS-styled label for form consistency, via the standalone cx `Label` widget
 * (`.cxb-label`, the same `--cx-label-*` token layer the Input/Select field labels
 * read). It sits above the slider as a sibling because the `KeyboardSlider` wrapper
 * nests the field, so `LabelsTopLayout` (the Input/Select idiom) can't reach it. The
 * disabled row passes `disabled` to the label so it dims 0.5 like a disabled field
 * label (cx `Label.scss`).
 */
export const SliderShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Slider</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>Slider</code>. DS mods Standard/Range are
                expressed by binding <code>value</code> (one handle) vs{" "}
                <code>from</code>+<code>to</code> (two handles); Disabled is the{" "}
                <code>disabled</code> prop. Drag, or focus a handle and use arrow
                keys (Shift = ×10, Home/End = min/max) — keyboard support comes
                from the <code>KeyboardSlider</code> wrapper, since the cx widget
                is drag-only.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Variants
            </h2>
            <PrivateStore>
                <div class="flex flex-col gap-5 p-5 rounded-md border border-global-border bg-surface-background w-fit">
                    <div class="flex flex-col">
                        <Label>Standard</Label>
                        <KeyboardSlider
                            value={{ bind: "$local.volume", defaultValue: 40 }}
                            showValue
                        />
                    </div>
                    <div class="flex flex-col">
                        <Label>Range</Label>
                        <KeyboardSlider
                            from={{ bind: "$local.priceFrom", defaultValue: 20 }}
                            to={{ bind: "$local.priceTo", defaultValue: 70 }}
                            showValue
                        />
                    </div>
                    <div class="flex flex-col">
                        <Label disabled>Standard · disabled</Label>
                        <KeyboardSlider
                            value={{ bind: "$local.disabled", defaultValue: 40 }}
                            disabled
                            showValue
                        />
                    </div>
                </div>
            </PrivateStore>
        </section>
    </div>
));
