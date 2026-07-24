import { ClassProp } from "cx/src/core";
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **Tabbar** — the Telco DS "Tabbar" (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, node `15:30`).
 *
 * **Structure: a catalog CONTAINER (kind-3/4) wrapping cx `Tab` widgets
 * (kind-1).** cx ships a real `Tab` widget (`nav/Tab`) — each tab shares a `value`
 * bind and writes its own `tab` value on click, giving active-detection + a11y for
 * free — but there is no cx container widget. So this component is just the DS
 * "Tabbar" frame: a flex strip that holds `Tab`s. The tabs are an open `children`
 * slot (a consumer nests their own `Tab`s sharing one `value`), the same open-slot
 * choice as the Accordion — not a fixed `items` array.
 *
 * The individual tab styling (idle / hover / active / focus) is reconciled onto
 * the cx `Tab` widget globally in `src/theme/maps/tab.scss`; this component owns
 * ONLY the container (see `index.scss`).
 *
 * **The DS `Mod` axis is the container style, NOT per-tab.** The DS has two
 * Tabbar mods and the tab itself looks identical in both — only the container's
 * corner rounding + padding change — so `mod` is a container prop here:
 *  - `"default"`   → DS "Default": a segmented pill (all corners `radius/sm` 10,
 *    `space/05` 2px inset padding).
 *  - `"secondary"` → DS "Secondary Navigation": folder tabs (only the TOP corners
 *    rounded, no padding) that sit above a content area.
 *
 * cx's stock `classic` / `line` Tab mods have no DS equivalent and are left
 * unexposed (§6).
 */
export interface TabbarProps {
    /**
     * container style — `"default"` segmented pill (all-rounded) or `"secondary"`
     * folder (top-rounded, attaches to content below). Defaults to `"default"`.
     */
    mod?: "default" | "secondary";
    /** the tabs — an open slot; nest cx `Tab`s sharing one `value` binding here. */
    children?: ChildNode | ChildNode[];
    /** extra class on the container */
    className?: ClassProp;
}
