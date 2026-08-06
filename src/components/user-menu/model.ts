// StringProp comes from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX widget
// configs resolve to `cx/build/ui/Prop`, and the two declaration copies are structurally
// incompatible to TypeScript.
import { StringProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **User Menu** — the Telco DS "User Manu" component (file
 * `YNlF4oqlgUjnRPRW7AWVZg`, frame `662:4601`, states `Idle` `662:4602` / `Hover`
 * `724:1165` / `Active` `662:4600`): the profile row at the bottom of the sidebar.
 *
 * ## Why the name in code is not the name in Figma
 *
 * The DS layer is spelled **"User Manu"** — a typo for "Menu". We ship `user-menu` /
 * `UserMenu`, and the catalog nav keeps the Figma spelling so the node is still findable.
 * Same split as the Spotlight → `SearchButton` rename (issue #21), agreed with the user
 * before implementation (issue #22).
 *
 * ## Kind-3 (custom component), composing `Avatar`
 *
 * cx ships no widget for "avatar beside a two-line label, as one control", so this is a
 * standalone `createFunctionalComponent`. It reuses `Avatar` for the circle but
 * writes its own text column, because the DS row is **not** the existing `UserBlock`:
 *
 * | | `UserBlock` (`275:198`) | `User Manu` (`662:4601`) |
 * |---|---|---|
 * | gap avatar → text | `space/30` (12) | `space/10` (4) |
 * | vertical alignment | top | centred |
 * | gap between the two lines | `space/05` (2) | none |
 * | interactive | no | yes |
 *
 * Wrapping `UserBlock` would mean overriding three of its layout rules from the outside,
 * so the user chose a sibling component over `Avatar` instead. `UserBlock` is untouched.
 *
 * ## What the node shows
 *
 * | element | value | source |
 * |---|---|---|
 * | box | padding `space/20` (8), gap `space/10` (4), `radius/sm` (10) | bound |
 * | fill · Idle | **none** — the canvas shows through | no fill on the node |
 * | fill · Hover | `canvas/backgorund-hover` (DS typo preserved) | bound |
 * | fill · Active | `canvas/background-active` | bound |
 * | avatar | 40px, the DS `Ellipse 1` instance | bound |
 * | title | `text/title/sm` — 13 / 600 / 18, `global/text` | bound |
 * | name | `text/body/md` — 13 / 400 / 18, `global/text` | bound |
 *
 * Nothing else moves between the three states: no border, no shadow, no text-colour
 * change, no press shift. Everything the node leaves undefined is therefore pinned to its
 * neutral value in `index.scss` rather than left to leak (§6 omission rule).
 *
 * ## 🚩 Interactive states (P6) — the DS ships NO focus state
 *
 * The set is Idle / Hover / Active only. Focus is not optional, so the row carries the
 * catalog's standard keyboard ring (1px `surface/background` gap + 2px
 * `global/text-accent`) — the same ring the Nav Item, Menu Item and List row already use.
 * **This is our invention, not the DS's.** Flagged in the PR and routed to the UI designer
 * **Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6).
 *
 * Unlike the Nav Item, focus does **not** also paint the Active fill here: the Nav Item
 * had a real DS Focus variant showing fill + ring, this node has no focus variant at all,
 * so we add the a11y minimum and invent nothing further.
 *
 * ## Scope — the row, not the menu
 *
 * The DS `Active` state also parents a `Dropdown` (`662:4618`, 200px) holding two menu
 * items, **Light Theme** and **Dark Theme** — so in the DS this row is a theme switcher.
 * That overlay is out of scope for this component: the row reports its press through
 * {@link UserMenuProps.onClick} and the caller decides what opens. The catalog shell wires
 * that press straight to its light/dark flip, which is what the DS dropdown does.
 *
 * ## Accessibility
 *
 * Rendered as a `<div role="button">` with `tabIndex` and an Enter/Space key handler, not
 * a raw `<button>` element — house style, and the same call the Accordion header makes:
 * the cx `Button` widget's own box (fill, border, radius, elevation, press shift) would
 * have to be unwound rule by rule to reach a fill-less 40px-avatar row. The accessible
 * name is the visible title and name, read in order.
 */
export interface UserMenuProps {
    /** photo URL for the avatar. Present → the photo variant; omit it and pass `initials`. */
    image?: string;
    /** the initial(s) shown when no `image` is given. */
    initials?: string;
    /** alt text for the photo (photo variant only). */
    alt?: string;
    /**
     * the bold first line — DS `text/title/sm`. Bindable, unlike `UserBlock`'s plain
     * string: the signed-in user's details normally live in the store.
     */
    title: StringProp;
    /** the second line — DS `text/body/md`, e.g. "Name Surname". Bindable, as `title`. */
    name: StringProp;
    /** press handler — opens the caller's account menu. */
    onClick?: (e: any, instance: any) => void;
    /** extra class on the row. */
    className?: ClassProp;
}
