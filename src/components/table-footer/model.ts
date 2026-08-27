import { AccessorChain } from "cx/data";
// BooleanProp/NumberProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX
// widget configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { BooleanProp, NumberProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Table Footer** — the strip the Telco DS draws directly under a
 * table's body (file `YNlF4oqlgUjnRPRW7AWVZg`, node `318:2236`, inside the `Table`
 * component `138:344`; read again in place on the Devices screen `653:2151`, drilled
 * 2026-08-27).
 *
 * ## What the node draws
 *
 * A 42px strip with a hairline along its top edge — the line that separates it from the
 * last row of the table — 8px in from each side and 8px down from that line, holding two
 * things side by side:
 *
 * | part | node | size | what it is |
 * |---|---|---|---|
 * | page numbers | `847:2274` | 250 × 34 | an instance of the DS Pagination |
 * | page-size picker | `1726:3004` | 72 × 34 | an instance of the DS Select Field |
 *
 * ## Assembly, not new work
 *
 * Both halves already exist in this repo, so this component builds neither of them. The
 * page numbers are the catalog `Pagination` (`src/components/pagination`) — the same
 * component the DS instance here is an instance of. The picker is a cx `LookupField`,
 * which is what the DS "Select Field" was mapped onto (see that entry in
 * `.claude/figma-component-findings.md`): the closed 72px box, its 1px `global/border`,
 * its `radius/sm` corners, the chevron, and every interactive state arrive from
 * `theme/maps/input.scss` + `theme/maps/lookupfield.scss` already reconciled to the DS.
 *
 * **The ticket (#101) said cx `Select`; it is a `LookupField` instead — confirmed with
 * the user 2026-08-27.** cx's `Select` renders a native `<select>`, whose open list the
 * browser draws and nothing can style, so it cannot show the DS's own dropdown panel.
 * That was already settled once when the DS Select Field was mapped, and re-deciding it
 * would have put one unstyleable control in an otherwise DS-faithful app.
 *
 * So what this component actually owns is the **relationship** between the two halves:
 * how many pages there are, and what happens to the page you are on when the page size
 * changes underneath it.
 *
 * ## Neither number in the frame is real
 *
 * The frame draws `« 1 2 3 … 12 »` over a body holding two rows, and a picker reading
 * `100`. Both cannot be true, so both are placeholders and neither is reproduced here:
 * the page count is computed from {@link TableFooterProps.recordCount} and the page size
 * comes out of the store, defaulting to {@link DEFAULT_PAGE_SIZE}.
 *
 * ## Interactive states (P6)
 *
 * Both halves are interactive and both ship default, hover and focus, because both are
 * already-reconciled pieces:
 *
 * - The **page numbers** carry the DS current-page fill, the `strong/background-alt`
 *   disabled arrow, an a11y-neutral `strong/background-hover` tint, and the DS teal focus
 *   ring — see `src/components/pagination/index.scss`. The DS Pagination node defines no
 *   hover state; that gap is already open with the designer from the Pagination
 *   migration, and this component inherits it rather than opening a new one.
 * - The **picker** takes the shared DS field states — the `strong/background` fill plus
 *   soft shadow on hover, the teal border with a `strong/background` fill on focus.
 *
 * The Table Footer node itself draws only resting looks, which is expected: it is an
 * assembly of two other components, and each of those is where its states live.
 *
 * ## Two things the node says that this component does not do
 *
 * 1. **The 10px gap between the halves is off the DS spacing scale** (the scale runs
 *    …4, 6, 8, 12…). It is drawn as 8px here, matching the strip's own 8px inset, and the
 *    2px difference is going to the designer.
 * 2. **The DS Select Field draws a hairline between the value and the chevron** (the
 *    `Vector 4` layer, present in the master `224:1162` as well as in this instance).
 *    Nothing in the app renders it today and the Select Field migration never mentions
 *    it. It belongs to that shared field, not to this strip, so it is reported rather
 *    than patched here.
 */
export interface TableFooterProps {
    /**
     * current page (1-based) — a two-way **bound accessor** (a typed accessor chain, e.g.
     * `$page.current`). Borrowed state: the screen owns the slot, the footer reads it and
     * writes it back when you click a page number or change the page size. An unset
     * binding reads as page 1.
     */
    page: AccessorChain<number>;
    /**
     * how many records fit on one page — a two-way **bound accessor**. Borrowed the same
     * way as {@link TableFooterProps.page}, because the screen needs it too: it is the
     * screen that cuts its records down to the visible page (see `slicePage` in
     * `./util.ts`).
     *
     * An unset binding reads as {@link TableFooterProps.defaultPageSize}, so a screen can
     * hand over an empty store slot and the picker still shows a sensible size.
     */
    pageSize: AccessorChain<number>;
    /**
     * how many records there are in total — across every page, not just the visible one.
     * Takes a plain number, a store accessor, or a computed selector.
     *
     * This is what makes the page count real: pages = total ÷ page size, rounded up. It
     * has to be able to carry live data (a filtered list gets shorter as you type), which
     * is why it is not a plain `number`.
     */
    recordCount: NumberProp;
    /**
     * the sizes the picker offers. Defaults to {@link PAGE_SIZE_OPTIONS} — 10, 25, 50 and
     * 100, which is what the Devices screen (#33) assumes. The DS draws none of these:
     * the frame's picker reads `100` and the choices are not drawn anywhere, so the list
     * is an assumption this component owns rather than a value read off a node.
     */
    pageSizeOptions?: PageSizeOption[];
    /**
     * the size to use while the {@link TableFooterProps.pageSize} slot is still empty.
     * Defaults to {@link DEFAULT_PAGE_SIZE} (10).
     *
     * **A screen that overrides this must pass the same number to `slicePage`**, or the
     * footer will count pages off one size while the table shows another. That is the
     * whole reason the default is a shared constant instead of a literal in two places.
     */
    defaultPageSize?: number;
    /**
     * show the page numbers. On by default, because the node draws them.
     *
     * Reactive rather than a plain boolean, and the same for the picker below: which
     * halves a footer has is the screen's decision, and a screen may well want to make it
     * from data (hide the pager while there is only one page). A half that is off renders
     * nothing at all — no empty box and no leftover gap, because the gap comes from the
     * strip's own spacing between whatever is actually there.
     */
    showPagination?: BooleanProp;
    /** show the page-size picker. On by default. See {@link TableFooterProps.showPagination}. */
    showPageSize?: BooleanProp;
    /**
     * the picker's label. Defaults to `"Rows per page"`.
     *
     * The DS switches its Label layer off, so the label is there for screen readers only
     * — `index.scss` hides it visually. A picker reading `10` with nothing naming it says
     * nothing at all out loud. A plain string, not a binding: it is a fixed name for a
     * fixed control.
     */
    pageSizeLabel?: string;
    /** extra class on the strip's root */
    className?: ClassProp;
}

/** One choice in the page-size picker — the size itself, and how it reads on screen. */
export interface PageSizeOption {
    /** the page size this choice sets */
    id: number;
    /** what the choice reads as — the number, written out */
    text: string;
}

/**
 * **The page size used until the screen's own slot has a value.**
 *
 * Ten, which is what the Devices screen (#33) assumes and the smallest of the offered
 * sizes — a first paint that shows too few rows is recoverable in one click, where one
 * showing hundreds is a wasted fetch.
 *
 * Deliberately NOT the `100` the DS frame draws: that frame shows 12 pages over a
 * two-row body, so its numbers are placeholder art rather than a specified default.
 */
export const DEFAULT_PAGE_SIZE = 10;

/**
 * **The sizes the picker offers by default** — 10, 25, 50, 100.
 *
 * An assumption, not a reading: the DS draws the closed picker only, so the contents of
 * the open list are nowhere in the file. These four are the sizes the Devices screen
 * (#33) was specced against.
 */
export const PAGE_SIZE_OPTIONS: PageSizeOption[] = [10, 25, 50, 100].map(
    (size) => ({ id: size, text: String(size) }),
);
