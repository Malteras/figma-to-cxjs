import { createFunctionalComponent, expr } from "cx/ui";
import { Icon, Link, PrivateStore } from "cx/widgets";

import {
    $local,
    NavGroupProps,
    NavItemProps,
    NavProps,
    NavSeparatorProps,
    NavTitleProps,
} from "./model";

/**
 * Catalog **Nav** container — the DS "Aside Nav" section (`41:1231`). A plain vertical
 * stack of rows with **no gap**: the DS's own group container stacks its children flush
 * and the vertical rhythm comes from {@link NavTitle}'s asymmetric padding and
 * {@link NavSeparator}'s own inset. Rows are an open `children` slot, so a consumer
 * nests their own items/groups/titles/separators in any order.
 *
 * The container holds no state — see `model.ts` for why each group owns its own flag.
 */
export const Nav = createFunctionalComponent(
    ({ children, className }: NavProps) => (
        <nav class="nav" className={className}>
            {children}
        </nav>
    ),
);

/**
 * Catalog **Nav Item** — the DS "Nav Item" set (`2:112`, states `Idle` `2:109` /
 * `Hover` `625:4066` / `Active` `2:113` / `Focus` `5001:2806`; all four defined, so the
 * P6 mandatory-states rule is satisfied by the node itself).
 *
 * Built on the cx `Link` widget so the DS "Active" state is the real thing — the
 * current route — resolved by cx from `href` vs `url` (`match` picks equal/prefix/
 * subroute). `activeClass="active"` surfaces that as a plain `.active` class, so the
 * SCSS stays in this component's own BEM block rather than reaching for cx's
 * `.cxs-active`.
 *
 * `baseClass="navitem"` is deliberate: it renames the widget's block from `link` to
 * `navitem`, which opts the element **out** of the `.cxb-link` rules that carry the DS
 * *Link* component's look (accent colour, hover underline) while keeping every routing
 * behaviour. Without it a nav row would inherit the wrong DS component's styling and
 * the two would fight in the cascade.
 *
 * The label is passed as a child (not the `text` prop) so cx doesn't inject its
 * empty-content baseline spacer, and so the label is a real element the flex row can
 * size. The icon uses the widget's own `icon` slot — omit it and nothing renders (the
 * DS `hasIcon` toggle is a §7 layer-visibility artifact, not a prop).
 */
export const NavItem = createFunctionalComponent(
    ({
        text,
        icon,
        href,
        url,
        match,
        active,
        onClick,
        className,
    }: NavItemProps) => (
        <Link
            baseClass="navitem"
            class="nav_item"
            className={className}
            icon={icon}
            href={href}
            url={url}
            match={match}
            active={active}
            activeClass="active"
            onClick={onClick}
        >
            <span class="nav_label" text={text} />
        </Link>
    ),
);

/**
 * Catalog **Nav Group** — the DS "Nav Group" set (`1180:3206`, `State = Collpased |
 * Expanded`). A header row that looks exactly like a {@link NavItem} plus a trailing
 * chevron, over a collapsible slot of child rows.
 *
 * - **Header** is the click target. The DS marks it as a `<button>`; per house style we
 *   render a `<div role="button">` with `tabIndex` + `aria-expanded` + Enter/Space
 *   `onKeyDown` (the cx `Button` theme would fight this full-width row — same call as
 *   the Accordion header). It carries the same `.nav_item` class, so every DS state
 *   (hover / focus fill + ring) is shared with a plain row by construction.
 * - **Chevron** fills the 16px slot the DS reserves as "Chevron Space". The DS draws
 *   `chevron-down` (`43:2886`) collapsed and `chevron-up` (`43:2892`) expanded — the
 *   same symmetric Feather stroke mirrored — so this rotates the registered DS
 *   `drop-down` glyph 180° with the DS prototype's motion tokens, rather than shipping
 *   a second identical vector.
 * - **Highlight** is a prop, not something the header works out. A row derives its own
 *   highlight from `href` vs `url`; a header has no `href` to derive from, so the caller
 *   passes `active`. The DS lights the group AND the child together when a child is the
 *   current screen, so the pair reads as the trail to where you are.
 * - **Items** are the consumer's `children`, animated open/closed and kept out of the
 *   tab order while collapsed (see `index.scss`). Being inside a group is the ONLY thing
 *   that indents a row — 20px, applied by `.nav_groupitems .nav_item` in `index.scss`.
 *
 * Open/closed is internal BY DEFAULT: the group lives in a `PrivateStore` and owns its
 * own `$local.expanded` — no parent model, no cross-group coordination. Pass `expanded`
 * to take the flag over, which also drops the `PrivateStore`: its store isolation is
 * invisible until a child row needs the surrounding app's model (an app nav row binding
 * a selection), at which point the row's reads come back undefined and its writes never
 * escape. Controlled groups keep their rows in the caller's store.
 */
export const NavGroup = createFunctionalComponent(
    ({ text, icon, children, className, expanded, active }: NavGroupProps) => {
        // Whichever flag this instance runs on. A plain accessor/binding handoff, not a
        // hoisted `expr()` — reactivity is unaffected.
        const flag = expanded ?? $local.expanded;

        const group = (
            <div
                class={{ nav_group: true, expanded: flag }}
                className={className}
            >
                <div
                    class={{ nav_item: true, active }}
                    role="button"
                    tabIndex={0}
                    aria-expanded={expr(flag, (v) => (v ? "true" : "false"))}
                    onClick={(e, { store }) => store.toggle(flag)}
                    onKeyDown={(e, { store }) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            store.toggle(flag);
                        }
                    }}
                >
                    <Icon name={icon} visible={!!icon} />
                    <span class="nav_label" text={text} />
                    <Icon class="nav_chevron" name="drop-down" />
                </div>

                <div class="nav_groupitems">{children}</div>
            </div>
        );

        return expanded ? group : <PrivateStore>{group}</PrivateStore>;
    },
);

/**
 * Catalog **Nav Title** — the DS "Nav Title" (`76:101`). A non-interactive section
 * label in the DS `text/label/xs` style (10px / 600 / line-height 16, uppercase). Its
 * asymmetric padding (top `space/30`, bottom `space/10`) is what spaces one nav section
 * from the previous one, which is why the {@link Nav} container itself has no gap.
 */
export const NavTitle = createFunctionalComponent(
    ({ text, className }: NavTitleProps) => (
        <div class="nav_title" className={className} text={text} />
    ),
);

/**
 * Catalog **Nav Separator** — the DS "Nav Separator" (`76:87`). A 1px rule inset by
 * `space/10` top and bottom, fading out toward both ends (see `index.scss`).
 */
export const NavSeparator = createFunctionalComponent(
    ({ className }: NavSeparatorProps) => (
        <div class="nav_separator" className={className} />
    ),
);
