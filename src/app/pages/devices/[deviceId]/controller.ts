import { Controller } from "cx/ui";

import { Device, findDevice } from "../../../data/devices";
import { $device, DeviceField } from "./model";

/**
 * The two tabs, by the value each writes into the screen's `tab` key.
 *
 * They live beside the controller rather than in `./model.ts` because they are values,
 * not types, and a model file holds types and the one accessor and nothing else. The
 * controller is the natural owner: it is what writes the default.
 */
export const DETAILS_TAB = "details";
export const SLOTS_TAB = "slots";

/** How the Details tab draws a value the record does not have. */
const NO_VALUE = "-";

/**
 * The nine Details rows in the order the node lists them (`1865:2412`), with every
 * empty value turned into the dash the design draws.
 *
 * The labels live here, once, rather than being written out beside each binding in the
 * markup — that keeps the order, the wording and the missing-value rule in one place a
 * person can check against the node in a single glance.
 *
 * They live on the SCREEN rather than beside the records, even though the list reads
 * like it belongs with them. The wording and the order are drawn in the Figma frame, so
 * they are how this screen chooses to present a device, not part of what a device is —
 * and the records file goes out of its way to keep presentation out (it stores an empty
 * value, not the dash). The cost is real and worth knowing: a tenth field means editing
 * the record type, the records, and this list. If a second screen ever wants the same
 * nine labels, that is the moment to move them, not before.
 */
function deviceFields(record: Device | null): DeviceField[] {
    if (!record) return [];

    const { details } = record;
    return [
        { label: "Vendor", value: details.vendor },
        { label: "Model", value: details.model },
        { label: "OS version", value: details.osVersion },
        { label: "Serial Number", value: details.serialNumber },
        { label: "Start operating date", value: details.startOperatingDate },
        { label: "End operating date", value: details.endOperatingDate },
        { label: "Administrative State", value: details.administrativeState },
        { label: "Operational State", value: details.operationalState },
        { label: "Usage State", value: details.usageState },
    ].map((field) => ({ ...field, value: field.value || NO_VALUE }));
}

/**
 * Keeps the screen in step with the address.
 *
 * The lookup and the row list are `addComputable`s, so they are derived and re-derived
 * on their own — nothing has to remember to refresh them. The tab is an
 * `addTrigger` instead, because it is not derived from anything: it is a fact about
 * ARRIVING, and the trigger is what makes "arriving always shows Details" true for the
 * second device as well as the first.
 *
 * That distinction is the easy thing to get wrong here. This screen is not rebuilt when
 * you go from one device to the next — the address still matches the same route, so the
 * same instance simply re-reads a different id. A tab left on Slots would therefore
 * follow you onto a device you have only just opened. Watching the id and writing
 * Details back on every change is what stops it.
 */
export class DevicePageController extends Controller {
    onInit() {
        // `$route.deviceId` is a plain string path on purpose: `Route` puts it there
        // while it matches and takes it away again, so it is not part of any model and
        // has no typed accessor. This is the sanctioned form for a runtime-only value.
        this.addComputable($device.record, ["$route.deviceId"], findDevice);
        this.addComputable($device.fields, [$device.record], deviceFields);

        this.addTrigger(
            "resetTabOnArrival",
            ["$route.deviceId"],
            () => {
                this.store.set($device.tab, DETAILS_TAB);
            },
            true,
        );
    }
}
