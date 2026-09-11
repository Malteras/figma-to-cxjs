import { Device } from "../../data/devices";
import { DeviceFilter, DeviceOption } from "./model";

/**
 * Which devices the list shows, and in what order.
 *
 * This is the part of the screen that has no markup in it. The search box, the filter
 * panel and the sortable headers all end up here, because all three are the same
 * question asked three ways — given the records and what the user has typed and clicked,
 * which rows are left? Keeping it out of the markup is what makes it testable at all:
 * every function below takes records in and gives records back, with no store and no
 * widget anywhere near it.
 *
 * ## Why the sort lives here rather than on the Grid
 *
 * cx's `Grid` will sort its own records, and on a table that shows everything at once
 * that is the right answer. This table shows ten rows at a time, and the page is sliced
 * before the Grid ever sees it — so a Grid-side sort would sort the ten rows on screen
 * and leave the other fifteen where they were. It looks correct on page one, which is the
 * only page anyone checks. So the list is sorted whole, here, and sliced afterwards.
 */

/** The columns the search box looks at — everything on the row except the status chip. */
const SEARCHED_FIELDS: (keyof Device)[] = [
    "name",
    "chassis",
    "location",
    "managementIp",
];

/**
 * The sort field the State column asks for. It is a path rather than a key because the
 * word lives inside the record's status, next to the colour it travels with.
 */
export const STATUS_SORT_FIELD = "status.text";

/** What the list was asked to show — one object so the screen passes one thing. */
export interface DevicesQuery {
    /** whatever is in the search box */
    query?: string;
    /** the applied filter — the panel's draft only lands here on Apply */
    filter?: DeviceFilter;
    /** the column being sorted on, or nothing when no header has been clicked */
    sortField?: string;
    /** cx's own two words for the arrow direction */
    sortDirection?: string;
}

/** The value a sort or a search reads off a record, as lower-cased text. */
function valueOf(record: Device, field: string): string {
    const raw =
        field == STATUS_SORT_FIELD
            ? record.status.text
            : (record as unknown as Record<string, unknown>)[field];

    return String(raw ?? "").toLowerCase();
}

/**
 * Does this device match what is in the search box?
 *
 * Any part of any of the four text columns, case-insensitive either way. The status is
 * deliberately not searched: it is what the filter panel's State picker is for, and a
 * search box that also matched it would make the two disagree — typing "Offline" would
 * narrow the list in a way the filter could not then widen.
 */
export function matchesQuery(record: Device, query: string | undefined): boolean {
    const needle = (query ?? "").trim().toLowerCase();
    if (needle == "") return true;

    return SEARCHED_FIELDS.some((field) => valueOf(record, field).includes(needle));
}

/**
 * Does this device match the applied filter?
 *
 * The two text fields match on any part of the value, the way the search box does — they
 * are boxes somebody types a fragment into. The two pickers match the whole value,
 * because a picker offers whole values: choosing one site should not also keep a
 * different site whose name happens to start the same way.
 *
 * An absent or blank field is not a filter at all. The panel already strips blanks on
 * Apply, but this does not lean on that — an empty string reaching here as a filter would
 * quietly mean "keep only devices whose name contains nothing", which is everything, and
 * would be indistinguishable from working.
 */
export function matchesFilter(
    record: Device,
    filter: DeviceFilter | undefined,
): boolean {
    const { name, location, status, managementIp } = filter ?? {};

    return (
        contains(record.name, name) &&
        contains(record.managementIp, managementIp) &&
        equals(record.location, location) &&
        equals(record.status.text, status)
    );
}

/** A typed fragment matches any part of the value; nothing typed matches everything. */
function contains(value: string, fragment: string | undefined): boolean {
    const needle = (fragment ?? "").trim().toLowerCase();
    return needle == "" || value.toLowerCase().includes(needle);
}

/** A picked value matches the whole value; nothing picked matches everything. */
function equals(value: string, picked: string | undefined): boolean {
    const wanted = (picked ?? "").trim();
    return wanted == "" || value == wanted;
}

/**
 * The records in the order a sorted column asks for — a new array, always.
 *
 * A copy rather than a sort in place, because these records are the app's only device
 * data and the device screen reads the same array. Sorting the list must not silently
 * reorder what another screen sees.
 *
 * Comparison is by `localeCompare` on the lower-cased value, so "Alpha" and "alpha" land
 * next to each other rather than all the capitals coming first — which is what a raw
 * string comparison does, and which reads as the sort being broken.
 */
export function sortDevices(
    records: Device[],
    sortField: string | undefined,
    sortDirection: string | undefined,
): Device[] {
    if (!sortField) return [...records];

    const sign = sortDirection == "DESC" ? -1 : 1;

    return [...records].sort(
        (a, b) =>
            sign * valueOf(a, sortField).localeCompare(valueOf(b, sortField)),
    );
}

/**
 * Everything the list shows, before it is cut into pages.
 *
 * Whole rather than paged on purpose: the pager needs to know how many rows there are in
 * total, and the no-results message needs to know that there are none — both of which are
 * questions about the whole list, not about the page on screen.
 */
export function visibleDevices(
    records: Device[],
    { query, filter, sortField, sortDirection }: DevicesQuery,
): Device[] {
    const kept = records.filter(
        (record) => matchesQuery(record, query) && matchesFilter(record, filter),
    );

    return sortDevices(kept, sortField, sortDirection);
}

/** The distinct values of one column, in alphabetical order, as picker options. */
function optionsOf(values: string[]): DeviceOption[] {
    return [...new Set(values)]
        .filter((value) => value != "")
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ id: value, text: value }));
}

/**
 * The sites the filter panel offers.
 *
 * Read off the records rather than written down, so the picker can never offer a site
 * that would come back with nothing — which is the one thing a filter must not do.
 *
 * Takes no records at all, because the panel is built before the first read has
 * finished and both pickers are asked for their options while the records slot is still
 * empty. An empty list is the honest answer at that moment — there is nothing to offer
 * yet — and it arrives again with options the instant the records do.
 */
export function locationOptions(records: Device[] | undefined): DeviceOption[] {
    return optionsOf((records ?? []).map((record) => record.location));
}

/**
 * The states the filter panel offers — the words on the chips, "Offline" and
 * "Operational".
 *
 * The frame draws this picker holding "Default" and "Warning", which are the chip
 * component's colour names rather than anything a device can be. Built off the records
 * instead, and the departure is flagged to the designer (#33).
 */
export function statusOptions(records: Device[] | undefined): DeviceOption[] {
    return optionsOf((records ?? []).map((record) => record.status.text));
}
