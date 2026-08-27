import { getSelector, View } from "cx/data";
import { NumberProp } from "cx/ui";

import { PageItem } from "./model";

/**
 * Reads the pager's total page count out of whatever form it was passed in — a plain
 * number, a store accessor, or a computed selector — at the moment a click handler runs.
 *
 * Handlers can't use a binding directly: they run against the live store, not against a
 * render pass, so the value has to be pulled out by hand. cx's own `getSelector` turns
 * all three forms into one read function, and `getData()` hands it the whole store to
 * read from. An empty or nonsense total is read as one page, so the arrows still clamp
 * sanely before any records have loaded.
 */
export function readPageCount(store: View, pageCount: NumberProp): number {
    return clampPageCount(getSelector(pageCount)(store.getData()));
}

/** A total of nothing is still one page — the page you are looking at. */
export function clampPageCount(total: unknown): number {
    return Math.max(1, Number(total) || 1);
}

/**
 * Pure page-list builder: given the current `page` and `pageCount`, returns the
 * ordered slots to render — always the first and last page, a width-preserved
 * window of `sibling·2+1` pages centred on the current page, and an ellipsis
 * wherever a run is skipped. A one-page skip is filled with the actual page number
 * instead of a `…` (so you never get `1 … 3`). Clamped so page 1 of 12 yields
 * `1 2 3 … 12` and page 6 yields `1 … 5 6 7 … 12`, matching the DS.
 */
export function buildPages(
    page: number,
    pageCount: number,
    sibling: number,
): PageItem[] {
    const total = Math.max(1, pageCount || 1);
    const current = Math.min(Math.max(1, page || 1), total);

    // Window of (2·sibling + 1) pages centred on current, clamped to [1, total] and
    // shifted to keep its width when it hits an edge (so a boundary page still shows
    // its full run — page 1 → 1 2 3, not just 1 2).
    let start = current - sibling;
    let end = current + sibling;
    if (start < 1) {
        end += 1 - start;
        start = 1;
    }
    if (end > total) {
        start -= end - total;
        end = total;
    }
    start = Math.max(1, start);
    end = Math.min(total, end);

    const nums = new Set<number>([1, total]);
    for (let p = start; p <= end; p++) nums.add(p);

    const sorted = [...nums].sort((a, b) => a - b);
    const items: PageItem[] = [];
    let prev = 0;
    for (const p of sorted) {
        const gap = p - prev;
        if (gap === 2) {
            // single skipped page → show the number, not an ellipsis
            const filler = prev + 1;
            items.push({
                id: "p" + filler,
                kind: "page",
                page: filler,
                active: filler === current,
            });
        } else if (gap > 2) {
            items.push({ id: "g" + prev, kind: "gap", page: null, active: false });
        }
        items.push({
            id: "p" + p,
            kind: "page",
            page: p,
            active: p === current,
        });
        prev = p;
    }
    return items;
}
