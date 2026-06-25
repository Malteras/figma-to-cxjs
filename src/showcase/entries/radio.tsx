import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Radio, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Radio button** — a leaf widget mapping 1:1 to the
 * CxJS `Radio` (kind-1, like Button/Checkbox). Each instance is a vanilla widget;
 * the DS look is achieved entirely by reconciling the widget's state map in
 * `src/theme/maps/radio.scss` — never per-instance CSS overrides.
 *
 * Source of truth: the DS Radio button node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `110:274`, page "Form Elements"). The real variant set is **Value (Selected /
 * Unselected) × State (Default / Disabled)** — four variants, with NO Hover,
 * Focus, Error, or Indeterminate state. A radio is "selected" when its `option`
 * equals its bound `value`; the dot (`#51515c`), ring (`#e4e4e7`) and 50%-opacity
 * disabled all come from the theme map (the `cx-radio/*` token layer, #15). cx
 * draws the dot itself (`:before`, currentColor) — there is no fill, unlike the
 * Checkbox.
 *
 * The static gallery uses literal `value`/`option` pairs to display the four
 * variants; the live section binds a group to a `PrivateStore` so single-select
 * and the focus ring are real.
 */
const { $local } = createModel<{
    $local: {
        plan: string;
    };
}>();

export const RadioShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Radio button</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>Radio</code>. DS variants Value
                (Selected/Unselected) × State (Default/Disabled) are expressed
                with the <code>value</code>/<code>option</code> pair and the{" "}
                <code>disabled</code> prop; the DS styling lives in the widget
                theme map.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                States
            </h2>
            <div class="grid grid-cols-2 gap-4 p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Radio value="a" option="b" text="Unselected" />
                <Radio value="a" option="a" text="Selected" />
                <Radio value="a" option="b" disabled text="Unselected · disabled" />
                <Radio value="a" option="a" disabled text="Selected · disabled" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live (group)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Bound to a private store — click or tab + space to select. Radios
                sharing a <code>value</code> bind are mutually exclusive; only one
                option is selectable at a time.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <Radio value={$local.plan} option="basic" text="Basic" />
                    <Radio value={$local.plan} option="pro" text="Pro" />
                    <Radio
                        value={$local.plan}
                        option="enterprise"
                        text="Enterprise"
                    />
                </PrivateStore>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Disabled (group)
            </h2>
            <p class="text-sm text-global-text-subtle">
                A fully disabled group — the pre-selected option keeps the
                #51515c dot, dimmed to 50% opacity along with its label.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <Radio value="annual" option="monthly" disabled text="Monthly" />
                <Radio value="annual" option="annual" disabled text="Annual" />
            </div>
        </section>
    </div>
));
