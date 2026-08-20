import { createModel } from "cx/data";

import { Device } from "../../../data/devices";

/** One row of the Details tab — a grey label on the left, its value on the right. */
export interface DeviceField {
    label: string;
    value: string;
}

/**
 * Store model for the **one-device screen** (`~/devices/:deviceId`).
 *
 * A separate root branch rather than a key under `$page`: `$page` already belongs to the
 * component catalog (`src/showcase/model.ts`), the two surfaces share one store, and two
 * models writing one branch is how keys start colliding. It is not under `$app` either —
 * `$app` is the frame's state (the sidebar, the bell, the search panel), and this is one
 * screen's.
 *
 * It is also NOT a key under the parent list's branch (`../model.ts`), even though this
 * screen sits at an address inside that one. The two screens read nothing of each
 * other's; nesting the branches would say they did.
 */
export interface DevicePageModel {
    $device: {
        /** the record the address names, or `null` when the name matches nothing */
        record: Device | null;
        /** which half is showing — see the tab constants in `./controller.ts` */
        tab: string;
        /** the heading block's fold flag, written by its chevron */
        headerCollapsed: boolean;
        /** the Details rows, in the node's order, values already defaulted to "-" */
        fields: DeviceField[];
    };
}

export const { $device } = createModel<DevicePageModel>();
