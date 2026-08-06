// BooleanProp/StringProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the
// JSX widget configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { BooleanProp, StringProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Notifications** — the DS "Notifications" component set
 * (master `2451:12445`, variant `Open=False`), as placed in the App Layout header
 * (`2445:11604`).
 *
 * **Kind-3 (catalog component) composing cx `Button`.** The DS node is a 34×34 button
 * carrying the DS "Bell" glyph, with an 8px filled circle pinned over its lower-right.
 * The button half is a real cx `Button` on `mod="hollow"` — the reconciled DS "Subtle"
 * styling (no fill, no border, no shadow), the same mod the App Layout's own sidebar
 * toggle uses, so the two header buttons cannot drift apart. Only the indicator dot and
 * its positioning are new, which is why this is a thin wrapper rather than a
 * from-scratch build.
 *
 * ## What the node shows, and what it leaves to the widget
 *
 * | element | value | source |
 * |---|---|---|
 * | button box | `cx-button/padding-x` + `-y` (8), `border-radius` (8), `border-width` (1) | bound DS component tokens |
 * | button fill / border / shadow | none | the node draws none → `mod="hollow"` |
 * | glyph | DS "Bell" `43:2855`, 16px, `global/text` | Icons page `41:68` |
 * | dot | 8px circle, `danger/background` | `space/20` + the DS danger fill |
 * | dot position | top-left at (19, 17) in the 34px box | = the box centre, offset `space/05` (2) to the right |
 *
 * **Interactive states (P6).** The node ships only the resting look, but hover, pressed
 * and focus all come from the themed cx `Button` (`theme/maps/button.scss` → the
 * `hollow` map, which carries the DS "Subtle" hover/active fills and the standard focus
 * ring). So P6 is satisfied by the widget and there is **no designer flag** here —
 * exactly the situation the App Layout toggle is already in.
 *
 * ## Scope — decided with the user
 *
 * The DS master is named `Open=False`, so the set has a second variant, and the DS
 * ships a separate `Notifications Dropdown` component: a panel of notifications behind
 * this bell. **Not built here** — it is its own DS component needing its own node
 * inspection, and it is tracked as a follow-up to issue #20.
 *
 * ## Accessibility
 *
 * The button's name is an `aria-label`. The unread state travels separately, through a
 * visually-hidden live region (`role="status"`) that is **always in the DOM** — only the
 * phrase inside it comes and goes with the dot. A live region that is itself inserted
 * along with its text is unreliably announced; a persistent one whose contents change is
 * the pattern screen readers actually act on. The red circle stays purely decorative.
 *
 * The name has to be an attribute rather than hidden text inside the button. cx centres
 * an icon-only button's glyph only while the button has NO content at all; even a
 * zero-size, absolutely-positioned child makes it fall back to the icon-plus-text
 * padding and shifts the bell 4px off centre.
 */
export interface NotificationsProps {
    /**
     * whether the unread dot is painted — the DS `showIndicator` toggle. Bindable, so a
     * store flag can switch it; defaults to off (nothing unread).
     */
    showIndicator?: BooleanProp;
    /**
     * the button's accessible name. Defaults to `"Notifications"`.
     *
     * A plain string, not a binding: it lands on `aria-label`, which cx forwards as a raw
     * DOM attribute rather than resolving as a prop, so a binding here would be written
     * out verbatim. The state that DOES change is carried by {@link indicatorLabel}.
     */
    label?: string;
    /**
     * what is appended to the accessible name while the indicator is on. Defaults to
     * `"unread"` — so the button reads "Notifications unread".
     */
    indicatorLabel?: StringProp;
    /** click handler — opens the caller's notifications surface */
    onClick?: (e: any, instance: any) => void;
    /** extra class on the wrapper */
    className?: ClassProp;
}
