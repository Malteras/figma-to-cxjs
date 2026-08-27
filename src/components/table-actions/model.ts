import { AccessorChain } from "cx/data";
// BooleanProp/StringProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX
// widget configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { BooleanProp, StringProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Table Actions** — the strip of controls the Telco DS draws
 * directly above a table's column headers (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `318:2219`, inside the `Table` component `138:344`; also read in place on the Devices
 * screen `653:2151`).
 *
 * ## What the node draws
 *
 * One row, 38px tall, of 34px-tall controls with 6px (`space/15`) between them. The
 * height is 34 for the controls plus 4px (`space/10`) of padding under them — the DS
 * puts that gap on the strip, not on the table below it. Left to right:
 *
 * | part | node | size | what it is |
 * |---|---|---|---|
 * | search box | `1693:4903` | 260 × 34, fixed | the DS Input, rounded to `radius/md` (16) |
 * | filter button | `1693:5150` | 34 × 34 | DS Button, Subtle, "Filter" funnel |
 * | free middle | `318:2220` | fills the rest | an empty slot the page fills |
 * | refresh button | `318:2223` | 34 × 34 | DS Button, Subtle, "Refresh cw" |
 * | panel toggle | `449:770` | 34 × 34 | DS Button, Subtle, "Columns" (the DS calls it "config button") |
 *
 * ## Kind 3 — composed out of already-themed cx widgets
 *
 * cx ships no toolbar widget (checked `cx/src/widgets` and `cx/src/widgets/nav`,
 * 2026-08-27 — there is no `Toolbar`), so this is a new catalog component rather than a
 * re-skin of an existing one. Nothing is hand-rolled inside it: the search box is a cx
 * `TextField` and the three buttons are cx `Button`s on `mod="subtle"`, which is the DS
 * "Subtle" look already reconciled in `theme/maps/button.scss`. So the fills, the 8px
 * padding, the 8px corners, the hover tint and the focus ring all arrive from the theme,
 * and this component writes almost no CSS of its own.
 *
 * An icon-only cx `Button` measures 34 × 34 with the DS's own button tokens without
 * anything being set here: 1px border + 8px padding + the 16px glyph + 8px + 1px across,
 * and 1 + 8 + the 16px line box + 8 + 1 down. That is why there is no size rule in
 * `index.scss` for the buttons.
 *
 * ## Interactive states (P6)
 *
 * All four controls are interactive and all four ship default, hover and focus, because
 * the themed widgets carry them:
 *
 * - The **search box** takes the DS Input states — a light fill and a soft shadow on
 *   hover, a teal border on focus (`theme/maps/input.scss`, reconciled from the DS Input
 *   node `203:316`, which does define both).
 * - The **three buttons** take the DS Button "Subtle" states — `strong/background-hover`
 *   on hover, `strong/background-active` when pressed. **Focus is cx's standard ring**
 *   (`--cx-theme-focus-box-shadow`), because the DS Button set still defines no focus
 *   state at all — a designer comment on that node even asks "focus state is missing?".
 *   That gap is already open against the UI designer (Marko Sikirica) from the Button
 *   migration and this component inherits it; it is not a new one, and nothing here
 *   ships without a visible focus affordance.
 *
 * The Table Actions node itself draws only resting looks, which is expected: it is an
 * assembly of other components, and each of those components is where its states live.
 *
 * ## The filter button is drawn pressed, and that is a state, not its look
 *
 * In the standalone frame `318:2219` the filter button carries a
 * `strong/background-active` fill while the other two do not. That is the "filter form is
 * open" look, not the button's resting look: the same button is flat in the Table variant
 * `Filter Form=Hiden` (`207:700`), and the Devices screen (`653:2151`) draws it filled
 * exactly while the filter panel hangs open under it. So the resting look is plain Subtle
 * like the others, and the filled look is reachable through
 * {@link TableActionsProps.filterOpen}, which cx renders as its `pressed` state — whose
 * fill the button theme already maps to `strong/background-active`.
 *
 * The filter panel itself is NOT part of this component. The DS models it as three
 * variants of the whole `Table` (hidden / in a dropdown / in an aside) and it was named
 * an explicit later pass when the Table was scoped.
 */
