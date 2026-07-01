import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { TextField, LabelsTopLayout, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Input Field** — a leaf widget mapping 1:1 to the
 * CxJS `TextField` (kind-1, like Button/Checkbox/Radio/Switch). Each instance is a
 * vanilla widget; the DS look comes entirely from the `cx-input/*` token layer (#15)
 * plus the §6 state reconciliation in `src/theme/maps/input.scss` — never per-instance
 * CSS.
 *
 * Source of truth: the DS Input Field node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `203:316`, page "Form Elements"). This is the FIRST DS component that actually
 * defines Hover, Focus AND Error, so the six states — **Idle · Hover · Focus ·
 * Disabled · Read-only · Error** — are reconciled to the real DS spec (not supplied
 * as a11y defaults like the toggles). Idle/Read-only are a transparent box with a
 * `#e4e4e7` border; Hover is a `#fafafa` fill + elevation shadow; Focus is a teal
 * `#0f8c95` border; Error is a red `#e92626` border; Disabled is the idle look at
 * 50% opacity.
 *
 * Label placement is top (DS "Label" sits above the box) via `LabelsTopLayout`.
 * The static gallery shows the prop-driven states (Idle, Disabled, Read-only,
 * Error); Hover and Focus are interaction states → demonstrated in the live/bound
 * section by hovering/focusing a real field. That section also proves typing + real
 * `required` validation (red border + inline message).
 */
const { $local } = createModel<{
    $local: {
        name: string;
        email: string;
    };
}>();

export const InputShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Input Field</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>TextField</code>. The DS defines six states
                — Idle, Hover, Focus, Disabled, Read-only, Error — reconciled in the
                shared standard-field theme map. Variants are props
                (<code>disabled</code>, <code>readOnly</code>,{" "}
                <code>required</code>); styling lives in the widget theme map.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                States
            </h2>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Idle
                    </span>
                    <LabelsTopLayout>
                        <TextField label="Label" value="Input value" />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Disabled
                    </span>
                    <LabelsTopLayout>
                        <TextField label="Label" value="Input value" disabled />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Read-only
                    </span>
                    <LabelsTopLayout>
                        <TextField label="Label" value="Input value" readOnly />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Error
                    </span>
                    <LabelsTopLayout>
                        <TextField
                            label="Label"
                            value="Input value"
                            error="This field has an error"
                            visited
                            validationMode="help-block"
                        />
                    </LabelsTopLayout>
                </div>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Live (bound)
            </h2>
            <p class="text-sm text-global-text-subtle">
                Bound to a private store — type to update, tab through to see the
                hover/focus treatment, and leave the required field empty to trigger
                the error state (red border + inline message).
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <LabelsTopLayout>
                        <TextField
                            label="Name"
                            value={$local.name}
                            placeholder="Enter your name"
                        />
                        <TextField
                            label="Email (required)"
                            value={$local.email}
                            placeholder="name@example.com"
                            required
                            validationMode="help"
                        />
                    </LabelsTopLayout>
                </PrivateStore>
            </div>
        </section>
    </div>
));
