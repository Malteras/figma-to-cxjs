import { createModel } from "cx/data";
import { ClassProp } from "cx/src/core";
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **Split Button** — a kind-3 component (no CxJS widget
 * covers a split button). Mirrors the DS node `818:1865` ("Floating Button"):
 * a floating card holding two independently-hoverable regions — a main action
 * button and a chevron toggle that opens a dropdown panel. (DS variant name is
 * "Floating Button"; we use the behavioural name `SplitButton` — two click
 * targets — since the DS node is never a single-target "dropdown button".)
 *
 * Per the catalog protocol, the prop surface mirrors the **content** the
 * consumer supplies — `icon` / `text` for the main button — plus the behaviour
 * the DS leaves open: the main `onClick` and the dropdown's contents.
 *
 * The dropdown is an open **content slot** (`children`), not a fixed `items`
 * shape, and the panel is a plain `<div>`, not a `Menu`. The DS frame never
 * defines the dropdown's contents — it leaves them to the consumer — so the
 * honest mapping is "put whatever you want in the dropdown" (`Button` rows,
 * dividers, headers, a form, …), not an opinionated `{ text, icon, onClick }[]`
 * (pre-decides every row is a button) nor a `Menu` wrapper (imposes menu
 * semantics — role, arrow-key nav, `<li>` markup — on content that may not be a
 * menu). For a keyboard-navigable menu, the consumer nests their own `<Menu>`.
 *
 * The DS master also carries `showIcon` / `showText` / `showDropdownButton`
 * booleans; none are mirrored as props:
 *  - `showIcon` / `showText` are Figma **layer-visibility** toggles — an artifact
 *    of Figma always rendering the icon/text layers. In code the content prop's
 *    presence IS the signal: pass `icon` to show it, omit it to hide it
 *    (`<Button icon={icon}>` renders nothing when `icon` is undefined). A
 *    separate `show*` flag would just be a redundant second way to do the same.
 *  - `showDropdownButton` is an *identity* toggle (split button ↔ plain button),
 *    not a content slot; exposing it would let a `SplitButton` stop being split.
 *    A chevron-less floating button is a different component (a `Button` with
 *    floating-card styling). The split is always present here.
 *
 * The open/closed flag is likewise NOT a prop — it is purely internal
 * interaction state, owned in a private sub-store (`PrivateStore`) and exposed
 * through the local `$local` accessor below, so consumers neither declare nor
 * wire it.
 */
export interface SplitButtonProps {
    /** main-button label; omit to show no label */
    text?: string;
    /** main-button leading icon name (registered cx glyph); omit to show no icon */
    icon?: string;
    /** dropdown contents — an open slot; place any CxJS widgets the menu should hold */
    children?: ChildNode | ChildNode[];
    /** primary action — fires when the main region (not the chevron) is clicked */
    onClick?: (e: any, instance: any) => void;
    /** extra class on the card root */
    className?: ClassProp;
}

/**
 * Local model for the component's private `PrivateStore` sub-store. `menuOpen`
 * is the chevron dropdown's open/closed flag — internal interaction state,
 * scoped per instance, never bridged to the parent store (so it leaks nowhere).
 */
interface SplitButtonLocal {
    $local: {
        /** chevron dropdown open/closed — private to this instance's sub-store */
        menuOpen: boolean;
    };
}

export const { $local } = createModel<SplitButtonLocal>();
