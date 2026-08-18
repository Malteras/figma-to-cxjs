import { AccessorChain, ComputableSelector } from "cx/data";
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
    /**
     * Navigation target; omit on the current page (rendered as non-link text).
     *
     * An app address is written `~/`-relative, e.g. `~/devices`. Those move inside the
     * app without a page reload: the anchor still carries the real resolved path, so
     * hovering shows it and ctrl/middle-click still opens a new tab, but a plain click
     * is intercepted and pushed onto the browser's history instead. Anything else —
     * `#`, an absolute URL — is left to the browser untouched.
     */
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
    /** {@link BreadcrumbItem.href} with a leading `~/` swapped for the app's real base path — what the anchor actually carries */
    resolvedHref?: string;
}

export interface BreadcrumbsProps {
    /**
     * The trail, in order (root → deepest); the last item defaults to the current page.
     *
     * Either a plain build-time array, or a REACTIVE source of one — an accessor chain
     * or a `computable(...)`. The reactive form is what an app shell needs: the header
     * trail is derived from wherever the app keeps its current page, so the whole trail
     * (not just an index into a fixed one) changes as the user navigates.
     */
    items: BreadcrumbItem[] | ComputableSelector<BreadcrumbItem[]>;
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
