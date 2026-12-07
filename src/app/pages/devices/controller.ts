import { Controller, Instance } from "cx/ui";

import { slicePage } from "../../../components/table-footer/util";
import { DEVICES, Device, updateDevice } from "../../data/devices";
import { $devices, DeviceFilter } from "./model";
import { visibleDevices } from "./util";

// A fake delay on purpose: with no backend the read is instant, and the loading state
// would never be seen. Keep it until a real fetch replaces `load`.
const READ_MS = 250;

export class DevicesPageController extends Controller {
    onInit() {
        this.addComputable(
            $devices.visible,
            [
                $devices.records,
                $devices.query,
                $devices.filter,
                $devices.sortField,
                $devices.sortDirection,
            ],
            (
                records: Device[] | undefined,
                query: string,
                filter: DeviceFilter,
                sortField: string,
                sortDirection: string,
            ) =>
                visibleDevices(records ?? [], {
                    query,
                    filter,
                    sortField,
                    sortDirection,
                }),
        );

        // Rows go empty while loading so the loading line shows; `visible` is left alone
        // so the pager keeps its page count instead of jumping on every refresh.
        this.addComputable(
            $devices.rows,
            [
                $devices.loading,
                $devices.visible,
                $devices.page,
                $devices.pageSize,
            ],
            (
                loading: boolean,
                visible: Device[],
                page: number,
                pageSize: number,
            ) => (loading ? [] : slicePage(visible, page, pageSize)),
        );

        this.addTrigger(
            "firstPageOnNarrowing",
            [$devices.query, $devices.filter],
            () => {
                this.store.set($devices.page, 1);
            },
        );

        this.load();
    }

    load() {
        this.store.set($devices.loading, true);

        setTimeout(() => {
            this.store.set($devices.records, [...DEVICES]);
            this.store.set($devices.loading, false);
        }, READ_MS);
    }

    refresh() {
        this.load();
    }

    clearSearchAndFilter() {
        this.store.set($devices.query, "");
        this.store.set($devices.filter, {});
        this.store.set($devices.draft, {});
    }

    openEdit(_e: unknown, instance: Instance) {
        const record: Device = instance.store.get("$record");
        if (!record) return;

        this.store.set($devices.edit, {
            open: true,
            name: record.name,
            title: record.name,
            draft: {
                location: record.location,
                managementIp: record.managementIp,
            },
        });
    }

    saveEdit() {
        const { name, draft } = this.store.get($devices.edit);
        updateDevice(name, draft);

        this.store.set($devices.edit.open, false);
        this.load();
    }
}
