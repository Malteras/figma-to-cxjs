import { describe, expect, it } from "vitest";

import { Device } from "../../data/devices";
import {
    locationOptions,
    matchesFilter,
    matchesQuery,
    sortDevices,
    statusOptions,
    visibleDevices,
} from "./util";

/**
 * The list's own arithmetic: which records survive the search box and the filter panel,
 * and what order they come out in.
 *
 * Worth testing away from the screen because every one of these has a quiet failure. A
 * search that misses a match shows a shorter list, not an error. A sort that runs after
 * the page has been sliced sorts ten rows instead of twenty-five, and looks right on page
 * one. A filter that keeps a record whose field is empty fills the list with blanks. None
 * of those show up as a crash.
 */
const device = (over: Partial<Device>): Device => ({
    name: "device",
    chassis: "7750 SR-1s chassis",
    location: "Region 1 DC Amsterdam",
    managementIp: "192.168.101.1",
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
    ...over,
});

const amsterdam = device({ name: "alpha", location: "Region 1 DC Amsterdam" });
const frankfurt = device({
    name: "bravo",
    chassis: "7250 IXR-e chassis",
    location: "Region 2 DC Frankfurt",
    managementIp: "10.20.30.40",
    status: { text: "Offline", mod: "warning" },
});
const ztp = device({
    name: "charlie",
    chassis: "Arista vEOS switch",
    location: "ZTP Place 1",
    managementIp: "172.16.254.1",
});

const records = [amsterdam, frankfurt, ztp];

describe("matchesQuery", () => {
    it("matches any part of the name, type, location or management IP", () => {
        expect(matchesQuery(frankfurt, "brav")).toBe(true);
        expect(matchesQuery(frankfurt, "IXR")).toBe(true);
        expect(matchesQuery(frankfurt, "Frankfurt")).toBe(true);
        expect(matchesQuery(frankfurt, "20.30")).toBe(true);
    });

    it("ignores case on both sides", () => {
        expect(matchesQuery(ztp, "arista")).toBe(true);
        expect(matchesQuery(ztp, "CHARLIE")).toBe(true);
    });

    it("does not search the status — that is the filter's job", () => {
        expect(matchesQuery(frankfurt, "Offline")).toBe(false);
    });

    it("keeps everything when nothing has been typed", () => {
        expect(matchesQuery(frankfurt, "")).toBe(true);
        expect(matchesQuery(frankfurt, "   ")).toBe(true);
        expect(matchesQuery(frankfurt, undefined)).toBe(true);
    });
});

describe("matchesFilter", () => {
    it("matches the two text fields on any part of the value", () => {
        expect(matchesFilter(frankfurt, { name: "rav" })).toBe(true);
        expect(matchesFilter(frankfurt, { managementIp: "10.20" })).toBe(true);
        expect(matchesFilter(frankfurt, { name: "alpha" })).toBe(false);
    });

    it("matches the two pickers on the whole value", () => {
        expect(matchesFilter(ztp, { location: "ZTP Place 1" })).toBe(true);
        // A picker offers whole values, so a fragment is not a match — otherwise
        // picking "Region 1 DC Amsterdam" would also keep "Region 10 …".
        expect(matchesFilter(ztp, { location: "ZTP" })).toBe(false);
        expect(matchesFilter(frankfurt, { status: "Offline" })).toBe(true);
        expect(matchesFilter(frankfurt, { status: "Operational" })).toBe(false);
    });

    it("requires every filled-in field to match, not just one", () => {
        expect(
            matchesFilter(frankfurt, { name: "bravo", status: "Offline" }),
        ).toBe(true);
        expect(
            matchesFilter(frankfurt, { name: "bravo", status: "Operational" }),
        ).toBe(false);
    });

    it("keeps everything when the filter is empty or absent", () => {
        expect(matchesFilter(frankfurt, {})).toBe(true);
        expect(matchesFilter(frankfurt, undefined)).toBe(true);
    });
});

describe("sortDevices", () => {
    it("sorts on the column asked for, in the direction asked for", () => {
        const byLocation = sortDevices(records, "location", "ASC");
        expect(byLocation.map((d) => d.name)).toEqual([
            "alpha",
            "bravo",
            "charlie",
        ]);

        const down = sortDevices(records, "location", "DESC");
        expect(down.map((d) => d.name)).toEqual(["charlie", "bravo", "alpha"]);
    });

    it("sorts the State column on the word in the chip", () => {
        expect(
            sortDevices(records, "status.text", "ASC").map((d) => d.name),
        ).toEqual(["bravo", "alpha", "charlie"]);
    });

    it("compares words the way a reader would, ignoring case", () => {
        const mixed = [device({ name: "beta" }), device({ name: "Alpha" })];
        expect(sortDevices(mixed, "name", "ASC").map((d) => d.name)).toEqual([
            "Alpha",
            "beta",
        ]);
    });

    it("leaves the order alone when no column is sorted", () => {
        expect(sortDevices(records, undefined, "ASC")).toEqual(records);
    });

    it("does not reorder the array it was handed", () => {
        // The records are module state shared with the device screen; sorting the list
        // must not change what the other screen reads.
        const original = [...records];
        sortDevices(records, "name", "DESC");
        expect(records).toEqual(original);
    });
});

describe("visibleDevices", () => {
    it("searches, filters and sorts, in that order", () => {
        const visible = visibleDevices(records, {
            query: "region",
            filter: { status: "Operational" },
            sortField: "name",
            sortDirection: "DESC",
        });

        expect(visible.map((d) => d.name)).toEqual(["alpha"]);
    });

    it("comes back empty when nothing matches, rather than falling back", () => {
        expect(
            visibleDevices(records, { query: "no-such-device" }),
        ).toHaveLength(0);
    });
});

describe("the picker option lists", () => {
    it("offers only the values the records actually hold, once each", () => {
        expect(locationOptions([...records, amsterdam])).toEqual([
            { id: "Region 1 DC Amsterdam", text: "Region 1 DC Amsterdam" },
            { id: "Region 2 DC Frankfurt", text: "Region 2 DC Frankfurt" },
            { id: "ZTP Place 1", text: "ZTP Place 1" },
        ]);
    });

    it("offers nothing while the records have not arrived yet", () => {
        // The filter panel is built before the first read finishes, so both pickers are
        // asked for their options while the records slot is still empty. Handing back an
        // empty list is what keeps that from throwing on the way in.
        expect(locationOptions(undefined)).toEqual([]);
        expect(statusOptions(undefined)).toEqual([]);
    });

    it("offers the status words the records hold, not the chip colour names", () => {
        expect(statusOptions(records)).toEqual([
            { id: "Offline", text: "Offline" },
            { id: "Operational", text: "Operational" },
        ]);
    });
});
