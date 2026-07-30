import { createModel } from "cx/data";
import { createFunctionalComponent, PropertySelection } from "cx/ui";
import { Grid, PrivateStore } from "cx/widgets";

/**
 * Showcase entry for the DS **Table** — mapped onto the CxJS `Grid` widget (kind:
 * subtree, per the mapping table "Table+Row+Cell → Grid"). Source of truth: the
 * Telco DS "Table" (file `YNlF4oqlgUjnRPRW7AWVZg`, node `138:344`) — drilled
 * per-variant against the Header Cell (`1670:3642`), Row (`139:444`) and Cell
 * (`1932:3761`) masters, plus the composed Example (`833:2473`).
 *
 * ── SCOPE — the CORE flat grid (tracer slice) ──────────────────────────────────
 * The DS Table is a full data-grid system: an actions toolbar (search / filter /
 * refresh / config), a sortable header, a body that can be flat OR a tree-grid, a
 * custom scrollbar, a footer (pagination + page-size Select), and Filter Form
 * variants (Hidden / Dropdown / Aside). This entry covers ONLY the core flat grid —
 * columns, sortable headers, selectable rows with the DS hover/active tints, and
 * the Table Cell Default vs Compact density. The toolbar, footer, scrollbar, tree
 * mode, and filter forms are deliberately later passes.
 *
 * ── STATES (all reconciled in `theme/maps/grid.scss`) ──────────────────────────
 * Header hover/sorted take the DS `strong/background-hover` / `-active` tints; a
 * selected row (DS "Active") takes `strong/background-active` with the text staying
 * `global/text` (NOT cx's stock accent-blue selected fill). `headerMode="plain"`
 * drops cx's boxed-header border for the DS's borderless header. Hover, selection,
 * and sort are all interaction states, so they are shown live below.
 */
interface Task {
    id: number;
    task: string;
    start: string;
    end: string;
    status: string;
    tags: string;
}

const { $page } = createModel<{
    $page: {
        selectedId: number;
        selectedCompactId: number;
        sortField: string;
        sortDirection: string;
    };
}>();

const tasks: Task[] = [
    { id: 1, task: "update_workflow_reference", start: "4/9/2026, 05:22 PM", end: "4/9/2026, 05:22 PM", status: "Completed", tags: "vendor:nokia" },
    { id: 2, task: "provision_edge_node", start: "4/8/2026, 11:04 AM", end: "4/8/2026, 02:31 PM", status: "Completed", tags: "vendor:ericsson" },
    { id: 3, task: "sync_billing_ledger", start: "4/7/2026, 09:15 AM", end: "4/7/2026, 09:48 AM", status: "Completed", tags: "vendor:nokia" },
    { id: 4, task: "rotate_service_certs", start: "4/6/2026, 06:00 AM", end: "4/6/2026, 06:12 AM", status: "Completed", tags: "vendor:cisco" },
    { id: 5, task: "reconcile_inventory", start: "4/5/2026, 08:40 PM", end: "4/5/2026, 09:57 PM", status: "Completed", tags: "vendor:nokia" },
    { id: 6, task: "archive_audit_logs", start: "4/4/2026, 01:20 AM", end: "4/4/2026, 01:53 AM", status: "Completed", tags: "vendor:huawei" },
];

const columns = [
    { header: "Task", field: "task", sortable: true },
    { header: "Start Date", field: "start", sortable: true },
    { header: "End Date", field: "end", sortable: true },
    { header: "Status", field: "status", sortable: true },
    { header: "Tags", field: "tags", sortable: true },
];

export const TableShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-5xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Table</h1>
            <p class="text-sm text-global-text-subtle">
                Subtree → CxJS <code>Grid</code>. This is the core flat grid slice:
                sortable headers, selectable rows, and the Table Cell density mod.
                Click a header to sort (the DS <code>strong/background-active</code>
                tint marks the sorted column); click a row to select it (the DS
                "Active" fill); hover any row for the DS hover tint. The toolbar,
                footer (pagination + page-size), tree mode, and filter forms are
                later passes.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Default density (sortable · single-select)
            </h2>
            <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                <PrivateStore>
                    <Grid
                        records={tasks}
                        keyField="id"
                        columns={columns}
                        headerMode="plain"
                        clearableSort
                        sortField={$page.sortField}
                        sortDirection={$page.sortDirection}
                        selection={{
                            type: PropertySelection,
                            bind: $page.selectedId,
                            keyField: "id",
                        }}
                    />
                </PrivateStore>
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Compact density (Table Cell <code>Mod=Compact</code>)
            </h2>
            <p class="text-sm text-global-text-subtle">
                The DS Table Cell <code>Compact</code> mod tightens each row's
                vertical padding (<code>space/05</code> 2px vs the default{" "}
                <code>space/15</code> 6px), fitting more rows in the same space.
            </p>
            <div class="rounded-md border border-global-border bg-surface-background overflow-hidden">
                <PrivateStore>
                    <Grid
                        mod="compact"
                        records={tasks}
                        keyField="id"
                        columns={columns}
                        headerMode="plain"
                        clearableSort
                        selection={{
                            type: PropertySelection,
                            bind: $page.selectedCompactId,
                            keyField: "id",
                        }}
                    />
                </PrivateStore>
            </div>
        </section>
    </div>
));
