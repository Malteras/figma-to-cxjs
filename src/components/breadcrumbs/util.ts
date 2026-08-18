import { Url } from "cx/ui";

import { BreadcrumbItem, BreadcrumbRecord } from "./model";

/**
 * Resolve the raw `items` into render records: assign a stable key + index, derive
 * the leading-separator flag from position (every item but the first), resolve the
 * current-page flag, and turn an app-relative `~/` target into the real path the
 * browser needs. No store access.
 *
 * `Url.resolve` leaves everything that is not `~/`-prefixed alone (`#`, `https://…`),
 * so it is safe to run over every item.
 *
 * @param activeIndex live-mode current index. `null`/`undefined` → static mode (show
 *   all items; `active` is the explicit flag or the last item). A number → live mode:
 *   the trail is sliced to `[0..activeIndex]` and its last item is the current page.
 */
export function buildRecords(
    items: BreadcrumbItem[],
    activeIndex?: number | null,
): BreadcrumbRecord[] {
    const live = typeof activeIndex === "number";
    const idx = live
        ? Math.min(Math.max(0, activeIndex as number), items.length - 1)
        : items.length - 1;
    const visible = live ? items.slice(0, idx + 1) : items;
    const lastIdx = visible.length - 1;
    return visible.map((item, i) => ({
        ...item,
        id: "b" + i,
        index: i,
        showSeparator: i > 0,
        active: live ? i === lastIdx : item.active ?? i === lastIdx,
        resolvedHref: item.href ? Url.resolve(item.href) : undefined,
    }));
}