export interface TableActionsProps {
    /**
     * two-way binding for the search box's text.
     *
     * Optional, because the strip can be built with the search box switched off. Pass it
     * whenever {@link TableActionsProps.showSearch} is left on — a search box nobody can
     * read the text out of is not useful.
     */
    query?: AccessorChain<string>;
    /**
     * the grey prompt inside the empty search box. Defaults to `"Search"`, the literal
     * string in the node. Reactive, so a page can say what it searches ("Search
     * devices").
     */
    searchPlaceholder?: StringProp;
    /**
     * the search box's accessible name. Defaults to `"Search"`.
     *
     * The DS gives the box a prompt inside it and no label beside it, and a prompt is not
     * a reliable name for a screen reader, so the name is carried separately. A plain
     * string, not a binding, for the reason given on {@link TableActionsProps.filterLabel}.
     */
    searchLabel?: string;
    /**
     * show the search box. On by default, because the node draws it.
     *
     * Reactive rather than a plain boolean: every one of these four switches is a page's
     * decision, and a page may well want to make it from data (a table that only offers
     * search once there is enough to search). Switching one off renders nothing at all
     * for it — no empty box and no leftover gap, because the gaps come from the row's own
     * spacing between the parts that are actually there.
     */
    showSearch?: BooleanProp;
    /** show the filter button. On by default. See {@link TableActionsProps.showSearch}. */
    showFilter?: BooleanProp;
    /** show the refresh button. On by default. See {@link TableActionsProps.showSearch}. */
    showRefresh?: BooleanProp;
    /** show the panel-toggle button. On by default. See {@link TableActionsProps.showSearch}. */
    showPanelToggle?: BooleanProp;
    /**
     * whether the filter panel is currently open — draws the filter button in its filled,
     * pressed look. Read-only here: this component does not own the panel, so it never
     * writes the flag; the page's {@link TableActionsProps.onFilter} does.
     */
    filterOpen?: BooleanProp;
    /**
     * whether the side panel is currently open — draws the panel-toggle button in its
     * filled, pressed look. Same arrangement as {@link TableActionsProps.filterOpen}: the
     * page owns the flag and flips it in {@link TableActionsProps.onPanelToggle}.
     *
     * The DS never draws this button pressed, so this is not read off a node — it is the
     * same toggle behaviour the filter button demonstrably has, applied to the other
     * button that opens a panel. Left unset, the button simply never fills.
     */
    panelOpen?: BooleanProp;
    /** clicked the filter button — the page opens or closes its filter panel */
    onFilter?: (e: any, instance: any) => void;
    /** clicked the refresh button — the page re-fetches its rows */
    onRefresh?: (e: any, instance: any) => void;
    /** clicked the panel-toggle button — the page opens or closes its side panel */
    onPanelToggle?: (e: any, instance: any) => void;
    /**
     * the accessible name of the filter button. Defaults to `"Filter"`.
     *
     * A plain string, not a binding: it lands on `aria-label`, which cx forwards as a raw
     * DOM attribute rather than resolving as a prop, so a binding here would be written
     * out verbatim. Same for the two below.
     */
    filterLabel?: string;
    /** the accessible name of the refresh button. Defaults to `"Refresh"`. */
    refreshLabel?: string;
    /** the accessible name of the panel-toggle button. Defaults to `"Toggle panel"`. */
    panelToggleLabel?: string;
    /**
     * the label on the free middle area's blank spot — see {@link tableActionsContent}.
     *
     * Defaults to `tableActionsContent`, which is the right answer whenever there is one
     * of these strips on the screen. Give a second strip on the same screen its own label,
     * or the two will fight over one piece of content and only the last one to claim it
     * will show anything.
     */
    contentName?: string;
    /** extra class on the strip's root */
    className?: ClassProp;
}

/**
 * **The label on the free middle area's blank spot.**
 *
 * The strip leaves the middle blank by giving it a label — `ContentPlaceholder
 * name={tableActionsContent}` in `./index.tsx`. A page says a piece of it belongs in that
 * spot by writing the same label — `putInto={tableActionsContent}` — and CxJS carries the
 * piece up into the strip:
 *
 * ```tsx
 * <TableActions showSearch={false} showFilter={false} />
 * <div putInto={tableActionsContent} class="flex gap-2">
 *     <Button text="New Device Template" />
 *     <Button text="Start modeling wizard" />
 * </div>
 * ```
 *
 * Both sides have to write the label identically and **CxJS cannot check that they do**:
 * the prop is a plain string, so a misspelling at either end makes the piece silently
 * render nowhere. That is why it is written once here and imported at both ends rather
 * than typed out — the same arrangement, and the same reason, as the app frame's
 * `src/app/content-names.ts`.
 *
 * A blank spot nobody fills renders **nothing** — not an empty box holding the row open,
 * and not a leftover gap. That is the whole reason the middle is a blank spot rather than
 * a prop that takes markup: pages that have nothing to put there say nothing, and the
 * strip closes up on its own.
 *
 * One spot holds ONE piece. Two pieces tagged with the same label do not stack — the
 * second replaces the first, silently. A page with alternatives tags one piece and does
 * the choosing inside it.
 */
export const tableActionsContent = "table-actions";
