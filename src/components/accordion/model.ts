import { createModel } from "cx/data";
import { ClassProp } from "cx/src/core";
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **Accordion** — a kind-3 component (no CxJS widget covers
 * an accordion). Mirrors the DS's two assets: the **Accordion** container
 * (node `1244:2676`) and the **Accordion Item** variant set (`683:1642`, states
 * `Closed` / `Expanded`).
 *
 * The DS Accordion is a plain vertical stack of independent item cards — opening
 * one item does NOT close the others (decided with the user: independent, not
 * single-open). So the container owns no state; each item owns its own
 * open/closed flag in a private sub-store (see `$local` below). Items are an open
 * **content slot** (`children`), not an `items` array — consumers nest their own
 * `AccordionItem`s (same §7 "open slot, not a fixed shape" rule as the split
 * button's dropdown).
 *
 * Prop surface, per §7 ("not every Figma property is a CxJS prop"):
 *  - The DS `State = Closed | Expanded` variant is **interaction state, not a
 *    prop** — it lives in the item's `PrivateStore` (`$local.expanded`), the same
 *    way the split button's open flag is internal. Consumers neither declare nor
 *    wire it.
 *  - The DS `accordion` text field (the header label) → `text`.
 *  - The DS `Content` **slot** (the expandable body) → `children`.
 */
export interface AccordionProps {
    /** the item cards — an open slot; nest `AccordionItem`s here */
    children?: ChildNode | ChildNode[];
    /** extra class on the container */
    className?: ClassProp;
}

export interface AccordionItemProps {
    /** header label shown in the always-visible title row */
    text?: string;
    /** collapsible body content — an open slot, revealed when the item expands */
    children?: ChildNode | ChildNode[];
    /** extra class on the item card root */
    className?: ClassProp;
}

/**
 * Local model for each `AccordionItem`'s private `PrivateStore` sub-store.
 * `expanded` is the item's open/closed flag — internal interaction state, scoped
 * per instance, never bridged to the parent store. Each item toggles only itself
 * (independent expansion), so no container-level coordination exists.
 */
interface AccordionItemLocal {
    $local: {
        /** item open/closed — private to this instance's sub-store */
        expanded: boolean;
    };
}

export const { $local } = createModel<AccordionItemLocal>();
