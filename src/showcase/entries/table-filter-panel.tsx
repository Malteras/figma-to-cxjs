import { createModel } from "cx/data";
import {
    ChildNode,
    computable,
    createFunctionalComponent,
    LabelsTopLayout,
} from "cx/ui";
import { Grid, LookupField, TextField } from "cx/widgets";

import { TableActions } from "../../components/table-actions";
import { TableFilterPanel } from "../../components/table-filter-panel";
import { tableFilterFields } from "../../components/table-filter-panel/model";

/**
 * Showcase entry for the DS **Table Filter Panel** (node `684:1041` holding `684:1071`,
 * inside the Table `138:344`; read in place on the Devices screen `653:2151`) — the panel
 * that drops from the action bar's filter button.
 *
 * Everything this panel does is behaviour, so both demos are LIVE over their own store
 * slots and their own copy of the 37 mock devices:
 *
 * - **Filtering a real table** — open it from the filter button, type, and watch the rows
 *   NOT move. Nothing reaches the table until Apply. Clear empties the boxes and the rows
 *   still do not move, which is the rule the panel is built on. The line above the table
 *   prints what the table is actually filtered by, so the gap between what is typed and
 *   what is applied is visible rather than something to take on trust.
 * - **With the expand button** — the same panel, given something for that button to do.
 *   It renders only because a handler was passed; in the first demo the header has just the
 *   ✕. The button's real destination is the full-height side panel, which the DS draws and
 *   nobody has built, so here it only writes a line under the strip.
 *
 * Each demo is its own block with its own action bar, and each panel finds the strip in its
 * own block — so the two never fight over one anchor. They also get their own label for the
 * hole the fields go in, because two panels sharing one label would fight over one set of
 * fields and only the last would show anything.
 */
interface Device {
    id: number;
    name: string;
    mgmIp: string;
    location: string;
    state: string;
}

/** What either panel is filtering on — every key optional, because a filter is partial by nature. */
interface DeviceFilter {
    name?: string;
    mgmIp?: string;
    location?: string;
    state?: string;
}

const { $page } = createModel<{
    $page: {
        /** the first demo: what is typed in the panel, and what the table is filtered by */
        draft: DeviceFilter;
        filter: DeviceFilter;
        searchQuery: string;
        filterOpen: boolean;
        /** the second demo, kept separate so the two panels do not move together */
        expandDraft: DeviceFilter;
        expandFilter: DeviceFilter;
        expandOpen: boolean;
        /** what the expand button wrote last, so the demo can show it did something */
        expandNote: string;
    };
}>();

/**
 * The second demo's own label for the hole its fields go in.
 *
 * Deliberately NOT the component's default: two panels are on this page at once, and a
 * hole's label has to be unique per screen or the two fight over one set of fields and only
 * the last one to claim them shows anything.
 */
const EXPAND_FIELDS = "showcase-expand-filter-fields";

const locations = ["Banja Luka", "Bijeljina", "Prijedor", "Doboj", "Trebinje"];
const states = ["Active", "Provisioning", "Faulted", "Retired"];

/** The pickers' options, in the shape a cx `LookupField` reads. */
const optionsOf = (values: string[]) => values.map((v) => ({ id: v, text: v }));

/**
 * 37 mock devices — the same set the footer demo uses, so the two entries read as the same
 * imaginary screen. Enough rows that a filter visibly cuts the list down.
 */
const devices: Device[] = Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    name: `edge-router-${String(i + 1).padStart(3, "0")}`,
    mgmIp: `10.20.${Math.floor(i / 8)}.${(i % 8) * 16 + 4}`,
    location: locations[i % locations.length],
    state: states[i % states.length],
}));

/**
 * The rows a filter leaves — text matched loosely so typing part of a name is enough, the
 * two pickers matched exactly.
 *
 * This is the SCREEN's job, not the panel's: the panel hands over the values somebody filled
 * in and has no opinion about what filtering means. A screen fetching from a server would
 * send those same values instead of cutting an array.
 */
function matching(filter: DeviceFilter | undefined): Device[] {
    const f = filter || {};
    return devices.filter(
        (d) =>
            (!f.name || d.name.includes(f.name)) &&
            (!f.mgmIp || d.mgmIp.includes(f.mgmIp)) &&
            (!f.location || d.location == f.location) &&
            (!f.state || d.state == f.state),
    );
}

/**
 * A line of quiet explanatory text. Every sentence on this page that is not a heading is one
 * of these — the page introduction, each demo's note, and the line under each strip saying
 * what its table is actually filtered by (the one thing a reader cannot otherwise tell apart
 * from what is merely typed into the panel). One component so the look is written once.
 */
const Note = createFunctionalComponent(({ text }: { text: any }) => (
    <p class="text-sm text-global-text-subtle" text={text} />
));

