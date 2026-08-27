import { DEFAULT_PAGE_SIZE } from "./model";

/**
 * How many pages a set of records makes at a given page size — the total divided by the
 * size, rounded up.
 *
 * Always at least 1: an empty table still has a page 1 to be looking at, and a pager with
 * zero pages would draw an empty row with a dead arrow at each end.
 */
export function pageCountOf(
    recordCount: unknown,
    pageSize: unknown,
    fallbackPageSize: number = DEFAULT_PAGE_SIZE,
): number {
    const total = Math.max(0, Number(recordCount) || 0);
    const size = Math.max(1, Number(pageSize) || fallbackPageSize);
    return Math.max(1, Math.ceil(total / size));
}

/**
 * The records one page of a table actually shows — the slice a screen hands to its `Grid`
 * while the footer shows which page you are on.
 *
 * The footer does not do this itself: it never sees the records, only how many there are.
 * It lives here so that every screen cuts its records the same way, off the same page and
 * page-size slots the footer is bound to, instead of each one re-deriving the arithmetic
 * (and the off-by-one at the end of the list).
 *
 * ```tsx
 * <Grid records={computable($page.current, $page.size, (p, size) => slicePage(devices, p, size))} />
 * <TableFooter page={$page.current} pageSize={$page.size} recordCount={devices.length} />
 * ```
 *
 * A page past the end of the list clamps to the last page that has records, so a stale
 * page number shows the end of the table rather than a blank body. `fallbackPageSize`
 * must match the footer's `defaultPageSize` whenever a screen overrides it — otherwise
 * the footer counts pages off one size while the table cuts by another.
 */
export function slicePage<T>(
    records: T[],
    page: unknown,
    pageSize: unknown,
    fallbackPageSize: number = DEFAULT_PAGE_SIZE,
): T[] {
    const all = records || [];
    const size = Math.max(1, Number(pageSize) || fallbackPageSize);
    const lastPage = pageCountOf(all.length, size, fallbackPageSize);
    const current = Math.min(Math.max(1, Number(page) || 1), lastPage);
    const start = (current - 1) * size;
    return all.slice(start, start + size);
}
