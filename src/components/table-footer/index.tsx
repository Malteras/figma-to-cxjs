import { getSelector } from "cx/data";
import { bind, computable, createFunctionalComponent, Instance } from "cx/ui";
import { LookupField } from "cx/widgets";

import { Pagination } from "../pagination";
import {
    DEFAULT_PAGE_SIZE,
    PAGE_SIZE_OPTIONS,
    TableFooterProps,
} from "./model";
import { pageCountOf } from "./util";

/**
 * Catalog **Table Footer** — the strip the Telco DS draws directly under a table's body
 * (node `318:2236`, inside the `Table` component `138:344`; read again in place on the
 * Devices screen `653:2151`).
 *
 * ```tsx
 * // the whole footer, over a screen's own page / page-size slots
 * <Grid records={computable($page.current, $page.size, (p, size) => slicePage(devices, p, size))} />
 * <TableFooter page={$page.current} pageSize={$page.size} recordCount={devices.length} />
 *
 * // page numbers only — a table nobody re-sizes
 * <TableFooter page={$page.current} pageSize={$page.size} recordCount={12} showPageSize={false} />
 * ```
 *
 * Page numbers on the left, a small picker for how many rows a page holds on the right.
 * **Either half can be switched off on its own** — `showPagination` / `showPageSize`.
 *
 * Neither half is built here. The page numbers are the catalog `Pagination`; the picker is
 * a cx `LookupField`, which is what the DS "Select Field" was mapped onto, so its box and
 * every interactive state come from the theme. See `model.ts` for the node's
 * measurements, both widget choices, and the two node details deliberately not
 * reproduced.
 *
 * ## What this component actually decides
 *
 * **How many pages there are.** The frame's `12` is placeholder art. The real count is
 * the record total divided by the page size, rounded up, recomputed live — which is why
 * the pager's `pageCount` had to stop being a plain literal (see `pagination/model.ts`).
 *
 * **Where you land when the page size changes.** Going from 10 rows a page to 100 while
 * on page 8 leaves you past the end of a table that now has one page. Both writes happen
 * in one `set`, so the picker moves you to **page 1** at the same moment it changes the
 * size — you always land on a page that exists, and never on a blank body waiting for a
 * second render to correct itself. The frame says nothing about this; going back to the
 * top is the deliberate choice, because after changing how much you see per page the
 * record you were looking at is no longer where you left it anyway.
 *
 * ## Switching a half off leaves no gap
 *
 * Each half gets `visible`, so a half that is off is not rendered at all — there is no
 * hidden box holding a space open. The gap between them comes from the strip's own
 * spacing between whatever is actually there, so it disappears along with the half.
 */
export const TableFooter = createFunctionalComponent(
    ({
        page,
        pageSize,
        recordCount,
        pageSizeOptions = PAGE_SIZE_OPTIONS,
        defaultPageSize = DEFAULT_PAGE_SIZE,
        showPagination = true,
        showPageSize = true,
        pageSizeLabel = "Rows per page",
        className,
    }: TableFooterProps) => (
        <div class="tablefooter" className={className}>
            <Pagination
                page={page}
                pageCount={computable(
                    getSelector(recordCount),
                    pageSize,
                    (count, size) => pageCountOf(count, size, defaultPageSize),
                )}
                visible={showPagination}
            />

            {/*
                The page-size picker.

                `value` is a real binding with its OWN `set`, and both halves of that are
                load-bearing.

                It has to be a binding — NOT a `{get, set}` pair — because cx works out
                which option is the current one from the binding's PATH: it reads the key
                off `value.bind` and compares it to each option's id. A get/set pair has no
                path, so cx ends up comparing an empty key list, which matches EVERY option
                (all four rows drew as selected) and, worse, its write path walks the same
                empty list, so picking a size did nothing at all. Found live 2026-08-27,
                after it was reported as working. See `model.ts`.

                The `set` is what moves the page: changing the size has to reset the page in
                the same write, so there is never a moment where the page number points past
                the end of the table. cx calls this instead of its own store write, so the
                two land together.

                `defaultValue` covers the window before the screen's slot has a value.
                `hideClear` matches the DS render, which shows the chevron and no clear ✕;
                with four choices cx hides its type-to-filter box on its own (it appears
                from seven up), so nothing has to ask for that.
            */}
            <LookupField
                class="tablefooter_size"
                options={pageSizeOptions}
                value={{
                    ...bind(pageSize, defaultPageSize),
                    // `instance` is optional in cx's own type for a binding setter, so it
                    // is guarded. In practice the lookup always passes it — it is the
                    // widget doing the write.
                    set: (size: number, instance?: Instance) => {
                        if (!instance) return false;
                        instance.store.set(pageSize, size);
                        instance.store.set(page, 1);
                        return true;
                    },
                }}
                hideClear
                label={pageSizeLabel}
                labelClass="sr-only"
                visible={showPageSize}
            />
        </div>
    ),
);
