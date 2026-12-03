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
 * it is left empty here too. `Arista_vEOS_switch_ZTP_Place_1_00002` comes off the
 * Devices list frame (`653:2151`) the same way. The rest are invented, because a list of
 * one proves nothing about a list.
 *
 * **The invented ones stay inside the vocabulary the design actually uses.** Every
 * status here is either "Offline" or "Operational", which is what the Devices list
 * frame (`653:2151`) draws — rather than a richer set ("Degraded", "Provisioning") that
 * nobody has agreed. A word invented in mock data does not stay mock: it shows up in
 * the device list next, and by then it reads as a decision the designer made. When real
 * states are needed, ask for them.
 *
 * The second word used to be "Online" in green, which was this file's own guess at the
 * opposite of Offline before any frame drew one. The list frame then drew "Operational"
 * in plain grey, so the guess came out and the frame's word went in everywhere,
 * including on the device screen (#33, settled with the user 2026-08-27). The rule that
 * produced the wrong word is the same rule that fixed it: the render is truth.
 *
 * ## Five records are written out; the rest are generated
 *
 * The list pages at ten rows, so a handful of records would draw a single page and the
 * pager would look broken while being perfectly correct. `FILLER_DEVICES` makes up the
 * difference. It invents no new words: every chassis, location and status it uses is
 * already on one of the written-out records above it, so nothing reaches the screen
 * that a designer has not seen.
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
 *
 * "Operational" carries no colour at all: the list frame draws it as the plain grey
 * chip with a border, which is what the Tag renders when it is handed no mod. Its
 * `mod` is therefore left off rather than set to some "neutral" value — the absence IS
 * the variant.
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
 * The records that were written out by hand, because a frame draws them.
 *
 * `codaxy-lab-vsim01` is first because it is the one the Device frame draws and the one
 * every screenshot in the tickets shows; `Arista_vEOS_switch_ZTP_Place_1_00002` is
 * second because that is where the Devices list frame puts it. The other three are
 * inventions from #52 that predate the list frame and are kept as they are, so the
 * device screen's own QA diff does not move under it.
 */
const DRAWN_DEVICES: Device[] = [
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
        // Row 2 of the Devices list frame, copied off the node as it is drawn. Its
        // detail fields appear nowhere, so they stay empty and the device screen draws
        // them as dashes.
        name: "Arista_vEOS_switch_ZTP_Place_1_00002",
        chassis: "Arista vEOS switch",
        location: "ZTP Place 1",
        managementIp: "10.20.30.40",
        status: { text: "Operational" },
        details: {
            vendor: "",
            model: "",
            osVersion: "",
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
        status: { text: "Operational" },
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
        status: { text: "Operational" },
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
 * The chassis line, the site and the management subnet each filler device is built from,
 * as a flat list of combinations.
 *
 * Written out rather than generated from a formula, so that reading the file tells you
 * exactly which devices exist. Every chassis string and every location here already
 * appears on one of the drawn records above — nothing new is introduced, which is the
 * whole point of the list (see this file's opening note).
 */
const FILLER_SPECS: [chassis: string, location: string, subnet: string][] = [
    ["7750 SR-1s chassis", "Region 1 DC Amsterdam", "192.168.101"],
    ["7250 IXR-e chassis", "Region 2 DC Frankfurt", "192.168.107"],
    ["7950 XRS-20 chassis", "Region 2 DC Frankfurt", "192.168.102"],
    ["Arista vEOS switch", "ZTP Place 1", "10.20.30"],
];

/**
 * The devices that exist only so the list has more than one page.
 *
 * Every fourth one is Offline, so both chips are on the first page and paging never
 * lands on a page where the State column is all one colour — which would read as the
 * chip being broken rather than as the data being uniform.
 */
const FILLER_DEVICES: Device[] = Array.from({ length: 145 }, (_, index) => {
    const [chassis, location, subnet] = FILLER_SPECS[index % FILLER_SPECS.length];
    const ordinal = index + 1;
    const offline = ordinal % 4 == 0;

    return {
        // Three digits, not two. The number is part of the NAME, and a name sorts as
        // text — so `node20` would come after `node100` unless every number is the same
        // width.
        name: `codaxy-lab-node${String(ordinal).padStart(3, "0")}`,
        chassis,
        location,
        // The last part of an address only goes up to 255, so it counts from 2 rather
        // than from 200 — at 145 devices the old start ran off the end of the range and
        // produced addresses that cannot exist.
        managementIp: `${subnet}.${ordinal + 1}`,
        status: offline
            ? { text: "Offline", mod: "warning" as TagMod }
            : { text: "Operational" },
        details: {
            vendor: chassis.startsWith("Arista") ? "Arista" : "Nokia",
            model: chassis.replace(" chassis", ""),
            osVersion: "",
            serialNumber: `NS${2100000000 + ordinal}`,
            startOperatingDate: "",
            endOperatingDate: "",
            administrativeState: offline ? "Locked" : "Unlocked",
            operationalState: offline ? "Disabled" : "Enabled",
            usageState: offline ? "Idle" : "Active",
        },
    };
});

/**
 * Every device the app knows about — the drawn ones first, in the order the frames put
 * them, then the filler.
 *
 * The drawn ones lead deliberately: they are the rows a reviewer opens the screen to
 * compare against Figma, so they are the rows on page one.
 */
export const DEVICES: Device[] = [...DRAWN_DEVICES, ...FILLER_DEVICES];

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

/**
 * The fields a device can be changed to — everything except the name.
 *
 * The name is missing on purpose. It is also the device page's address, so renaming a
 * device would break every bookmark and link pointing at it, and nothing in the design
 * acknowledges that. The Edit dialog shows the name and will not let you change it
 * (#33, settled with the user 2026-08-27, and flagged to the designer); this type is the
 * other half of that decision — there is no name to pass, so no caller can.
 */
export type DeviceChanges = Partial<Omit<Device, "name">>;

/**
 * Change a device in place, and say whether there was one to change.
 *
 * **This is the only writer.** There is no backend here, so the records ARE the
 * database, and a screen that copied them and edited its copy would leave the other
 * screens showing the old values. Writing through this one function instead means the
 * device screen sees what the list's Edit dialog saved, and the list's refresh button
 * has something real to re-read.
 *
 * The record object is mutated rather than replaced, so anything already holding a
 * reference to it — a row the list rendered a moment ago — sees the new values too.
 */
export function updateDevice(name: string, changes: DeviceChanges): boolean {
    const record = DEVICES.find((device) => device.name == name);
    if (!record) return false;

    Object.assign(record, changes);
    return true;
}
