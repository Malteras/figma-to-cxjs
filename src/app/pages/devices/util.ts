import { Device } from "../../data/devices";
import { DeviceFilter, DeviceOption } from "./model";

// Status is left out on purpose: the State picker filters it, and searching it too
// would let the search box narrow the list in a way the filter cannot widen.
const SEARCHED_FIELDS: (keyof Device)[] = [
    "name",
    "chassis",
    "location",
    "managementIp",
];

export const STATUS_SORT_FIELD = "status.text";

export interface DevicesQuery {
    query?: string;
    filter?: DeviceFilter;
    sortField?: string;
    sortDirection?: string;
}

function valueOf(record: Device, field: string): string {
    const raw =
        field == STATUS_SORT_FIELD
            ? record.status.text
            : (record as unknown as Record<string, unknown>)[field];

    return String(raw ?? "").toLowerCase();
}

export function matchesQuery(record: Device, query: string | undefined): boolean {
    const needle = (query ?? "").trim().toLowerCase();
    if (needle == "") return true;

    return SEARCHED_FIELDS.some((field) => valueOf(record, field).includes(needle));
}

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

function contains(value: string, fragment: string | undefined): boolean {
    const needle = (fragment ?? "").trim().toLowerCase();
    return needle == "" || value.toLowerCase().includes(needle);
}

function equals(value: string, picked: string | undefined): boolean {
    const wanted = (picked ?? "").trim();
    return wanted == "" || value == wanted;
}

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

// Sorted whole here rather than by the Grid: the Grid only ever sees one page, so it
// would sort the ten rows on screen and leave the rest out of order.
export function visibleDevices(
    records: Device[],
    { query, filter, sortField, sortDirection }: DevicesQuery,
): Device[] {
    const kept = records.filter(
        (record) => matchesQuery(record, query) && matchesFilter(record, filter),
    );

    return sortDevices(kept, sortField, sortDirection);
}

function optionsOf(values: string[]): DeviceOption[] {
    return [...new Set(values)]
        .filter((value) => value != "")
        .sort((a, b) => a.localeCompare(b))
        .map((value) => ({ id: value, text: value }));
}

export function locationOptions(records: Device[] | undefined): DeviceOption[] {
    return optionsOf((records ?? []).map((record) => record.location));
}

// Departs from the frame, whose picker holds "Default"/"Warning" (the chip's colour
// names, not device states). Offers the real states instead; flagged to the designer.
export function statusOptions(records: Device[] | undefined): DeviceOption[] {
    return optionsOf((records ?? []).map((record) => record.status.text));
}
