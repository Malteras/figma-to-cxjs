import { createModel } from "cx/data";

import { Device } from "../../data/devices";

export interface DevicesPageModel {
    $devices: DevicesPageState;
}

export interface DevicesPageState {
    records: Device[];
    loading: boolean;

    query: string;
    filterOpen: boolean;
    draft: DeviceFilter;
    filter: DeviceFilter;

    sortField: string;
    sortDirection: string;

    page: number;
    pageSize: number;

    visible: Device[];
    rows: Device[];

    edit: DeviceEditState;
}

export interface DeviceFilter {
    name?: string;
    location?: string;
    status?: string;
    managementIp?: string;
}

export interface DeviceEditState {
    open: boolean;
    name: string;
    title: string;
    draft: DeviceEdit;
}

export interface DeviceEdit {
    location: string;
    managementIp: string;
}

export interface DeviceOption {
    id: string;
    text: string;
}

export const { $devices } = createModel<DevicesPageModel>();
