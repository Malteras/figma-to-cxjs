import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { DateTimeField, LabelsTopLayout, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **DateTimeField** — a leaf widget mapping 1:1 to the CxJS
 * `DateTimeField` (kind-1, themed not wrapped, like Button/Checkbox/Input/DateField/
 * MonthField). `DateTimeField` is a text field whose dropdown renders a cx
 * `DateTimePicker`: five scrolling wheels (year - month - date, then hours : minutes),
 * each a chevron-up + a bordered three-row clip + a chevron-down. The DS look comes
 * entirely from the token layer plus the theme-map reconciliation — never per-instance
 * CSS.
 *
 * Source of truth: the DS "DateTimeField" master (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `663:1007`, page "Calendar") — which is the picker PANEL itself — plus the "Primitives
 * DateTimeField" state set (`570:414`). The text field shell reuses the six DS input
 * states from the shared standard-field theme map (`src/theme/maps/input.scss`), the left
 * calendar icon reuses the DS glyph registered for DateField (`src/icons/calendar.tsx`),
 * and the wheel arrows reuse the DS Feather chevron already registered as `drop-down`
 * (`src/icons/drop-down.tsx`) — so the closed field and the arrow glyphs are DS-correct
 * for free. The panel (row gaps, column and option geometry, the selection fill, the
 * chevron hover, the dimming of the off-centre rows) is reconciled in
 * `src/theme/maps/datetimepicker.scss` + `src/theme/overrides/datetimepicker.scss`.
 *
 * The `segment` prop drives which wheels the picker shows (`datetime` — the DS master —
 * plus the `date`-only and `time`-only reductions cx supports from the same widget).
 * The static gallery shows the prop-driven states (Idle, Disabled, Read-only, Error);
 * the open picker, the chevron hover and the focus rings are interaction states →
 * demonstrated in the live/bound section by opening a real field.
 */
const { $local } = createModel<{
    $local: {
        timestamp: string;
        due: string;
        startTime: string;
    };
}>();

export const DateTimeFieldShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">DateTimeField</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>DateTimeField</code> (text input + wheel-picker
                dropdown). The field shell, the left calendar icon and the chevron glyphs
                are all inherited from the shared standard-field theme map and the icon
                registry; the picker panel (DS row gaps, 59px columns, the
                strong/background-active selection fill, the chevron hover fill and the
                50% dimming of the off-centre rows) is reconciled in the DateTimePicker
                theme map. Variants are props (<code>segment</code>,{" "}
                <code>disabled</code>, <code>readOnly</code>, <code>required</code>).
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
                        <DateTimeField label="Label" value="2026-05-25T19:21" />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Disabled</span>
                    <LabelsTopLayout>
                        <DateTimeField
                            label="Label"
                            value="2026-05-25T19:21"
                            disabled
                        />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Read-only</span>
                    <LabelsTopLayout>
                        <DateTimeField
                            label="Label"
                            value="2026-05-25T19:21"
                            readOnly
                        />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Error</span>
                    <LabelsTopLayout>
                        <DateTimeField
                            label="Label"
                            placeholder="Pick a date and time"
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
                Click a field to open the picker — scroll or drag a wheel, or use the
                chevrons (they take the DS tint on hover). The focused panel shows the
                a11y ring, and the wheel the arrow keys drive takes the DS teal ring. The
                second and third fields show the <code>date</code> and <code>time</code>{" "}
                segments, which drop the wheels they do not need.
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <LabelsTopLayout>
                        <DateTimeField
                            label="Timestamp"
                            value={$local.timestamp}
                            placeholder="Pick a date and time"
                        />
                        <DateTimeField
                            label="Due date"
                            value={$local.due}
                            segment="date"
                            placeholder="Pick a date"
                        />
                        <DateTimeField
                            label="Start time (required)"
                            value={$local.startTime}
                            segment="time"
                            placeholder="Pick a time"
                            required
                            validationMode="help"
                        />
                    </LabelsTopLayout>
                </PrivateStore>
            </div>
        </section>
    </div>
));
