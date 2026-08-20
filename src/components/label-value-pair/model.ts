// ChildNode comes from `cx/ui` (the BUILD copy), NOT `cx/src/core` — the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { ChildNode, StringProp } from "cx/ui";

/** Props for {@link LabelValuePair} — see `./index.tsx`. */
export interface LabelValuePairProps {
    /** the small grey word naming the value */
    label: StringProp;
    /**
     * Which way round the two halves sit. Default `vertical`.
     *
     * - `vertical` — label on top, value directly beneath. Stands on its own anywhere.
     * - `horizontal` — label left, value right. **Must sit inside a two-column grid**,
     *   because that grid is what makes the values line up on one straight edge; the
     *   pair joins the parent's columns rather than making its own. On its own it will
     *   render, but each pair sizes to its own label and the edge goes ragged.
     *
     * Read once when the component is built, not from the store — the two shapes are the
     * same markup with different classes (`class={{…}}`), so there is no second subtree
     * and nothing for `visible` or a `FirstVisibleChildLayout` to switch between.
     */
    direction?: "vertical" | "horizontal";
    /** the value — plain text usually, but any content: the device screen puts a `Tag` here */
    children?: ChildNode | ChildNode[];
}
