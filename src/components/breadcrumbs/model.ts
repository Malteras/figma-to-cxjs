import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Breadcrumbs** — the Telco DS "Breadcrumb" family (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, node `1937:3966`: `Breadcrumbs` `324:889` +
 * `Inner Breadcrumbs` `2340:13817`, over `Breadcrumb` / `Inner Breadcrumb` items).
 *
 * **Kind-3 (custom component)** — cx ships no Breadcrumb widget (only `Nav`, a menu
 * builder). A container renders an optional leading back button + an ordered list of
 * link items separated by a DS `/` glyph, the last item marked the current page.
 *
 * The trail is **data-driven** (`items` array + `Repeater`), not an open children
 * slot: breadcrumb items are homogeneous link data ({ text, href, … }), so an array
 * lets the component own the two structural rules the DS encodes positionally — the
 * separator precedes every item except the first, and the last item is the current
 * page — instead of pushing them onto the consumer. (Decided with the user.)
 *
 * **Two modes:**
 *  - *Static* (no `activeIndex`) — every item shows; the last (or an item's explicit
 *    `active`) is the current page. Links navigate via their `href`; the back button
 *    just calls `onBack`.
 *  - *Live* (bind `activeIndex`) — the trail is interactive folder navigation, the
 *    same shape as Pagination's bound `page`: only `items[0..activeIndex]` show,
 *    clicking a crumb writes its index (navigate up to that ancestor), and the back
 *    button steps up one level. An unset binding shows the full trail (deepest).
 *
 * §7 authoring-prop drops (Figma artifacts, not CxJS API; confirmed with the user):
 *  - `showSeparator` — a Figma layer toggle; here derived from position (index > 0).
 *  - `showBackButton` — derived from `onBack`/`activeIndex` presence (pass either →
 *    the button shows; omit both → no button). A behaviour prop's presence is the signal.
 *  - `state` (Idle / Hover / Active) — interaction state, not consumer API: hover is
 *    CSS; "active" is the current page, from data (`activeIndex`, or the last item).
 *
 * Two DS families → one component + a `mod` (also the user's call): the default is
 * `Breadcrumbs` (floating-card back button, teal-text hover); `mod="inner"` is
 * `Inner Breadcrumbs` (plain ghost back button, grey-pill hover, tighter row gap).
 */
export interface BreadcrumbItem {
    /** link label (rendered medium-weight) */
    text: string;
    /** navigation target; omit on the current page (rendered as non-link text) */
    href?: string;
    /** optional regular-weight prefix rendered as `{title} -` before the label */
    title?: string;
    /** mark this the current page (non-link, `aria-current="page"`); static mode only, defaults to the last item */
    active?: boolean;
}

/** One rendered record — a `BreadcrumbItem` plus the positional flags the Repeater needs. */
export interface BreadcrumbRecord extends BreadcrumbItem {
    /** stable Repeater key */
    id: string;
    /** the item's index in `items` — written back to `activeIndex` on click (live mode) */
    index: number;
    /** true for every item except the first (drives the leading separator) */
    showSeparator: boolean;
    /** resolved current-page flag (last visible item, or the explicit `active` in static mode) */
    active: boolean;
}

export interface BreadcrumbsProps {
    /** the trail, in order (root → deepest); the last item defaults to the current page */
    items: BreadcrumbItem[];
    /**
     * OPTIONAL two-way bound index of the current page within `items` (a typed
     * accessor chain, e.g. `$page.folderIndex`). When bound the trail is LIVE: it
     * shows `items[0..activeIndex]`, clicking a crumb writes its index (navigate up),
     * and the back button steps up one level. Typed `AccessorChain`, not a literal,
     * because it must be a real binding (it feeds `computable`/`store.get`/`store.set`).
     * An unset binding reads as the full trail.
     */
    activeIndex?: AccessorChain<number>;
    /** back-navigation handler; pass it (or `activeIndex`) to show the leading back button */
    onBack?: (e: any, instance: any) => void;
    /** `"inner"` selects the secondary-context styling (ghost back button, pill hover) */
    mod?: "inner";
    /** extra class on the `<nav>` root */
    className?: ClassProp;
}

/**
 * Resolve the raw `items` into render records: assign a stable key + index, derive
 * the leading-separator flag from position (every item but the first), and resolve
 * the current-page flag. Pure — no store access.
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
    }));
}