/** A readable line of what a filter holds, for the caption over each table. */
function describe(filter: DeviceFilter | undefined): string {
    const entries = Object.entries(filter || {});
    if (entries.length == 0) return "nothing — every device is showing";
    return entries.map(([key, value]) => `${key}: ${value}`).join(", ");
}

/** The four fields the Devices list filters on — two boxes to type in and two pickers. */
const deviceFields = (draft: any) => (
    <LabelsTopLayout columns={1}>
        <TextField label="Device Name" value={draft.name} placeholder="edge-router" />
        <TextField label="MGM IP" value={draft.mgmIp} placeholder="10.20." />
        <LookupField
            label="Location"
            value={draft.location}
            options={optionsOf(locations)}
        />
        <LookupField label="State" value={draft.state} options={optionsOf(states)} />
    </LabelsTopLayout>
);

/** One demo block on this page: a small heading, a line of prose, then the live pane. */
interface DemoProps {
    /** the small uppercase heading above the demo */
    title: string;
    /** the sentence explaining what the demo shows */
    note: string;
    /** the strip, the panel, its fields and the table */
    children?: ChildNode | ChildNode[];
}

/**
 * Local layout for one demo block. Two of these sit on the page and they differ only in
 * their words and their wiring, so the shared markup lives here rather than being written
 * out twice — which is also what keeps one set of text classes in one place.
 */
const Demo = createFunctionalComponent(({ title, note, children }: DemoProps) => (
    <section class="flex flex-col gap-3">
        <h2
            class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle"
            text={title}
        />
        <Note text={note} />
        <div class="bg-surface-background rounded-md p-4 flex flex-col gap-3">{children}</div>
    </section>
));

/** The table under each strip, cut down to whatever has been applied. */
const DeviceTable = createFunctionalComponent(({ filter }: { filter: any }) => (
    <Grid
        records={computable(filter, (f) => matching(f))}
        columns={[
            { header: "Device Name", field: "name", sortable: true },
            { header: "MGM IP", field: "mgmIp" },
            { header: "Location", field: "location", sortable: true },
            { header: "State", field: "state", sortable: true },
        ]}
        headerMode="plain"
    />
));

/**
 * The catalog page for the panel. Two live demos over their own store slots — one filtering
 * a real table, one showing the expand button turning up because it was given a handler.
 * See the file overview for what each one is meant to demonstrate.
 */
export const TableFilterPanelShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-4xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Table Filter Panel</h1>
            <Note text="The panel that drops from a table’s filter button. It brings the frame — a heading, a close ✕, and Clear and Apply along the bottom — and leaves the middle empty, because every screen filters on its own columns. Typing changes nothing until Apply is pressed." />
        </header>

        <Demo
            title="Filtering a real table"
            note="Open it from the funnel button and type. The rows do not move until you press Apply, and Clear empties the boxes without putting the rows back — that also takes an Apply. Escape, a click anywhere outside, and the ✕ all close it."
        >
            <TableActions
                query={$page.searchQuery}
                searchPlaceholder="Search devices"
                showPanelToggle={false}
                filterOpen={$page.filterOpen}
                onFilter={(_e, { store }) => store.toggle($page.filterOpen)}
            />

            <TableFilterPanel
                open={$page.filterOpen}
                draft={$page.draft}
                filter={$page.filter}
            />

            {/*
                The fields are filled in by NAME, so the panel never has to know what this
                screen filters on. They bind to the DRAFT, which is what makes the rows sit
                still while somebody types.
            */}
            <div putInto={tableFilterFields}>{deviceFields($page.draft)}</div>

            <Note text={computable($page.filter, (f) => `Filtered by ${describe(f)}`)} />

            <DeviceTable filter={$page.filter} />
        </Demo>

        <Demo
            title="With the expand button"
            note="The same panel, handed something for the expand button to do — so the button appears. Above it had only the ✕. Its real destination is the full-height panel down the side of the table, which the design file draws and nobody has built yet; here it just writes a line."
        >
            <TableActions
                showSearch={false}
                showRefresh={false}
                showPanelToggle={false}
                filterOpen={$page.expandOpen}
                onFilter={(_e, { store }) => store.toggle($page.expandOpen)}
            />

            <TableFilterPanel
                open={$page.expandOpen}
                draft={$page.expandDraft}
                filter={$page.expandFilter}
                fieldsName={EXPAND_FIELDS}
                onExpand={(_e, { store }) =>
                    store.set(
                        $page.expandNote,
                        "Expand pressed — the side panel is a later pass.",
                    )
                }
            />

            <div putInto={EXPAND_FIELDS}>{deviceFields($page.expandDraft)}</div>

            <Note text={$page.expandNote} />

            <DeviceTable filter={$page.expandFilter} />
        </Demo>
    </div>
));
