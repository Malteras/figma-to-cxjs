import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Switch, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Switch button** — a leaf widget mapping 1:1 to the
 * CxJS `Switch` (kind-1, like Button/Checkbox/Radio). Each instance is a vanilla
 * widget; the DS look comes from the `cx-switch/*` token layer (#15) plus the
 * §6 handle-state strip in `src/theme/maps/switch.scss` — never per-instance CSS.
 *
 * Source of truth: the DS Switch node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `110:171`, page "Form Elements"). The real variant set is **Value (Selected /
 * Unselected) × State (Default / Hover / Focus / Disabled)** — eight variants
 * (Hover + Focus were added to the DS later; no Error state). The track colour
 * changes with the `value`: OFF is the slate `#67676f`, ON is `#494950`, and the
 * `#fcfcfddf` knob slides — both driven by the `value` prop. Both hover states
 * converge on `accent/background-hover`; focus draws the DS teal ring around the
 * pill. Disabled = 50% opacity.
 *
 * The static gallery uses literal `value` to show the four variants; the live
 * section binds to a `PrivateStore` so the toggle + focus ring are real.
 */
const { $local } = createModel<{
    $local: {
        wifi: boolean;
        notifications: boolean;
    };
}>();

export const SwitchShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Switch button</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>Switch</code>. DS variants Value
                (Selected/Unselected) × State (Default/Hover/Focus/Disabled) are
                expressed
                with the <code>value</code> and <code>disabled</code> props; the
                DS styling comes from the token layer + the widget theme map.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                States
            </h2>
            <div class="grid grid-cols-2 gap-4 p-5 rounded-md border border-global-border bg-surface-background w-fit">
                <Switch value={false} text="Off" />
                <Switch value={true} text="On" />
                <Switch value={false} disabled text="Off · disabled" />
                <Switch value={true} disabled text="On · disabled" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live (bound)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Bound to a private store — click or tab + space to toggle and see
                the knob slide and the focus ring.
            </p>
            <div class="flex flex-col gap-3 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <Switch value={$local.wifi} text="Wi-Fi" />
                    <Switch
                        value={$local.notifications}
                        text="Push notifications"
                    />
                </PrivateStore>
            </div>
        </section>
    </div>
));
