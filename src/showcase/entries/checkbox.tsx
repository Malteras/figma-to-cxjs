import { createModel } from "cx/data";
import { createFunctionalComponent, expr, Instance } from "cx/ui";
import { Checkbox, PrivateStore } from "cx/widgets";

import { Section } from "../../components/section";

/**
 * Showcase entry for the DS **Checkbox** — a leaf widget mapping 1:1 to the CxJS
 * `Checkbox` (kind-1, like Button). Each instance is a vanilla widget; the DS
 * look is achieved entirely by reconciling the widget's state map in
 * `src/theme/maps/checkbox.scss` — never per-instance CSS overrides.
 *
 * Source of truth: the DS Checkbox node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `61:62`, page "Form Elements"). Variant set: Value (Selected / Unselected /
 * Indeterminate) × State (Default / Disabled) — six variants, no Hover/Focus/
 * Error. Props: `value` (+ `indeterminate`) and `disabled`; all DS styling comes
 * from the theme map. Full history/rationale:
 * `.claude/figma-to-cxjs-mapping.md` → "Telco Checkbox".
 *
 * The static gallery uses literal `value` to display the six variants; the live
 * section binds to a `PrivateStore` so the checked + focus interactions are real.
 *
 * The select-all header drives indeterminate with a two-way `GetSet` bind: `get`
 * derives true/false/null from the rows, `set` writes all rows (a read-only
 * `expr` would no-op on click).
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
                (Selected/Unselected/Indeterminate) × State (Default/Disabled)
                are expressed with the <code>value</code>,{" "}
                <code>indeterminate</code> and <code>disabled</code> props; the
                DS styling lives in the widget theme map.
            </p>
        </header>

        <Section title="States" className="w-fit">
            <div class="grid grid-cols-2 gap-4">
                <Checkbox value={false} text="Unselected" />
                <Checkbox value={true} text="Selected" />
                <Checkbox value={false} disabled text="Unselected · disabled" />
                <Checkbox value={true} disabled text="Selected · disabled" />
                <Checkbox indeterminate value={null} text="Indeterminate" />
                <Checkbox
                    indeterminate
                    value={null}
                    disabled
                    text="Indeterminate · disabled"
                />
            </div>
        </Section>

        <Section title="Live (bound)">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    Bound to a private store — click or tab + space to toggle and see
                    the checked fill and the focus ring.
                </p>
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
        </Section>

        <Section title="Indeterminate (third state)" className="w-fit">
            <div class="flex flex-col gap-4">
                <p class="text-sm text-global-text-subtle">
                    The select-all pattern: a column header that's neither fully on nor
                    off when only some rows are checked. The indicator is the DS
                    "Minus" dash inside the filled box.
                </p>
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
                                set: (v: boolean | null, instance: Instance) => {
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
        </Section>
    </div>
));
