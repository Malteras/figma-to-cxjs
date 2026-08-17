import { AccessorChain, createModel } from "cx/data";
import { ClassProp } from "cx/src/core";
// BooleanProp/StringProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the
// JSX widget configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { BooleanProp, ChildNode, StringProp } from "cx/ui";

/**
 * Types for the catalog **Nav** — the DS "Aside Nav" section (node `41:1231` on the
 * "Navigation" page `2:103`). Four DS assets map into this one folder:
 *
 * | DS node | component |
 * |---|---|
 * | `Nav Item` `2:112` (`State = Idle \| Hover \| Active \| Focus`) | {@link NavItem} |
 * | `Nav Group` `1180:3206` (`State = Collpased \| Expanded`) | {@link NavGroup} |
 * | `Nav Title` `76:101` | {@link NavTitle} |
 * | `Nav Separator` `76:87` | {@link NavSeparator} |
 *
 * **Kind-3 (catalog component), built ON cx `Link`** — decided with the user. cx ships
 * no aside-nav widget, and the §2 hard rule says compose the closest cx widget before
 * building from scratch. `Link` (→ `LinkButton` → `Button`) is the semantic match: the
 * DS "Active" state is *the current route*, which is exactly what `href` + `url` +
 * `match` resolve. The mapping table's older proposal (`Menu`/`MenuItem`) was rejected
 * on the node: the DS Nav Item hover is `canvas/backgorund-hover` (**opaque** #f2f2f3)
 * while the already-themed DS Menu Item hover is `strong/background-hover`
 * (translucent) — one `.cxb-menuitem` map cannot carry both — and Menu's "active" means
 * the *keyboard cursor*, a different concept from a current route.
 *
 * `NavItem` passes `baseClass="navitem"` to `Link`, which opts the element OUT of the
 * `.cxb-link` rules the DS *Link* component owns (accent colour + hover underline) while
 * keeping every routing/`active` behaviour. All nav styling therefore lives under this
 * component's own `.nav_*` BEM block, with no cascade fight against the Link theme.
 *
 * Prop surface, per §7 ("not every Figma property is a CxJS prop"):
 *  - DS `State` (Idle / Hover / Active / Focus) is **not** a prop — Idle/Hover/Focus are
 *    CSS states and Active is derived from `href` vs `url`.
 *  - DS `hasIcon` is a **layer-visibility** toggle → dropped; the `icon` prop's presence
 *    is the signal (`Link` renders nothing for an undefined icon).
 *  - DS `chevronSpace` (a 16px empty "Chevron Space" layer, default `false`) is a Figma
 *    alignment-preview artifact → dropped. Only {@link NavGroup} renders a real chevron,
 *    and it fills that slot itself.
 *  - DS `State = Collpased | Expanded` on the group (DS typo preserved only here, not in
 *    code) is **internal interaction state** → a `PrivateStore` flag, see {@link $local}.
 */
export interface NavProps {
    /** the nav's rows — an open slot; nest `NavItem` / `NavGroup` / `NavTitle` / `NavSeparator` */
    children?: ChildNode | ChildNode[];
    /** extra class on the nav root */
    className?: ClassProp;
}

export interface NavItemProps {
    /** row label */
    text?: StringProp;
    /**
     * leading 16px glyph — omit it and no icon renders (the DS `hasIcon` toggle, §7).
     * The slot is still RESERVED when omitted, so an iconless row's label stays on the
     * same text column as its neighbours' (see `index.scss`).
     */
    icon?: StringProp;
    /** target route, e.g. `~/reports`; feeds cx's current-route matching */
    href?: StringProp;
    /** binding to the current url — when it matches `href`, the DS "Active" fill applies */
    url?: StringProp;
    /** how `href` is compared to `url`; cx default is `equal` */
    match?: "equal" | "prefix" | "subroute";
    /** force the active state instead of deriving it from `href`/`url` */
    active?: BooleanProp;
    /** click handler, for navs driven by state rather than routes */
    onClick?: (e: any, instance: any) => void;
    /** extra class on the row */
    className?: ClassProp;
}

export interface NavGroupProps {
    /** group header label */
    text?: StringProp;
    /** leading 16px glyph on the header row — the slot is reserved when omitted */
    icon?: StringProp;
    /**
     * Light the header row, the same fill a current-route {@link NavItem} gets.
     *
     * A group header is not a link — it toggles — so it cannot derive this the way a
     * row does, and the caller passes it in. The DS lights a group whose CHILD is the
     * current screen *as well as* the child itself, so both rows read as the trail to
     * where you are. Derive it from the address, never from a click.
     */
    active?: BooleanProp;
    /**
     * Two-way binding for the open/closed flag — the CONTROLLED variant. A typed
     * accessor chain (e.g. `$page.expandedGroups[label]`), never a literal: the
     * header toggles it.
     *
     * Omit it and the group owns the flag privately (see {@link $local}), which is
     * what the DS describes. Pass it when the group's rows must read or write the
     * surrounding app's store: `PrivateStore` hands its children an isolated store,
     * so a row inside an uncontrolled group cannot see the parent model at all
     * (reads come back undefined, writes never leave). Supplying `expanded` drops
     * the `PrivateStore` and keeps the rows in the caller's store.
     */
    expanded?: AccessorChain<boolean>;
    /** the group's rows, revealed when expanded — an open slot */
    children?: ChildNode | ChildNode[];
    /** extra class on the group root */
    className?: ClassProp;
}

export interface NavTitleProps {
    /** the section label — rendered uppercase by the DS type style (`text/label/xs`) */
    text?: StringProp;
    /** extra class on the title */
    className?: ClassProp;
}

export interface NavSeparatorProps {
    /** extra class on the separator */
    className?: ClassProp;
}

/**
 * Local model for each UNCONTROLLED `NavGroup`'s private `PrivateStore` sub-store.
 * `expanded` is the group's open/closed flag — internal interaction state, scoped per
 * instance, never bridged to the parent store (the same treatment the Accordion item and
 * the split button's menu flag get). Groups expand independently; the `Nav` container
 * holds no state and imposes no single-open behaviour, because the DS encodes none.
 *
 * Unused when the caller passes `expanded` (see {@link NavGroupProps.expanded}) — that
 * variant has no `PrivateStore` to hold this.
 */
interface NavGroupLocal {
    $local: {
        /** group open/closed — private to this instance's sub-store */
        expanded: boolean;
    };
}

export const { $local } = createModel<NavGroupLocal>();
