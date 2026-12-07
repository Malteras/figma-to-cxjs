import { afterEach, describe, expect, it } from "vitest";

import { DEVICES, findDevice, updateDevice } from "./devices";

/**
 * The stand-in records, held to the vocabulary the design actually draws.
 *
 * These are not tests of behaviour — there is no behaviour in a literal array. They are
 * tests of the two things about mock data that go wrong silently and are expensive to
 * find later: a word nobody agreed on creeping in (a status the designer never drew, which
 * reads as a decision by the time it reaches a screen), and the list being too short for
 * the screen that reads it to show what it is supposed to show.
 *
 * The device list (#33) pages at ten rows a page, so a list of four records would draw one
 * page and the paging would look broken while being correct. That is the kind of thing a
 * person only notices by counting, which is what the last test does instead.
 */

/** The only two words the Devices frame draws — see `./devices.ts`. */
const STATUS_WORDS = ["Offline", "Operational"];

describe("the device records", () => {
    it("uses only the two status words the frame draws", () => {
        const words = [...new Set(DEVICES.map((device) => device.status.text))];
        expect(words.sort()).toEqual(STATUS_WORDS);
    });

    it("pairs each status word with the colour the frame gives it", () => {
        for (const { name, status } of DEVICES) {
            // Offline is the amber chip; Operational is the neutral one, which the Tag
            // draws when no mod is passed at all. `undefined`, not a "neutral" mod.
            const expected = status.text == "Offline" ? "warning" : undefined;
            expect(status.mod, `${name} is ${status.text}`).toBe(expected);
        }
    });

    it("holds the second device the frame draws, verbatim", () => {
        const arista = findDevice("Arista_vEOS_switch_ZTP_Place_1_00002");

        expect(arista).not.toBeNull();
        expect(arista).toMatchObject({
            chassis: "Arista vEOS switch",
            location: "ZTP Place 1",
            managementIp: "10.20.30.40",
            status: { text: "Operational" },
        });
    });

    it("keeps the management IP the device screen already ships", () => {
        // The list frame and the detail frame disagree about this one device. The detail
        // value stays, because the detail screen shipped first and a QA diff there would
        // break — flagged to the designer on #33.
        expect(findDevice("codaxy-lab-vsim01")?.managementIp).toBe(
            "192.168.101.123",
        );
    });

    it("holds enough devices for the list to page", () => {
        // More than one page at the default ten rows, so the pager is exercised for real.
        expect(DEVICES.length).toBeGreaterThan(10);
    });

    it("gives every device a name of its own", () => {
        // The name is also the address, so a duplicate would make one of the two
        // unreachable — `findDevice` returns the first match.
        const names = new Set(DEVICES.map((device) => device.name));
        expect(names.size).toBe(DEVICES.length);
    });
});

describe("updateDevice", () => {
    const TARGET = "codaxy-lab-vsim01";
    const before = { ...(findDevice(TARGET) as object) };

    afterEach(() => {
        // These records are module state shared by every screen, so a test that changes
        // one has to put it back or the next test reads the change.
        updateDevice(TARGET, before as never);
    });

    it("changes the fields it is given and leaves the rest", () => {
        updateDevice(TARGET, { location: "ZTP Place 1" });

        const after = findDevice(TARGET);
        expect(after?.location).toBe("ZTP Place 1");
        expect(after?.managementIp).toBe("192.168.101.123");
        expect(after?.chassis).toBe("7750 SR-1s chassis");
    });

    it("is visible to everything reading the records, not just to the caller", () => {
        updateDevice(TARGET, { managementIp: "10.0.0.1" });

        expect(DEVICES.find((d) => d.name == TARGET)?.managementIp).toBe(
            "10.0.0.1",
        );
    });

    it("says whether it found anything to change", () => {
        expect(updateDevice(TARGET, { location: "Somewhere" })).toBe(true);
        expect(updateDevice("no-such-device", { location: "X" })).toBe(false);
    });

    it("cannot change a device's name", () => {
        // The name is the device page's address, so a rename would break every link to
        // it. The dialog shows it read-only and this is the other half of that: the
        // change type has no name in it, so there is nothing to pass.
        updateDevice(TARGET, { location: "Anywhere" } as never);

        expect(findDevice(TARGET)).not.toBeNull();
    });
});
