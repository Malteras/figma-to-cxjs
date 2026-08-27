import { createModel } from "cx/data";
import { ChildNode, computable, createFunctionalComponent } from "cx/ui";
import { Grid } from "cx/widgets";

import { Section } from "../../components/section";
import { TableFooter } from "../../components/table-footer";
import { slicePage } from "../../components/table-footer/util";

/**
 * Showcase entry for the DS **Table Footer** (node `318:2236`, inside the Table
 * `138:344`; read again in place on the Devices screen `653:2151`). An assembly of two
 * components that already exist — the catalog `Pagination` and a cx `LookupField` — so
 * this entry is about the behaviour, not the look.
 *
 * Everything the footer does is interaction, so every footer here is LIVE over its own
 * store slots:
 *
 * - **Under a real table** — the page numbers and the picker both change which of the 37
 *   devices you can see. Changing the size while deep in the list drops you back on page
 *   1, in the same write, so there is never a page number pointing past the end.
 * - **Either half alone** — the two halves are independent, and a half that is off leaves
 *   no gap behind it.
 */
interface Device {
    id: number;
    name: string;
    ip: string;
    location: string;
    state: string;
}

const { $page } = createModel<{
    $page: {
        current: number;
        size: number;
        pagesOnlyPage: number;
        pagesOnlySize: number;
        sizeOnlyPage: number;
        sizeOnlySize: number;
    };
}>();

const locations = [
    "Banja Luka",
    "Bijeljina",
    "Prijedor",
    "Doboj",
    "Trebinje",
];
const states = ["Active", "Provisioning", "Faulted", "Retired"];

/**
 * 37 mock devices — enough that all four page sizes behave differently (four pages at 10
 * a page, two at 25, one at 50 and at 100), and a deliberately odd total so the last page
 * is a short one.
 */
const devices: Device[] = Array.from({ length: 37 }, (_, i) => ({
    id: i + 1,
    name: `edge-router-${String(i + 1).padStart(3, "0")}`,
    ip: `10.20.${Math.floor(i / 8)}.${(i % 8) * 16 + 4}`,
    location: locations[i % locations.length],
    state: states[i % states.length],
}));

const columns = [
    { header: "Device Name", field: "name", sortable: true },
    { header: "MGM IP", field: "ip" },
    { header: "Location", field: "location", sortable: true },
    { header: "State", field: "state", sortable: true },
];

/**
 * One paragraph of explanation, in the muted small type every showcase entry uses. Local
 * to this file: three of them say what each demo below is for, and writing the same pair
 * of classes three times is how two of them end up a different grey.
 */
const Blurb = createFunctionalComponent(
    ({ children }: { children?: ChildNode | ChildNode[] }) => (
        <p class="text-sm text-global-text-subtle">{children}</p>
    ),
);

/** Showcase entry for the DS Table Footer — see the file comment above. */
export const TableFooterShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-5xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Table Footer</h1>
            <Blurb>
                The strip under a table's body: page numbers on the left, how many
                rows a page holds on the right. Neither half is built here — the
                page numbers are the catalog <code>Pagination</code> and the picker
                is a cx <code>LookupField</code> (what the DS "Select Field" maps
                onto), so the whole look arrives from the theme. What the footer owns
                is how many pages there are, and where you land when the page size
                changes underneath you.
            </Blurb>
        </header>

        <Section title="Under a real table — 37 devices">
            <div class="flex flex-col gap-3">
                <Blurb>
                    Click a page number or an arrow: the rows change. Change the rows
                    per page: how many rows you see changes, and you go back to page
                    1 — try it from page 4, and notice there is no moment where the
                    table is blank. The DS frame's own <code>12</code> pages and{" "}
                    <code>100</code> rows are placeholder art; the count here is the
                    37 records divided by the size you pick.
                </Blurb>
                <Grid
                    records={computable($page.current, $page.size, (p, size) =>
                        slicePage(devices, p, size),
                    )}
                    keyField="id"
                    columns={columns}
                    headerMode="plain"
                />
                <TableFooter
                    page={$page.current}
                    pageSize={$page.size}
                    recordCount={devices.length}
                />
            </div>
        </Section>

        <Section title="Either half on its own">
            <div class="flex flex-col gap-3">
                <Blurb>
                    Top: a table nobody re-sizes (<code>showPageSize={"{false}"}</code>
                    ). Bottom: the picker alone (
                    <code>showPagination={"{false}"}</code>), sitting at the strip's
                    left inset where the page numbers would have started. In both
                    cases the missing half is not rendered at all, so nothing holds a
                    space open where it would have been.
                </Blurb>
                <TableFooter
                    page={$page.pagesOnlyPage}
                    pageSize={$page.pagesOnlySize}
                    recordCount={devices.length}
                    showPageSize={false}
                />
                <TableFooter
                    page={$page.sizeOnlyPage}
                    pageSize={$page.sizeOnlySize}
                    recordCount={devices.length}
                    showPagination={false}
                />
            </div>
        </Section>
    </div>
));
