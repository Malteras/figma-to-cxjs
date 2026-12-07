import { Controller, Instance } from "cx/ui";

import { slicePage } from "../../../components/table-footer/util";
import { DEVICES, Device, updateDevice } from "../../data/devices";
import { $devices, DeviceFilter } from "./model";
import { visibleDevices } from "./util";

/**
 * How long the stand-in read takes.
 *
 * There is no backend here, so reading the records is instant and the loading state
 * would never be on screen long enough to exist. A real fetch will not be instant, and a
 * screen that has never drawn its own loading state has never been proven to have one —
 * so the read is given a beat. Short enough not to be in the way, long enough to see.
 */
const READ_MS = 250;

/**
 * The device list screen's controller.
 *
 * It does three jobs, and they are kept apart on purpose:
 *
 * 1. **Reading the records.** `load` is the only thing that puts records into the
 *    screen, and both the first arrival and the refresh button go through it.
 * 2. **Working out what shows.** Two `addComputable`s and nothing else — which records
 *    survive the search and the filter, and which slice of those is on this page. No
 *    handler writes either of them, so there is exactly one place that decides what is
 *    on screen.
 * 3. **Answering the buttons.** Refresh, the pencil, Save. These are the only methods
 *    the markup calls.
 *
 * The split follows the sibling screen (`./[deviceId]/controller.ts`): anything DERIVED
 * from something else is an `addComputable`, and anything that is a fact about something
 * HAPPENING — arriving, searching, filtering — is an `addTrigger`.
 */
export class DevicesPageController extends Controller {
    onInit() {
        // Nothing is seeded here. Every slot this screen reads starts empty, and empty
        // is what an unwritten slot already IS — so seeding one with "", {}, [] or the
        // first page number would only be writing a value the store already behaves as
        // if it had. What makes that safe is that the readers all handle an unset slot:
        // the search matches everything on no query, the filter keeps everything on no
        // filter, the pickers offer nothing while there are no records, and the pager
        // and the slicer both read an unset page as page one.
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

        // The rows on screen — and while a read is running there are none, which is what
        // puts the loading line in the table body. Pressing refresh otherwise leaves the
        // old rows sitting there: the table is not empty, so the line that only shows on
        // an empty table never appears, and the button looks dead.
        //
        // Only the ROWS clear. `visible` is left alone on purpose, so the pager below
        // keeps its page count and does not collapse to one page and back on every read
        // (R7 — the furniture holds still).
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

        // Searching or filtering makes the list shorter, and the page number does not
        // shrink with it — type into the search box while on page three and the table
        // goes blank while being perfectly correct. Both go back to page one.
        this.addTrigger(
            "firstPageOnNarrowing",
            [$devices.query, $devices.filter],
            () => {
                this.store.set($devices.page, 1);
            },
        );

        this.load();
    }

    /**
     * Read the records into the screen.
     *
     * A copy, not the array itself: the list is free to sort and slice what it holds
     * without reordering the records the device screen reads. Edits go the other way,
     * through `updateDevice`, and are picked up the next time this runs.
     */
    load() {
        this.store.set($devices.loading, true);

        setTimeout(() => {
            this.store.set($devices.records, [...DEVICES]);
            this.store.set($devices.loading, false);
        }, READ_MS);
    }

    /** The refresh button. Visibly re-reads, which is how an edit is seen to have stuck. */
    refresh() {
        this.load();
    }

    /**
     * Empty the search box and the filter, from the no-results message.
     *
     * The draft goes too, so re-opening the panel shows empty boxes rather than the
     * filter that was just cleared out from under it.
     */
    clearSearchAndFilter() {
        this.store.set($devices.query, "");
        this.store.set($devices.filter, {});
        this.store.set($devices.draft, {});
    }

    /**
     * The pencil on a row — open the dialog on that row's device.
     *
     * The record comes off the row's own store rather than being passed in, because that
     * is where the Grid puts it; every row renders the same button and the only thing
     * telling them apart is which row's scope it was clicked in.
     */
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

    /**
     * Save — write the two editable fields back and re-read.
     *
     * The write goes to the records themselves (`updateDevice`), not to the screen's
     * copy, so the device screen shows the change too. The re-read is what brings it
     * back into this screen, and it goes through the same `load` as the refresh button,
     * so there is one way for records to arrive rather than two.
     */
    saveEdit() {
        const { name, draft } = this.store.get($devices.edit);
        updateDevice(name, draft);

        this.store.set($devices.edit.open, false);
        this.load();
    }

    // Cancel and the ✕ have no method here: they only close and keep nothing, which is
    // what the Window's own close already does (`dismiss` on the button).
}
