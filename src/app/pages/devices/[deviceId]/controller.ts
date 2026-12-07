import { Controller } from "cx/ui";

import { Device, findDevice } from "../../../data/devices";
import { $device, DeviceField } from "./model";

export const DETAILS_TAB = "details";
export const SLOTS_TAB = "slots";

const NO_VALUE = "-";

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

export class DevicePageController extends Controller {
    onInit() {
        // A string path on purpose: `Route` writes `$route.deviceId` at runtime, so no
        // typed accessor for it exists.
        this.addComputable($device.record, ["$route.deviceId"], findDevice);
        this.addComputable($device.fields, [$device.record], deviceFields);

        // A trigger, not a one-off set: the screen instance is reused from one device to
        // the next, so the tab must go back to Details on every id change.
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
