import { AccessorChain } from "cx/data";
// BooleanProp/StringProp come from `cx/ui` (the BUILD copy), NOT `cx/src/core`: the JSX
// widget configs resolve to `cx/build/ui/Prop`, and the two declaration copies are
// structurally incompatible to TypeScript.
import { StringProp } from "cx/ui";
import { ClassProp } from "cx/src/core";

/**
 * Types for the catalog **Table Filter Panel** — the panel that drops from the filter
 * button on a table's action bar (file `YNlF4oqlgUjnRPRW7AWVZg`, DS "Table Dropdown"
 * `684:1041` holding "Table Filter Form" `684:1071`; drilled in place on the Devices
 * screen `653:2151`).
 *
 * ## What the node draws
 *
 * A 300px-wide floating panel with 12px (`space/30`) of padding all round, 16px
 * (`radius/md`) corners, and the DS's translucent frosted overlay fill. Three parts, top
 * to bottom:
 *
 * | part | node | what it is |
 * |---|---|---|
 * | header | `684:1072` | the word "Filters" (13/400/16, `global/text`) 8px in from the left, then two plain 34 × 34 icon buttons 4px apart at the right end — an expand mark (`1852:2729`) and a close ✕ (`684:1076`) |
 * | the fields | `685:2623` | an empty 276-wide area — a named hole a page fills |
 * | footer | `684:1078` | 32px (`space/70`) of clear space, then Clear (`1789:6985`) and Apply (`684:1080`) sharing the width 8px apart |
 *
 * The two footer buttons are **not** 134px wide by decree — the node marks both "fill the
 * space" and 134 is what that comes to inside 276 with 8px between them. They stay even as
 * the panel changes width.
 *
 * ## Kind 3 — a new component sitting on the cx `Dropdown`
 *
 * cx ships no filter-form widget, so the panel is a `createFunctionalComponent`. What it
 * is NOT is a hand-rolled floating box: the panel itself is a cx `Dropdown`
 * (`cx/src/widgets/overlay`), which already solves where a panel hangs, what happens when
 * you click away from it, and which layer it paints on. Everything about how the surface
 * LOOKS also already arrives from the theme — the frosted translucent fill, the 14px
 * backdrop blur behind it, the drop shadow and the 1px inner highlight, and the 16px
 * corners were all reconciled onto `.cxb-dropdown` app-wide when the DS Dropdown was
 * mapped (`theme/maps/dropdown.scss` + `theme/overrides/dropdown.scss`). So this component
 * writes almost no CSS: the width, the padding, and the spacing of its own three parts.
 *
 * The two footer buttons and the two header buttons are cx `Button`s. Apply is the dark
 * filled one (`mod="primary"`, the DS `accent/background` fill with inverse text). Clear is
 * the plain light one (no mod at all — the DS "Neutral" look is cx's base button). The two
 * header buttons are `mod="subtle"`: no fill and no border until you point at them, which
 * is the same look the action bar's own icon buttons wear.
 *
 * ## Interactive states (P6)
 *
 * All four buttons ship default, hover and focus, and none of it is written here — the
 * themed cx `Button` carries the DS's own states. Hover fills a subtle button with
 * `strong/background-hover`; focus draws cx's standard ring
 * (`--cx-theme-focus-box-shadow`), because **the DS Button set still defines no focus state
 * at all** — a designer comment on that node even asks "focus state is missing?". That gap
 * has been open against the UI designer (Marko Sikirica,
 * https://codaxy.slack.com/archives/D1NJF4TS6) since the Button was mapped; this panel
 * inherits it and adds no new one. Nothing here ships without a visible focus mark.
 *
 * The panel itself takes the keyboard seriously beyond the buttons: Escape closes it, and
 * so does moving focus out of it — see `./index.tsx`.
 *
 * ## Two things the design file could not answer, and how they were settled
 *
 * **1. What the expand button does.** Answered by the file, not by guessing. The DS models
 * the filter form as three variants of the whole `Table` — hidden, in this dropdown, and in
 * an aside — and the aside variant (`685:1867`) is fully drawn: the same "Filters" header
 * and the same Clear/Apply footer, in a full-height column down the left of the table,
 * whose header carries a matching MINIMIZE button (`1852:2715`) where this one carries
 * MAXIMIZE. So the pair is a two-way switch between the two shapes, and the expand button's
 * destination is real. That aside is a separate pass and is not built, so per the decision
 * with the user the button **only appears when a page hands it something to do** — see
 * {@link TableFilterPanelProps.onExpand}. Nothing dead ever renders, and the day the aside
 * lands, that screen passes a handler and the button turns up on its own.
 *
 * **2. Whether Apply is needed at all.** It is. The node draws an Apply button, which can
 * only mean the table does not re-filter as you type. Settled with the user: the panel
 * holds a **draft** while it is open, Apply hands the draft over, and Clear empties the
 * boxes **without** touching what the table is currently filtered by — one rule with no
 * exceptions, so the buttons mean exactly what they say. The two halves are two separate
 * store slots, {@link TableFilterPanelProps.draft} and
 * {@link TableFilterPanelProps.filter}.
 *
 * ## 🛑 One behaviour is NOT read off the node
 *
 * **Apply closes the panel.** Nothing in the design says so, and nothing in the prototype
 * wires the button — but a panel that hangs over the rows you just filtered, after you
 * pressed the button whose whole purpose is to show you those rows, is not a defensible
 * default. So it closes, and {@link TableFilterPanelProps.closeOnApply} exists for a screen
 * that wants otherwise. Flagged to the UI designer with the two questions above.
 *
 * ## Deliberately not here — the row of chips
 *
 * The DS also draws a **Filter Tags** strip (`1789:7072`) — the little chips across the top
 * of the table showing which filters are on, each with its own ✕. It is switched off in the
 * frame this panel was read from and no screen needs it yet, so it is not built. Named here
 * so the next person knows it exists and does not read its absence as something forgotten.
 */
