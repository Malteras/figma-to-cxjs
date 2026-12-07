import {
    computable,
    createFunctionalComponent,
    LabelsTopLayout,
    PureContainer,
} from "cx/ui";
import {
    Button,
    Grid,
    GridColumnConfig,
    Link,
    LookupField,
    TextField,
} from "cx/widgets";

import { Breadcrumbs } from "../../../components/breadcrumbs";
import { TableActions } from "../../../components/table-actions";
import { TableFilterPanel } from "../../../components/table-filter-panel";
import { tableFilterFields } from "../../../components/table-filter-panel/model";
import { TableFooter } from "../../../components/table-footer";
import { Tag } from "../../../components/tag";
import { contentName } from "../../content-names";
import { DevicesPageController } from "./controller";
import { $devices } from "./model";
import { DeviceEditDialog } from "./edit-dialog";
import { locationOptions, statusOptions, STATUS_SORT_FIELD } from "./util";

/**
 * The six columns, left to right, exactly as the frame orders them.
 *
 * Two are fixed and four share what is left, which is what the frame's own widths say:
 * the name column is pinned at 300 so a long device name does not squeeze everything
 * else, and the pencil column at 50 because it holds one button.
 *
 * **Only three columns sort**, and that is drawn rather than decided: the frame gives
 * sort arrows to Type, Location and State and withholds them from Device Name and mgm
 * ip. A list whose main column cannot be sorted looks like an oversight, so it is
 * flagged to the designer — but it is built as drawn, because the render is truth.
 */
const columns: GridColumnConfig[] = [
    {
        header: "Device Name",
        field: "name",
        width: 300,
        // The link, not the whole cell. cx's own Link handles an app address properly —
        // it keeps the real path on the anchor, so hover, copy-link and open-in-new-tab
        // all behave, and takes over only a plain left-click to move inside the app
        // instead of reloading it.
        items: (
            <Link
                href={{ tpl: "~/devices/{$record.name}" }}
                text={{ bind: "$record.name" }}
            />
        ),
    },
    { header: "Type", field: "chassis", sortable: true },
    { header: "Location", field: "location", sortable: true },
    { header: "mgm ip", field: "managementIp" },
    {
        header: "State",
        // The chip's word and its colour travel together off the record, so the column
        // sorts on the word rather than on anything it renders.
        sortField: STATUS_SORT_FIELD,
        sortable: true,
        items: (
            <Tag
                text={{ bind: "$record.status.text" }}
                mod={{ bind: "$record.status.mod" } as never}
            />
        ),
    },
    {
        // No header text — the frame draws this column with an empty head.
        header: "",
        width: 50,
        align: "center",
        items: (
            <Button
                mod="subtle"
                icon="edit"
                aria-label="Edit device"
                onClick={(e: unknown, instance: any) =>
                    instance
                        .getControllerByType(DevicesPageController)
                        .openEdit(e, instance)
                }
            />
        ),
    },
];

/**
 * **Devices** — the device list screen at `~/devices`.
 *
 * ## The whole screen is one table
 *
 * There is no heading block here, and no empty strip where one would go. The frame
 * leaves that band blank, and a blank band in a frame is an oversight to leave out
 * rather than a space to reserve — the heading spot is filled by the pages that have a
 * heading, and this one simply does not fill it.
 *
 * Everything else on screen belongs to the table, not to this page: the search box, the
 * filter button and refresh above it, and the page numbers and rows-per-page below. They
 * arrive as three catalog components (`TableActions`, `TableFilterPanel`, `TableFooter`)
 * that a table brings with it, and this page's job is to say which parts show and what
 * they are wired to.
 *
 * ## What a click does, and what it does not
 *
 * Only the device name does anything. It is a link to that device's own screen, and
 * clicking anywhere else on the row does nothing at all — no selection, no navigation.
 * That is what the clickable prototype does, checked rather than assumed, so the Grid is
 * deliberately given no `selection`.
 *
 * ## One folder holds this screen and the screen below it
 *
 * `~/devices/:deviceId` lives in `./[deviceId]/` — a folder inside this one, named after
 * the piece of the address it matches, because its address is inside this one. Folder
 * depth follows address depth and the folder names spell the address out, so a screen is
 * found by walking the address rather than by knowing which file somebody named it after.
 *
 * ## The trail
 *
 * One crumb, reading just "Devices" — the plainest of the three shapes the design uses,
 * and the one every top-level screen gets. It is a fixed list rather than something
 * worked out at runtime because this file only ever renders at one address. No back
 * arrow: there is nowhere above a top-level screen to go.
 */
