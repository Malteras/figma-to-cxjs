import { createFunctionalComponent } from "cx/ui";
import { Button, ContentPlaceholder, Dropdown } from "cx/widgets";

import { TableFilterPanelProps, tableFilterFields } from "./model";
import { anchorOf, filledIn } from "./util";

/**
 * Catalog **Table Filter Panel** — the panel that drops from the filter button on a table's
 * action bar (Telco DS "Table Dropdown" `684:1041` holding "Table Filter Form" `684:1071`;
 * drilled in place on the Devices screen `653:2151`).
 *
 * ```tsx
 * <TableActions
 *     filterOpen={$page.filterOpen}
 *     onFilter={(_e, { store }) => store.toggle($page.filterOpen)}
 * />
 * <TableFilterPanel open={$page.filterOpen} draft={$page.filterDraft} filter={$page.filter} />
 *
 * // the screen's own fields, dropped into the panel's middle by name
 * <LabelsTopLayout putInto={tableFilterFields} columns={1}>
 *     <TextField label="Device Name" value={$page.filterDraft.name} />
 * </LabelsTopLayout>
 * ```
 *
 * A cx `Dropdown` with a heading and two icon buttons across the top, an empty middle the
 * screen fills with its own fields, and Clear and Apply sharing the width along the bottom.
 * Almost none of how it LOOKS is written here: the frosted translucent surface, the blur
 * behind it, the shadow and the 16px corners were reconciled onto every dropdown in the app
 * when the DS Dropdown was mapped. What this file adds is the three parts and what the
 * buttons do. `model.ts` has the node's measurements, the widget choices, and the two
 * questions the design file could not answer.
 *
 * ## The fields are not part of this component
 *
 * Every screen filters on its own columns, so the middle is a **hole with a label** on it
 * (`ContentPlaceholder`) rather than a prop that takes markup. There is no wrapper around
 * it: a screen that puts nothing there produces no element at all, so nothing holds the
 * panel open and nothing has to be spaced away from. See {@link tableFilterFields}.
 *
 * ## Typing changes nothing until Apply
 *
 * Two store slots, not one. The fields write into `draft`; the table reads `filter`; Apply
 * is the only thing that moves one into the other. So a half-filled panel never drags the
 * rows around underneath it, and the table keeps the filter it was given.
 *
 * What Apply hands over is the fields somebody **actually filled in** — a box typed in and
 * emptied again does not become a search for the empty string, and text arrives trimmed.
 * `util.ts` is where that lives, and it is the only part of this panel that could be wrong
 * without anyone seeing it, so it is the only part with tests.
 *
 * **Clear empties the boxes and stops there.** It does not drop the table's filter — that
 * still takes an Apply. One rule, no exceptions, settled with the user: a Clear that
 * secretly also applied would contradict everything the panel just taught.
 *
 * ## How it closes
 *
 * Four ways, none hand-rolled: the ✕, `closeOnEscape` for the keyboard, `dismissOnFocusOut`
 * for a click or a tab landing outside it, and Apply. All four write `false` back through
 * the bound `open` flag, so the filter button that opened the panel always agrees with
 * what is on screen. The panel takes focus when it opens (`focusable` + `autoFocus`), which
 * is both the a11y behaviour and the thing that makes dismiss-on-focus-out work at all.
 *
 * ## Where it hangs
 *
 * Under the action bar, left edge lined up with the left edge of the table — which is where
 * the node puts it, hanging off the strip rather than off the filter button. It falls back
 * to the other side, then upwards, when there is no room (`placementOrder`).
 *
 * **cx names a placement after the direction the panel GROWS, not the edge it lines up
 * with**, so the left-aligned drop is `down-right` — it grows down and to the right, which
 * is what pins its LEFT edge to the strip's. `down-left` is the mirror image and pins the
 * RIGHT edges together. This shipped as `down-left` and the two read the same way round in
 * the catalog, because the demo sits in a narrow column where the strip is barely wider than
 * the panel. On a real full-width table the panel landed at the far right, on top of the last
 * column (found on the Devices list, #33). The notifications panel is the same shape and was
 * always `down-right`. WHICH strip it hangs
 * off is `anchorOf` in `util.ts`: the panel is written next to the strip rather than inside
 * it, so cx's usual climb up the ancestors would never reach it, and a screen with two tables
 * needs the one written above this panel rather than whichever comes first on the page.
 *
 * `matchWidth={false}` is load-bearing, not tidying: cx defaults it to **true**, which would
 * stretch the panel across the full width of the action bar instead of the node's 300px.
 */
export const TableFilterPanel = createFunctionalComponent(
    ({
        open,
        draft,
        filter,
        title = "Filters",
        applyText = "Apply",
        clearText = "Clear",
        closeOnApply = true,
        onApply,
        onClear,
        onExpand,
        closeLabel = "Close filters",
        expandLabel = "Expand filters",
        fieldsName = tableFilterFields,
        anchorSelector = ".tableactions",
        className,
    }: TableFilterPanelProps) => (
        <Dropdown
            class="tablefilterpanel"
            className={className}
            visible={open}
            placement="down-right"
            placementOrder="down-right down-left up-right up-left"
            matchWidth={false}
            onResolveRelatedElement={(beaconEl) =>
                anchorOf(beaconEl, anchorSelector)
            }
            focusable
            autoFocus
            dismissOnFocusOut
            closeOnEscape
        >
            <div class="tablefilterpanel_header">
                <span class="tablefilterpanel_title" text={title} />

                {/*
                    The two icon buttons keep their own 4px gap, which the header's
                    heading-left / buttons-right arrangement cannot give them.
                */}
                <div class="tablefilterpanel_actions">
                    {/*
                        The expand button renders only for a screen that has somewhere to
                        expand TO. The side panel it leads to is drawn in the DS but not
                        built, and a visible button that does nothing is worse than no
                        button — see `model.ts`.
                    */}
                    <Button
                        mod="subtle"
                        icon="maximize"
                        aria-label={expandLabel}
                        onClick={onExpand}
                        visible={onExpand != null}
                    />

                    <Button
                        mod="subtle"
                        icon="close"
                        aria-label={closeLabel}
                        onClick={(_e, { store }) => {
                            store.set(open, false);
                        }}
                    />
                </div>
            </div>

            {/*
                The screen's own fields land here, by name. No wrapper: see the component
                doc.
            */}
            <ContentPlaceholder name={fieldsName} />

            <div class="tablefilterpanel_footer">
                <Button
                    text={clearText}
                    onClick={(e, instance) => {
                        instance.store.set(draft, {});
                        onClear?.(e, instance);
                    }}
                />

                <Button
                    mod="primary"
                    text={applyText}
                    onClick={(e, instance) => {
                        const { store } = instance;
                        store.set(filter, filledIn(store.get(draft)));
                        if (closeOnApply) store.set(open, false);
                        onApply?.(e, instance);
                    }}
                />
            </div>
        </Dropdown>
    ),
);
