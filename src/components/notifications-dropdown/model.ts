import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Notifications Dropdown** — the Telco DS "Notifications
 * Dropdown" (`2452:12593`, as placed on the Examples page beside the Spotlight Modal).
 *
 * **Kind-3 (catalog component) composing cx `Dropdown` + `Menu`/`MenuItem`.** The DS
 * node is the generic DS `Dropdown` surface (`2452:12589`) with four DS `Menu Item`
 * instances dropped into its content slot — so almost nothing here is new. Both halves
 * are already reconciled onto their cx widgets app-wide: the overlay surface in
 * `theme/maps/dropdown.scss` + `theme/overrides/dropdown.scss`, and the row in
 * `theme/maps/menu.scss` + `theme/overrides/menu.scss`. This component is the
 * composition and the row's two-line body, nothing more.
 *
 * ## What the node shows
 *
 * | element | value | source |
 * |---|---|---|
 * | panel fill | `overlay/background` (translucent) + 14px backdrop blur | already global on `.cxb-dropdown` |
 * | panel shadow | `elevation/50` drop + 1px `elevation/highlight` inner ring | already global on `.cxb-dropdown` |
 * | panel corner / pad | `radius/md` 16, `cx-dropdown/padding` 8, border-width 0 | already global on `.cxb-dropdown` |
 * | panel width | 230 | the node's own box |
 * | row gap | `space/05` 2 | the content slot |
 * | row box | `radius/sm` 10, `cx-menu/item-padding-x` 8, `cx-list/item-padding-y` 8 | already on `.cxb-menuitem` |
 * | row glyph | DS "Settings" `43:3215`, 16px | `icons/settings` |
 * | row label | `text/label/md` — 13/500/16, `global/text` | the Menu Body |
 * | row description | 13/400/18, `global/text-subtle` | the Menu Body |
 *
 * **Interactive states (P6).** The node draws only the resting row, but hover, the
 * current-row fill and the teal keyboard focus ring all come from the themed cx
 * `MenuItem`, which was reconciled against the DS's own four-state Menu Item set
 * (`330:1839`) when the Menu landed. So the states are covered and there is **no
 * designer flag for them** — the same position the header bell is already in.
 *
 * ## 🛑 There is no real notification design — this is a flagged gap
 *
 * The DS panel is four IDENTICAL rows reading "Menu Label" over "Manu Description",
 * each carrying the same settings gear. That is the generic Menu Item with its factory
 * text left in place, not a notification: nothing says what a notification's title,
 * body, timestamp, read/unread mark or dismiss control look like, and there is no empty
 * state and no "mark all read".
 *
 * Nothing is invented to fill that in. The component takes whatever rows it is handed
 * and draws them exactly as the DS draws a row; the app hands it the DS's own four
 * placeholders, with the one word the DS misspells put right — "Menu Description", not
 * "Manu". See `./index.tsx` for why that correction is made in the app and not left to
 * the design file. **Both this and the missing notification design are routed to the UI
 * designer, Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6) — see the
 * finding logged in `.claude/figma-to-cxjs-mapping.md`.
 *
 * ## Why a `Menu`, when the Split Button's panel deliberately is not one
 *
 * The Split Button leaves its panel a plain `<div>` because the DS leaves that
 * dropdown's contents undefined, and `Menu` would impose menu semantics on content it
 * cannot assume is a menu. Here the DS is explicit: the contents ARE `Menu Item`
 * instances. So the semantics, the arrow-key cursor and the reconciled row states are
 * exactly what is wanted, and `Menu` is the right widget rather than an imposition.
 */
export interface NotificationItem {
    /** stable Repeater key */
    id: string;
    /** the row's heading — the DS "Menu Label" line, medium weight */
    title: string;
    /** the line under it — the DS's second line, regular weight and subtler */
    description: string;
    /**
     * registered icon name for the row's leading glyph; defaults to the DS's own
     * `"settings"` gear, which is what all four rows of the design carry.
     */
    icon?: string;
}

export interface NotificationsDropdownProps {
    /** the rows, in the order they are drawn */
    items: NotificationItem[];
    /**
     * TWO-WAY bound open flag (a typed accessor chain, e.g. `$local.panelOpen`). Typed
     * `AccessorChain` rather than a plain boolean because the panel closes ITSELF — on
     * Escape, and on focus leaving it — which means writing back to whatever opened it.
     */
    open: AccessorChain<boolean>;
    /** extra class on the panel */
    className?: ClassProp;
}
