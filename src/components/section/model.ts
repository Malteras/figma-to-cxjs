import { createModel } from "cx/data";
import { ClassProp } from "cx/src/core";
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **Section** — the Telco DS "Section" set (file
 * YNlF4oqlgUjnRPRW7AWVZg, node `131:269`). Built as a thin wrapper around the cx
 * `Section` widget (force-fit, decided with the user): the widget provides the
 * `<section>` shell + `$cx-section-*` theming (see theme/maps/section.scss), and
 * this component composes the DS header + owns the collapse state.
 *
 * The DS `Collapsed` axis (`False | True | Secondary`) is NOT one concept — the
 * Figma property name is an authoring quirk:
 *  - `False` → the normal expanded section.
 *  - `True`  → a horizontal RAIL collapse (the whole section shrinks to a 42px
 *    vertical strip with the title rotated −90°). This is **interaction state, not a
 *    prop** (§7) → it lives in a `PrivateStore` as `$local.collapsed`, toggled by the
 *    header's collapse button (`«`) / the rail's expand button (`»`).
 *  - `Secondary` → a header-less CONTINUATION panel (square top corners) meant to
 *    stack under a primary section — not a collapse state at all. Exposed as the
 *    `secondary` boolean (decided with the user).
 *
 * Prop surface, per §7 ("not every Figma property is a CxJS prop"):
 *  - DS `title` / title `icon` → `title` / `icon` (consumer content). `icon` is the
 *    DS placeholder-glyph slot (like the Button's leading icon) — optional.
 *  - DS "Section Header Slot" (arbitrary content right of the title) → `headerSlot`.
 *  - DS "Section Slot" (the body) → `children` (open slot).
 *  - DS `isCollapsible` → `collapsible` (real API — the consumer decides whether a
 *    section can collapse; the DS default hides the collapse button).
 *  - DS `Collapsed` variant → dropped as a prop; it's the internal `$local.collapsed`.
 *  - DS `showSectionHeader` → dropped (§7 layer-visibility): `secondary` already
 *    models the header-less panel; a plain section always has its header.
 */
export interface SectionProps {
    /** header title text (the DS title label) */
    title?: string;
    /** optional leading title icon (registry name); the DS placeholder-glyph slot */
    icon?: string;
    /** arbitrary content shown right of the title — the DS "Section Header Slot" */
    headerSlot?: ChildNode | ChildNode[];
    /** section body — an open content slot (the DS "Section Slot") */
    children?: ChildNode | ChildNode[];
    /** show the collapse button + enable the rail collapse (DS `isCollapsible`) */
    collapsible?: boolean;
    /** header-less continuation panel with a square top (DS `Collapsed=Secondary`) */
    secondary?: boolean;
    /** extra class on the section root */
    className?: ClassProp;
}

/**
 * Local model for the `Section`'s private `PrivateStore` sub-store. `collapsed` is
 * the rail open/closed flag — internal interaction state (§7), scoped per instance,
 * never bridged to the parent store.
 */
interface SectionLocal {
    $local: {
        /** rail collapsed (true) vs expanded (false) — private to this instance */
        collapsed: boolean;
    };
}

export const { $local } = createModel<SectionLocal>();
