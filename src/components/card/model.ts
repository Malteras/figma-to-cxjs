import { ClassProp } from "cx/src/core";
import { ChildNode } from "cx/ui";

/**
 * Types for the catalog **Card** — the Telco DS "Card" set (file
 * YNlF4oqlgUjnRPRW7AWVZg, node `249:413`, variants `Mod = Subtle | Neutral`).
 * Classified kind-3 (no CxJS widget covers a Card) and built standalone — DECIDED
 * WITH THE USER, even though the DS Card shares `cx/section/*` tokens, to keep it
 * conceptually distinct from the (elevated, titled) Section.
 *
 * A Card is a FLAT bordered box: `radius/sm` (10), a 1px border, `space/30` (12)
 * padding, NO shadow, NO header — just an open content slot (`children`). The DS
 * `Mod` axis is the only variant:
 *  - **Subtle** — transparent fill + 1px border (`cx/section/border-color`, = the
 *    `global/border` token value #e4e4e7).
 *  - **Neutral** — `strong/background-alt` fill + the same 1px `global/border`.
 */
export interface CardProps {
    /** DS `Mod` variant — the card's fill treatment. Default `"subtle"`. */
    mod?: "subtle" | "neutral";
    /** card body — an open content slot (the DS "Card Slot"). */
    children?: ChildNode | ChildNode[];
    /** extra class on the card root */
    className?: ClassProp;
}
