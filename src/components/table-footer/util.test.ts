import { describe, expect, it } from "vitest";

import { pageCountOf, slicePage } from "./util";

/**
 * The footer's arithmetic, which is the only part of it that can be wrong quietly. The
 * look comes from the theme and the two halves are existing components; what is new here
 * is "how many pages is that" and "which records are on this page" — and both have an end
 * of the list to get wrong by one.
 */
const records = Array.from({ length: 37 }, (_, i) => i + 1);

describe("pageCountOf", () => {
    it("rounds a part-full last page up", () => {
        expect(pageCountOf(37, 10)).toBe(4);
        expect(pageCountOf(37, 25)).toBe(2);
        expect(pageCountOf(40, 10)).toBe(4);
    });

    it("is one page when everything fits, or when there is nothing", () => {
        expect(pageCountOf(37, 50)).toBe(1);
        expect(pageCountOf(0, 10)).toBe(1);
    });

    it("falls back to the default size while the page-size slot is empty", () => {
        expect(pageCountOf(37, undefined)).toBe(4);
        expect(pageCountOf(37, undefined, 25)).toBe(2);
    });
});

describe("slicePage", () => {
    it("cuts the page you asked for", () => {
        expect(slicePage(records, 1, 10)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        expect(slicePage(records, 2, 10)[0]).toBe(11);
    });

    it("gives a short last page rather than padding it", () => {
        expect(slicePage(records, 4, 10)).toEqual([31, 32, 33, 34, 35, 36, 37]);
    });

    it("lands on a page that exists when the size grows underneath it", () => {
        // Page 4 of 4 at ten a page. Ask for the same page at a hundred a page and there
        // is no page 4 any more — it clamps to the last page there is instead of handing
        // back an empty table.
        expect(slicePage(records, 4, 100)).toEqual(records);
        expect(slicePage(records, 4, 25).length).toBe(12);
    });

    it("reads an unset page and an unset size as the first page at the default size", () => {
        expect(slicePage(records, undefined, undefined)).toEqual(
            slicePage(records, 1, 10),
        );
    });

    it("has no page to show for no records", () => {
        expect(slicePage([], 3, 10)).toEqual([]);
    });
});
