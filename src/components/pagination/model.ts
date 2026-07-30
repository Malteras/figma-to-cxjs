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
