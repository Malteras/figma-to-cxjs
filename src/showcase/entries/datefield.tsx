import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { DateField, LabelsTopLayout, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **DateField** — a leaf widget mapping 1:1 to the CxJS
 * `DateField` (kind-1, themed not wrapped, like Button/Checkbox/Input/LookupField).
 * `DateField` is a text field whose dropdown renders a cx `Calendar`; each instance
 * is a vanilla widget and the DS look comes entirely from the token layer plus the
 * theme-map reconciliation — never per-instance CSS.
 *
 * Source of truth: the DS "DateField" master (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `588:1353`, page "Calendar") — which is the calendar PANEL itself (month-nav
 * header + day grid) — plus the Day Picker primitive set (`579:1426`). The text
 * field shell reuses the six DS input states from the shared standard-field theme
 * map (`src/theme/maps/input.scss`), so the closed field is DS-correct for free.
 * The calendar dropdown's day cells (hover, selected + teal ring, today, outside)
 * are reconciled in `src/theme/maps/calendar.scss`; the panel needs no rules (its
 * bg/padding/radius/border already resolve to the DS via the `cx-calendar/*` token
 * layer + themePreset).
 *
 * Scope: **single-date** (decided with the user). The DS Range / Range-Disabled day
 * states are token-reconciled in the theme map, but range interaction is deferred
 * (alongside MonthField / DateTimeField). Label placement is top (DS "Label" above
 * the box) via `LabelsTopLayout`. The static gallery shows the prop-driven states
 * (Idle, Disabled, Read-only, Error); the open calendar + hover/focus/selected day
 * are interaction states → demonstrated in the live/bound section by opening a real
 * field and picking a date.
 */
const { $local } = createModel<{
    $local: {
        date: string;
        dueDate: string;
    };
}>();

export const DateFieldShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">DateField</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>DateField</code> (text input + calendar
                dropdown). The field shell reuses the six DS input states from the
                shared standard-field theme map; the dropdown calendar's day cells
                (hover, selected + teal ring, today, outside-month) are reconciled in
                the DateField/Calendar theme map. Variants are props
                (<code>disabled</code>, <code>readOnly</code>,{" "}
                <code>required</code>). Single-date scope.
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
                        <DateField label="Label" value="2026-01-09" />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Disabled
                    </span>
                    <LabelsTopLayout>
                        <DateField label="Label" value="2026-01-09" disabled />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Read-only
                    </span>
                    <LabelsTopLayout>
                        <DateField label="Label" value="2026-01-09" readOnly />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Error</span>
                    <LabelsTopLayout>
                        <DateField
                            label="Label"
                            placeholder="Pick a date"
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
                Click a field to open the calendar dropdown — navigate months and pick
                a day (the selected day shows the DS teal ring; hovered days take the
                DS tint). The required field shows the error state until a date is
                chosen.
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <LabelsTopLayout>
                        <DateField
                            label="Date"
                            value={$local.date}
                            placeholder="Pick a date"
                        />
                        <DateField
                            label="Due date (required)"
                            value={$local.dueDate}
                            placeholder="Pick a date"
                            required
                            validationMode="help"
                        />
                    </LabelsTopLayout>
                </PrivateStore>
            </div>
        </section>
    </div>
));
