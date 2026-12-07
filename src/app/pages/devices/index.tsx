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

// Only Type, Location and State sort — as the frame draws it, though an unsortable name
// column looks like an oversight. Flagged to the designer.
const columns: GridColumnConfig[] = [
    {
        header: "Device Name",
        field: "name",
        width: 300,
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
                    // Hidden although the frame draws it: nothing is designed for it to open.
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

                {/* Name and MGM IP are text boxes though the frame draws pickers: a list of every name is useless. Flagged. */}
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

                {/* Never swapped out while loading — only the body changes (emptyText), so the header and pager stay put (QA). */}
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
                    emptyText={computable($devices.loading, (loading) =>
                        loading ? "Loading devices…" : "No devices",
                    )}
                />

                {/* Not in the design — added so a search with no results isn't a blank table. Flagged to the designer. */}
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
