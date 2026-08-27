import { createFunctionalComponent } from "cx/ui";
import { Button, ContentPlaceholder, TextField } from "cx/widgets";

import { TableActionsProps, tableActionsContent } from "./model";

/**
 * Catalog **Table Actions** — the strip of controls the Telco DS draws directly above a
 * table's column headers (node `318:2219`, inside the `Table` component `138:344`; read
 * again in place on the Devices screen `653:2151`).
 *
 * ```tsx
 * // Devices: search and filter on, nothing in the middle
 * <TableActions query={$page.search} onFilter={…} onRefresh={…} />
 *
 * // Device Templates: no search, no filter, two buttons in the middle
 * <TableActions showSearch={false} showFilter={false} onRefresh={…} />
 * <div putInto={tableActionsContent} class="flex gap-2">
 *     <Button text="New Device Template" />
 *     <Button text="Start modeling wizard" />
 * </div>
 * ```
 *
 * Left to right: a 260px search box, a filter button, a free middle area the page fills,
 * a refresh button and a button that opens the side panel. **Every part can be switched
 * off on its own**, which is the point of the component — two screens already want
 * different strips, and the DS draws one strip.
 *
 * Nothing here is hand-rolled: the search box is a cx `TextField` and the three buttons
 * are cx `Button`s on `mod="subtle"`, so the DS look and every interactive state come
 * from the theme. See `model.ts` for the node's measurements, the widget choices, and why
 * the filter button is drawn filled in Figma.
 *
 * ## Switching a part off leaves no gap
 *
 * Each part gets `visible`, so a part that is off is not rendered at all — there is no
 * hidden box holding a space open. The 6px gaps come from the row's own spacing between
 * whatever is actually there, so they disappear along with the part.
 *
 * The same is true of the middle. It is a **blank spot with a label**
 * (`ContentPlaceholder`), not a prop that takes markup, and it is written here with no
 * wrapper around it: a page that puts nothing in it produces no element, so there is
 * nothing to take up height and nothing to space away from. A wrapper div would have been
 * a permanent, invisible flex item sitting between the filter button and the refresh
 * button.
 *
 * That leaves nothing to push the last two buttons to the right end, which the DS's own
 * stretching middle box used to do. `index.scss` does it instead, with an automatic left
 * margin on whichever of the two renders first — so the pair stays hard right whether
 * both, one, or neither of them is switched on.
 */
export const TableActions = createFunctionalComponent(
    ({
        query,
        searchPlaceholder = "Search",
        searchLabel = "Search",
        showSearch = true,
        showFilter = true,
        showRefresh = true,
        showPanelToggle = true,
        filterOpen,
        panelOpen,
        onFilter,
        onRefresh,
        onPanelToggle,
        filterLabel = "Filter",
        refreshLabel = "Refresh",
        panelToggleLabel = "Toggle panel",
        contentName = tableActionsContent,
        className,
    }: TableActionsProps) => (
        <div class="tableactions" className={className}>
            <TextField
                class="tableactions_search"
                icon="search"
                placeholder={searchPlaceholder}
                value={query}
                aria-label={searchLabel}
                visible={showSearch}
            />

            <Button
                mod="subtle"
                icon="filter"
                pressed={filterOpen}
                aria-label={filterLabel}
                onClick={onFilter}
                visible={showFilter}
            />

            {/*
                The free middle area — a blank spot the page fills by name. No wrapper:
                see the component doc. Anything a page tags with this label lands here,
                between the filter button and the two right-hand buttons.
            */}
            <ContentPlaceholder name={contentName} />

            <Button
                class="tableactions_right"
                mod="subtle"
                icon="refresh-cw"
                aria-label={refreshLabel}
                onClick={onRefresh}
                visible={showRefresh}
            />

            <Button
                class="tableactions_right"
                mod="subtle"
                icon="columns"
                pressed={panelOpen}
                aria-label={panelToggleLabel}
                onClick={onPanelToggle}
                visible={showPanelToggle}
            />
        </div>
    ),
);
