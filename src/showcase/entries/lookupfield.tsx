import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { LookupField, LabelsTopLayout, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Select Field** — a leaf widget mapping 1:1 to the
 * CxJS `LookupField` (kind-1, themed not wrapped, like Button/Checkbox/Radio/
 * Switch/Input). The `LookupField` was chosen over cx `Select` because cx's
 * `Select` renders a **native `<select>`**: its open list is OS-drawn and its
 * multiselect is a native listbox — neither can be styled to match the DS. The DS
 * Select specs a **custom overlay** (node `749:1704`) with a search field + option
 * list, and **tag chips** for multiselect (node `224:1243`); only `LookupField`'s
 * styleable dropdown + `List` can reproduce them.
 *
 * Source of truth: the DS Select Field node (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `224:1125`, page "Form Elements", section "Inputs"). Its six field-shell states
 * — **Idle · Hover · Focus · Disabled · Read-only · Error** — are **token-for-token
 * identical to the Input Field** and are therefore inherited from the shared
 * `$cx-std-field-state-style-map` reconciled in `src/theme/maps/input.scss`. The
 * ONE field delta (Select focus fill is `strong/background` #fafafa vs Input's
 * transparent) plus every Select-specific part (chevron, overlay, query field,
 * option list, multiselect tags) is reconciled in `src/theme/maps/lookupfield.scss`.
 *
 * Label placement is top (DS "Label" above the box) via `LabelsTopLayout`. The
 * static gallery shows the prop-driven states (Idle, Disabled, Read-only, Error);
 * Hover/Focus/open-overlay are interaction states → demonstrated in the live/bound
 * section by opening a real field (search + options + selection + tag chips).
 */
const { $local } = createModel<{
    $local: {
        country: string | null;
        skills: string[];
        skillRecords: { id: string; text: string }[];
    };
}>();

/** Static option set — ≥7 options so the DS search field shows in the overlay. */
const countries = [
    { id: "rs", text: "Serbia" },
    { id: "de", text: "Germany" },
    { id: "fr", text: "France" },
    { id: "it", text: "Italy" },
    { id: "es", text: "Spain" },
    { id: "nl", text: "Netherlands" },
    { id: "se", text: "Sweden" },
    { id: "no", text: "Norway" },
    { id: "fi", text: "Finland" },
    { id: "pl", text: "Poland" },
];

const skills = [
    { id: "ts", text: "TypeScript" },
    { id: "cx", text: "CxJS" },
    { id: "scss", text: "SCSS" },
    { id: "figma", text: "Figma" },
    { id: "react", text: "React" },
    { id: "node", text: "Node.js" },
    { id: "rust", text: "Rust" },
    { id: "go", text: "Go" },
];

export const LookupFieldShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Select Field</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf widget → CxJS <code>LookupField</code> (custom overlay). The
                field shell reuses the six DS input states from the shared
                standard-field theme map; the chevron, translucent dropdown, search
                field, option list, and multiselect tag chips are reconciled in the
                LookupField theme map. Variants are props (<code>disabled</code>,{" "}
                <code>readOnly</code>, <code>required</code>).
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
                        <LookupField
                            label="Label"
                            value="rs"
                            text="Serbia"
                            options={countries}
                            hideClear
                        />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Disabled
                    </span>
                    <LabelsTopLayout>
                        <LookupField
                            label="Label"
                            value="rs"
                            text="Serbia"
                            options={countries}
                            disabled
                        />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">
                        Read-only
                    </span>
                    <LabelsTopLayout>
                        <LookupField
                            label="Label"
                            value="rs"
                            text="Serbia"
                            options={countries}
                            readOnly
                        />
                    </LabelsTopLayout>
                </div>
                <div class="flex flex-col gap-3 p-4 rounded-md border border-global-border bg-surface-background">
                    <span class="text-sm font-semibold text-global-text">Error</span>
                    <LabelsTopLayout>
                        <LookupField
                            label="Label"
                            options={countries}
                            placeholder="Select a country"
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
                Click a field to open the translucent overlay — type to search the
                option list, pick a value, and (in the multi-select) see the selected
                items render as DS tag chips. The required single-select shows the
                error state until a value is chosen.
            </p>
            <div class="flex flex-col gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <PrivateStore>
                    <LabelsTopLayout>
                        <LookupField
                            label="Country (required)"
                            value={$local.country}
                            options={countries}
                            placeholder="Select a country"
                            required
                            validationMode="help"
                        />
                        <LookupField
                            label="Skills (multi-select)"
                            multiple
                            values={$local.skills}
                            records={$local.skillRecords}
                            options={skills}
                            placeholder="Add skills"
                        />
                    </LabelsTopLayout>
                </PrivateStore>
            </div>
        </section>
    </div>
));
