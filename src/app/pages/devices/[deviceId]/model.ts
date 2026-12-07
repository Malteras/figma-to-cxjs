import { createModel } from "cx/data";

import { Device } from "../../../data/devices";

export interface DeviceField {
    label: string;
    value: string;
}

export interface DevicePageModel {
    $device: {
        record: Device | null;
        tab: string;
        headerCollapsed: boolean;
        fields: DeviceField[];
    };
}

export const { $device } = createModel<DevicePageModel>();
