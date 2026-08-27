import { AccessorChain } from "cx/data";
// NumberProp comes from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are structurally
// incompatible to TypeScript.
import { NumberProp } from "cx/ui";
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

/** Props of the catalog {@link Pagination} — see the file comment above for the mapping. */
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
     * total number of pages. Takes a plain number (`pageCount={12}`), a store
     * accessor, or a computed selector — anything cx calls a value-or-binding.
     *
     * **Widened from a plain `number` for the Table Footer (#101).** It used to be a
     * literal closed over in the render computation, which meant the total could never
     * change after the pager was written. The footer breaks that: its page-size picker
     * changes how many records fit on a page, so the number of pages changes while the
     * pager is on screen. A literal cannot express that, and passing one anyway is the
     * exact failure the repo logs as R6 — a prop typed as a bare value cannot carry live
     * data, and the first screen that needs it does not compile.
     *
     * Every form is resolved through cx's own `getSelector`, so a literal still works
     * unchanged (`pageCount={12}` in the Pagination showcase) and a computed total works
     * too:
     *
     * ```tsx
     * pageCount={computable($page.total, $page.pageSize, (n, size) => Math.ceil(n / size))}
     * ```
     *
     * A total below 1 (no records yet) is read as 1 page, so the pager always has a
     * page 1 rather than rendering an empty row.
     */
    pageCount: NumberProp;
    /** pages to show on each side of the current page — window width `2·n+1` (default 1) */
    siblingCount?: number;
    /** extra class on the `<nav>` root */
    className?: ClassProp;
}
