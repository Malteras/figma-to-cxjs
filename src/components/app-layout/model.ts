import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";
// ChildNode comes from `cx/ui` (the BUILD copy), NOT `cx/src/core` — the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **App Layout** — the DS "App Layout" frame (node `662:2918` on
 * the "Layout" page `626:4092`), variant `Navigation State = Expanded | Collapsed |
 * In Dropdown`.
 *
 * **Kind-3 (catalog component)** — cx ships no app-shell widget, and the shell is pure
 * structure + surface tokens, so there is no closest-widget to compose. Built once here
 * and reused by every layout frame.
 *
 * ## The surface ladder this component encodes
 *
 * The shell is the DS's canonical demonstration of the four-level surface ladder
 * (see `GLOSSARY.md` → "The surface ladder"):
 *
 * | element | fill | radius | elevation |
 * |---|---|---|---|
 * | root | `canvas/background` | — | — |
 * | `Aside` | **none** — canvas shows through | — | — |
 * | `Main` | `surface/background` | `radius/md`, TOP corners only | `elevation/10` (inset highlight only, no drop) |
 * | `Main Header` | `surface/background` | `radius/md`, all corners | `elevation/20` |
 * | `Navigation dropdown` | `overlay/background` (**translucent**) | `radius/md`, all corners | `elevation/50` (+ 14px backdrop blur) |
 *
 * Two facts that are easy to get backwards and are the whole point of the component:
 * - **The aside has no fill and no border.** It is level 0 — the canvas itself. A DS
 *   frame with no fill is a deliberate choice, not a missing value (the "omission ≠
 *   none" rule cuts both ways).
 * - **`Main` and `Main Header` are the SAME colour.** The header reads as a header
 *   purely because it carries a drop shadow one step up the elevation ladder. Reaching
 *   for a different fill (or a `border-bottom`) to separate them contradicts the node.
 *
 * ## Scope — decided with the user
 *
 * - **Frame only.** The DS header strip also carries a `Notifications` bell, a
 *   `Spotlight` ⌘K field and, in the aside footer, a `User Manu` profile row. None is
 *   built here: each is its own DS component needing its own node inspection. The
 *   header and aside-footer arrive as open slots instead.
 * - **All three variants.** `Expanded` and `Collapsed` are the `collapsed` boolean
 *   (see {@link AppLayoutProps.collapsed}); `In Dropdown` — the collapsed nav floated
 *   out as an overlay panel under the header — is the second boolean
 *   {@link AppLayoutProps.panelOpen}. Two booleans rather than one three-way enum
 *   because the panel is only reachable *while* collapsed: it is a state layered on
 *   top of `Collapsed`, exactly as the node draws it (the `In Dropdown` variant keeps
 *   the collapsed header and adds the panel).
 * - **Every corner is a slot**, including the logo. The DS puts a product wordmark
 *   top-left; hardcoding either that wordmark or a title would make the component
 *   unusable by the next frame.
 *
 * ## Reported deviations from the node
 *
 * The DS header `row` (`2445:11210`) sets a **raw, unbound `gap: 10px`** — every other
 * gap in the frame is a bound `space/*` token. Per the layout-frame binding contract an
 * unbound raw value is a slight alteration and is *reported, not snapped to the nearest
 * token*. This component uses the bound `space/20` (8px) that the DS's own inner
 * "Main Header Navigation" group uses, and the 10px is flagged to the user.
 *
 * The floating panel (`833:2975`) adds a third: its **299px width is raw and unbound**,
 * and off the 4px grid besides. Shipped as `18.75rem` (300) with the 1px raised to
 * design — snapped, unlike the `Aside`'s 200px, because 200 written as `12.5rem` still
 * reads as 200 while 299 written as `18.6875rem` reads as nothing at all. A literal only
 * earns its place if the next person can match it to the node by eye.
 */
export interface AppLayoutProps {
    /**
     * Top-left brand slot — the DS `Logo` instance. It renders in the aside head while
     * expanded and moves up into the header row while collapsed, which is what the DS
     * `Collapsed` variant does.
     *
     * The same config is placed in both wrappers (only one is `visible` at a time). A
     * plain JSX config is not a widget instance, so each wrapper creates its own — no
     * shared-instance hazard.
     */
    logo?: ChildNode;
    /** the aside's navigation region — an open slot; the DS fills it with `Nav` */
    nav?: ChildNode;
    /**
     * the aside's bottom region — an open slot. The DS fills it with the `User Manu`
     * profile row; the showcase fills it with its colour-mode toggle.
     */
    asideFooter?: ChildNode;
    /**
     * the header strip's right-hand region — an open slot, laid out after the sidebar
     * toggle. The DS fills it with `Breadcrumbs`, `Notifications` and `Spotlight`.
     */
    header?: ChildNode;
    /**
     * The header card's SECOND row — the DS "Main Header Content" (`1386:2968`) and the
     * "Main Header Slot" (`781:1427`) inside it: a `global/border` hairline across the
     * card with an open slot beneath. The DS fills it with a `Panel Header` — the page's
     * title block — and whatever the page attaches under it (the Device frame puts its
     * Details/Slots `Tabbar` there).
     *
     * **Empty takes no room.** Left unfilled the region draws nothing at all — no band,
     * no hairline (`:empty` in `index.scss`). That is not tidiness: the DS `Devices`
     * frame leaves an empty 42px strip here where a heading would go, which is an
     * oversight, and a region that held itself open would reproduce it on every screen
     * without a heading.
     *
     * This is `hidden` in all three variants of the App Layout node itself, so it was
     * left unbuilt until a screen needed it (#52).
     */
    headerContent?: ChildNode;
    /**
     * Two-way binding for the sidebar's hidden/shown flag — the DS `Navigation State`
     * variant reduced to a boolean (`Collapsed` = true). The header's toggle button
     * writes it.
     *
     * **Required, and deliberately not defaultable to a private flag.** The
     * uncontrolled-`PrivateStore` idiom used by `NavGroup` cannot work here: every
     * region of this component is a caller-supplied slot, so an isolated sub-store would
     * cut the caller's own nav, footer and content off from their model — reads would
     * come back undefined and writes would never escape.
     */
    collapsed: AccessorChain<boolean>;
    /**
     * Two-way binding for the floating navigation panel — the DS `In Dropdown` variant.
     * The chevron half of the collapsed header toggle writes it; the overlay writes it
     * back to `false` on Escape and on a click outside.
     *
     * Only meaningful while {@link AppLayoutProps.collapsed} is set, and the collapse
     * half of the toggle clears it, so the panel can never outlive the state it belongs
     * to.
     *
     * **Required for the same reason `collapsed` is.** The panel holds the caller's own
     * `nav` and `asideFooter` slots, so hiding the flag in a `PrivateStore` would cut
     * those slots off from the caller's model the moment they float out.
     */
    panelOpen: AccessorChain<boolean>;
    /** the page body — an open slot filling the main pane under the header */
    children?: ChildNode | ChildNode[];
    /** extra class on the layout root */
    className?: ClassProp;
}