export const DevicesPage = createFunctionalComponent(() => (
    <PureContainer controller={DevicesPageController}>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={[{ text: "Devices" }]}
        />

        <PureContainer putInto={contentName.body}>
            <div class="flex min-h-0 flex-1 flex-col p-3">
                <TableActions
                    query={$devices.query}
                    // Nothing is drawn anywhere for what the far-right button would
                    // open, so it does not ship inert — see the ticket's note to the
                    // designer.
                    showPanelToggle={false}
                    filterOpen={$devices.filterOpen}
                    onFilter={(_e, { store }) =>
                        store.toggle($devices.filterOpen)
                    }
                    onRefresh={(_e, instance) =>
                        instance
                            .getControllerByType(DevicesPageController)
                            .refresh()
                    }
                />

                <TableFilterPanel
                    open={$devices.filterOpen}
                    draft={$devices.draft}
                    filter={$devices.filter}
                />

                {/*
                    The panel brings the frame and this page brings the fields, handed
                    over by name. The four are in the order the frame draws them, and
                    every one of them binds to the DRAFT — which is what makes the rows
                    sit still while somebody is still typing.

                    Name and MGM IP are text boxes although the frame draws all four as
                    pickers: picking a device name out of a list of every device name is
                    useless past one screenful. Flagged to the designer.
                */}
                <div putInto={tableFilterFields}>
                    <LabelsTopLayout columns={1}>
                        <TextField
                            label="Device Name"
                            value={$devices.draft.name}
                            placeholder="Filter by Device Name"
                        />
                        <LookupField
                            label="Location"
                            value={$devices.draft.location}
                            options={computable(
                                $devices.records,
                                locationOptions,
                            )}
                        />
                        <LookupField
                            label="State"
                            value={$devices.draft.status}
                            options={computable(
                                $devices.records,
                                statusOptions,
                            )}
                        />
                        <TextField
                            label="MGM IP"
                            value={$devices.draft.managementIp}
                            placeholder="Filter by MGM IP"
                        />
                    </LabelsTopLayout>
                </div>

                {/*
                    The table itself, and it is ALWAYS here — header row, sort arrows and
                    all — whatever is going on with the records.

                    An earlier pass swapped the whole table out for a loading line, which
                    made the bar above it, the column heads and the pager vanish and come
                    back on every read. Those are the fixed furniture of the screen: they
                    do not depend on the records, so they must not move when the records
                    do (QA, 2026-09-11). Only the BODY changes — which is what
                    `emptyText` is: a full-width line where the rows would be.
                */}
                <Grid
                    mod="density-md"
                    className="min-h-0 flex-1"
                    border={false}
                    records={$devices.rows}
                    scrollable
                    keyField="name"
                    columns={columns}
                    headerMode="plain"
                    clearableSort
                    remoteSort
                    sortField={$devices.sortField}
                    sortDirection={$devices.sortDirection}
                    /*
                        Said inside the table body while the read is running. It goes
                        quiet the moment the records land — and stays quiet when nothing
                        matched, because that case has its own block underneath with
                        something to DO in it, and two messages about one empty table
                        read as a bug.
                    */
                    emptyText={computable($devices.loading, (loading) =>
                        loading ? "Loading devices…" : "No devices",
                    )}
                />

                {/*
                    Nothing matched. Reachable by typing one letter too many in the
                    search box, so without it the body is simply blank and reads as
                    broken. It sits under the table rather than replacing it, so the
                    search box that caused it is still on screen and still holding what
                    was typed. Nothing is drawn for this state — it is written here and
                    flagged to the designer.
                */}
                <div
                    class="flex flex-col items-start gap-3 px-3 py-6"
                    visible={computable(
                        $devices.loading,
                        $devices.visible,
                        (loading, rows) => !loading && (rows?.length ?? 0) == 0,
                    )}
                >
                    <h2 class="text-lg font-medium text-global-text">
                        No devices match
                    </h2>
                    <p class="text-sm text-global-text-subtle">
                        Nothing here matches what is in the search box and the
                        filter. Clear them to see every device again.
                    </p>
                    <Button
                        text="Clear search and filter"
                        onClick={(_e, instance) =>
                            instance
                                .getControllerByType(DevicesPageController)
                                .clearSearchAndFilter()
                        }
                    />
                </div>

                <TableFooter
                    page={$devices.page}
                    pageSize={$devices.pageSize}
                    recordCount={computable(
                        $devices.visible,
                        (rows) => rows?.length ?? 0,
                    )}
                />
            </div>
        </PureContainer>

        <DeviceEditDialog />
    </PureContainer>
));
