import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Pagination** — the Telco DS "Pagination" (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, master `675:1416`, page "Pagination").
 *
 * **Kind-3 (custom component), NOT the cx `Pagination` widget** — decided with the
 * user. cx *does* ship a `Pagination` widget, but it renders a **joined button
 * group** (shared borders, `margin-left:-1px`, outer-rounded ends) over a **sliding
 * window** of consecutive pages — it has no `…` ellipsis and can't anchor
 * first/last. The DS is the opposite: **separate** rounded buttons (2px gap, each
 * `radius/xs` 8) that truncate long ranges with a first…last **ellipsis**
 * (`1 2 3 … 12`). That ellipsis is a real behaviour the cx widget can't produce, so
 * this is built from scratch instead of themed.
 *
 * The pager is **stateless** — `page` is borrowed consumer state (the consumer owns
 * the current-page store slot); the component only reads it and writes it back on
 * click / arrow. No `PrivateStore`, no `$local` (unlike the internally-stateful
 * Accordion / Split Button).
 *
 * Fills (render is truth — read off the single DS instance, per-button):
 *  - **current page** → `strong/background-active` (`#0202030f`).
 *  - **disabled arrow** → `strong/background-alt` (`#02020306`) + `global/text-subtle`
 *    text. In the DS instance the prev `«` carries this fill **because the instance
 *    sits on page 1** — you can't go back, so prev is disabled (NOT a hover tint).
 *  - **focus** → the DS teal ring (`1px surface gap + 2px global/text-accent`), shown
 *    on the focused page button in the DS "Example" instance (`847:2194`).
 *  - **hover** → `strong/background-hover` — an a11y-neutral default; the DS node
 *    defines no hover state (flagged to the designer, pitfalls P6).
 */

/** One rendered slot in the pager: a page-number button or an ellipsis gap. */
export interface PageItem {
    /** stable Repeater key — `p<n>` for a page, `g<n>` for a gap */
    id: string;
    /** `"page"` → a clickable number; `"gap"` → a non-interactive ellipsis */
    kind: "page" | "gap";
    /** the page number (null for a gap) */
    page: number | null;
    /** true when this is the current page (takes the active fill) */
    active: boolean;
}

export interface PaginationProps {
    /**
     * current page (1-based) — a two-way **bound accessor** (a typed accessor
     * chain, e.g. `$page.current`); the pager reads it and writes it back on click /
     * arrow. Typed as `AccessorChain`, not `NumberProp`, because it must be a real
     * binding: it feeds `expr(...)` and `store.get/set`, which reject a literal. An
     * unset binding reads as page 1.
     */
    page: AccessorChain<number>;
    /**
     * total number of pages — a plain number (e.g. `pageCount={12}`), not a
     * binding. It's closed over in the render computation rather than tracked as a
     * reactive input, which keeps it a simple literal for the common catalog case;
     * a component needing a live-changing total would bind `page` and recompute the
     * count upstream.
     */
    pageCount: number;
    /** pages to show on each side of the current page — window width `2·n+1` (default 1) */
    siblingCount?: number;
    /** extra class on the `<nav>` root */
    className?: ClassProp;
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
