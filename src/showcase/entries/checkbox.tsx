import { createModel } from "cx/data";
import { createFunctionalComponent, expr } from "cx/ui";
import { Checkbox, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Checkbox** — a leaf widget mapping 1:1 to the CxJS
 * `Checkbox` (kind-1, like Button). Each instance is a vanilla widget; the DS
 * look is achieved entirely by reconciling the widget's state map in
 * `src/theme/maps/checkbox.scss` — never per-instance CSS overrides.
 *
 * Source of truth: the DS Checkbox node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `61:62`, page "Form Elements"). The real variant set is **Value (Selected /
 * Unselected) × State (Default / Disabled)** — four variants, with NO Hover,
 * Focus, Error, or Indeterminate state. So the only props in play are `value`
 * (checked) and `disabled`; the checked fill (`#51515c`), checkmark colour
 * (`#e4e4e7`), 4px radius and 50%-opacity disabled all come from the theme map
 * (the first widget to consume the `cx-checkbox/*` component-token layer, #15).
 *
 * The static gallery uses literal `value` to display the four variants; the live
 * section binds to a `PrivateStore` so the checked + focus interactions are real.
 *
 * **Indeterminate (third state).** The DS has no indeterminate variant — it's added
 * on request for the select-all pattern (a column header that's neither fully on nor
 * off). cx renders it from `indeterminate` + `value == null`; the look (filled box +
 * dash) is reconciled in `theme/maps/checkbox.scss`. The header drives it with a
 * two-way `GetSet` bind: `get` derives true/false/null from the rows, `set` writes
 * all rows (a read-only `expr` would no-op on click).
 */
const { $local } = createModel<{
    $local: {
        terms: boolean;
        newsletter: boolean;
        rowMobile: boolean;
        rowTablet: boolean;
        rowDesktop: boolean;
    };
}>();

export const CheckboxShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Checkbox</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>Checkbox</code>. DS variants Value
                (Selected/Unselected) × State (Default/Disabled) are expressed
                with the <code>value</code> and <code>disabled</code> props; the
                DS styling lives in the widget theme map.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                States
            </h2>
            <div class="grid grid-cols-2 gap-4 p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Checkbox value={false} text="Unselected" />
                <Checkbox value={true} text="Selected" />
                <Checkbox value={false} disabled text="Unselected · disabled" />
                <Checkbox value={true} disabled text="Selected · disabled" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live (bound)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Bound to a private store — click or tab + space to toggle and see
                the checked fill and the focus ring.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <Checkbox
                        value={$local.terms}
                        text="I accept the terms and conditions"
                    />
                    <Checkbox
                        value={$local.newsletter}
                        text="Send me the newsletter"
                    />
                </PrivateStore>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Indeterminate (third state)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Not in the DS — added for the select-all pattern: a column header
                that's neither fully on nor off when only some rows are checked. The
                indicator is a dash inside the filled box.
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Checkbox indeterminate value={null} text="Indeterminate" />

                <PrivateStore>
                    <div class="flex flex-col gap-3">
                        <Checkbox
                            indeterminate
                            text="Select all devices"
                            value={{
                                get: expr(
                                    $local.rowMobile,
                                    $local.rowTablet,
                                    $local.rowDesktop,
                                    (a, b, c) => {
                                        const n = [a, b, c].filter(Boolean).length;
                                        return n === 0 ? false : n === 3 ? true : null;
                                    },
                                ),
                                set: (v, instance) => {
                                    instance.store.set($local.rowMobile, !!v);
                                    instance.store.set($local.rowTablet, !!v);
                                    instance.store.set($local.rowDesktop, !!v);
                                    return true;
                                },
                            }}
                        />
                        <div class="flex flex-col gap-2 pl-6">
                            <Checkbox value={$local.rowMobile} text="Mobile" />
                            <Checkbox value={$local.rowTablet} text="Tablet" />
                            <Checkbox value={$local.rowDesktop} text="Desktop" />
                        </div>
                    </div>
                </PrivateStore>
            </div>
        </section>
    </div>
));
