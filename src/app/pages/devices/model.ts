import { createModel } from "cx/data";

import { Device } from "../../data/devices";

/**
 * Store model for the **device list screen** (`~/devices`) — this folder's `index.tsx`.
 *
 * A branch of its own rather than a key under `$page` or `$app`. `$page` belongs to the
 * component catalog (`src/showcase/model.ts`), the two surfaces share one store, and two
 * models writing one branch is how keys start colliding. `$app` is the frame's state —
 * the sidebar, the bell, the search panel — and this is one screen's.
 *
 * The child screen (`./[deviceId]/model.ts`) keeps a separate branch. They are two
 * screens that happen to sit at nested addresses, not one screen with two halves:
 * nothing the list holds is read by the one-device screen, and a shared branch would
 * make it look as though something were.
 */
export interface DevicesPageModel {
    $devices: DevicesPageState;
}

/**
 * What the list screen owns.
 *
 * Three kinds of thing live here, and telling them apart is what keeps the controller
 * honest:
 *
 * 1. **What the user has done** — `query`, `filter`, `sortField`, `page`. Written by the
 *    widgets, read by everything else.
 * 2. **What that adds up to** — `visible` and `rows`. Never written by hand; both are
 *    `addComputable`s, so there is exactly one place that decides which rows show.
 * 3. **What the screen is holding** — `records`, its own copy of the device list, and
 *    the dialog's `edit` branch.
 *
 * `records` being a copy is the point of the refresh button. The list works off what it
 * read when it arrived; pressing refresh reads again. Without the copy there is nothing
 * for refresh to do, and the button would have to ship inert.
 */
export interface DevicesPageState {
    /** the screen's own copy of the device list, re-read by the refresh button */
    records: Device[];
    /** true while the records are being read — the body shows the loading line instead */
    loading: boolean;

    /** whatever is typed in the search box, applied as it is typed */
    query: string;
    /** is the filter panel open? */
    filterOpen: boolean;
    /** what is typed in the filter panel but not yet applied */
    draft: DeviceFilter;
    /** the filter actually in force — the draft only lands here on Apply */
    filter: DeviceFilter;

    /** the column being sorted, as a record key (or `status.text` for the State chip) */
    sortField: string;
    /** cx's own word for the arrow direction — `ASC` or `DESC` */
    sortDirection: string;

    /** which page of rows is showing, counting from 1 */
    page: number;
    /** how many rows a page holds */
    pageSize: number;

    /** every record that survives the search and the filter, sorted — the whole list */
    visible: Device[];
    /** the slice of `visible` that is on screen */
    rows: Device[];

    /** the Edit dialog */
    edit: DeviceEditState;
}

/**
 * What the filter panel filters on — the four fields the panel draws, in the order it
 * draws them.
 *
 * Every field is optional and a missing field means "not filtering on this". That is
 * what lets the panel's Clear button simply empty the object rather than having to know
 * what a neutral value looks like for each kind of field.
 */
export interface DeviceFilter {
    /** Device Name — a text box; matches any part of the name */
    name?: string;
    /** Location — a picker; matches the whole value */
    location?: string;
    /** State — a picker over the words on the chips */
    status?: string;
    /** MGM IP — a text box; matches any part of the address */
    managementIp?: string;
}

/**
 * The Edit dialog's state.
 *
 * `draft` is a copy of the record's editable fields, not the record. Nothing the dialog
 * does touches the list until Save, which is what makes Cancel and the ✕ able to discard
 * — they simply close, and the copy goes with them.
 */
export interface DeviceEditState {
    /** is the dialog open? */
    open: boolean;
    /** which device is being edited, by name — the name is the record's id */
    name: string;
    /** the device name, shown but not editable (see #33) */
    title: string;
    /** the two editable fields, as typed so far */
    draft: DeviceEdit;
}

/** The fields the Edit dialog can change. The name is deliberately not among them. */
export interface DeviceEdit {
    location: string;
    managementIp: string;
}

/** One choice in a picker — cx's `LookupField` wants an `id` and something to show. */
export interface DeviceOption {
    id: string;
    text: string;
}

export const { $devices } = createModel<DevicesPageModel>();