export interface TableFilterPanelProps {
    /**
     * TWO-WAY bound open flag (a typed accessor chain, e.g. `$page.filterOpen`).
     *
     * An accessor chain rather than a plain boolean because the panel closes ITSELF — on
     * the ✕, on Escape, on focus leaving it, and on Apply — and every one of those has to
     * write back, or the filter button on the action bar would keep drawing itself pressed
     * over a panel that is no longer there.
     */
    open: AccessorChain<boolean>;
    /**
     * **where the fields write while the panel is open** — one store slot holding an object
     * whose keys are whatever that screen filters on (e.g. `$page.filterDraft`).
     *
     * Nothing in here reaches the table. It is what the boxes and pickers are bound to, and
     * it sits untouched until Apply is pressed. Clear empties it.
     *
     * Typed loosely on purpose: the fields are the page's own markup dropped into a named
     * hole (see {@link tableFilterFields}), so the panel genuinely cannot know — and must
     * not care — what is in this object. It only ever empties it or copies it over.
     */
    draft: AccessorChain<any>;
    /**
     * **what the table is actually filtered by** — the slot Apply copies the draft into
     * (e.g. `$page.filter`).
     *
     * A different slot from {@link TableFilterPanelProps.draft}, and that is the whole
     * point: the panel can be typed in freely without the rows moving underneath, and the
     * table keeps the filter it was given until somebody presses Apply again.
     *
     * What lands here is only the fields somebody **actually filled in** — a box they typed
     * in and emptied again, and a picker they opened and closed, are left out rather than
     * handed over as an empty string and a `null`. Text arrives trimmed. See `filledIn` in
     * `./util.ts` for exactly what counts as filled in, including the trap that `0` and
     * `false` are answers and not blanks.
     */
    filter: AccessorChain<any>;
    /**
     * the panel's heading. Defaults to `"Filters"`, the literal word in the node. Reactive,
     * so a screen can say what it filters.
     */
    title?: StringProp;
    /** the word on the button that hands the draft over. Defaults to `"Apply"`, per the node. */
    applyText?: StringProp;
    /** the word on the button that empties the boxes. Defaults to `"Clear"`, per the node. */
    clearText?: StringProp;
    /**
     * close the panel when Apply is pressed. **On by default** — see the note in this
     * file's overview about that being a judgment call rather than something the design
     * states. Turn it off for a screen where the panel is meant to stay up while the rows
     * behind it change.
     *
     * A plain boolean rather than a reactive one, unlike the switches on the action bar:
     * this is not something a screen decides from its data, and the Apply handler has to be
     * able to read it as it runs.
     */
    closeOnApply?: boolean;
    /**
     * pressed Apply. Fires **after** the filled-in values have already been written to
     * {@link TableFilterPanelProps.filter}, so a screen that filters on the server reads
     * that slot and goes and fetches. A screen filtering rows it already has needs no
     * handler at all — binding the table to `filter` is enough.
     */
    onApply?: (e: any, instance: any) => void;
    /**
     * pressed Clear. Fires **after** the draft has been emptied. Most screens need nothing
     * here; it is for one that keeps something alongside the draft that has to be reset too.
     */
    onClear?: (e: any, instance: any) => void;
    /**
     * pressed the expand button — the screen swaps this panel for the full-height one down
     * the side of the table.
     *
     * **Leave it out and the button does not render.** That is deliberate: the side panel
     * is a later pass, and a visible button that does nothing is worse than no button. Pass
     * a handler and it appears. See the overview in this file for the design evidence that
     * this is where the button goes.
     */
    onExpand?: (e: any, instance: any) => void;
    /**
     * the accessible name of the close button. Defaults to `"Close filters"`.
     *
     * A plain string, not a binding: it lands on `aria-label`, which cx forwards as a raw
     * DOM attribute rather than resolving as a prop, so a binding here would be written out
     * verbatim. Same for the one below.
     */
    closeLabel?: string;
    /** the accessible name of the expand button. Defaults to `"Expand filters"`. */
    expandLabel?: string;
    /**
     * the label on the hole the fields go in — see {@link tableFilterFields}.
     *
     * Defaults to `tableFilterFields`, which is right whenever there is one of these panels
     * on the screen. Give a second panel on the same screen its own label, or the two will
     * fight over one set of fields and only the last one to claim them will show anything.
     */
    fieldsName?: string;
    /**
     * a CSS selector for the thing the panel hangs off. Defaults to `".tableactions"` — the
     * table's own action bar, which is what the node hangs it off: the panel's left edge
     * lines up with the left edge of the table, not with the filter button.
     *
     * cx works out what to hang a dropdown off by walking up from where the panel is
     * declared, and left alone that walk stops at the first ancestor that happens to be
     * positioned, which is rarely the right thing. So the anchor is named outright.
     */
    anchorSelector?: string;
    /** extra class on the panel */
    className?: ClassProp;
}

