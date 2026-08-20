import { TagMod } from "../../components/tag/model";

/**
 * **The app's stand-in device records** — the only device data that exists anywhere
 * in this repo.
 *
 * There is no backend here and no API layer (this is a component sandbox), so every
 * screen that shows a device has to read from somewhere. That somewhere is this file
 * rather than each screen inventing its own list: the device screen (#52) and the
 * device list (#33) must agree on what a device IS and on which names resolve, or a
 * row in the list would open a screen that says the device does not exist. #52 landed
 * first and put them here; #33 reads the same array.
 *
 * ## What is real and what is made up
 *
 * `codaxy-lab-vsim01` is reproduced from the design's own Device frame (`781:2505`) —
 * its name, chassis line, location, management IP, Offline status and OS version are
 * exactly what the node draws, and every other field is drawn as a bare "-" there, so
 * it is left empty here too. The other three records are invented, because a list of one
 * proves nothing about a list.
 *
 * **The invented ones stay inside the vocabulary the design actually uses.** Every
 * status here is either "Offline" or "Online" — the first straight off the node, the
 * second its obvious opposite — rather than a richer set ("Degraded", "Provisioning")
 * that nobody has agreed. A word invented in mock data does not stay mock: it shows up
 * in the device list next, and by then it reads as a decision the designer made. When
 * real states are needed, ask for them.
 *
 * ## Empty means unknown, and unknown renders as a dash
 *
 * An unknown field is the empty string, not the string "-". The dash is how the design
 * DRAWS a missing value, which makes it presentation; baking it into the record would
 * mean every future consumer — a list column, a search result, an export — inherits a
 * dash it then has to strip back out. The device screen turns empty into the dash at
 * the point it draws the row.
 */
export interface Device {
    /**
     * The name, which is also the address segment — `~/devices/codaxy-lab-vsim01`.
     * Doubling as the id is deliberate: the design's crumb trail and heading both show
     * this exact string, and there is no separate id anywhere in the design to show
     * instead.
     */
    name: string;
    /** the small grey line under the name — DS `page subheading`, e.g. "7750 SR-1s chassis" */
    chassis: string;
    /** first of the three label-and-value pairs under the heading */
    location: string;
    /** second pair — the device's management address */
    managementIp: string;
    /** third pair, drawn as a DS `Tag` rather than plain text */
    status: DeviceStatus;
    /** the Details tab's nine rows, in the order the node lists them */
    details: DeviceDetails;
}

/**
 * A device's up/down state, as it is drawn: a word and the DS `Tag` colour that word
 * takes.
 *
 * The colour travels WITH the word rather than being worked out from it. The design
 * binds "Offline" to the amber `Warrning` tag, not the red `Danger` one — a device
 * being unreachable is a warning, and an outright fault is what red is kept for — and
 * that pairing is a design decision recorded in the node, not something a lookup
 * table should be free to re-derive. (The render is truth; see the migration pitfalls.)
 */
export interface DeviceStatus {
    /** the word in the tag, e.g. "Offline" */
    text: string;
    /** the DS `Tag` variant it takes; omitted for the neutral grey one */
    mod?: TagMod;
}

/** The nine Details rows. Every one may be empty, which the screen draws as "-". */
export interface DeviceDetails {
    vendor: string;
    model: string;
    osVersion: string;
    serialNumber: string;
    startOperatingDate: string;
    endOperatingDate: string;
    administrativeState: string;
    operationalState: string;
    usageState: string;
}

/**
 * The stand-in records. `codaxy-lab-vsim01` is first because it is the one the design
 * draws and the one every screenshot in the tickets shows.
 */
export const DEVICES: Device[] = [
    {
        name: "codaxy-lab-vsim01",
        chassis: "7750 SR-1s chassis",
        location: "Region 1 DC Amsterdam",
        managementIp: "192.168.101.123",
        status: { text: "Offline", mod: "warning" },
        details: {
            vendor: "",
            model: "",
            osVersion: "TiMOS-[BC]-21.*",
            serialNumber: "",
            startOperatingDate: "",
            endOperatingDate: "",
            administrativeState: "",
            operationalState: "",
            usageState: "",
        },
    },
    {
        name: "codaxy-lab-vsim02",
        chassis: "7750 SR-1s chassis",
        location: "Region 1 DC Amsterdam",
        managementIp: "192.168.101.124",
        status: { text: "Online", mod: "positive" },
        details: {
            vendor: "Nokia",
            model: "7750 SR-1s",
            osVersion: "TiMOS-[BC]-21.10.R4",
            serialNumber: "NS1948213004",
            startOperatingDate: "2024-03-11",
            endOperatingDate: "",
            administrativeState: "Unlocked",
            operationalState: "Enabled",
            usageState: "Active",
        },
    },
    {
        name: "codaxy-edge-rtr07",
        chassis: "7250 IXR-e chassis",
        location: "Region 2 DC Frankfurt",
        managementIp: "192.168.107.7",
        status: { text: "Online", mod: "positive" },
        details: {
            vendor: "Nokia",
            model: "7250 IXR-e",
            osVersion: "TiMOS-[BC]-22.7.R1",
            serialNumber: "NS2210770118",
            startOperatingDate: "2023-09-02",
            endOperatingDate: "2027-09-01",
            administrativeState: "Unlocked",
            operationalState: "Disabled",
            usageState: "Busy",
        },
    },
    {
        name: "codaxy-core-agg01",
        chassis: "7950 XRS-20 chassis",
        location: "Region 2 DC Frankfurt",
        managementIp: "192.168.102.1",
        status: { text: "Offline", mod: "warning" },
        details: {
            vendor: "Nokia",
            model: "7950 XRS-20",
            osVersion: "",
            serialNumber: "NS2019500042",
            startOperatingDate: "",
            endOperatingDate: "",
            administrativeState: "Locked",
            operationalState: "Disabled",
            usageState: "Idle",
        },
    },
];

/**
 * The record an address names, or `null` when the name matches nothing.
 *
 * Returning `null` rather than throwing or substituting the first device is the whole
 * point: any string can end up in the address bar — a typo, a stale bookmark, a link
 * shared after the device was decommissioned — and the screen has to be able to say so
 * instead of drawing a confident heading for a device nobody has (settled with the
 * user, 2026-08-19).
 */
export function findDevice(name: string): Device | null {
    return DEVICES.find((device) => device.name == name) ?? null;
}
