import { createFunctionalComponent } from "cx/ui";
import { Button, Icon, TextField, Window } from "cx/widgets";

import { SearchOverlayProps } from "./model";

/**
 * Catalog **Search Overlay** — the Telco DS "Spotlight Modal" (`2452:12843`): the panel
 * the header's search button opens.
 *
 * ```
 * <SearchOverlay open={$app.searchOpen} query={$app.searchQuery} />
 * ```
 *
 * A cx `Window` with no header, holding a one-line search row and an empty results
 * region. Very little of its look is written here, because the surface it floats on was
 * already reconciled app-wide when the Window landed: the translucent fill, the 14px
 * blur that frosts the page behind it, the `elevation/50` shadow with its 1px inner
 * highlight, and the 16px corners all come from `theme/maps/window.scss` +
 * `theme/overrides/window.scss`. What this file adds is the panel's own padding and
 * width, the search row, and the two buttons.
 *
 * ## Why a `Window` and not a `Dropdown`
 *
 * The bell's panel hangs off the bell, so it is a `Dropdown` — a thing anchored to
 * another thing. This one is not anchored to anything: the design draws it on its own,
 * never attached to the button, and calls it a Modal. `Window` is cx's floating layer
 * that stands free and can centre itself, and it happens to already wear exactly the DS
 * surface this panel needs.
 *
 * **It renders with no header at all.** cx's `Window` normally draws a title bar with a
 * ✕ in it, and it builds that bar only if it has something to put in it — so with no
 * title, no header content and `closable` turned off, the bar is never created and the
 * panel is just its body. The ✕ this panel does have belongs to the search row, sitting
 * beside the field where the design puts it, not in a title bar above it.
 *
 * `pad` is turned off for the same reason: cx would apply its own generic inset, and
 * the design asks for `space/20` (8px), which `index.scss` sets instead.
 *
 * The widget's own `center` prop is deliberately NOT used — it measures the panel once,
 * while it is still arriving, and writes the answer in as a fixed position, so the panel
 * lands off-centre and stays put when the window is resized. `index.scss` centres it the
 * plain CSS way instead.
 *
 * ## How it opens and closes
 *
 * It opens when whatever holds the `open` flag sets it — in this app, the header's
 * search button. It closes four ways, three of them cx's own: `closeOnEscape` for the
 * Escape key, `dismissOnFocusOut` for a click or a tab landing anywhere outside it, the
 * ✕, and the flag being cleared from outside. All of them write `false` back through the
 * bound `open` flag, so whatever opened the panel always agrees with what is on screen.
 *
 * `autoFocusFirstChild` is what puts the cursor in the field the moment the panel
 * appears. It is also what makes closing-on-a-click-outside work at all: the panel
 * notices when focus leaves it, which it can only do once focus is inside it.
 *
 * The results region is given `tabIndex={-1}` so that clicking the blank area inside the
 * panel is not read as focus leaving the panel. Without it, a click on the empty region
 * would push focus out to the page and the panel would shut itself on a click that
 * landed inside it.
 *
 * ## The field is deliberately not the app's Input
 *
 * Every other text field in this app wears the DS Input look — a bordered, rounded box
 * that fills on hover and turns teal when focused. This one wears none of it, because
 * the design draws none of it: the search row is a bare strip with a magnifier at the
 * left, a `Clear` at the right, and a single hairline separating it from the ✕.
 *
 * Rather than paint that look on and then scrape it off again, the field is told to use
 * its own name for its CSS classes (`baseClass`). cx only writes styling for fields
 * called by the standard name, so a field with a different name arrives with nothing on
 * it and gets exactly the bare strip the design draws — and, just as importantly, no
 * amount of styling here can leak back into the app's real form fields.
 *
 * **The states the design omits are covered and reported** (P6): the row takes the DS's
 * own input hover fill when the pointer is over it, and focus is carried by the blinking
 * cursor rather than by a ring — the ring was built, looked wrong, and was dropped on the
 * user's call. `model.ts` has the full reasoning, along with the design's silence on where
 * this panel sits, how wide it is and what results look like, all routed to the UI
 * designer.
 *
 * `Clear` is drawn at all times, exactly as the design draws it — including over an
 * empty field, where it does nothing. Hiding it when there is nothing to clear would be
 * the more usual behaviour and is not what the node shows, so it is not invented here.
 */
export const SearchOverlay = createFunctionalComponent(
    ({
        open,
        query,
        label = "Search",
        closeLabel = "Close search",
        className,
    }: SearchOverlayProps) => (
        <Window
            class="searchoverlay"
            className={className}
            visible={open}
            closable={false}
            pad={false}
            autoFocusFirstChild
            dismissOnFocusOut
            closeOnEscape
        >
            <div class="searchoverlay_frame">
                <div class="searchoverlay_topbar">
                    <div class="searchoverlay_search">
                        <Icon
                            name="search"
                            class="size-4 shrink-0 text-global-text"
                        />

                        {/*
                            `baseClass` renames the field's CSS classes so none of cx's
                            standard field styling applies — see the component doc. The
                            cx clear ✕ that normally sits inside the box is off: the
                            design puts a text "Clear" beside the field instead.
                        */}
                        <TextField
                            baseClass="searchfield"
                            className="searchoverlay_field"
                            value={query}
                            showClear={false}
                            aria-label={label}
                        />

                        <Button
                            mod="hollow"
                            text="Clear"
                            onClick={(_e, { store }) => {
                                store.set(query, "");
                            }}
                        />
                    </div>

                    <Button
                        mod="hollow"
                        icon="close"
                        aria-label={closeLabel}
                        onClick={(_e, { store }) => {
                            store.set(open, false);
                        }}
                    />
                </div>

                {/*
                    The results region — drawn exactly as tall and as empty as the design
                    draws it, with the design's hairline across its top. Nothing is put in
                    it and there is no slot to put anything in: there is no data to search
                    here, and the design has no results and no empty state (see
                    `model.ts`). `tabIndex` keeps a click on the blank area from reading
                    as focus leaving the panel.
                */}
                <div class="searchoverlay_results" tabIndex={-1} />
            </div>
        </Window>
    ),
);