/**
 * **The label on the hole the filter fields go in.**
 *
 * The panel leaves its middle empty by giving it a label — `ContentPlaceholder
 * name={tableFilterFields}` in `./index.tsx`. A screen says its fields belong in that hole
 * by writing the same label, and CxJS carries them up into the panel:
 *
 * ```tsx
 * <TableFilterPanel open={$page.filterOpen} draft={$page.filterDraft} filter={$page.filter} />
 *
 * <LabelsTopLayout putInto={tableFilterFields} columns={1}>
 *     <TextField label="Device Name" value={$page.filterDraft.name} />
 *     <TextField label="MGM IP" value={$page.filterDraft.mgmIp} />
 * </LabelsTopLayout>
 * ```
 *
 * **The fields are not part of this component, and that is the design.** Every screen
 * filters on its own columns — Devices on a name, an address, a location and a state; the
 * next list on something else entirely — so a panel that shipped its own fields would be a
 * panel exactly one screen could use.
 *
 * Both ends have to write the label identically and **CxJS cannot check that they do**: the
 * prop is a plain string, so a misspelling at either end makes the fields silently render
 * nowhere. That is why it is written once here and imported at both ends rather than typed
 * out — the same arrangement, and the same reason, as the action bar's own
 * `tableActionsContent` and the app frame's `src/app/content-names.ts`.
 *
 * One hole holds ONE thing. Two pieces tagged with the same label do not stack — the second
 * replaces the first, silently. A screen with alternatives tags one piece and does the
 * choosing inside it.
 */
export const tableFilterFields = "table-filter-fields";
