import { AccessorChain, createModel } from "cx/data";
import { ClassProp } from "cx/src/core";
import { ChildNode, StringProp } from "cx/ui";

/**
 * Types for the catalog **Panel Header** — the Telco DS "Panel Header" set (file
 * YNlF4oqlgUjnRPRW7AWVZg, page "Page Header" `1883:3867`, set `1878:3849`, variants
 * `Collapsed=False` `1874:3544` / `Collapsed=True` `1878:3850`).
 *
 * Kind-3 (no cx widget covers it) and, unusually, a STANDALONE build rather than a
 * composed one — decided with the user after surveying cx: `Section` is a card with a
 * header slot (it would drag in a fill, radius, shadow and padding the DS header does
 * not have) and `Heading` is just an `<h*>` wrapper that fights putting the collapse
 * button beside the title. Nothing in cx carries useful behaviour here, so only the
 * collapse button reuses a widget — a real cx `Button` on the reconciled DS "Subtle"
 * styling (`mod="hollow"`), which is what supplies its hover + focus ring.
 *
 * The DS block itself has NO fill, border or shadow: it inherits whatever surface it
 * is dropped on, so it takes no part in the surface/elevation ladder. Its only own
 * geometry is 8px of left padding (`space/20`) on the root — a real, bound value in
 * the node, kept as-is.
 *
 * Prop surface, per §7 ("not every Figma property is a CxJS prop"):
 *  - DS `page heading` / `page subheading` text → `title` / `subtitle` (consumer
 *    content).
 *  - DS "Panel Header Title Slot" (arbitrary content right of the button, filling the
 *    rest of the row) → `titleSlot`.
 *  - DS "Panel Header Content" (the block under the subtitle) → `children` (open slot).
 *  - DS `showCollapseButton` → `collapsible` (real API — whether a header can collapse
 *    at all is consumer intent, exactly as the catalog `Section` treats `isCollapsible`).
 *  - DS `showPageHeading` / `showPageSubheading` → **dropped** (layer-visibility, §7):
 *    Figma needs a boolean because the text layer always exists; in CxJS passing the
 *    text is the signal and omitting it renders nothing.
 *  - DS `Collapsed` variant → **dropped as a prop**; it is internal interaction state
 *    (§7), held per instance in a `PrivateStore` as `$local.collapsed`.
 */
export interface PanelHeaderProps {
    /**
     * the large heading text (DS `page heading`, text/title/md).
     *
     * Reactive (`StringProp`), because the commonest real use is a heading that NAMES
     * A RECORD — the device screen's title is whichever device the address points at,
     * and it has to follow the address without the header being rebuilt. A plain
     * literal still works and is what the showcase passes.
     *
     * ⚠️ The layer is dropped when this prop is ABSENT, which is a build-time test of
     * whether it was passed at all — not of what it currently holds. An accessor chain
     * is a proxy object and always truthy, so a bound title whose value is momentarily
     * empty still renders its (empty) heading rather than removing it. That is the
     * intended behaviour: a heading that vanished and re-appeared as data arrived would
     * make the whole block jump.
     */
    title?: StringProp;
    /** the small grey line under the heading (DS `page subheading`, text/label/md). Reactive, for the same reason {@link PanelHeaderProps.title} is. */
    subtitle?: StringProp;
    /** arbitrary content filling the rest of the heading row — DS "Panel Header Title Slot" */
    titleSlot?: ChildNode | ChildNode[];
    /** the block below the subtitle — an open slot (DS "Panel Header Content") */
    children?: ChildNode | ChildNode[];
    /** show the collapse button, which hides the subtitle + content (DS `showCollapseButton`) */
    collapsible?: boolean;
    /**
     * OPTIONAL two-way binding for the collapsed flag — what the composed usage needs.
     *
     * Pass it and the header is **controlled**: no `PrivateStore` is created, the caller
     * owns the flag, and a sibling can fold with the chevron. That is how a `Section`
     * hands its header row to a `PanelHeader` and folds its whole body from the same
     * click (see `components/section/model.ts` → `header` + `bodyCollapsed`) — the usage
     * to reach for.
     *
     * Omit it and the flag stays private per instance, which is the standalone form the
     * DS's own example draws: the chevron hides this header's subtitle + content and
     * nothing else. Optional rather than required because a header on a bare pane has
     * nothing outside itself to coordinate with, and shouldn't force a store field on the
     * caller. Same controlled/uncontrolled split the catalog `Nav` groups use.
     */
    collapsed?: AccessorChain<boolean>;
    /** extra class on the header root */
    className?: ClassProp;
}

/**
 * Local model for the `PanelHeader`'s private `PrivateStore` sub-store. `collapsed` is
 * the open/closed flag — internal interaction state (§7), scoped per instance, never
 * bridged to the parent store. Undefined (the initial value) reads as expanded, which
 * is the sensible resting state for a page header even though the Figma variant
 * defaults to collapsed.
 */
interface PanelHeaderLocal {
    $local: {
        /** subtitle + content hidden (true) vs shown (false) — private to this instance */
        collapsed: boolean;
    };
}

export const { $local } = createModel<PanelHeaderLocal>();
