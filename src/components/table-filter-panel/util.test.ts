import { describe, expect, it } from "vitest";

import { anchorOf, filledIn } from "./util";

/**
 * What Apply hands over — the only part of this panel that can be wrong without anyone
 * seeing it. Everything else about the panel is visible: the look comes from the theme,
 * the fields belong to the page, and the buttons either open and close things or they
 * plainly do not.
 *
 * This is where the quiet mistakes live. A filter box someone typed into and then emptied
 * again must not narrow the table to rows whose name is the empty string, and a filter set
 * to the number zero or to "off" must survive — both are real answers, and both look
 * falsy to code that checks a value the lazy way.
 */
describe("filledIn", () => {
    it("keeps the fields somebody actually filled in", () => {
        expect(filledIn({ name: "core-01", location: "Zagreb" })).toEqual({
            name: "core-01",
            location: "Zagreb",
        });
    });

    it("drops a box that was emptied again, and one that only holds spaces", () => {
        expect(filledIn({ name: "core-01", location: "", mgmIp: "   " })).toEqual({
            name: "core-01",
        });
    });

    it("drops a picker nobody picked from", () => {
        expect(filledIn({ name: "core-01", state: null, location: undefined })).toEqual({
            name: "core-01",
        });
    });

    it("drops a multi-picker with nothing selected, keeps one with a selection", () => {
        expect(filledIn({ states: [], locations: ["Zagreb"] })).toEqual({
            locations: ["Zagreb"],
        });
    });

    it("drops the blanks out of a multi-picker, and the whole thing if that empties it", () => {
        expect(filledIn({ states: ["", "  "], locations: ["Zagreb", ""] })).toEqual({
            locations: ["Zagreb"],
        });
    });

    it("keeps zero and false inside a multi-picker too", () => {
        expect(filledIn({ ports: [0, 443] })).toEqual({ ports: [0, 443] });
    });

    it("hands over a fresh array, not the one it was given", () => {
        const states = ["Active"];
        expect(filledIn({ states }).states).not.toBe(states);
    });

    it("keeps zero and false, which are answers and not blanks", () => {
        expect(filledIn({ ports: 0, enabled: false })).toEqual({
            ports: 0,
            enabled: false,
        });
    });

    it("hands over the trimmed text, not the spaces around it", () => {
        expect(filledIn({ name: "  core-01  " })).toEqual({ name: "core-01" });
    });

    it("is an empty object when there is no draft at all", () => {
        expect(filledIn(undefined)).toEqual({});
        expect(filledIn(null)).toEqual({});
        expect(filledIn({})).toEqual({});
    });

    it("does not write back into the draft it was handed", () => {
        const draft = { name: "  core-01  ", location: "" };
        filledIn(draft);
        expect(draft).toEqual({ name: "  core-01  ", location: "" });
    });
});

/**
 * A stand-in for the handful of DOM methods `anchorOf` uses. The repo has no DOM in its
 * test environment — no jsdom, no happy-dom — and pulling one in to check a four-line walk
 * would be a heavier dependency than the thing it tests.
 *
 * `sel` is the element's own class, matched as a plain string, which is all the real
 * selector ever is here (`.tableactions`).
 */
function el(sel: string | null, children: any[] = []): any {
    const node = {
        sel,
        children,
        parentElement: null as any,
        matches: (selector: string) => sel == selector,
        querySelector(selector: string): any {
            for (const child of node.children) {
                if (child.matches(selector)) return child;
                const deeper = child.querySelector(selector);
                if (deeper) return deeper;
            }
            return null;
        },
        get previousElementSibling(): any {
            const siblings = node.parentElement?.children ?? [];
            const i = siblings.indexOf(node);
            return i > 0 ? siblings[i - 1] : null;
        },
    };
    for (const child of children) child.parentElement = node;
    return node;
}

const BAR = ".tableactions";

/**
 * Which action bar the panel hangs off. Getting this wrong is invisible — the panel opens,
 * it just hangs off the wrong table — so the cases that can disagree are pinned down here.
 *
 * `anchorOf` is handed the invisible marker cx leaves where the panel is written, and has to
 * find the strip. It cannot simply climb, the way every other dropdown in this app does: the
 * panel is written NEXT TO the strip, not inside it, so the strip is never one of the
 * marker's ancestors.
 */
describe("anchorOf", () => {
    it("finds the strip written just before it, which is the normal arrangement", () => {
        const bar = el(BAR);
        const marker = el(null);
        el(null, [bar, marker]);
        expect(anchorOf(marker, BAR)).toBe(bar);
    });

    it("finds the strip when the panel is written inside it", () => {
        const marker = el(null);
        const bar = el(BAR, [marker]);
        expect(anchorOf(marker, BAR)).toBe(bar);
    });

    it("looks inside the block written just before it, not only at its own level", () => {
        const bar = el(BAR);
        const block = el(null, [bar]);
        const marker = el(null);
        el(null, [block, marker]);
        expect(anchorOf(marker, BAR)).toBe(bar);
    });

    it("takes the NEAREST strip before it when a screen has two tables", () => {
        const firstBar = el(BAR);
        const secondBar = el(BAR);
        const marker = el(null);
        el(null, [el(null, [firstBar]), el(null, [secondBar]), marker]);
        expect(anchorOf(marker, BAR)).toBe(secondBar);
    });

    it("ignores a strip written after it, and climbs past it", () => {
        const outerBar = el(BAR);
        const laterBar = el(BAR);
        const marker = el(null);
        el(null, [outerBar, el(null, [marker, laterBar])]);
        expect(anchorOf(marker, BAR)).toBe(outerBar);
    });

    it("hands back the marker when there is no strip anywhere", () => {
        const marker = el(null);
        el(null, [el(null), marker]);
        expect(anchorOf(marker, BAR)).toBe(marker);
    });
});
