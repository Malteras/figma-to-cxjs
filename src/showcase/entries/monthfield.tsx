import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { MonthField, LabelsTopLayout, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **MonthField** — a leaf widget mapping 1:1 to the CxJS
 * `MonthField` (kind-1, themed not wrapped, like Button/Checkbox/Input/DateField).
 * `MonthField` is a text field whose dropdown renders a cx `MonthPicker` (a scrolling
 * year list × a 3-month grid × a quarter column); each instance is a vanilla widget
 * and the DS look comes entirely from the token layer plus the theme-map
 * reconciliation — never per-instance CSS.
 *
 * Source of truth: the DS "MonthField" master (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `572:599`, page "Calendar") — which is the picker PANEL itself — plus the
 * "Primitives MonthFIled" state set (`568:410`). The text field shell reuses the six
 * DS input states from the shared standard-field theme map
 * (`src/theme/maps/input.scss`), and the left calendar icon reuses the DS glyph
 * already registered for DateField (`src/icons/calendar.tsx`), so the closed field is
 * DS-correct for free. The picker panel's cells (month subtle text, teal year/quarter,
 * hover/selected fills, teal selected-focus ring) are reconciled in
 * `src/theme/maps/monthpicker.scss` + `src/theme/overrides/monthpicker.scss`.
 *
 * Scope: **single-month** (mirrors DateField). The DS `range` states are not wired.
 * Label placement is top (DS "Label" above the box) via `LabelsTopLayout`. The static
 * gallery shows the prop-driven states (Idle, Disabled, Read-only, Error); the open
 * picker + hover/focus/selected month are interaction states → demonstrated in the
 * live/bound section by opening a real field and picking a month.
 */
const { $local } = createModel<{
    $local: {
        month: string;
        period: string;
    };
}>();

export const MonthFieldShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">MonthField</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>MonthField</code> (text input + month-picker
                dropdown). The field shell + left calendar icon are inherited from the
                shared standard-field theme map and the DateField icon registration; the
                dropdown picker's cells (subtle months, teal year/quarter, hover +
                selected fills, teal selected-focus ring) are reconciled in the
                MonthPicker theme map. Variants are props (<code>disabled</code>,{" "}
                <code>readOnly</code>, <code>required</code>). Single-month scope.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                States
            </h2>
            <div class="grid grid-cols-2 gap-4">
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Idle</span>
                    <LabelsTopLayout>
                        <MonthField label="Label" value="2026-01-01" />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Disabled
                    </span>
                    <LabelsTopLayout>
                        <MonthField label="Label" value="2026-01-01" disabled />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Read-only
                    </span>
                    <LabelsTopLayout>
                        <MonthField label="Label" value="2026-01-01" readOnly />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Error</span>
                    <LabelsTopLayout>
                        <MonthField
                            label="Label"
                            placeholder="Pick a month"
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
                Click a field to open the month-picker dropdown — scroll years and pick a
                month (the selected month shows the DS teal ring; hovered cells take the
                DS tint; year + quarter cells read teal). The required field shows the
                error state until a month is chosen.
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <LabelsTopLayout>
                        <MonthField
                            label="Month"
                            value={$local.month}
                            placeholder="Pick a month"
                        />
                        <MonthField
                            label="Reporting period (required)"
                            value={$local.period}
                            placeholder="Pick a month"
                            required
                            validationMode="help"
                        />
                    </LabelsTopLayout>
                </PrivateStore>
            </div>
        </section>
    </div>
));
