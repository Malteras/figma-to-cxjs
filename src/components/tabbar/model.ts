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
 *  - DS "Default" — a segmented pill (all corners `radius/sm` 10, `space/05` 2px
 *    inset padding) — is what you get with **no `mod` at all**, so it has no name
 *    here. See below.
 *  - `"secondary"` → DS "Secondary Navigation": folder tabs (only the TOP corners
 *    rounded, no padding) that sit above a content area.
 *
 * **The DS's resting variant is deliberately not a value you can pass.** `mod` used
 * to be typed `"default" | "secondary"`, and the device screen duly shipped
 * `<Tabbar mod="default">` — a dead prop that emits a `cxm-default` class no
 * stylesheet has a rule for, because the base `.tabbar` block already IS that look
 * (`./index.scss`). Naming the baseline made writing it legal, typed and
 * autocompleted. Now it does not compile. The general rule is in the mapping doc
 * (`.claude/figma-to-cxjs-mapping.md` §3, "the baseline variant maps to NOTHING");
 * the postmortem is `docs/agents/spec-following-failures.md`.
 *
 * cx's stock `classic` / `line` Tab mods have no DS equivalent and are left
 * unexposed (§6).
 */
export interface TabbarProps {
    /**
     * container style. Omit for the DS "Default" segmented pill (all-rounded, inset)
     * — that is the baseline and has no name. Pass `"secondary"` for the DS
     * "Secondary Navigation" folder strip (top-rounded, no padding, attaches to the
     * content below).
     */
    mod?: "secondary";
    /** the tabs — an open slot; nest cx `Tab`s sharing one `value` binding here. */
    children?: ChildNode | ChildNode[];
    /** extra class on the container */
    className?: ClassProp;
}
