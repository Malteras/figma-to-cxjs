import { getSelector } from "cx/data";
import { computable, createFunctionalComponent, expr, Repeater } from "cx/ui";
import { Icon } from "cx/widgets";

import { PaginationProps } from "./model";
import { buildPages, clampPageCount, readPageCount } from "./util";

/**
 * Catalog **Pagination** — the Telco DS "Pagination" (node `675:1416`). A custom
 * kind-3 component (NOT the cx `Pagination` widget — see `model.ts` for why): a row
 * of separate rounded buttons — a prev `«`, the page numbers with first…last
 * ellipsis truncation, and a next `»` — over borrowed `page` state.
 *
 * - **Prev / next** carry the already-registered DS double-chevron glyphs
 *   (`chevrons-left` / `chevrons-right`). Each is `disabled` at its boundary (prev
 *   on page 1, next on the last page): the `disabled` state sets
 *   `pointer-events:none` + `tabIndex -1`, which blocks the click/Enter path; the
 *   handlers also clamp explicitly (`p > 1` / `p < pageCount`).
 * - **Page numbers + ellipses** come from a `Repeater` over a reactive list computed
 *   from `page` **and `pageCount`** — both are tracked, so a total that changes while
 *   the pager is on screen (the Table Footer's page-size picker does exactly that)
 *   redraws the row; only `siblingCount` is closed over. Each record is either a
 *   `page` (clickable,
 *   `aria-current="page"` when active) or a `gap` (a non-interactive `…`); the two
 *   are sibling nodes toggled by `visible` off `$item.kind`.
 * - Clicking a page writes it straight back to the borrowed `page` accessor
 *   (`store.set(page, …)`); there is no internal store. `page || 1` guards the
 *   brief unset window so an unbound pager reads as page 1.
 *
 * House style: page / arrow controls are `<div role="button">` (not raw `<button>`,
 * not the cx `Button` widget whose superset we'd have to strip per §6), keyboard
 * operable via `tabIndex` + Enter/Space — the same control idiom as the Accordion
 * header.
 */
export const Pagination = createFunctionalComponent(
    ({ page, pageCount, siblingCount = 1, className }: PaginationProps) => (
        <nav class="pagination" aria-label="Pagination" className={className}>
            {/* Prev «  — disabled (and thus non-interactive) on page 1. */}
            <div
                class={{
                    pagination_page: true,
                    disabled: expr(page, (p) => (p || 1) <= 1),
                }}
                role="button"
                tabIndex={expr(page, (p) => ((p || 1) <= 1 ? -1 : 0))}
                aria-label="Previous page"
                aria-disabled={expr(page, (p) => ((p || 1) <= 1 ? "true" : "false"))}
                onClick={(_e, { store }) => {
                    const p = store.get(page) || 1;
                    if (p > 1) store.set(page, p - 1);
                }}
                onKeyDown={(e, { store }) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        const p = store.get(page) || 1;
                        if (p > 1) store.set(page, p - 1);
                    }
                }}
            >
                <Icon class="pagination_icon size-4" name="chevrons-left" />
            </div>

            {/* Page numbers + ellipses — a reactive list computed from `page` and the
                total. Uses `computable` (a memoizable selector), NOT `expr`: the
                Repeater's `records` adapter memoizes its source, and a plain `expr`
                selector has no `.memoize` — passing one crashes on the first record
                change. `expr` also cannot take the total at all: `pageCount` may be a
                plain number and `expr` only accepts real bindings, so it is normalised
                by cx's `getSelector`, which `computable` takes as a function input. */}
            <Repeater
                records={computable(page, getSelector(pageCount), (p, total) =>
                    buildPages(p, clampPageCount(total), siblingCount),
                )}
                recordAlias="$item"
                keyField="id"
            >
                {/* Page number — clickable; the active page takes the DS fill. */}
                <div
                    class={{
                        pagination_page: true,
                        active: { bind: "$item.active" },
                    }}
                    role="button"
                    tabIndex={0}
                    text={{ bind: "$item.page" }}
                    aria-label={{ tpl: "Go to page {$item.page}" }}
                    aria-current={{ expr: "{$item.active} ? 'page' : false" }}
                    visible={{ expr: "{$item.kind} == 'page'" }}
                    onClick={(_e, { store }) =>
                        store.set(page, store.get("$item.page"))
                    }
                    onKeyDown={(e, { store }) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            store.set(page, store.get("$item.page"));
                        }
                    }}
                />

                {/* Ellipsis gap — non-interactive, decorative. */}
                <span
                    class="pagination_ellipsis"
                    text="…"
                    aria-hidden="true"
                    visible={{ expr: "{$item.kind} == 'gap'" }}
                />
            </Repeater>

            {/* Next »  — disabled (non-interactive) on the last page. */}
            <div
                class={{
                    pagination_page: true,
                    disabled: computable(
                        page,
                        getSelector(pageCount),
                        (p, total) => (p || 1) >= clampPageCount(total),
                    ),
                }}
                role="button"
                tabIndex={computable(page, getSelector(pageCount), (p, total) =>
                    (p || 1) >= clampPageCount(total) ? -1 : 0,
                )}
                aria-label="Next page"
                aria-disabled={computable(
                    page,
                    getSelector(pageCount),
                    (p, total) =>
                        (p || 1) >= clampPageCount(total) ? "true" : "false",
                )}
                onClick={(_e, { store }) => {
                    const p = store.get(page) || 1;
                    if (p < readPageCount(store, pageCount)) store.set(page, p + 1);
                }}
                onKeyDown={(e, { store }) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        const p = store.get(page) || 1;
                        if (p < readPageCount(store, pageCount)) {
                            store.set(page, p + 1);
                        }
                    }
                }}
            >
                <Icon class="pagination_icon size-4" name="chevrons-right" />
            </div>
        </nav>
    ),
);
