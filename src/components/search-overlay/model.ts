import { AccessorChain } from "cx/data";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Search Overlay** — the Telco DS "Spotlight Modal"
 * (`2452:12843`, the placed instance on the Examples page; master `2452:12653`). The
 * floating panel the header's search button opens.
 *
 * **Kind-3 (catalog component) composing cx `Window` + `TextField` + two `Button`s.**
 * The DS node is the same translucent floating surface every other overlay in this app
 * already sits on, so almost none of its chrome is new — see `./index.tsx` for what
 * comes from where.
 *
 * ## What the node shows
 *
 * | element | value | source |
 * |---|---|---|
 * | panel fill | `overlay/background` (translucent) + 14px backdrop blur | already global on `.cxb-window` |
 * | panel shadow | `elevation/50` drop + 1px `elevation/highlight` inner ring | already global on `.cxb-window` |
 * | panel corner | `radius/md` 16 | already global on `.cxb-window` |
 * | panel pad | `space/20` 8 all round | this component |
 * | panel width | 535 | the node's own box — **unbound**, see below |
 * | top-bar gap | `space/05` 2 | this component |
 * | search row | 8 left pad, 2 right pad, 1px `global/border` on its RIGHT only | this component |
 * | magnifier | DS "Search" `43:3209`, 16px | `icons/search` |
 * | Clear | DS Button, text "Clear" 13/500/16 `global/text`, no fill | `mod="hollow"` |
 * | close ✕ | DS Button, DS "X" glyph 16px, no fill | `mod="hollow"` + `icons/close` |
 * | results area | 230 tall, 1px `global/border` along its TOP | this component |
 *
 * ## 🛑 The design does not say where this panel sits, how wide it is, or what goes in it
 *
 * Three separate gaps, none of them invented here, all routed to the UI designer
 * **Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6):
 *
 * 1. **No placement.** The component is drawn on the canvas on its own; it is never
 *    placed over a screen, and there is no prototype step that opens it. Nothing says
 *    whether it drops from the search button or floats over the middle of the page. It
 *    is centred here, which is what the DS's own name for it — "Modal" — asks for, and
 *    what every ⌘K-style search panel does. It draws **no dimming layer** behind
 *    itself, because the design draws none.
 * 2. **Two different widths.** The reusable master is 375 wide; the copy the design
 *    actually shows is 535. Neither is a variable — both are raw numbers typed onto the
 *    box. The drawn copy wins, so this is 535, and the disagreement is reported.
 * 3. **No results, and no empty state.** The lower two-thirds of the panel is a
 *    completely blank 230-tall region with a hairline across the top of it — the
 *    design's placeholder for results that were never designed. There is no backend and
 *    no data here either (#47 says so outright), so nothing is invented to fill it: the
 *    region is drawn exactly as tall and as empty as the design draws it, and not even
 *    opened as a slot — see the note at the bottom of the props below.
 *
 * ## 🛑 The field has no drawn text, no label and no resting/hover/focus look (P6)
 *
 * The search row is a bare frame — no fill, no border, no corners, no placeholder text
 * and no label. There is only one state drawn, and it is the empty one. So per the
 * mandatory-states rule the two missing interactive states are supplied rather than
 * skipped, and reported:
 *
 * - **focus** — covered by the caret, NOT by a ring, on the user's call. The theme's
 *   focus ring was built first and rejected on sight: a hard 2px rectangle around a strip
 *   with no box of its own, square-cornered inside a 16px-rounded panel, dead-ending into
 *   the divider. What the rule asks is that a keyboard user always sees where they are,
 *   and they do — the field is the only thing focused when the panel opens and it shows a
 *   blinking cursor, and Tab from there lands on `Clear` and the ✕, which draw the DS's
 *   own button ring. There is no moment where focus is in this panel and invisible. The
 *   DS still specs no focus state, and that gap is still reported.
 * - **hover** — the DS's own input hover fill (`strong/background`), and only the fill;
 *   the DS Input pairs it with a shadow, which would be wrong on a row that has no box
 *   of its own to raise.
 * - **the accessible name** — the field is given one ("Search") that is read out but not
 *   drawn, because the design draws neither a label nor placeholder text and inventing
 *   visible words is out of scope. A magnifier alone tells a screen-reader user nothing.
 *
 * The `Clear` and close buttons need no flag: they are DS Buttons on the reconciled
 * "Subtle" styling, so their hover, press and focus already come from the themed widget
 * — the same position the header bell and the sidebar toggle are in.
 */
export interface SearchOverlayProps {
    /**
     * TWO-WAY bound open flag (a typed accessor chain, e.g. `$app.searchOpen`). Typed
     * `AccessorChain` rather than a plain boolean because the panel closes ITSELF — on
     * Escape, on a click outside, and on its own ✕ — which means writing back to
     * whatever opened it.
     */
    open: AccessorChain<boolean>;
    /**
     * TWO-WAY bound search text (a typed accessor chain, e.g. `$app.searchQuery`).
     *
     * Held by the caller rather than privately, for the same reason {@link open} is:
     * the moment something real is searched, whatever does the searching has to be able
     * to read what was typed. `Clear` writes an empty string back through this.
     */
    query: AccessorChain<string>;
    /**
     * The field's accessible name — what a screen reader announces for it. Defaults to
     * `"Search"`. Not drawn anywhere; see the P6 note above for why it exists at all.
     *
     * A plain string, not a binding: it lands on `aria-label`, which cx forwards as a
     * raw DOM attribute rather than resolving as a prop, so a binding here would be
     * written out verbatim.
     */
    label?: string;
    /** the close button's accessible name. Defaults to `"Close search"`. */
    closeLabel?: string;
    /**
     * There is deliberately NO slot prop for the results region, even though the design
     * draws the panel with one. Nothing in this repo has results to put in it — there is
     * no data to search, and #47 rules results out — so a slot here would be a knob
     * nothing turns, and the region renders exactly as empty as the design draws it.
     * Whoever builds real results opens the slot then, which is the same call the
     * Notifications Dropdown made about its anchor.
     */
    /** extra class on the panel */
    className?: ClassProp;
}
